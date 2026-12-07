-- Live content regression check. Run through the read-only database query tool.
-- Fails if the user-confirmed founder is absent, unpublished or no longer first.
SELECT 'Abdulsalam is the published founder and appears first' AS rule,
  1 / CASE WHEN EXISTS (
    SELECT 1 FROM public.team_members
    WHERE name = 'Abdulsalam'
      AND title = 'Founder & Managing Director'
      AND is_published = true
      AND sort_order = 0
      AND photo_url IS NOT NULL
  ) AND NOT EXISTS (
    SELECT 1 FROM public.team_members
    WHERE is_published = true AND sort_order < 0
  ) THEN 1 ELSE 0 END AS passed;