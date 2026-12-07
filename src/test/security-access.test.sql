-- Live database regression checks. Run through the read-only database query tool.
-- Each assertion fails with division by zero if access becomes too broad.
SELECT 'Public settings are restricted to the website configuration' AS rule,
  1 / CASE WHEN EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'site_settings'
      AND policyname = 'Public settings' AND cmd = 'SELECT'
      AND qual = '(id = 1)'
      AND roles = ARRAY['anon', 'authenticated']::name[]
  ) THEN 1 ELSE 0 END AS passed
UNION ALL
SELECT 'Private site image reads require an administrator',
  1 / CASE WHEN EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'Admins read site media' AND cmd = 'SELECT'
      AND roles = ARRAY['authenticated']::name[]
      AND qual LIKE '%bucket_id = ''site-media''%'
      AND qual LIKE '%has_role(auth.uid(), ''admin''%'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND cmd IN ('SELECT', 'ALL')
      AND (qual LIKE '%site-media%' OR qual = 'true')
      AND (roles && ARRAY['public', 'anon']::name[] OR qual NOT LIKE '%has_role(auth.uid(), ''admin''%')
  ) THEN 1 ELSE 0 END;