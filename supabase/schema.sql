-- ====================================================================
-- KaiRose Luxury Interior Studio - Complete Supabase Schema
-- Run this in your Supabase SQL Editor to initialize all tables & storage
-- ====================================================================

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS public.admins (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.admins (email) VALUES
  ('admin@kairosegroup.com'),
  ('info@kairosegroup.com'),
  ('123@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- 2. Admin OTPs Table
CREATE TABLE IF NOT EXISTS public.admin_otps (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  otp TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Admin Action Logs
CREATE TABLE IF NOT EXISTS public.action_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_email TEXT,
  action_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Global Site Settings (Phone, Email, WhatsApp, Address, Hours, Socials)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  phone TEXT NOT NULL DEFAULT '+971 54 400 9289',
  phone_mobile TEXT NOT NULL DEFAULT '+971 54 400 9289',
  email TEXT NOT NULL DEFAULT 'info@kairosegroup.com',
  secondary_email TEXT NOT NULL DEFAULT 'kairoseinterior@gmail.com',
  whatsapp_number TEXT NOT NULL DEFAULT '+971 54 400 9289',
  whatsapp_message TEXT NOT NULL DEFAULT 'Hello KaiRose, I would like to inquire about a private consultation',
  address TEXT NOT NULL DEFAULT '112, Makateb Building, Port Saeed, PO Box 98845, Deira, Dubai, UAE',
  hours TEXT NOT NULL DEFAULT 'By Appointment Only',
  website_display TEXT NOT NULL DEFAULT 'www.kairosegroup.com',
  website_url TEXT NOT NULL DEFAULT 'https://www.kairosegroup.com',
  instagram TEXT NOT NULL DEFAULT 'https://instagram.com',
  linkedin TEXT NOT NULL DEFAULT 'https://linkedin.com',
  pinterest TEXT NOT NULL DEFAULT 'https://pinterest.com',
  legal_name TEXT NOT NULL DEFAULT 'KAIROSE INTERIOR DESIGN AND TECHNICAL SERVICES LLC',
  brand_tagline TEXT NOT NULL DEFAULT 'Redefining Luxury Interiors.',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.site_settings (id) VALUES ('global') ON CONFLICT (id) DO NOTHING;

-- 5. Homepage Hero Content
CREATE TABLE IF NOT EXISTS public.homepage_hero (
  id TEXT PRIMARY KEY DEFAULT 'main',
  brand_title TEXT NOT NULL DEFAULT 'KAIROSE',
  brand_tagline TEXT NOT NULL DEFAULT 'INTERIOR DESIGN STUDIO FOR TIMELESS SPACES',
  headline TEXT NOT NULL DEFAULT 'Redefining Luxury Interiors.',
  description TEXT NOT NULL DEFAULT 'Bespoke spaces shaped around your lifestyle, bringing together considered materials, purposeful details and timeless design.',
  cta_text TEXT NOT NULL DEFAULT 'Book A Consultation',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Services
CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Architecture',
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  badge TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Popular Designs (Portfolio items)
CREATE TABLE IF NOT EXISTS public.popular_designs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Living', 'Kitchen', 'Bedroom', 'Wardrobe', 'Dining')),
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  cta_text TEXT DEFAULT 'Make it Yours',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_role TEXT NOT NULL,
  quote TEXT NOT NULL,
  video_thumbnail TEXT NOT NULL,
  video_url TEXT,
  cta_text TEXT DEFAULT 'Begin Your Journey',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. FAQs
CREATE TABLE IF NOT EXISTS public.faqs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Media Gallery (Supabase Storage Uploads)
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id BIGSERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT DEFAULT '',
  category TEXT DEFAULT 'Portfolio',
  description TEXT DEFAULT '',
  filename TEXT NOT NULL,
  aspect_ratio DECIMAL(6, 3) DEFAULT 1.500,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. Consultation Inquiries (Lead Capture)
CREATE TABLE IF NOT EXISTS public.consultation_inquiries (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  property_type TEXT DEFAULT 'Dubai Villa',
  location TEXT DEFAULT 'Dubai',
  topic TEXT DEFAULT 'General Consultation',
  notes TEXT DEFAULT '',
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'scheduled', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Newsletter Subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. Full Website CMS Sections (Hero, Services, Designs, Testimonials, Why KaiRose, Approach, FAQ, Footer)
CREATE TABLE IF NOT EXISTS public.website_cms (
  section_key TEXT PRIMARY KEY,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_by TEXT DEFAULT 'admin@kairosegroup.com'
);

-- ====================================================================
-- Row Level Security (RLS)
-- ====================================================================
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_hero ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.popular_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_cms ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for Storefront Content
DO $$ BEGIN
  CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read homepage_hero" ON public.homepage_hero FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read services" ON public.services FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read popular_designs" ON public.popular_designs FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read testimonials" ON public.testimonials FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read faqs" ON public.faqs FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read gallery_images" ON public.gallery_images FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public read website_cms" ON public.website_cms FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.site_settings, public.homepage_hero, public.services, public.popular_designs, public.testimonials, public.faqs, public.gallery_images, public.website_cms TO anon, authenticated;

-- Public Insert Policies for Lead Forms
DO $$ BEGIN
  CREATE POLICY "Public insert consultation_inquiries" ON public.consultation_inquiries FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Public insert newsletter_subscribers" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ====================================================================
-- Supabase Storage Bucket ('kairose-media')
-- ====================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('kairose-media', 'kairose-media', true)
ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  CREATE POLICY "Public read kairose-media" ON storage.objects FOR SELECT USING (bucket_id = 'kairose-media');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
