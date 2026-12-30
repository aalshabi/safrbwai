-- جدول مشتركي مجلة سافر بوعي
-- الصقه في: Supabase → مشروعك → SQL Editor → New query → Run
-- مطبق على مشروع SafrBwai Magazine في 2026-12-31؛ تحقق من الحالة بعد أي تطبيق جديد.

-- citext لا text. السبب: الكود يُنزّل حروف النطاق فقط ويُبقي ما قبل @ كما كُتب.
-- مع text يصير Ali@x.com و ali@x.com صفّين لنفس الشخص: يصله العدد مرتين،
-- ورابط الإلغاء يحذف صفاً واحداً ويُبقي الآخر يصله البريد.
create extension if not exists citext;

create table public.magazine_subscribers (
  email          citext primary key,          -- on_conflict=email يعتمد على هذا المفتاح
  wants_magazine boolean not null default true,
  wants_news     boolean not null default false, -- النشرة غير مفعلة؛ لا اشتراك ضمني
  consented_at   timestamptz not null,        -- وقت الموافقة، إثباتاً أن الاشتراك بطلبه
  source         text not null,               -- الصفحة التي اشترك منها
  updated_at     timestamptz not null default now()
);

-- RLS مفعّل بلا أي policy: المفتاح العام (anon) في المتصفح لا يقرأ ولا يكتب
-- هنا إطلاقاً. الخادم وحده يصل، بمفتاح service_role.
alter table public.magazine_subscribers enable row level security;

-- تحقق بعد التشغيل:
--   select count(*) from public.magazine_subscribers;            -- يجب أن يعطي 0
--   select rowsecurity from pg_tables
--    where schemaname='public' and tablename='magazine_subscribers';  -- يجب t
--   select count(*) from pg_policies
--    where tablename='magazine_subscribers';                     -- يجب 0
