// Conferência do Zupz no navegador (Parte 7 do docs/plano-final.md, itens K7 a K12 e K15).
// Só roda no computador (127.0.0.1 ou localhost), que usa o banco de teste ("zupt-teste").
// Uso: com o app aberto (bunx vite dev --host 127.0.0.1 --port 8091 --strictPort),
//   node conferencia/conferir.cjs [pasta-de-saida]
// O resultado (resultado.json e as fotos) fica na pasta de saída, fora do repositório.
const { chromium } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");

const BASE = process.env.ZUPZ_URL || "http://127.0.0.1:8091";
const host = new URL(BASE).hostname;
if (host !== "127.0.0.1" && host !== "localhost") {
  console.error(
    "A conferência só roda no computador, com o banco de teste. Endereço recusado:",
    BASE,
  );
  process.exit(2);
}
const OUT =
  process.argv[2] ||
  path.join(os.tmpdir(), "zupz-conferencia", new Date().toISOString().replace(/[:.]/g, "-"));
fs.mkdirSync(OUT, { recursive: true });

const LOJA = "brasa-do-bairro";
const ITEM = /^Adicionar (mais um )?Brasa Clássico/;
const CONTAS = {
  cliente: ["/entrar", "marina@exemplo.com"],
  loja: ["/painel/entrar", "loja@exemplo.com"],
  entregador: ["/entregador/entrar", "entregador@exemplo.com"],
  dono: ["/admin", "dono@exemplo.com"],
};
const BANCOS = {
  teste: [
    "https://ajgludnzgjplxvoaltom.supabase.co",
    "sb_publishable_vlCSwQvqVNLyiHuzUeMwSw_X4Bje4Bj",
  ],
  verdade: [
    "https://yihzxcrwzivmagmhvxpx.supabase.co",
    "sb_publishable_ojA5Mgpna4LjWh7QEJiHKA_dVxFXCC5",
  ],
};

const resultado = { quando: new Date().toISOString(), base: BASE, itens: {}, notas: [] };
function marcar(item, ok, prova) {
  const atual = resultado.itens[item] || { ok: true, provas: [] };
  atual.ok = atual.ok && Boolean(ok);
  atual.provas.push(`${ok ? "ok" : "FALHOU"}: ${prova}`);
  resultado.itens[item] = atual;
  console.log(`${item} ${ok ? "ok    " : "FALHOU"} ${prova}`);
}
const esperar = (page, ms) => page.waitForTimeout(ms);
const texto = async (page) =>
  (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").trim();

async function ir(page, rota, ms = 2500) {
  await page.goto(BASE + rota, { waitUntil: "networkidle" }).catch(() => {});
  await esperar(page, ms);
  await fecharJanelas(page);
}
async function fecharJanelas(page) {
  for (let i = 0; i < 3; i++) {
    const b = page.locator("button", { hasText: "Vamos lá" }).first();
    if (!(await b.isVisible().catch(() => false))) return;
    await b.click().catch(() => {});
    await esperar(page, 1200);
    if (await b.isVisible().catch(() => false)) await page.keyboard.press("Escape");
  }
}
async function tocar(page, nomes, ms = 1500) {
  for (const nome of [].concat(nomes)) {
    for (const loc of [page.getByRole("button", { name: nome }), page.getByText(nome)]) {
      const alvo = loc.first();
      const pronto =
        (await alvo.count().catch(() => 0)) &&
        (await alvo.isVisible().catch(() => false)) &&
        (await alvo.isEnabled().catch(() => false));
      if (pronto) {
        await alvo.click({ timeout: 10000 });
        await esperar(page, ms);
        return true;
      }
    }
  }
  return false;
}
async function contexto(browser, estado, largura, altura) {
  const ctx = await browser.newContext({
    storageState: estado,
    viewport: { width: largura, height: altura },
    timezoneId: "America/Sao_Paulo",
    locale: "pt-BR",
  });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  return { ctx, page };
}

async function entrar(browser) {
  const estados = {};
  for (const [area, [rota, email]] of Object.entries(CONTAS)) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(BASE + rota, { waitUntil: "networkidle" });
    await esperar(page, 1000);
    if (await page.locator("input[type=email]").count()) {
      await page.fill("input[type=email]", email);
      await page.fill("input[type=password]", "123456");
      await page.getByRole("button", { name: "Entrar", exact: true }).click();
      await esperar(page, 4000);
    }
    estados[area] = path.join(OUT, `estado-${area}.json`);
    await ctx.storageState({ path: estados[area] });
    const senha = await page
      .locator("input[type=password]")
      .isVisible()
      .catch(() => false);
    marcar("K7", !senha, `entrou como ${area}`);
    await ctx.close();
  }
  return estados;
}

