ALTER TABLE public.testimonials ADD COLUMN is_sample boolean NOT NULL DEFAULT false;
ALTER TABLE public.testimonials ADD CONSTRAINT testimonials_sample_never_live CHECK (NOT (is_sample AND (is_published OR permission_confirmed)));
DROP POLICY IF EXISTS "Public permitted testimonials" ON public.testimonials;
CREATE POLICY "Public permitted testimonials" ON public.testimonials FOR SELECT TO anon, authenticated
  USING (is_published = true AND permission_confirmed = true AND is_sample = false);
COMMENT ON COLUMN public.testimonials.is_sample IS 'Layout-preview sample text, never a real review; cannot be published.';