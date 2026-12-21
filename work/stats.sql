begin;
create table mimi_private.week_tokens(
 week_start date not null, token uuid not null, seen timestamptz not null,
 primary key(week_start,token)
);
create table mimi_private.totals(
 day date primary key, visits bigint not null, players bigint not null, new_in_week bigint not null
);
create table mimi_private.starts(
 day date not null, game integer not null check(game between 1 and 41), plays bigint not null,
 primary key(day,game)
);
alter table mimi_private.week_tokens enable row level security;
alter table mimi_private.totals enable row level security;
alter table mimi_private.starts enable row level security;
revoke all on all tables in schema mimi_private from public,anon,authenticated;

-- A game start carries no browser token. Only aggregate counters are retained.
create function mimi_private.bump(player uuid, game_id integer)
returns void language plpgsql security definer set search_path='' as $$
declare
 d date := (now() at time zone 'Europe/Istanbul')::date;
 w date := date_trunc('week',d::timestamp)::date;
 prior timestamptz;
 dv int; dp int; dw int;
begin
 if game_id between 1 and 41 and player is null then
  insert into mimi_private.starts as s values(d,game_id,1)
  on conflict(day,game) do update set plays=s.plays+1;
 elsif player is not null and game_id is null then
  insert into mimi_private.week_tokens values(w,player,now()) on conflict do nothing;
  if found then
   dv:=1; dp:=1; dw:=1;
  else
   select seen into prior from mimi_private.week_tokens where week_start=w and token=player for update;
   if prior>=now() then return; end if;
   dv:=(prior<=now()-interval '30 minutes')::int;
   dp:=((prior at time zone 'Europe/Istanbul')::date<d)::int;
   dw:=0;
   update mimi_private.week_tokens set seen=now() where week_start=w and token=player;
  end if;
  if dv+dp+dw>0 then
   insert into mimi_private.totals as t values(d,dv,dp,dw)
   on conflict(day) do update set visits=t.visits+dv, players=t.players+dp, new_in_week=t.new_in_week+dw;
  end if;
 end if;
end $$;
create function public.mimi_stat(player uuid,game_id integer)
returns void language sql security invoker set search_path='' as $$
 select mimi_private.bump(player,game_id);
$$;
revoke all on function mimi_private.bump(uuid,integer),public.mimi_stat(uuid,integer) from public,anon,authenticated;
grant execute on function mimi_private.bump(uuid,integer),public.mimi_stat(uuid,integer) to anon;
select cron.schedule('mimi-week-expire','5 21 * * 0',
 $$delete from mimi_private.week_tokens where week_start<date_trunc('week',now() at time zone 'Europe/Istanbul')::date$$);

create view mimi_private.ozet with(security_invoker=true) as
with clock as (select (now() at time zone 'Europe/Istanbul')::date as today)
select (select aktif from mimi_private.aktif_oyuncular) as aktif,
 coalesce(sum(players) filter(where day=today),0) as bugun_oyuncu,
 coalesce(sum(new_in_week) filter(where day>=date_trunc('week',today::timestamp)::date),0) as bu_hafta_oyuncu,
 coalesce(sum(visits),0) as toplam_giris,
 (select coalesce(sum(plays),0) from mimi_private.starts) as toplam_oyun
from mimi_private.totals cross join clock;
create view mimi_private.gunluk with(security_invoker=true) as
 select day as tarih,players as oyuncu,visits as giris from mimi_private.totals order by day desc;
create view mimi_private.haftalik with(security_invoker=true) as
 select date_trunc('week',day::timestamp)::date as pazartesi,sum(new_in_week) as oyuncu,sum(visits) as giris
 from mimi_private.totals group by 1 order by 1 desc;
create view mimi_private.populer_oyunlar with(security_invoker=true) as
with names as (select * from unnest(array['Çilek Yağmuru','Bulut Macerası','Serbest Düşüş','Nilüfer Zıplaması','Roket Rakun','Bulut Sörfü','Kaykaycı Rakun','Orman Koşusu','Minik Araba','Yuvarlanan Rakun','Meyve Dilimleme','Balon Partisi','Minik Balık','Renk Eşleştirme','Üzgün Rakunu Bul','Rakun Hafızası','Melodi Hafızası','Saklambaç','Kalp Patlatma','Yıldız Patlatma','Tatlı Eşleştirme','Kurabiye Bağlama','Hediye Kulesi','Şeker Tuğlaları','Donut Bulmacası','Uykucu Hayvanlar','Kayan Rakunlar','Rakun Basketbolu','Minik Futbol','Plaj Voleybolu','Mini Bilardo','Pasta Atölyesi','Rakun Dansı','Müzik Odası','Çiçek Atölyesi','Fotoğraf Stüdyosu','Kalp Yakalama','Çilek Toplama','Balon Zinciri','Mimi Blokları','Ay Postası']::text[]) with ordinality as t(oyun,id)),
clock as (select (now() at time zone 'Europe/Istanbul')::date as today)
select oyun,coalesce(sum(plays),0) as toplam,
 coalesce(sum(plays) filter(where day=today),0) as bugun,
 coalesce(sum(plays) filter(where day>=date_trunc('week',today::timestamp)::date),0) as bu_hafta
from names cross join clock left join mimi_private.starts on game=id group by oyun order by toplam desc,oyun;
revoke all on all tables in schema mimi_private from public,anon,authenticated;
commit;
