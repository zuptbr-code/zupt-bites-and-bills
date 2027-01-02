// Etapa 96 do plano do aviso do entregador (o dono mandou começar em 29/12/2026: "Pode começar"):
// teste da função de avisos no banco de TESTE, chamada como o app chama, com as contas de exemplo.
// - O aviso de teste: sem entrar, nada; cada entregador só testa o próprio celular; com o
//   próprio, a função responde na hora e manda uns 10 segundos depois.
// - O Chamar de novo: só o dono da loja do pedido, e só com o pedido pronto para entrega.
// - O que o banco pede (pedido novo, chamado e cliente) continua sem entrada.
// Os celulares do teste são de mentira e saem do banco no fim. Nenhum pedido muda.
// Rodar: bun supabase/tests/avisos-entregador.ts (a resposta é a lista dos testes).
import { generateKeyPairSync, randomBytes } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

import { BANCO_DE_TESTE } from "../../src/lib/bancos";

const URL = `https://${BANCO_DE_TESTE.project}.supabase.co`;
const KEY = BANCO_DE_TESTE.publishableKey;
const FUNCAO = `${URL}/functions/v1/avisos`;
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
  return { client, token: data.session.access_token, id: data.user.id };
}

async function chamar(body: unknown, token?: string) {
  const headers: Record<string, string> = { "Content-Type": "application/json", apikey: KEY };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const answer = await fetch(FUNCAO, { method: "POST", headers, body: JSON.stringify(body) });
  return { status: answer.status, body: (await answer.json().catch(() => null)) as unknown };
}

