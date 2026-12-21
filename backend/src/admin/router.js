import express from 'express';
import {createHash} from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { createSessions, verifyPassword } from './security.js';
import { validateAction } from './contracts.js';

const fail = (res,status,code,message) => res.status(status).json({success:false,error:{code,message}});
const ok = (res,data) => res.json({success:true,data});
export function createAdminRouter(pool) {
  const router=express.Router(), sessions=createSessions();
  let pending=0;
  router.use((req,res,next)=>{
    res.set('Cache-Control','no-store');
    const origin=req.get('Origin');
    if (origin && !['http://localhost:5173','http://127.0.0.1:5173'].includes(origin))
      return fail(res,403,'FORBIDDEN','Origin not allowed.');
    next();
  });
  router.post('/login',rateLimit({windowMs:15*60*1000,limit:8,standardHeaders:true,legacyHeaders:false,
    handler:(_req,res)=>fail(res,429,'RATE_LIMITED','Too many login attempts. Try later.')}),async(req,res)=>{
    const {email,password}=req.body??{};
    if(typeof email!=='string'||email.length>254||typeof password!=='string'||password.length<1||password.length>128)
      return fail(res,400,'INVALID_REQUEST','Enter valid credentials.');
    if(pending>=2) return fail(res,429,'BUSY','Try later.');
    pending++;
    try {
      const result=await pool.query('SELECT * FROM admin_demo.credential($1)',[email.trim()]);
      const actor=result.rows[0];
      if(!await verifyPassword(password,actor?.password_hash)||!actor)
        return fail(res,401,'UNAUTHORIZED','Invalid credentials.');
      const user={id:actor.id,name:actor.name};
      return ok(res,{token:sessions.issue({...user,credentialVersion:createHash('sha256').update(actor.password_hash).digest('hex')}),user});
    } finally { pending--; }
  });
  router.use(async(req,res,next)=>{
    const token=req.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    const actor=sessions.get(token);
    if(!actor) return fail(res,401,'UNAUTHORIZED','Sign in again.');
    try {
      const result=await pool.query('SELECT admin_demo.execute($1,$2,NULL,$3) AS data',[actor.id,'session',{}]);
      if(result.rows[0]?.data?.credential_version!==actor.credentialVersion){sessions.revoke(token);return fail(res,401,'UNAUTHORIZED','Sign in again.');}
    }
    catch(error) {
      if(error.code==='42501'){sessions.revoke(token);return fail(res,403,'FORBIDDEN','Access revoked.');}
      throw error;
    }
    req.adminActor=actor;req.adminToken=token;next();
  });
  router.get('/session',(req,res)=>ok(res,{id:req.adminActor.id,name:req.adminActor.name}));
  router.post('/logout',(req,res)=>{sessions.revoke(req.adminToken);return ok(res,{});});
  router.get('/workspace',async(req,res)=>{
    const result=await pool.query('SELECT admin_demo.execute($1,$2,NULL,$3) AS data',[req.adminActor.id,'list',{}]);
    return ok(res,result.rows[0].data);
  });
  router.post('/actions',async(req,res)=>{
    const action=validateAction(req.body);
    if(!action) return fail(res,400,'INVALID_REQUEST','Unsupported or invalid demo action.');
    try {
      const result=await pool.query('SELECT admin_demo.execute($1,$2,$3,$4) AS data',[req.adminActor.id,action.action,action.id,action.payload]);
      return ok(res,result.rows[0].data);
    } catch(error) {
      if(error.code==='42501') return fail(res,403,'FORBIDDEN','Access revoked.');
      if(error.code==='P0002') return fail(res,404,'NOT_FOUND','Demo record not found.');
      if(['23514','23502','23503','22023','22001','22P02'].includes(error.code)) return fail(res,409,'INVALID_STATE','Record or transition is not allowed. Refresh and check fields.');
      if(['40001','40P01','55P03'].includes(error.code)) return fail(res,409,'CONFLICT','Concurrent change. Refresh and try again.');
      throw error;
    }
  });
  return router;
}
