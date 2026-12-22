-- Etapa 55 (S1): as travas da loja (Situação, nota, de quem é) e dos fechamentos ("Recebida")
-- conferem quem está mudando. Rodando com o poder do banco, elas viam sempre o próprio banco e
-- deixavam passar; agora rodam como quem mudou.
alter function private.guard_store() security invoker;
alter function private.guard_commission() security invoker;