/** The keys of a phone, as a real one has them (the aviso goes to an address that does not exist). */
function chavesDeMentira() {
  const { publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const jwk = publicKey.export({ format: "jwk" });
  const raw = Buffer.concat([
    Buffer.from([4]),
    Buffer.from(jwk.x ?? "", "base64url"),
    Buffer.from(jwk.y ?? "", "base64url"),
  ]);
  return { p256dh: raw.toString("base64url"), auth: randomBytes(16).toString("base64url") };
}

const marca = randomBytes(6).toString("hex");
// The push service answers that this address does not exist, as for a phone that left.
const DO_ENTREGADOR = `https://fcm.googleapis.com/fcm/send/zupt-teste-${marca}`;
const DA_CLIENTE = `https://exemplo.invalid/zupt-teste-${marca}`;

const entregador = await entrar("entregador@exemplo.com");
const cliente = await entrar("marina@exemplo.com");
const loja = await entrar("loja@exemplo.com");
const zupt = await entrar("dono@exemplo.com");

try {
  const guardou = await entregador.client
    .from("push_subscriptions")
    .insert({ endpoint: DO_ENTREGADOR, area: "entregador", keys: chavesDeMentira() });
  const guardouOutro = await cliente.client
    .from("push_subscriptions")
    .insert({ endpoint: DA_CLIENTE, area: "entregador", keys: chavesDeMentira() });
  confere("os celulares de mentira foram guardados", !guardou.error && !guardouOutro.error, [
    guardou.error?.message,
    guardouOutro.error?.message,
  ]);

  // The browser asks first (the app is on another address).
  const antes = await fetch(FUNCAO, {
    method: "OPTIONS",
    headers: { Origin: "https://zupz.com.br", "Access-Control-Request-Method": "POST" },
  });
  confere(
    "o navegador pode chamar a função (OPTIONS)",
    antes.ok && antes.headers.get("access-control-allow-origin") === "*",
    String(antes.status),
  );

  // O aviso de teste.
  let r = await chamar({ kind: "teste", endpoint: DO_ENTREGADOR });
  confere("teste sem entrar: não manda nada", r.status === 401, r);
  r = await chamar({ kind: "teste", endpoint: DO_ENTREGADOR }, KEY);
  confere("teste só com a chave pública: não manda nada", r.status === 401, r);
  r = await chamar({ kind: "teste", endpoint: DA_CLIENTE }, entregador.token);
  confere(
    "um entregador não testa o celular de outra pessoa",
    r.status === 200 && (r.body as { why?: string })?.why === "celular",
    r,
  );
  r = await chamar({ kind: "teste", endpoint: DO_ENTREGADOR }, loja.token);
  confere(
    "a loja não testa o celular do entregador",
    (r.body as { why?: string })?.why === "celular",
    r,
  );
  r = await chamar({ kind: "teste" }, entregador.token);
  confere("teste sem o endereço do celular: não manda nada", r.status === 400, r);
  const pediu = Date.now();
  r = await chamar({ kind: "teste", endpoint: DO_ENTREGADOR }, entregador.token);
  confere(
    "o entregador testa o próprio celular: a resposta vem na hora",
    r.status === 200 && (r.body as { ok?: boolean })?.ok === true && Date.now() - pediu < 8000,
    r,
  );

  // O Chamar de novo.
  const { data: daLoja } = await loja.client
    .from("orders")
    .select("number, status")
    .in("status", ["entregue", "recusado", "saiu"])
    .limit(1);
  const naoPronto = daLoja?.[0]?.number as number | undefined;
  confere("a loja de exemplo tem um pedido que não está pronto", naoPronto !== undefined);
  r = await chamar({ kind: "chamar-de-novo", number: naoPronto });
  confere("chamar de novo sem entrar: não manda nada", r.status === 401, r);
  r = await chamar({ kind: "chamar-de-novo", number: naoPronto }, cliente.token);
  confere(
    "a cliente não chama de novo (não é a dona da loja)",
    r.status === 403 && (r.body as { why?: string })?.why === "loja",
    r,
  );
  r = await chamar({ kind: "chamar-de-novo", number: naoPronto }, entregador.token);
  confere("o entregador não chama de novo", r.status === 403, r);
  r = await chamar({ kind: "chamar-de-novo", number: naoPronto }, zupt.token);
  confere("outra conta, sem ser a dona da loja, não chama de novo", r.status === 403, r);
  r = await chamar({ kind: "chamar-de-novo", number: naoPronto }, loja.token);
  confere(
    "a loja: o pedido que não está pronto não chama ninguém",
    r.status === 200 && (r.body as { why?: string })?.why === "etapa",
    r,
  );
  r = await chamar({ kind: "chamar-de-novo", number: 987654321 }, loja.token);
  confere(
    "a loja: um pedido que não existe não chama ninguém",
    (r.body as { why?: string })?.why === "pedido",
    r,
  );
  r = await chamar({ kind: "chamar-de-novo" }, loja.token);
  confere("chamar de novo sem o número do pedido: nada", r.status === 400, r);

  // O que o banco pede continua sem a entrada da pessoa; desde a Etapa 99 ele manda o segredo,
  // que só o banco e a função sabem: quem chama sem o segredo não consegue nada.
  r = await chamar({ number: naoPronto });
  confere(
    "o banco ainda chama sem entrada da pessoa, mas sem o segredo nada passa (Etapa 99)",
    r.status === 401 && (r.body as { error?: string })?.error === "segredo",
    r,
  );
  r = await chamar({ number: naoPronto, kind: "cliente" });
  confere(
    "o aviso do cliente sem o segredo: nada (Etapa 99)",
    r.status === 401 && (r.body as { error?: string })?.error === "segredo",
    r,
  );

  // Etapa 117: o "Recusar" do aviso só vale com a senha daquele aviso.
  const contaDoEntregador = "7f9c2b1e-3d4a-4b5c-8d6e-0f1a2b3c4d5e";
  r = await chamar({ kind: "recusar", number: naoPronto });
  confere(
    "recusar sem a senha do aviso: nada (Etapa 117)",
    r.status === 401 && (r.body as { error?: string })?.error === "senha",
    r,
  );
  r = await chamar({
    kind: "recusar",
    number: naoPronto,
    user: contaDoEntregador,
    exp: Date.now() + 30 * 60_000,
    token: "senha-inventada",
  });
  confere(
    "recusar com uma senha inventada: nada (Etapa 117)",
    r.status === 401 && (r.body as { error?: string })?.error === "senha",
    r,
  );
  r = await chamar({
    kind: "recusar",
    number: naoPronto,
    user: contaDoEntregador,
    exp: Date.now() - 60_000,
    token: "senha-inventada",
  });
  confere(
    "recusar com a hora vencida: nada (Etapa 117)",
    r.status === 401 && (r.body as { error?: string })?.error === "senha",
    r,
  );

  // Uns 10 segundos depois, o aviso de teste vai; o endereço que não existe sai da lista.
  let saiu = false;
  for (let tries = 0; tries < 12 && !saiu; tries++) {
    await new Promise((done) => setTimeout(done, 2500));
    const { data } = await entregador.client
      .from("push_subscriptions")
      .select("endpoint")
      .eq("endpoint", DO_ENTREGADOR);
    saiu = (data ?? []).length === 0;
  }
  const depois = Math.round((Date.now() - pediu) / 1000);
  confere(
    "o aviso de teste foi mandado depois de uns 10 segundos, e o endereço que não recebe saiu da lista",
    saiu && depois >= 10,
    `${depois} s`,
  );
  const { data: outro } = await cliente.client
    .from("push_subscriptions")
    .select("endpoint")
    .eq("endpoint", DA_CLIENTE);
  confere("o celular da outra pessoa continua como estava", (outro ?? []).length === 1);
} finally {
  await entregador.client.from("push_subscriptions").delete().eq("endpoint", DO_ENTREGADOR);
  await cliente.client.from("push_subscriptions").delete().eq("endpoint", DA_CLIENTE);
}

for (const one of resultados) {
  console.log(
    `${one.ok ? "OK    " : "FALHOU"} ${one.teste}${one.detalhe ? `  ${one.detalhe}` : ""}`,
  );
}
const falhou = resultados.filter((one) => !one.ok).length;
console.log(`resultado ${resultados.length - falhou} OK ${falhou} FALHOU`);
process.exit(falhou === 0 ? 0 : 1);
