-- Local demonstration only. Run once as PostgreSQL cluster administrator.
\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
 IF current_database() <> 'abhoy_dev' THEN RAISE EXCEPTION 'Requires abhoy_dev'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='abhoy_demo_admin') THEN
   RAISE EXCEPTION 'Admin role already exists; inspect prior installation before proceeding';
 END IF;
END $$;
CREATE ROLE abhoy_demo_admin LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
SET LOCAL ROLE abhoy_owner;
GRANT CONNECT ON DATABASE abhoy_dev TO abhoy_demo_admin;
CREATE SCHEMA admin_demo AUTHORIZATION abhoy_owner;
REVOKE ALL ON SCHEMA admin_demo FROM PUBLIC;
GRANT USAGE ON SCHEMA admin_demo TO abhoy_demo_admin;
DO $$ BEGIN
 IF has_schema_privilege('abhoy_demo_admin','public','CREATE') THEN
   RAISE EXCEPTION 'Public schema is writable by admin login; review existing grants';
 END IF;
END $$;

-- Existing users table is the identity source. Only explicitly enrolled demo ADMIN accounts.
CREATE TABLE admin_demo.accounts (
 user_id uuid PRIMARY KEY REFERENCES public.users(user_id) ON DELETE RESTRICT
);
-- No operational hotline data: only internal, non-dialable demonstration drafts.
CREATE TABLE admin_demo.hotline_drafts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL CHECK (length(name) BETWEEN 1 AND 150),
 state text NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','REVIEWED','ARCHIVED')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE admin_demo.reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 provider_id uuid NOT NULL REFERENCES public.service_providers(provider_id) ON DELETE RESTRICT,
 description text NOT NULL CHECK(length(description) BETWEEN 1 AND 500),
 state text NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','IN_REVIEW','RESOLVED','REJECTED')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE FUNCTION admin_demo.credential(p_email text)
RETURNS TABLE(id uuid, name text, password_hash text)
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,public,pg_temp AS $$
 SELECT u.user_id,u.full_name::text,u.password_hash
 FROM public.users u JOIN admin_demo.accounts a USING(user_id)
 WHERE lower(u.email)=lower(p_email) AND u.role='ADMIN' AND u.is_active
$$;