async function receberPedidos(L, ligar) {
  await ir(L.page, `/painel/${LOJA}`);
  const sw = L.page.locator('[role=switch][aria-label="Receber pedidos"]:visible').first();
  const ligado = async () => (await sw.getAttribute("aria-checked")) === "true";
  // Para ligar, desliga e liga de novo: a loja fica aberta pela escolha dela, a qualquer hora.
  if (ligar && (await ligado())) {
    await sw.click();
    await esperar(L.page, 2500);
  }
  if ((await ligado()) !== ligar) {
    await sw.click();
    await esperar(L.page, 2500);
  }
  return ligado();
}

async function fazerPedido(C) {
  // A loja aberta pode levar uns segundos para aparecer para o cliente.
  for (let i = 0; i < 8; i++) {
    await ir(C.page, `/loja/${LOJA}`);
    const botao = C.page.getByRole("button", { name: ITEM }).first();
    if (await botao.isEnabled().catch(() => false)) break;
    await esperar(C.page, 5000);
  }
  await tocar(C.page, [ITEM]);
  await ir(C.page, "/sacola", 2000);
  await tocar(C.page, [/^Fazer pedido/], 5000);
  const n = (C.page.url().match(/\/pedido\/(\d+)/) || [])[1];
  await tocar(C.page, ["Entendi", "Agora não"], 500);
  return n;
}

async function pedidoCompleto(browser, estados) {
  const L = await contexto(browser, estados.loja, 820, 1180);
  const C = await contexto(browser, estados.cliente, 390, 844);
  const E = await contexto(browser, estados.entregador, 390, 844);
  const D = await contexto(browser, estados.dono, 1366, 1000);
  marcar("K7", await receberPedidos(L, true), "a loja ligou Receber pedidos");
  const n = await fazerPedido(C);
  marcar("K7", Boolean(n), `o cliente fez o pedido ${n || "(sem número)"}`);
  if (!n)
    resultado.notas.push(`sem pedido: ${C.page.url()} :: ${(await texto(C.page)).slice(0, 400)}`);
  if (!n) return { L, C, E, D, n };
  await C.page.screenshot({ path: path.join(OUT, "k10-pedido-feito-390.png") });

  await ir(L.page, `/painel/${LOJA}/pedido/${n}`, 3000);
  marcar("K7", await tocar(L.page, [/^Aceitar/], 3000), "a loja aceitou");
  marcar("K7", await tocar(L.page, [/Começar a preparar/], 3000), "a loja começou a preparar");
  await tocar(L.page, [/Pronto para retirar/], 2000);
  await tocar(L.page, [/Todos os disponíveis/], 800);
  marcar("K7", await tocar(L.page, [/^Confirmar$/], 3000), "a loja chamou os entregadores");

  await ir(E.page, "/entregador", 3500);
  marcar("K7", await tocar(E.page, [/Peguei o pedido/], 3500), "o entregador pegou o pedido");

  await ir(C.page, `/pedido/${n}`, 3500);
  const tc = await texto(C.page);
  const i = tc.search(/código/i);
  const m = i >= 0 ? tc.slice(i).match(/(\d)\s?(\d)\s?(\d)\s?(\d)/) : null;
  const codigo = m ? m.slice(1, 5).join("") : null;
  marcar("K7", Boolean(codigo), "o cliente vê o código de 4 números");

  await ir(E.page, `/entregador/entrega/${n}`, 3000);
  marcar("K7", await tocar(E.page, [/^Cheguei/], 3000), "o entregador tocou em Cheguei");
  await tocar(E.page, [/Confirmar entrega/], 2000);
  const campos = E.page.locator("input:visible");
  const qtd = await campos.count();
  if (codigo && qtd) {
    if (qtd >= 4) for (let k = 0; k < 4; k++) await campos.nth(k).fill(codigo[k]);
    else await campos.first().fill(codigo);
    await esperar(E.page, 800);
    await tocar(E.page, [/^Confirmar/, /Entregar/], 4000);
  }
  await C.page.reload({ waitUntil: "networkidle" });
  await esperar(C.page, 3500);
  marcar("K7", /Pedido entregue/i.test(await texto(C.page)), "o cliente vê Pedido entregue");
  await C.page.screenshot({ path: path.join(OUT, "k10-pedido-entregue-390.png") });

  await ir(D.page, "/admin/pedidos", 3500);
  await tocar(D.page, [/^Entregues/]);
  marcar("K7", (await texto(D.page)).includes(n), `o dono vê o ${n} em Entregues`);
  return { L, C, E, D, n };
}

