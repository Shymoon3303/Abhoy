-- Rollback-only checks after dev/003. Run as cluster administrator.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL ROLE abhoy_owner;
WITH u AS (
 INSERT INTO public.users(full_name,email,password_hash,role)
 VALUES ('Synthetic completion actor','completion-'||gen_random_uuid()||'@example.invalid','synthetic-hash','ADMIN') RETURNING user_id
)
INSERT INTO admin_demo.accounts(user_id) SELECT user_id FROM u RETURNING user_id AS actor \gset
SELECT location_id AS area FROM public.service_providers WHERE is_demo AND NOT is_published LIMIT 1 \gset
SELECT set_config('abhoy.completion_actor', :'actor',true),set_config('abhoy.completion_area',:'area',true);
RESET ROLE;
SET LOCAL ROLE abhoy_demo_admin;
DO $$
DECLARE
 actor uuid:=current_setting('abhoy.completion_actor')::uuid;
 area uuid:=current_setting('abhoy.completion_area')::uuid;
 provider uuid; ambulance uuid; result jsonb; stamp text;
BEGIN
 provider:=(admin_demo.execute(actor,'provider.create',NULL,jsonb_build_object('name','Completion smoke hospital','kind','HOSPITAL','location_id',area,'hospital_type','Private','emergency_department',true,'ambulance_service',null))->>'id')::uuid;
 -- Each API action normally starts a fresh transaction. The preceding action
 -- flushed deferred constraints; restore initial mode for the second create
 -- inside this rollback-only multi-action test. Integrity is still checked.
 SET CONSTRAINTS ALL DEFERRED;
 ambulance:=(admin_demo.execute(actor,'provider.create',NULL,jsonb_build_object('name','Completion smoke ambulance','kind','AMBULANCE','location_id',area,'service_area','Synthetic area','service_capabilities','Synthetic capability'))->>'id')::uuid;
 SELECT value INTO result FROM jsonb_array_elements(admin_demo.execute(actor,'list',NULL,'{}')->'providers') WHERE value->>'id'=provider::text;
 IF result->>'hospital_type' IS DISTINCT FROM 'Private' OR result->>'emergency_department' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'Hospital detail not saved'; END IF;
 stamp:=result->>'updated_at';
 PERFORM admin_demo.execute(actor,'provider.edit',provider,jsonb_build_object('name','Completion edited','location_id',area,'hospital_type','Public','expected_updated_at',stamp));
 BEGIN
  PERFORM admin_demo.execute(actor,'provider.edit',provider,jsonb_build_object('name','Stale','location_id',area,'expected_updated_at','2000-01-01T00:00:00Z'));
  RAISE EXCEPTION 'Stale write accepted';
 EXCEPTION WHEN serialization_failure THEN NULL; END;
 BEGIN
  PERFORM admin_demo.execute(actor,'provider.edit',provider,jsonb_build_object('name','Invalid','location_id',area,'service_capabilities','Wrong subtype'));
  RAISE EXCEPTION 'Wrong subtype accepted';
 EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 PERFORM admin_demo.execute(actor,'provider.review',provider,'{"state":"VERIFIED","reason":"DEMO_CHECK"}');
 BEGIN
  PERFORM admin_demo.execute(actor,'provider.review',provider,'{"state":"VERIFIED"}');
  RAISE EXCEPTION 'Duplicate review accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN
  PERFORM admin_demo.execute(actor,'provider.edit',provider,jsonb_build_object('name','Blocked','location_id',area));
  RAISE EXCEPTION 'Verified edit accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 PERFORM admin_demo.execute(actor,'provider.review',provider,'{"state":"NEEDS_REVERIFICATION","reason":"DEMO_RECHECK"}');
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(admin_demo.execute(actor,'list',NULL,'{}')->'verification') r WHERE r->>'provider_id'=provider::text AND r->>'state'='NEEDS_REVERIFICATION') THEN RAISE EXCEPTION 'Review history missing'; END IF;
 IF (admin_demo.execute(actor,'session',NULL,'{}')->>'credential_version') IS DISTINCT FROM encode(sha256(convert_to('synthetic-hash','UTF8')),'hex') THEN RAISE EXCEPTION 'Credential version missing'; END IF;
 PERFORM set_config('abhoy.completion_provider',provider::text,true);
 PERFORM set_config('abhoy.completion_ambulance',ambulance::text,true);
END $$;
RESET ROLE;
SET LOCAL ROLE abhoy_owner;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.hospitals WHERE provider_id=current_setting('abhoy.completion_provider')::uuid AND hospital_type='Public') THEN RAISE EXCEPTION 'Hospital detail missing'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.ambulance_providers WHERE provider_id=current_setting('abhoy.completion_ambulance')::uuid AND service_area='Synthetic area') THEN RAISE EXCEPTION 'Ambulance detail missing'; END IF;
 IF EXISTS(SELECT 1 FROM public.service_providers WHERE provider_id IN (current_setting('abhoy.completion_provider')::uuid,current_setting('abhoy.completion_ambulance')::uuid) AND (NOT is_demo OR is_published OR public_phone IS NOT NULL)) THEN RAISE EXCEPTION 'Demo isolation failed'; END IF;
 IF has_table_privilege('abhoy_demo_admin','public.users','SELECT') OR has_table_privilege('abhoy_demo_admin','public.hospitals','UPDATE') OR has_function_privilege('abhoy_app','admin_demo.execute(uuid,text,uuid,jsonb)','EXECUTE') THEN RAISE EXCEPTION 'Permissions widened'; END IF;
END $$;
ROLLBACK;
\echo Completion admin database checks passed; all fixtures rolled back.
