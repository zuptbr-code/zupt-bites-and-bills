-- Só para a conferência local: as funções do pg_net guardam o pedido em vez de mandar.
create schema if not exists net;
create table net.pedidos (id bigserial primary key, url text, body jsonb, headers jsonb);
create function net.http_get(url text, params jsonb default '{}', headers jsonb default '{}',
  timeout_milliseconds integer default 5000) returns bigint language sql as $$
  insert into net.pedidos (url, headers) values (url, headers) returning id
$$;
create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
  headers jsonb default '{"Content-Type": "application/json"}', timeout_milliseconds integer default 5000)
  returns bigint language sql as $$
  insert into net.pedidos (url, body, headers) values (url, body, headers) returning id
$$;
grant all on net.pedidos to postgres;
grant usage, select on sequence net.pedidos_id_seq to postgres;
