// Creates credentials and a SQL provisioning command for a fresh local demo account.
// Run from a private terminal. Do not commit or paste the output into chat.
import { randomBytes } from 'node:crypto';
import { hashPassword } from '../src/admin/security.js';
const password = randomBytes(24).toString('base64url');
const email = 'demo-' + randomBytes(6).toString('hex') + '@example.invalid';
const hash = await hashPassword(password);
console.log('Local demo admin email:', email);
console.log('Local demo admin password:', password);
console.log('Save these privately. Run the following SQL in psql as the cluster administrator connected to abhoy_dev:');
console.log("BEGIN; SET LOCAL ROLE abhoy_owner; WITH created AS (INSERT INTO public.users(full_name,email,password_hash,role) VALUES ('Demo administrator','" + email + "','" + hash + "','ADMIN') RETURNING user_id) INSERT INTO admin_demo.accounts(user_id) SELECT user_id FROM created; COMMIT;");
