// Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): o código do
// celular vai sozinho por SMS, pela Comtele (desde 31/12/2026; antes, a Twilio); o "Mandar pelo
// WhatsApp" do Painel da Zupz continua.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  COMTELE_SEND_URL,
  COMTELE_TAG,
  SMS_MAX_LETTERS,
  SMS_SECRET_HEADER,
  comteleMessage,
  comteleRoute,
  comteleSaid,
  comteleTookIt,
  smsCode,
  smsPhone,
  smsText,
} from "../../supabase/functions/sms/regras";
import { TERMS_VERSION } from "@/lib/account";
import { codeMessage } from "@/lib/phone-code";

const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const fn = read("supabase/functions/sms/index.ts");
const gancho = read("supabase/migrations/20261231010000_sms_automatico.sql");

describe("o texto do SMS (Etapa 104)", () => {
  it("cabe num SMS só, sem acentos (a Comtele manda em GSM-7), para qualquer código", () => {
    for (const code of ["000000", "123456", "999999"]) {
      const text = smsText(code);
      expect(text).toContain(code);
      expect(text.length).toBeLessThanOrEqual(SMS_MAX_LETTERS);
      expect(text).toMatch(/^[A-Za-z0-9 .:,]+$/);
    }
    expect(SMS_MAX_LETTERS).toBe(160);
  });

  it("diz o mesmo que a mensagem do WhatsApp", () => {
    const sms = smsText("123456");
    const whatsapp = codeMessage("123456");
    expect(sms).toBe("Seu codigo Zupz: 123456. Vale 10 minutos. Nao passe para ninguem.");
    for (const part of ["123456", "10 minutos"]) expect(whatsapp).toContain(part);
    expect(whatsapp).toContain("Não passe para ninguém.");
  });
});

describe("para quem o SMS vai (Etapa 104)", () => {
  it("só celular do Brasil, do jeito que o Supabase guarda e a Comtele recebe", () => {
    expect(smsPhone("5535998887766")).toBe("5535998887766");
    expect(smsPhone("553534445566")).toBe("553534445566");
    for (const bad of [
      "+5535998887766",
      "14155550100",
      "5505998887766",
      "55359988877",
      "",
      null,
      5535998887766,
    ]) {
      expect(smsPhone(bad)).toBeNull();
    }
  });

  it("só o código de 6 números", () => {
    expect(smsCode("012345")).toBe("012345");
    for (const bad of ["12345", "1234567", "abcdef", "12 456", 123456, undefined]) {
      expect(smsCode(bad)).toBeNull();
    }
  });
});

describe("o pedido à Comtele (Etapa 104)", () => {
  it("manda o SMS pela rota da conta, com a chave no cabeçalho, sem nada pessoal na marca", () => {
    const { url, init } = comteleMessage("chave", 17, "5535998887766", smsText("123456"));
    expect(url).toBe(COMTELE_SEND_URL);
    expect(url).toBe("https://api.comtele.com.br/messages/sms/send");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json", "x-api-key": "chave" });
    expect(JSON.parse(init.body)).toEqual({
      receivers: ["5535998887766"],
      contactGroups: [],
      message: smsText("123456"),
      route: 17,
      tag: COMTELE_TAG,
    });
    expect(COMTELE_TAG).toBe("zupz-codigo");
  });

  it("a rota é um número, gravado nos segredos do Supabase", () => {
    expect(comteleRoute("17")).toBe(17);
    expect(comteleRoute(" 25 ")).toBe(25);
    for (const bad of ["", "0", "-3", "abc", "1.5", "1234567", undefined, null, 17]) {
      expect(comteleRoute(bad)).toBeNull();
    }
  });

  it("só conta como enviado quando a Comtele diz hasError false", () => {
    expect(comteleTookIt({ hasError: false })).toBe(true);
    for (const bad of [{ hasError: true }, { ok: true }, {}, null, "ok", { hasError: "false" }]) {
      expect(comteleTookIt(bad)).toBe(false);
    }
  });

  it("o que a Comtele disse vai para o registro sem celular nem código", () => {
    expect(comteleSaid({ hasError: true, message: "Saldo insuficiente" })).toBe(
      "Saldo insuficiente",
    );
    expect(comteleSaid({ message: "Número 5535998887766 inválido, código 123456" })).toBe(
      "Número • inválido, código •",
    );
    expect(comteleSaid({ error: "Rota 17 inativa" })).toBe("Rota 17 inativa");
    expect(comteleSaid({ message: "x".repeat(300) })).toHaveLength(120);
    for (const none of [null, {}, { message: 42 }, "texto"]) expect(comteleSaid(none)).toBe("");
  });
});

