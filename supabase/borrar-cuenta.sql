-- Borrar la propia cuenta del Conversor (la persona solo puede borrar la suya)
create or replace function public.conversor_borrar_mi_cuenta()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Necesitas iniciar sesión.'; end if;
  if exists (select 1 from public.conversor_suscripciones where usuario = auth.uid() and estado in ('activa','prueba')) then
    raise exception 'Tienes una suscripción activa. Cancélala antes de borrar la cuenta.';
  end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.conversor_borrar_mi_cuenta() from public, anon;
grant execute on function public.conversor_borrar_mi_cuenta() to authenticated;