-- All write paths are fixed, bounded, parameterized and transaction-atomic.
-- Never grant the login role direct access to base tables.
CREATE FUNCTION admin_demo.execute(p_actor uuid, p_action text, p_id uuid, p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public,pg_temp AS $$
DECLARE
 v_kind text; v_name text; v_bn text; v_area uuid; v_state text; v_id uuid;
 v_target public.service_providers%ROWTYPE;
BEGIN
 IF current_database() <> 'abhoy_dev' OR pg_my_temp_schema() <> 0
    OR has_schema_privilege('abhoy_demo_admin','public','CREATE')
    THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.users u JOIN admin_demo.accounts a USING(user_id)
 WHERE u.user_id=p_actor AND u.role='ADMIN' AND u.is_active FOR SHARE OF u,a;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF p_action='session' THEN RETURN jsonb_build_object('id',p_actor); END IF;
 IF p_action='list' THEN
  RETURN jsonb_build_object(
   'providers', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.name_en,q.id) FROM
    (SELECT sp.provider_id AS id,sp.name_en,sp.name_bn,sp.provider_type AS kind,l.area,sp.location_id,
      sp.verification_status AS state,sp.updated_at
     FROM public.service_providers sp JOIN public.locations l USING(location_id)
     WHERE sp.is_demo AND NOT sp.is_published ORDER BY sp.name_en,sp.provider_id LIMIT 200) q),'[]'::jsonb),
   'locations', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.area) FROM
    (SELECT DISTINCT l.location_id AS id,l.area FROM public.locations l JOIN public.service_providers sp USING(location_id)
     WHERE sp.is_demo AND NOT sp.is_published) q),'[]'::jsonb),
   'hotlines', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
    (SELECT * FROM admin_demo.hotline_drafts ORDER BY created_at DESC LIMIT 200) q),'[]'::jsonb),
   'reports', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
    (SELECT r.*,sp.name_en FROM admin_demo.reports r JOIN public.service_providers sp USING(provider_id)
     WHERE sp.is_demo AND NOT sp.is_published ORDER BY r.created_at DESC LIMIT 200) q),'[]'::jsonb),
   'audit', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
    (SELECT log_id AS id,action,entity_type,entity_id,created_at FROM public.audit_logs
     WHERE actor_id IN (SELECT user_id FROM admin_demo.accounts) AND action LIKE 'DEMO_ADMIN_%'
     ORDER BY created_at DESC,log_id DESC LIMIT 200) q),'[]'::jsonb)
  );
 END IF;
 IF p_action IN ('provider.create','provider.edit') THEN
  v_name:=btrim(p_payload->>'name'); v_bn:=nullif(btrim(p_payload->>'name_bn'),'');
  v_area:=(p_payload->>'location_id')::uuid;
  IF v_name IS NULL OR length(v_name) NOT BETWEEN 1 AND 170 OR length(coalesce(v_bn,''))>170
   THEN RAISE EXCEPTION 'Invalid name' USING ERRCODE='22023'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.service_providers WHERE location_id=v_area AND is_demo AND NOT is_published)
   THEN RAISE EXCEPTION 'Unsupported demo area' USING ERRCODE='22023'; END IF;
 END IF;
 IF p_action='provider.create' THEN
  v_kind:=p_payload->>'kind';
  IF v_kind IS NULL OR v_kind NOT IN ('HOSPITAL','AMBULANCE') THEN RAISE EXCEPTION 'Invalid kind' USING ERRCODE='22023'; END IF;
  INSERT INTO public.service_providers(location_id,provider_type,name_en,name_bn,is_demo,is_published)
   VALUES(v_area,v_kind,'ABHOY DEMO '||v_name,CASE WHEN v_bn IS NULL THEN NULL ELSE 'DEMO '||v_bn END,true,false)
   RETURNING provider_id INTO v_id;
  IF v_kind='HOSPITAL' THEN INSERT INTO public.hospitals(provider_id) VALUES(v_id);
  ELSE INSERT INTO public.ambulance_providers(provider_id,service_capabilities) VALUES(v_id,'Synthetic development capabilities only'); END IF;
 ELSIF p_action IN ('provider.edit','provider.review','report.create') THEN
  SELECT * INTO v_target FROM public.service_providers WHERE provider_id=p_id AND is_demo AND NOT is_published FOR NO KEY UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Demo record not found' USING ERRCODE='P0002'; END IF;
  v_id:=p_id;
  IF p_action='provider.edit' THEN
   IF v_target.verification_status='VERIFIED' THEN RAISE EXCEPTION 'Request reverification first' USING ERRCODE='23514'; END IF;
   UPDATE public.service_providers SET name_en='ABHOY DEMO '||v_name,
    name_bn=CASE WHEN v_bn IS NULL THEN NULL ELSE 'DEMO '||v_bn END,location_id=v_area WHERE provider_id=p_id;
  ELSIF p_action='provider.review' THEN
   v_state:=p_payload->>'state';
   IF v_state IS NULL OR v_state NOT IN ('VERIFIED','NEEDS_REVERIFICATION','PENDING_VERIFICATION')
    THEN RAISE EXCEPTION 'Invalid review status' USING ERRCODE='22023'; END IF;
   INSERT INTO public.verification_records(provider_id,verified_by,source_url,verification_notes,status)
    VALUES(p_id,p_actor,'https://example.invalid/abhoy-synthetic-evidence','Synthetic workflow only; not real verification',v_state);
  ELSE
   INSERT INTO admin_demo.reports(provider_id,description) VALUES(p_id,btrim(p_payload->>'description')) RETURNING id INTO v_id;
  END IF;
 ELSIF p_action='report.transition' THEN
  v_state:=p_payload->>'state';
  UPDATE admin_demo.reports r SET state=v_state FROM public.service_providers sp
   WHERE r.id=p_id AND sp.provider_id=r.provider_id AND sp.is_demo AND NOT sp.is_published
   AND ((r.state='PENDING' AND v_state='IN_REVIEW') OR (r.state='IN_REVIEW' AND v_state IN ('RESOLVED','REJECTED'))) RETURNING r.id INTO v_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invalid report transition' USING ERRCODE='23514'; END IF;
 ELSIF p_action='hotline.create' THEN
  INSERT INTO admin_demo.hotline_drafts(name) VALUES(btrim(p_payload->>'name')) RETURNING id INTO v_id;
 ELSIF p_action='hotline.transition' THEN
  v_state:=p_payload->>'state';
  UPDATE admin_demo.hotline_drafts SET state=v_state WHERE id=p_id
   AND ((state='PENDING' AND v_state IN ('REVIEWED','ARCHIVED')) OR (state='REVIEWED' AND v_state='ARCHIVED')) RETURNING id INTO v_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invalid draft transition' USING ERRCODE='23514'; END IF;
 ELSE RAISE EXCEPTION 'Unknown action' USING ERRCODE='22023';
 END IF;
 INSERT INTO public.audit_logs(actor_id,action,entity_type,entity_id)
 VALUES(p_actor,'DEMO_ADMIN_'||p_action,split_part(p_action,'.',1),v_id);
 -- Flush legacy deferred constraints while still inside the restricted owner
 -- context; callers never receive table or helper-function privileges.
 SET CONSTRAINTS ALL IMMEDIATE;
 RETURN jsonb_build_object('id',v_id);
END $$;
REVOKE ALL ON ALL TABLES IN SCHEMA admin_demo FROM PUBLIC,abhoy_app,abhoy_demo_reader,abhoy_demo_admin;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA admin_demo FROM PUBLIC,abhoy_app,abhoy_demo_reader,abhoy_demo_admin;
GRANT EXECUTE ON FUNCTION admin_demo.credential(text),admin_demo.execute(uuid,text,uuid,jsonb) TO abhoy_demo_admin;
COMMIT;
