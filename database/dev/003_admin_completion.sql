-- Additive, local-only upgrade. Apply as cluster administrator after dev/002.
\set ON_ERROR_STOP on
BEGIN;
DO $$ BEGIN
 IF current_database() <> 'abhoy_dev' OR to_regprocedure('admin_demo.execute(uuid,text,uuid,jsonb)') IS NULL THEN RAISE EXCEPTION 'Requires local dev/002'; END IF;
END $$;
SET LOCAL ROLE abhoy_owner;
CREATE OR REPLACE FUNCTION admin_demo.execute(p_actor uuid, p_action text, p_id uuid, p_payload jsonb)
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
 IF p_action='session' THEN RETURN (SELECT jsonb_build_object('id',p_actor,'credential_version',encode(sha256(convert_to(password_hash,'UTF8')),'hex')) FROM public.users WHERE user_id=p_actor); END IF;
 IF p_action='list' THEN
  RETURN jsonb_build_object(
   'providers', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.name_en,q.id) FROM
    (SELECT sp.provider_id AS id,sp.name_en,sp.name_bn,sp.provider_type AS kind,l.area,sp.location_id,
      sp.verification_status AS state,sp.updated_at,h.hospital_type,h.emergency_department,h.ambulance_service,ap.service_area,ap.service_capabilities
     FROM public.service_providers sp JOIN public.locations l USING(location_id)
     LEFT JOIN public.hospitals h USING(provider_id) LEFT JOIN public.ambulance_providers ap USING(provider_id)
     WHERE sp.is_demo AND NOT sp.is_published ORDER BY sp.name_en,sp.provider_id LIMIT 200) q),'[]'::jsonb),
   'verification', COALESCE((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.verified_at DESC) FROM
    (SELECT vr.verification_id AS id,vr.provider_id,sp.name_en,vr.status AS state,vr.verified_at,vr.verification_notes AS reason
     FROM public.verification_records vr JOIN public.service_providers sp USING(provider_id)
     WHERE sp.is_demo AND NOT sp.is_published AND vr.source_url='https://example.invalid/abhoy-synthetic-evidence'
     ORDER BY vr.verified_at DESC LIMIT 200) q),'[]'::jsonb),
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
 IF p_action IN ('provider.create','provider.edit','provider.review') THEN
  IF jsonb_typeof(p_payload) IS DISTINCT FROM 'object' OR
    (p_action='provider.review' AND (p_payload - ARRAY['state','reason','expected_updated_at']) <> '{}'::jsonb)
    OR (p_action IN ('provider.create','provider.edit') AND (p_payload - ARRAY['name','name_bn','location_id','kind','hospital_type','emergency_department','ambulance_service','service_area','service_capabilities','expected_updated_at']) <> '{}'::jsonb)
  THEN RAISE EXCEPTION 'Invalid fields' USING ERRCODE='22023'; END IF;
  IF p_action IN ('provider.create','provider.edit') THEN
   v_kind:=p_payload->>'kind';
   IF p_action='provider.edit' THEN SELECT provider_type INTO v_kind FROM public.service_providers WHERE provider_id=p_id AND is_demo AND NOT is_published FOR NO KEY UPDATE; END IF;
   IF (v_kind='HOSPITAL' AND p_payload ?| ARRAY['service_area','service_capabilities'])
     OR (v_kind='AMBULANCE' AND p_payload ?| ARRAY['hospital_type','emergency_department','ambulance_service'])
     OR (p_payload ? 'hospital_type' AND coalesce(p_payload->>'hospital_type','') NOT IN ('','Public','Private','Other'))
     OR (p_payload ? 'emergency_department' AND jsonb_typeof(p_payload->'emergency_department') NOT IN ('boolean','null'))
     OR (p_payload ? 'ambulance_service' AND jsonb_typeof(p_payload->'ambulance_service') NOT IN ('boolean','null'))
     OR (p_payload ? 'service_area' AND (jsonb_typeof(p_payload->'service_area') NOT IN ('string','null') OR length(coalesce(p_payload->>'service_area',''))>250))
     OR (p_payload ? 'service_capabilities' AND (jsonb_typeof(p_payload->'service_capabilities') NOT IN ('string','null') OR length(coalesce(p_payload->>'service_capabilities',''))>250))
     OR (p_action='provider.edit' AND p_payload ? 'kind')
     OR (p_action='provider.create' AND p_payload ? 'expected_updated_at')
   THEN RAISE EXCEPTION 'Invalid subtype fields' USING ERRCODE='22023'; END IF;
  END IF;
 END IF;
 IF p_action='provider.create' THEN
  v_kind:=p_payload->>'kind';
  IF v_kind IS NULL OR v_kind NOT IN ('HOSPITAL','AMBULANCE') THEN RAISE EXCEPTION 'Invalid kind' USING ERRCODE='22023'; END IF;
  INSERT INTO public.service_providers(location_id,provider_type,name_en,name_bn,is_demo,is_published)
   VALUES(v_area,v_kind,'ABHOY DEMO '||v_name,CASE WHEN v_bn IS NULL THEN NULL ELSE 'DEMO '||v_bn END,true,false)
   RETURNING provider_id INTO v_id;
  IF v_kind='HOSPITAL' THEN INSERT INTO public.hospitals(provider_id,hospital_type,emergency_department,ambulance_service) VALUES(v_id,p_payload->>'hospital_type',(p_payload->>'emergency_department')::boolean,(p_payload->>'ambulance_service')::boolean);
  ELSE INSERT INTO public.ambulance_providers(provider_id,service_area,service_capabilities) VALUES(v_id,p_payload->>'service_area',coalesce(p_payload->>'service_capabilities','Synthetic development capabilities only')); END IF;
 ELSIF p_action IN ('provider.edit','provider.review','report.create') THEN
  SELECT * INTO v_target FROM public.service_providers WHERE provider_id=p_id AND is_demo AND NOT is_published FOR NO KEY UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Demo record not found' USING ERRCODE='P0002'; END IF;
  v_id:=p_id;
  IF p_payload ? 'expected_updated_at' AND (p_payload->>'expected_updated_at')::timestamptz IS DISTINCT FROM v_target.updated_at
   THEN RAISE EXCEPTION 'Stale record' USING ERRCODE='40001'; END IF;
  IF p_action='provider.edit' THEN
   IF v_target.verification_status='VERIFIED' THEN RAISE EXCEPTION 'Request reverification first' USING ERRCODE='23514'; END IF;
   UPDATE public.service_providers SET name_en='ABHOY DEMO '||v_name,
    name_bn=CASE WHEN v_bn IS NULL THEN NULL ELSE 'DEMO '||v_bn END,location_id=v_area WHERE provider_id=p_id;
   IF v_target.provider_type='HOSPITAL' AND p_payload ?| ARRAY['hospital_type','emergency_department','ambulance_service'] THEN
    UPDATE public.hospitals SET hospital_type=CASE WHEN p_payload?'hospital_type' THEN p_payload->>'hospital_type' ELSE hospital_type END,
     emergency_department=CASE WHEN p_payload?'emergency_department' THEN (p_payload->>'emergency_department')::boolean ELSE emergency_department END,
     ambulance_service=CASE WHEN p_payload?'ambulance_service' THEN (p_payload->>'ambulance_service')::boolean ELSE ambulance_service END WHERE provider_id=p_id;
   ELSIF v_target.provider_type='AMBULANCE' AND p_payload ?| ARRAY['service_area','service_capabilities'] THEN
    UPDATE public.ambulance_providers SET service_area=CASE WHEN p_payload?'service_area' THEN p_payload->>'service_area' ELSE service_area END,
     service_capabilities=CASE WHEN p_payload?'service_capabilities' THEN p_payload->>'service_capabilities' ELSE service_capabilities END WHERE provider_id=p_id;
   END IF;
  ELSIF p_action='provider.review' THEN
   v_state:=p_payload->>'state';
   IF v_state IS NULL OR v_state NOT IN ('VERIFIED','NEEDS_REVERIFICATION','PENDING_VERIFICATION')
    THEN RAISE EXCEPTION 'Invalid review status' USING ERRCODE='22023'; END IF;
   IF v_state=v_target.verification_status OR coalesce(p_payload->>'reason','DEMO_CHECK') NOT IN ('DEMO_CHECK','DEMO_CORRECTION','DEMO_RECHECK')
     OR (v_target.verification_status='VERIFIED' AND v_state<>'NEEDS_REVERIFICATION')
     THEN RAISE EXCEPTION 'Invalid review transition' USING ERRCODE='23514'; END IF;
   INSERT INTO public.verification_records(provider_id,verified_by,source_url,verification_notes,status)
    VALUES(p_id,p_actor,'https://example.invalid/abhoy-synthetic-evidence','Synthetic workflow only; not real verification: '||coalesce(p_payload->>'reason','DEMO_CHECK'),v_state);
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
REVOKE ALL ON FUNCTION admin_demo.execute(uuid,text,uuid,jsonb) FROM PUBLIC,abhoy_app,abhoy_demo_reader;
GRANT EXECUTE ON FUNCTION admin_demo.execute(uuid,text,uuid,jsonb) TO abhoy_demo_admin;
COMMIT;
