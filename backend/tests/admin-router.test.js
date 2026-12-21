import {createHash} from 'node:crypto';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { createAdminRouter } from '../src/admin/router.js';
import { hashPassword } from '../src/admin/security.js';
const id='12345678-1234-1234-1234-123456789abc';
describe('opt-in admin HTTP contract',()=>{
 it('default application does not mount admin API',async()=>{
  expect((await request(app).get('/api/admin/workspace')).status).toBe(404);
 });
 it('enforces login, role recheck, no-store, action validation and logout',async()=>{
  const password='a long synthetic password';
  const passwordHash=await hashPassword(password);
  let active=true, changed=false;const calls=[];
  const pool={async query(sql,args){
   calls.push({sql,args});
   if(sql.includes('credential'))return {rows:args[0]==='demo@example.invalid'?[{id,name:'Demo',password_hash:passwordHash}]:[]};
   if(!active)throw Object.assign(new Error('Forbidden'),{code:'42501'});
   return {rows:[{data:{id,providers:[],credential_version:changed?'changed':createHash('sha256').update(passwordHash).digest('hex')}}]};
  }};
  app.locals.adminRouter=createAdminRouter(pool);
  try{
   let res=await request(app).get('/api/admin/workspace');
   expect(res.status).toBe(401);expect(res.headers['cache-control']).toBe('no-store');
   res=await request(app).post('/api/admin/login').set('Origin','https://untrusted.example').send({email:'demo@example.invalid',password});
   expect(res.status).toBe(403);
   res=await request(app).post('/api/admin/login').send({email:'demo@example.invalid',password:'wrong'});
   expect(res.status).toBe(401);
   res=await request(app).post('/api/admin/login').send({email:'demo@example.invalid',password});
   expect(res.status).toBe(200);expect(res.body.data.user).toEqual({id,name:'Demo'});expect(res.body.data.token).toMatch(/^[a-f0-9]{64}$/);
   const token='Bearer '+res.body.data.token;
   expect((await request(app).get('/api/admin/workspace').set('Authorization',token)).status).toBe(200);
   expect((await request(app).post('/api/admin/actions').set('Authorization',token).send({action:'provider.publish',id,payload:{}})).status).toBe(400);
   expect((await request(app).post('/api/admin/actions').set('Authorization',token).send({action:'provider.review',id,payload:{state:'VERIFIED'}})).status).toBe(200);
   expect(calls.some(c=>c.args[1]==='provider.review')).toBe(true);
   expect((await request(app).post('/api/admin/logout').set('Authorization',token).send({})).status).toBe(200);
   expect((await request(app).get('/api/admin/workspace').set('Authorization',token)).status).toBe(401);
   res=await request(app).post('/api/admin/login').send({email:'demo@example.invalid',password});
   changed=true;
   expect((await request(app).get('/api/admin/workspace').set('Authorization','Bearer '+res.body.data.token)).status).toBe(401);
   changed=false;
   res=await request(app).post('/api/admin/login').send({email:'demo@example.invalid',password});
   active=false;
   expect((await request(app).get('/api/admin/workspace').set('Authorization','Bearer '+res.body.data.token)).status).toBe(403);
  }finally{delete app.locals.adminRouter;}
 },30000);
});