async function outrosCaminhos(t) {
  const { L, C } = t;
  // recusado
  const n1 = await fazerPedido(C);
  await ir(L.page, `/painel/${LOJA}/pedido/${n1}`, 3000);
  await tocar(L.page, [/^Recusar$/], 1200);
  await tocar(L.page, [/Loja cheia agora/], 600);
  await tocar(L.page, [/^Confirmar$/], 3000);
  await ir(C.page, `/pedido/${n1}`, 3000);
  const tr = await texto(C.page);
  marcar("K8", /Loja cheia agora/.test(tr) && /Nada foi cobrado/.test(tr), `recusado (${n1})`);
  // cancelado pelo cliente
  const n2 = await fazerPedido(C);
  await tocar(C.page, [/^Cancelar pedido$/], 1200);
  await tocar(C.page, [/Sim, cancelar/, /^Cancelar pedido$/, /^Confirmar$/], 3000);
  marcar("K8", /cancelad/i.test(await texto(C.page)), `cancelado pelo cliente (${n2})`);
  // loja fechada
  marcar("K8", !(await receberPedidos(L, false)), "a loja desligou Receber pedidos");
  await ir(C.page, `/loja/${LOJA}`, 3000);
  marcar("K8", /A loja está fechada agora/.test(await texto(C.page)), "loja fechada");
  // sem internet
  await C.ctx.setOffline(true);
  await esperar(C.page, 12000);
  marcar("K8", /Sem internet/i.test(await texto(C.page)), "sem internet");
  await C.page.screenshot({ path: path.join(OUT, "k8-sem-internet-390.png") });
  await C.ctx.setOffline(false);
}

async function telas(browser, estados, n) {
  const conf = [
    [
      "cliente",
      [
        "/",
        `/loja/${LOJA}`,
        `/loja/${LOJA}/sobre`,
        "/buscar",
        "/pedidos",
        `/pedido/${n}`,
        "/perfil",
        "/avisos",
        "/termos",
        "/privacidade",
      ],
    ],
    [
      "loja",
      [
        "/painel",
        `/painel/${LOJA}`,
        `/painel/${LOJA}/itens`,
        `/painel/${LOJA}/vendas`,
        `/painel/${LOJA}/dados`,
      ],
    ],
    ["entregador", ["/entregador", "/entregador/ganhos", "/entregador/lojas", "/entregador/conta"]],
    ["dono", ["/admin", "/admin/pedidos", "/admin/lojas", "/admin/configuracoes"]],
  ];
  const fotos = {
    "390 cliente /": "k10-inicio-390.png",
    [`390 cliente /loja/${LOJA}`]: "k10-loja-390.png",
    [`820 loja /painel/${LOJA}`]: "k10-painel-loja-820.png",
    "390 entregador /entregador": "k10-entregador-390.png",
    "1366 dono /admin": "k10-painel-zupz-1366.png",
  };
  for (const largura of [320, 390, 820, 1366]) {
    const problemas = [];
    for (const [area, rotas] of conf) {
      if (area === "cliente" && largura === 1366) continue;
      const { ctx, page } = await contexto(
        browser,
        estados[area],
        largura,
        largura < 800 ? 700 : 1000,
      );
      for (const rota of rotas) {
        await ir(page, rota, 1800);
        const r = await page.evaluate(() => {
          const vis = (el) => el.offsetParent !== null || el.getClientRects().length > 0;
          const semNome = [
            ...document.querySelectorAll("button,a[href],[role=button],[role=switch]"),
          ]
            .filter(vis)
            .filter(
              (e) =>
                !(
                  e.getAttribute("aria-label") ||
                  e.innerText.trim() ||
                  e.getAttribute("title") ||
                  e.querySelector("img[alt]:not([alt=''])")
                ),
            ).length;
          const fotoSemTexto = [...document.querySelectorAll("img")].filter(
            (e) => !e.hasAttribute("alt"),
          ).length;
          const campoSemRotulo = [
            ...document.querySelectorAll("input:not([type=hidden]),textarea,select"),
          ]
            .filter(vis)
            .filter(
              (e) =>
                !(
                  e.labels?.length ||
                  e.getAttribute("aria-label") ||
                  e.getAttribute("aria-labelledby")
                ),
            ).length;
          return {
            sobra: document.documentElement.scrollWidth - innerWidth,
            semNome,
            fotoSemTexto,
            campoSemRotulo,
            lang: document.documentElement.lang,
            texto: document.body.innerText.length,
          };
        });
        const ruim =
          r.sobra > 0 ||
          r.semNome ||
          r.fotoSemTexto ||
          r.campoSemRotulo ||
          r.lang !== "pt-BR" ||
          r.texto < 30;
        if (ruim) problemas.push(`${area} ${rota} ${JSON.stringify(r)}`);
        const foto = fotos[`${largura} ${area} ${rota}`];
        if (foto) await page.screenshot({ path: path.join(OUT, foto) });
      }
      await ctx.close();
    }
    marcar(
      "K9",
      problemas.length === 0,
      `${largura} px: ${problemas.length ? problemas.join(" | ") : "23 telas certas"}`,
    );
  }
}

