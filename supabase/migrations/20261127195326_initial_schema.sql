
-- =========================================================
-- Cafe Matcha and Coffee Crawl
-- Initial database schema
-- Based on TRD v1.0
-- =========================================================

-- 1. USERS
-- Profiles are linked to Supabase Auth accounts.

CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    role TEXT NOT NULL DEFAULT 'student'
        CHECK (role IN ('student', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically create a profile when a user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.users (id, email)
    VALUES (NEW.id, NEW.email)
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- Prevent application users from changing their own role.
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role
       AND auth.uid() IS NOT NULL
       AND auth.role() IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Role changes require an authorized operator';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER prevent_user_role_escalation
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.prevent_role_escalation();


-- 2. ADMIN HELPER FUNCTION

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
SET row_security = off
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.users
        WHERE id = auth.uid()
          AND role = 'admin'
    );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;


-- 3. CAFES

CREATE TABLE public.cafes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    price_range TEXT
        CHECK (price_range IN ('$', '$$', '$$$')),
    serves_matcha BOOLEAN NOT NULL DEFAULT FALSE,
    serves_coffee BOOLEAN NOT NULL DEFAULT FALSE,
    hours JSONB,
    image_url TEXT
);

CREATE INDEX idx_cafes_serves
ON public.cafes (serves_matcha, serves_coffee);

CREATE INDEX idx_cafes_price_range
ON public.cafes (price_range);


-- 4. CRAWLS

CREATE TABLE public.crawls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    tag TEXT CHECK (tag IN ('matcha', 'coffee', 'mixed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 5. CRAWL STOPS

CREATE TABLE public.crawl_stops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    crawl_id UUID NOT NULL
        REFERENCES public.crawls(id) ON DELETE CASCADE,
    cafe_id UUID NOT NULL
        REFERENCES public.cafes(id) ON DELETE RESTRICT,
    stop_order INTEGER NOT NULL,
    note TEXT,
    walk_minutes_from_prev INTEGER
        CHECK (walk_minutes_from_prev >= 0),

    CONSTRAINT unique_crawl_stop_order
        UNIQUE (crawl_id, stop_order)
);

CREATE INDEX idx_crawl_stops_crawl_id
ON public.crawl_stops (crawl_id);


-- 6. FAVORITES

CREATE TABLE public.favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,
    crawl_id UUID NOT NULL
        REFERENCES public.crawls(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_user_favorite
        UNIQUE (user_id, crawl_id)
);


-- 7. VISITS

CREATE TABLE public.visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,
    crawl_id UUID NOT NULL
        REFERENCES public.crawls(id) ON DELETE CASCADE,
    cafe_id UUID NOT NULL
        REFERENCES public.cafes(id) ON DELETE RESTRICT,
    visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_user_crawl_cafe_visit
        UNIQUE (user_id, crawl_id, cafe_id)
);


-- 8. AUDIT LOG

CREATE TABLE public.audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    target_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_created_at
ON public.audit_log (created_at);

CREATE INDEX idx_audit_log_user_id
ON public.audit_log (user_id);


-- 9. AUDIT LOGGING FUNCTION

CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    actor_id UUID;
    affected_id UUID;
    event_action TEXT;
BEGIN
    actor_id := auth.uid();

    IF TG_OP = 'DELETE' THEN
        affected_id := OLD.id;
        event_action := TG_TABLE_NAME || '_deleted';
    ELSIF TG_OP = 'INSERT' THEN
        affected_id := NEW.id;
        event_action := TG_TABLE_NAME || '_created';
    ELSE
    affected_id := NEW.id;

    IF TG_TABLE_NAME = 'crawls' THEN
        IF OLD.is_published = FALSE
           AND NEW.is_published = TRUE THEN
            event_action := 'crawl_published';

        ELSIF OLD.is_published = TRUE
           AND NEW.is_published = FALSE THEN
            event_action := 'crawl_unpublished';

        ELSE
            event_action := TG_TABLE_NAME || '_updated';
        END IF;
    ELSE
        event_action := TG_TABLE_NAME || '_updated';
    END IF;
