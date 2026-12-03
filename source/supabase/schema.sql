create table if not exists public.expense_records (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('transactions', 'categories', 'budgets', 'goals', 'profile')),
  id text not null,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);

create index if not exists expense_records_user_kind_created
  on public.expense_records (user_id, kind, created_at);

create unique index if not exists expense_categories_unique_name
  on public.expense_records (user_id, (lower(data ->> 'name')), (data ->> 'type'))
  where kind = 'categories';

create unique index if not exists expense_budgets_unique_month
  on public.expense_records (user_id, (data ->> 'month'))
  where kind = 'budgets';

alter table public.expense_records enable row level security;
revoke all on public.expense_records from anon, authenticated;
grant all on public.expense_records to service_role;

create or replace function public.mark_budget_alerts(
  p_user_id uuid,
  p_record_id text,
  p_reached integer[]
)
returns integer[]
language plpgsql
security definer
set search_path = public
as $$
declare
  current_record public.expense_records%rowtype;
  previous_thresholds integer[];
  newly_reached integer[];
  combined_thresholds integer[];
begin
  select *
    into current_record
    from public.expense_records
   where user_id = p_user_id
     and kind = 'budgets'
     and id = p_record_id
   for update;

  if not found then
    return array[]::integer[];
  end if;

  select coalesce(array_agg(value::integer), array[]::integer[])
    into previous_thresholds
    from jsonb_array_elements_text(
      coalesce(current_record.data -> 'alertedThresholds', '[]'::jsonb)
    ) as thresholds(value);

  select coalesce(array_agg(reached.value), array[]::integer[])
    into newly_reached
    from unnest(coalesce(p_reached, array[]::integer[])) as reached(value)
   where not (reached.value = any(previous_thresholds));

  if cardinality(newly_reached) > 0 then
    select array_agg(value order by value)
      into combined_thresholds
      from (
        select distinct unnest(previous_thresholds || newly_reached) as value
      ) as thresholds;

    update public.expense_records
       set data = jsonb_set(data, '{alertedThresholds}', to_jsonb(combined_thresholds), true),
           updated_at = now()
     where user_id = p_user_id
       and kind = 'budgets'
       and id = p_record_id;
  end if;

  return newly_reached;
end;
$$;

revoke all on function public.mark_budget_alerts(uuid, text, integer[]) from public, anon, authenticated;
grant execute on function public.mark_budget_alerts(uuid, text, integer[]) to service_role;
