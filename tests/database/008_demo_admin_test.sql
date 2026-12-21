-- Local demo-only smoke test. Run as cluster administrator after dev/002.
-- All inserted rows and grants are rolled back. No real data needed.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL ROLE abhoy_owner;
WITH u AS (
 INSERT INTO public.users(full_name,email,password_hash,role)
 VALUES ('Synthetic smoke actor','smoke-'||gen_random_uuid()||'@example.invalid','not-a-login-hash','ADMIN') RETURNING user_id
)
INSERT INTO admin_demo.accounts(user_id) SELECT user_id FROM u RETURNING user_id AS actor \gset
SELECT location_id AS area FROM public.service_providers WHERE is_demo AND NOT is_published LIMIT 1 \gset
RESET ROLE;
SET LOCAL ROLE abhoy_demo_admin;
SELECT (admin_demo.execute(:'actor','provider.create',NULL,jsonb_build_object('name','Smoke test','kind','HOSPITAL','location_id',:'area')))->>'id' AS provider \gset
SELECT admin_demo.execute(:'actor','provider.edit',:'provider',jsonb_build_object('name','Smoke edited','location_id',:'area'));
SELECT admin_demo.execute(:'actor','provider.review',:'provider','{"state":"VERIFIED"}');
SELECT admin_demo.execute(:'actor','provider.review',:'provider','{"state":"NEEDS_REVERIFICATION"}');
SELECT (admin_demo.execute(:'actor','report.create',:'provider','{"description":"Synthetic report"}'))->>'id' AS report \gset
SELECT admin_demo.execute(:'actor','report.transition',:'report','{"state":"IN_REVIEW"}');
SELECT admin_demo.execute(:'actor','report.transition',:'report','{"state":"RESOLVED"}');
SELECT (admin_demo.execute(:'actor','hotline.create',NULL,'{"name":"Synthetic draft"}'))->>'id' AS hotline \gset
SELECT admin_demo.execute(:'actor','hotline.transition',:'hotline','{"state":"REVIEWED"}');
SELECT admin_demo.execute(:'actor','hotline.transition',:'hotline','{"state":"ARCHIVED"}');
RESET ROLE;
SET LOCAL ROLE abhoy_owner;
SELECT set_config('abhoy.smoke_provider', :'provider', true);
DO $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.service_providers WHERE provider_id=current_setting('abhoy.smoke_provider')::uuid AND (NOT is_demo OR is_published OR public_phone IS NOT NULL)) THEN RAISE EXCEPTION 'Demo isolation violated'; END IF;
 IF EXISTS(SELECT 1 FROM public.public_hospital_directory WHERE provider_id=current_setting('abhoy.smoke_provider')::uuid) THEN RAISE EXCEPTION 'Public leak'; END IF;
 IF has_table_privilege('abhoy_demo_admin','public.users','SELECT')
 OR has_table_privilege('abhoy_demo_admin','public.service_providers','UPDATE')
 OR has_function_privilege('abhoy_demo_reader','admin_demo.execute(uuid,text,uuid,jsonb)','EXECUTE')
 OR has_function_privilege('abhoy_app','admin_demo.execute(uuid,text,uuid,jsonb)','EXECUTE') THEN RAISE EXCEPTION 'Privilege isolation failed'; END IF;
END $$;
ROLLBACK;
\echo Demo admin smoke test passed; all fixtures rolled back.
