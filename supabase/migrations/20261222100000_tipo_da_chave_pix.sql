-- Pedido do dono (22/12/2026): o tipo da chave Pix da Zupt (CPF, CNPJ, celular, e-mail ou chave
-- aleatória), escolhido nas Configurações do Painel da Zupt. A loja vê o tipo junto da chave e
-- copia a chave no formato que o banco dela lê. Só ganha uma coluna; nada é apagado.
-- Vazio ('') é uma chave salva antes: o app descobre o tipo pelo jeito da chave.
alter table public.owner_settings
  add column pix_type text not null default ''
  check (pix_type in ('', 'cpf', 'cnpj', 'celular', 'email', 'aleatoria'));
