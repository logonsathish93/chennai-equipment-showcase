CREATE TYPE public.app_role AS ENUM ('admin', 'editor');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE TABLE public.admin_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  claimed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  gallery TEXT[] NOT NULL DEFAULT '{}',
  features TEXT[] NOT NULL DEFAULT '{}',
  applications TEXT[] NOT NULL DEFAULT '{}',
  industries TEXT[] NOT NULL DEFAULT '{}',
  configurations TEXT[] NOT NULL DEFAULT '{}',
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_slugs TEXT[] NOT NULL DEFAULT '{}',
  meta_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.product_specifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  equipment_supplied TEXT NOT NULL DEFAULT '',
  application TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  images TEXT[] NOT NULL DEFAULT '{}',
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company_name TEXT NOT NULL DEFAULT '',
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  product_interest TEXT NOT NULL DEFAULT '',
  project_location TEXT NOT NULL DEFAULT '',
  required_capacity TEXT NOT NULL DEFAULT '',
  requirements TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed', 'spam')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX products_published_order_idx ON public.products (published, sort_order, created_at);
CREATE INDEX product_specifications_product_order_idx ON public.product_specifications (product_id, sort_order, created_at);
CREATE INDEX projects_published_order_idx ON public.projects (published, sort_order, created_at);
CREATE INDEX enquiries_created_idx ON public.enquiries (created_at DESC);
CREATE INDEX user_roles_user_idx ON public.user_roles (user_id, role);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER specifications_set_updated_at BEFORE UPDATE ON public.product_specifications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER projects_set_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER enquiries_set_updated_at BEFORE UPDATE ON public.enquiries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.claim_admin_invitation()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invited_email TEXT;
BEGIN
  IF (select auth.uid()) IS NULL THEN
    RETURN false;
  END IF;

  SELECT email INTO invited_email
  FROM public.admin_invitations
  WHERE lower(email) = lower(coalesce((select auth.jwt()) ->> 'email', ''))
    AND claimed_at IS NULL
  FOR UPDATE;

  IF invited_email IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES ((select auth.uid()), 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;

  UPDATE public.admin_invitations SET claimed_at = now() WHERE email = invited_email;
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.claim_admin_invitation() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_admin_invitation() TO authenticated, service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_specifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read their own roles and admins read all" ON public.user_roles FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins create roles" ON public.user_roles FOR INSERT TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update roles" ON public.user_roles FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete roles" ON public.user_roles FOR DELETE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins read invitations" ON public.admin_invitations FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins create invitations" ON public.admin_invitations FOR INSERT TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update invitations" ON public.admin_invitations FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete invitations" ON public.admin_invitations FOR DELETE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Public reads published products" ON public.products FOR SELECT TO anon USING (published = true);
CREATE POLICY "Signed in reads published or admin products" ON public.products FOR SELECT TO authenticated
USING (published = true OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins create products" ON public.products FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update products" ON public.products FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete products" ON public.products FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Public reads specifications for published products" ON public.product_specifications FOR SELECT TO anon
USING (EXISTS (SELECT 1 FROM public.products WHERE products.id = product_id AND products.published = true));
CREATE POLICY "Signed in reads available specifications" ON public.product_specifications FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR EXISTS (SELECT 1 FROM public.products WHERE products.id = product_id AND products.published = true));
CREATE POLICY "Admins create specifications" ON public.product_specifications FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update specifications" ON public.product_specifications FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete specifications" ON public.product_specifications FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Public reads published projects" ON public.projects FOR SELECT TO anon USING (published = true);
CREATE POLICY "Signed in reads published or admin projects" ON public.projects FOR SELECT TO authenticated
USING (published = true OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins create projects" ON public.projects FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update projects" ON public.projects FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete projects" ON public.projects FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins read enquiries" ON public.enquiries FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update enquiries" ON public.enquiries FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Public reads website images" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'website-assets');
CREATE POLICY "Signed in reads website images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'website-assets');
CREATE POLICY "Admins upload website images" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'website-assets' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update website images" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'website-assets' AND (select public.has_role((select auth.uid()), 'admin')))
WITH CHECK (bucket_id = 'website-assets' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete website images" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'website-assets' AND (select public.has_role((select auth.uid()), 'admin')));