-- Business Support and Security — PostgreSQL Schema
-- Compatible with PostgreSQL 15+ (Neon, Supabase, Railway, AWS RDS, Docker, PGlite)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'SUPER_ADMIN',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  number_label TEXT NOT NULL DEFAULT '01',
  category TEXT NOT NULL DEFAULT 'setup',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  authorities JSONB NOT NULL DEFAULT '[]'::jsonb,
  timeline_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  short_desc_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  full_desc_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  bullets_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  template TEXT NOT NULL DEFAULT 'landing',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  subtitle_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  hero_image TEXT DEFAULT '/images/hero-riyadh.jpg',
  cta_label_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  cta_href TEXT DEFAULT '/contact',
  sections_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Company Setup',
  cover_image TEXT DEFAULT '/images/hero-riyadh.jpg',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  excerpt_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL DEFAULT 'General',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  question_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  answer_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  company_or_country TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 5,
  avatar_url TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  quote_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  nationality TEXT DEFAULT '',
  service TEXT DEFAULT '',
  message TEXT DEFAULT '',
  source_page TEXT DEFAULT '/',
  utm_params JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'NEW',
  assigned_to TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_to TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL DEFAULT '',
  actor_name TEXT NOT NULL DEFAULT '',
  actor_email TEXT NOT NULL DEFAULT '',
  actor_role TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL DEFAULT '',
  entity_id TEXT DEFAULT '',
  details TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS chat_sessions (
  id TEXT PRIMARY KEY,
  visitor_ip TEXT NOT NULL DEFAULT '',
  visitor_token TEXT NOT NULL UNIQUE,
  lang TEXT NOT NULL DEFAULT 'en',
  selected_service TEXT DEFAULT '',
  visitor_name TEXT DEFAULT '',
  visitor_phone TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'OPEN',
  assigned_to TEXT DEFAULT '',
  assigned_name TEXT DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 0,
  rating_note TEXT DEFAULT '',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS rating INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS rating_note TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  sender_type TEXT NOT NULL,
  sender_name TEXT DEFAULT '',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_last ON chat_sessions(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at ASC);

CREATE TABLE IF NOT EXISTS fb_conversations (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL,
  page_name TEXT DEFAULT '',
  sender_psid TEXT NOT NULL,
  sender_name TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'OPEN',
  assigned_to TEXT DEFAULT '',
  assigned_name TEXT DEFAULT '',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(page_id, sender_psid)
);

CREATE TABLE IF NOT EXISTS fb_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  mid TEXT DEFAULT '',
  sender_type TEXT NOT NULL,
  sender_name TEXT DEFAULT '',
  message TEXT NOT NULL,
  attachment_type TEXT DEFAULT '',
  attachment_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE fb_messages ADD COLUMN IF NOT EXISTS attachment_type TEXT DEFAULT '';
ALTER TABLE fb_messages ADD COLUMN IF NOT EXISTS attachment_url TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_fb_conv_last ON fb_conversations(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_fb_msg_conv ON fb_messages(conversation_id, created_at ASC);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  nationality TEXT DEFAULT '',
  service TEXT NOT NULL,
  preferred_date TEXT NOT NULL,
  preferred_slot TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Riyadh (AST, UTC+3)',
  meeting_type TEXT NOT NULL DEFAULT 'WhatsApp Video / Call',
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PENDING',
  assigned_to TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE appointments ADD COLUMN IF NOT EXISTS assigned_to TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  url TEXT NOT NULL,
  alt_text TEXT DEFAULT '',
  folder TEXT DEFAULT 'general',
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_blobs (
  storage_key TEXT PRIMARY KEY,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS success_stories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  company_name TEXT DEFAULT '',
  sector TEXT DEFAULT 'Business Setup',
  location TEXT DEFAULT 'Riyadh, KSA',
  cover_image TEXT DEFAULT '',
  timeline TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  challenge_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  solution_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  outcome_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  metrics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'Leadership',
  photo_url TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  role_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  bio_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_order ON services(sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_posts_published ON posts(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(preferred_date ASC);
