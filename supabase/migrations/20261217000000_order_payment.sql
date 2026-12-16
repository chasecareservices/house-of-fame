-- Marks an order as paid after Paystack confirms it, and reduces stock,
-- in one transaction. Safe to call more than once for the same payment
-- (the webhook and the success page can both confirm it): only the first
-- call changes anything and reports newly_paid = true.

create or replace function public.mark_order_paid(
  p_reference text,
  p_amount integer,
  p_currency text,
  p_channel text,
  p_paid_at timestamptz
)
returns table (order_id uuid, newly_paid boolean, problem text)
language plpgsql
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_short text;
begin
  select * into v_order from public.orders o where o.reference = p_reference for update;
  if not found then
    return query select null::uuid, false, 'order not found';
    return;
  end if;

  if v_order.status <> 'pending' and v_order.status <> 'failed' then
    -- Already paid (or shipped etc.): nothing to do.
    return query select v_order.id, false, null::text;
    return;
  end if;

  if p_amount <> v_order.total or upper(p_currency) <> upper(v_order.currency) then
    update public.orders o
       set status = 'failed',
           admin_notes = trim(o.admin_notes || E'\nPayment amount did not match the order total ('
             || p_amount || ' ' || p_currency || ' paid, ' || v_order.total || ' ' || v_order.currency || ' due). Check Paystack.')
     where o.id = v_order.id;
    return query select v_order.id, false, 'amount mismatch';
    return;
  end if;

  -- Note any items that no longer have enough stock (sold elsewhere meanwhile).
  select string_agg(oi.product_name || ' ' || oi.size || ' ' || oi.colour
                    || ' (ordered ' || oi.quantity || ', in stock ' || coalesce(v.stock_qty, 0) || ')', '; ')
    into v_short
    from public.order_items oi
    left join public.product_variants v on v.id = oi.variant_id
   where oi.order_id = v_order.id
     and (v.id is null or v.stock_qty < oi.quantity);

  update public.product_variants v
     set stock_qty = greatest(0, v.stock_qty - oi.quantity)
    from public.order_items oi
   where oi.order_id = v_order.id
     and oi.variant_id = v.id;

  update public.orders o
     set status = 'paid',
         payment_channel = p_channel,
         paid_at = coalesce(p_paid_at, now()),
         admin_notes = case
           when v_short is null then o.admin_notes
           else trim(o.admin_notes || E'\nNot enough stock when paid: ' || v_short)
         end
   where o.id = v_order.id;

  return query select v_order.id, true, v_short;
end;
$$;

-- Only the server (secret key) may call it.
revoke execute on function public.mark_order_paid(text, integer, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.mark_order_paid(text, integer, text, text, timestamptz) to service_role;