describe("a função sms (Etapa 104)", () => {
  it("só atende o banco, com o segredo, e lê a chave e a rota dos segredos do Supabase", () => {
    expect(fn).toContain(
      'if (!sameSecret(req.headers.get(SMS_SECRET_HEADER), Deno.env.get("SMS_SEGREDO"))) {',
    );
    expect(fn).toContain('return answer({ erro: "sem o segredo" }, 401);');
    expect(fn).toContain('Deno.env.get("COMTELE_API_KEY")');
    expect(fn).toContain('Deno.env.get("COMTELE_ROUTE")');
    expect(fn).not.toMatch(/TWILIO_|api\.twilio\.com/);
  });

  it("não espera a Comtele para sempre", () => {
    expect(fn).toContain("signal: AbortSignal.timeout(8000)");
  });

  it("nunca escreve o celular nem o código no registro", () => {
    const logs = fn.split("\n").filter((line) => line.includes("console."));
    expect(logs).toEqual(['    console.error("sms: a Comtele recusou", res.status, said);']);
    expect(fn).toContain("const said = comteleSaid(got);");
    // A resposta fica guardada no banco por umas horas: nunca com o celular (to) ou o código (code).
    expect(fn).not.toMatch(/answer\(\{[^}]*(?<![.\w])(to|code|phone|body)\b/);
  });
});

describe("o gancho do banco (Etapa 104)", () => {
  it("continua guardando o código para o WhatsApp, antes de tudo", () => {
    const insert = gancho.indexOf("insert into private.sms_codes (user_id, phone, code)");
    const post = gancho.indexOf("perform net.http_post(");
    expect(insert).toBeGreaterThan(0);
    expect(post).toBeGreaterThan(insert);
    expect(gancho).toContain(
      "delete from private.sms_codes where created_at < now() - interval '2 days';",
    );
  });

  it("só pede o SMS com o envio ligado, o segredo, celular do Brasil e 6 números", () => {
    expect(gancho).toContain(
      "url := (select value #>> '{}' from public.app_settings where key = 'sms_url');",
    );
    expect(gancho).toContain(
      "segredo := (select decrypted_secret from vault.decrypted_secrets where name = 'sms_segredo');",
    );
    expect(gancho).toContain("if url is not null and segredo is not null");
    expect(gancho).toContain("and celular ~ '^55[1-9][0-9]{9,10}$' and codigo ~ '^[0-9]{6}$' then");
    expect(gancho).toContain(`'${SMS_SECRET_HEADER}', segredo`);
  });

  it("se o pedido do SMS der errado, o código fica guardado e a pessoa entra igual", () => {
    expect(gancho).toMatch(
      /exception when others then\s+-- [^\n]*\n\s+null;\s+end;\s+return '\{\}'::jsonb;/,
    );
    expect(gancho).toContain(
      "grant execute on function private.send_sms(jsonb) to supabase_auth_admin;",
    );
  });

  it("não traz segredo nem endereço ligado", () => {
    expect(gancho).not.toMatch(/[0-9a-f]{32}/);
    expect(gancho).not.toMatch(/insert into public\.app_settings/);
  });
});

describe("os textos do app (Etapa 104)", () => {
  it("o Painel da Zupz manda pelo WhatsApp só quem não recebeu o SMS", () => {
    expect(read("src/components/OwnerCodes.tsx")).toContain(
      "Se a pessoa não receber o código por SMS, mande pelo WhatsApp. Ele vale 10 minutos.",
    );
  });

  it("a Política de Privacidade conta que a Comtele manda o SMS", () => {
    const privacy = read("src/routes/privacidade.tsx");
    expect(privacy).toContain(
      "O código que confirma o seu celular chega por SMS, mandado pela Comtele (empresa do Brasil), ou pelo WhatsApp (da Meta), mandado pela equipe da Zupz quando o SMS não chega. A Comtele e a equipe da Zupz veem o código e o seu celular só para isso.",
    );
    expect(privacy).not.toMatch(/Twilio/);
    // A Política mudou desde a versão de 2026-12-29: quem cria a conta aceita a versão nova.
    expect(TERMS_VERSION >= "2026-12-31").toBe(true);
  });
});
