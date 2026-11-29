-- =========================================================
-- Harden favorites and visits Row Level Security
-- =========================================================

-- 1. Users can favorite only published crawls.

DROP POLICY IF EXISTS "Users can create their own favorites"
ON public.favorites;

CREATE POLICY "Users can create their own favorites"
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.crawls AS c
        WHERE c.id = favorites.crawl_id
          AND c.is_published = true
    )
);

-- 2. Users can record visits only for cafés that are
--    stops on published crawls.

DROP POLICY IF EXISTS "Users can create their own visits"
ON public.visits;

CREATE POLICY "Users can create their own visits"
ON public.visits
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.crawl_stops AS cs
        INNER JOIN public.crawls AS c
            ON c.id = cs.crawl_id
        WHERE cs.crawl_id = visits.crawl_id
          AND cs.cafe_id = visits.cafe_id
          AND c.is_published = true
    )
);