ALTER POLICY "Public settings" ON public.site_settings USING (id = 1);
DROP POLICY "Anyone reads site media" ON storage.objects;
CREATE POLICY "Admins read site media" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