async function totais(t) {
  const { L, D } = t;
  const valores = async (page) =>
    (await texto(page)).match(/[^R$]{0,40}R\$ ?[\d.]+,\d{2}/g)?.slice(0, 12) || [];
  await ir(D.page, "/admin", 3500);
  const dono = await valores(D.page);
  await ir(L.page, `/painel/${LOJA}/vendas`, 3500);
  const loja = await valores(L.page);
  resultado.totais = { dono, loja };
  marcar(
    "K11",
    dono.length > 0 && loja.length > 0,
    `valores lidos: Painel da Zupz ${dono.length}, Financeiro da loja ${loja.length}`,
  );
}

async function leituraSemConta() {
  const pedidos = ["orders", "profiles", "store_billing", "order_contacts", "order_codes"];
  for (const [nome, [url, chave]] of Object.entries(BANCOS)) {
    for (const tabela of pedidos) {
      const r = await fetch(`${url}/rest/v1/${tabela}?select=*&limit=1`, {
        method: "HEAD",
        headers: { apikey: chave, Prefer: "count=exact" },
      });
      const faixa = r.headers.get("content-range") || "";
      const vazio = faixa.endsWith("/0") || faixa.endsWith("/*");
      marcar("K12", r.status >= 400 || vazio, `${nome} ${tabela}: ${r.status} ${faixa}`);
    }
  }
}

async function recarregar(browser, estados) {
  const D = await contexto(browser, estados.dono, 1366, 1000);
  await ir(D.page, "/admin/configuracoes", 3000);
  await tocar(D.page, [/Recarregar dados de teste/], 1500);
  await tocar(D.page, [/^Recarregar$/], 12000);
  marcar("K15", /Tudo voltou ao começo/.test(await texto(D.page)), "Recarregar dados de teste");
  await D.ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    const estados = await entrar(browser);
    const t = await pedidoCompleto(browser, estados);
    if (t.n) {
      await outrosCaminhos(t);
      await totais(t);
      await telas(browser, estados, t.n);
    }
    await leituraSemConta();
    await recarregar(browser, estados);
  } catch (erro) {
    marcar("erro", false, String(erro && erro.stack ? erro.stack : erro).slice(0, 500));
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(OUT, "resultado.json"), JSON.stringify(resultado, null, 2));
  const falhas = Object.entries(resultado.itens)
    .filter(([, v]) => !v.ok)
    .map(([k]) => k);
  console.log(
    `\nResultado em ${OUT}\n${falhas.length ? "FALHOU: " + falhas.join(", ") : "Tudo certo."}`,
  );
  process.exit(falhas.length ? 1 : 0);
})();
