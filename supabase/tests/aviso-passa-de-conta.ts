// Ajuste dos avisos (o dono aprovou em 02/01/2027: "Pode fazer o ajuste dos avisos sim"): teste no
// banco de TESTE pelo mesmo caminho do app, com as contas de exemplo. O celular passa para a conta
// que está usando o app nele: a Marina guarda um celular na área da loja, a conta da loja guarda o
// mesmo celular como o Painel da loja faz (src/lib/push.ts, turnOnPush) e não recebe mais "não
// permitido"; depois o celular volta para a Marina, e o Sair tira só a linha de quem saiu.
// O celular do teste é de mentira e sai do banco no fim. Nenhum aviso sai.
// Rodar: bun supabase/tests/aviso-passa-de-conta.ts (a resposta é a lista dos testes).
import { randomBytes } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

import { BANCO_DE_TESTE } from "../../src/lib/bancos";

const URL = `https://${BANCO_DE_TESTE.project}.supabase.co`;
const KEY = BANCO_DE_TESTE.publishableKey;
// As contas de exemplo do banco de teste (docs/fonte-da-verdade.md).
const SENHA = "123456";

const resultados: { teste: string; ok: boolean; detalhe: string }[] = [];
function confere(teste: string, ok: boolean, detalhe: unknown = "") {
  resultados.push({
    teste,
    ok,
    detalhe: typeof detalhe === "string" ? detalhe : JSON.stringify(detalhe),
  });
}

async function entrar(email: string) {
  const client = createClient(URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password: SENHA });
  if (error || !data.session) throw new Error(`Não entrou com ${email}: ${error?.message}`);
  return client;
}

type Conta = Awaited<ReturnType<typeof entrar>>;

const CELULAR = `https://exemplo.invalid/zupt-teste-${randomBytes(6).toString("hex")}`;

/** Como o app guarda o celular: uma linha por celular e por área. */
function guardar(conta: Conta, area: string) {
  const row = {
    endpoint: CELULAR,
    area,
    keys: {
      p256dh: randomBytes(8).toString("base64url"),
      auth: randomBytes(8).toString("base64url"),
    },
  };
  return conta.from("push_subscriptions").upsert(row, { onConflict: "endpoint,area" });
}

/** Como o app lê se o aviso está ligado neste celular (readPushState). */
async function ligado(conta: Conta, area: string) {
  const { data, error } = await conta
    .from("push_subscriptions")
    .select("endpoint")
    .eq("endpoint", CELULAR)
    .eq("area", area)
    .maybeSingle();
  return error ? `erro: ${error.message}` : Boolean(data);
}

/** Como o app desliga o aviso deste celular (turnOffPush, usado também no Sair). */
function desligar(conta: Conta, area: string) {
  return conta.from("push_subscriptions").delete().eq("endpoint", CELULAR).eq("area", area);
}

const marina = await entrar("marina@exemplo.com");
const loja = await entrar("loja@exemplo.com");

try {
  const primeira = await guardar(marina, "loja");
  const cliente = await guardar(marina, "cliente");
  confere(
    "Marina guarda o celular nas áreas da loja e do cliente",
    !primeira.error && !cliente.error,
    [primeira.error?.message, cliente.error?.message],
  );

  const daLoja = await guardar(loja, "loja");
  confere(
    "a loja guarda o mesmo celular, sem erro (antes: não permitido)",
    !daLoja.error,
    daLoja.error?.message ?? "",
  );
  confere("o aviso da loja fica ligado para a loja", (await ligado(loja, "loja")) === true);
  confere(
    "para a Marina, o aviso da loja fica desligado",
    (await ligado(marina, "loja")) === false,
  );
  confere(
    "o aviso de cliente da Marina continua ligado",
    (await ligado(marina, "cliente")) === true,
  );

  const deNovo = await guardar(loja, "loja");
  confere("a loja guarda de novo, sem erro", !deNovo.error, deNovo.error?.message ?? "");

  const volta = await guardar(marina, "loja");
  confere(
    "a Marina usa o app no celular de novo: sem erro",
    !volta.error,
    volta.error?.message ?? "",
  );
  confere("o aviso da loja volta para a Marina", (await ligado(marina, "loja")) === true);
  confere("para a loja, o aviso fica desligado", (await ligado(loja, "loja")) === false);

  // O Sair: cada conta tira só a linha dela.
  await desligar(loja, "loja");
  confere("o Sair da loja não tira a linha da Marina", (await ligado(marina, "loja")) === true);
  await desligar(marina, "cliente");
  confere(
    "o Sair da Marina no app do cliente tira a linha do cliente",
    (await ligado(marina, "cliente")) === false,
  );
  confere("e não tira a da área da loja", (await ligado(marina, "loja")) === true);
} finally {
  await desligar(marina, "loja");
  await desligar(marina, "cliente");
  await desligar(loja, "loja");
  const sobrou = [
    await ligado(marina, "loja"),
    await ligado(marina, "cliente"),
    await ligado(loja, "loja"),
  ];
  confere(
    "o celular do teste saiu do banco",
    sobrou.every((valor) => valor === false),
    sobrou,
  );
}

console.log(JSON.stringify(resultados, null, 1));
const falhas = resultados.filter((resultado) => !resultado.ok).length;
console.log(`${resultados.length - falhas} de ${resultados.length} ok`);
process.exit(falhas ? 1 : 0);
