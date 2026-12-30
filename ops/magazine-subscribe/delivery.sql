-- Run after table.sql, in the same Supabase project. Server-only delivery state.
-- A subscriber's delivery history is removed with their address on unsubscribe.
create table if not exists public.magazine_deliveries (
  issue_slug text not null,
  email citext not null references public.magazine_subscribers(email) on delete cascade,
  status text not null check (status in ('sending', 'sent', 'retryable', 'uncertain')),
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  provider_message_id text,
  primary key (issue_slug, email)
);
alter table public.magazine_deliveries enable row level security;

-- Claim at most 50 recipients atomically. Only a definite 429 can be retried
-- automatically; an unknown provider outcome needs manual reconciliation.
create or replace function public.claim_magazine_deliveries(
  p_issue_slug text, p_published_at timestamptz, p_limit integer
) returns table(email citext)
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_issue_slug is null or p_issue_slug = '' or p_published_at is null
     or p_limit is null or p_limit < 1 or p_limit > 50 then
    raise exception 'invalid delivery claim';
  end if;
  return query
  with eligible as (
    select s.email from public.magazine_subscribers s
    left join public.magazine_deliveries d
      on d.email = s.email and d.issue_slug = p_issue_slug
    where s.wants_magazine and s.consented_at <= p_published_at
      and (d.email is null or d.status = 'retryable')
    order by s.consented_at, s.email
    limit p_limit for update of s skip locked
  ), claimed as (
    insert into public.magazine_deliveries (issue_slug, email, status)
    select p_issue_slug, eligible.email, 'sending' from eligible
    on conflict on constraint magazine_deliveries_pkey do update
      set status = 'sending', claimed_at = now()
      where public.magazine_deliveries.status = 'retryable'
    returning public.magazine_deliveries.email
  ) select claimed.email from claimed;
end;
$$;

revoke all on function public.claim_magazine_deliveries(text, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.claim_magazine_deliveries(text, timestamptz, integer) to service_role;