END IF;
    INSERT INTO public.audit_log (user_id, action, target_id)
    VALUES (actor_id, event_action, affected_id);

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER audit_crawls
AFTER INSERT OR UPDATE OR DELETE ON public.crawls
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_favorites
AFTER INSERT OR UPDATE OR DELETE ON public.favorites
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_visits
AFTER INSERT OR UPDATE OR DELETE ON public.visits
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();


-- 10. ENABLE ROW LEVEL SECURITY ON EVERY TABLE

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crawls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crawl_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;


-- 11. USERS POLICIES

CREATE POLICY "Users can read their own profile"
ON public.users
FOR SELECT
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
ON public.users
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());
-- Users may update only their display name.
REVOKE UPDATE ON public.users FROM authenticated;
GRANT UPDATE (display_name) ON public.users TO authenticated;

-- 12. CAFES POLICIES

CREATE POLICY "Public can read cafes"
ON public.cafes
FOR SELECT
TO anon, authenticated
USING (TRUE);

CREATE POLICY "Admins can insert cafes"
ON public.cafes
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update cafes"
ON public.cafes
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete cafes"
ON public.cafes
FOR DELETE
TO authenticated
USING (public.is_admin());


-- 13. CRAWLS POLICIES

CREATE POLICY "Public can read published crawls"
ON public.crawls
FOR SELECT
TO anon, authenticated
USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "Admins can create their own crawls"
ON public.crawls
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_admin()
    AND created_by = auth.uid()
);

CREATE POLICY "Admins can update their own crawls"
ON public.crawls
FOR UPDATE
TO authenticated
USING (
    public.is_admin()
    AND created_by = auth.uid()
)
WITH CHECK (
    public.is_admin()
    AND created_by = auth.uid()
);

CREATE POLICY "Admins can delete their own crawls"
ON public.crawls
FOR DELETE
TO authenticated
USING (
    public.is_admin()
    AND created_by = auth.uid()
);


-- 14. CRAWL STOPS POLICIES

CREATE POLICY "Public can read stops of published crawls"
ON public.crawl_stops
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.crawls
        WHERE crawls.id = crawl_stops.crawl_id
          AND (
              crawls.is_published = TRUE
              OR (
                  public.is_admin()
                  AND crawls.created_by = auth.uid()
              )
          )
    )
);

CREATE POLICY "Admins can create stops in their crawls"
ON public.crawl_stops
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_admin()
    AND EXISTS (
        SELECT 1
        FROM public.crawls
        WHERE crawls.id = crawl_stops.crawl_id
          AND crawls.created_by = auth.uid()
    )
);

CREATE POLICY "Admins can update stops in their crawls"
ON public.crawl_stops
FOR UPDATE
TO authenticated
USING (
    public.is_admin()
    AND EXISTS (
        SELECT 1
        FROM public.crawls
        WHERE crawls.id = crawl_stops.crawl_id
          AND crawls.created_by = auth.uid()
    )
)
WITH CHECK (
    public.is_admin()
    AND EXISTS (
        SELECT 1
        FROM public.crawls
        WHERE crawls.id = crawl_stops.crawl_id
          AND crawls.created_by = auth.uid()
    )
);

CREATE POLICY "Admins can delete stops in their crawls"
ON public.crawl_stops
FOR DELETE
TO authenticated
USING (
    public.is_admin()
    AND EXISTS (
        SELECT 1
        FROM public.crawls
        WHERE crawls.id = crawl_stops.crawl_id
          AND crawls.created_by = auth.uid()
    )
);


-- 15. FAVORITES POLICIES

CREATE POLICY "Users can read their own favorites"
ON public.favorites
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own favorites"
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own favorites"
ON public.favorites
FOR DELETE
TO authenticated
USING (user_id = auth.uid());


-- 16. VISITS POLICIES

CREATE POLICY "Users can read their own visits"
ON public.visits
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own visits"
ON public.visits
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own visits"
ON public.visits
FOR DELETE
TO authenticated
USING (user_id = auth.uid());


-- 17. AUDIT LOG POLICIES

CREATE POLICY "Admins can read audit logs"
ON public.audit_log
FOR SELECT
TO authenticated
USING (public.is_admin());

-- No direct insert/update/delete policies for application users.
-- Audit rows are created by the SECURITY DEFINER trigger function.
