// Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): o código do
// celular vai sozinho por SMS, pela Twilio; o "Mandar pelo WhatsApp" do Painel da Zupz continua.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  SMS_MAX_LETTERS,
  SMS_SECRET_HEADER,
  smsCode,
  smsNumberOf,
  smsPhone,
  smsText,
  twilioMessage,
} from "../../supabase/functions/sms/regras";
import { codeMessage } from "@/lib/phone-code";

const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const fn = read("supabase/functions/sms/index.ts");
const gancho = read("supabase/migrations/20261231010000_sms_automatico.sql");

describe("o texto do SMS (Etapa 104)", () => {
  it("cabe num SMS só, com acentos, para qualquer código", () => {
    for (const code of ["000000", "123456", "999999"]) {
      const text = smsText(code);
      expect(text).toContain(code);
      expect(text.length).toBeLessThanOrEqual(SMS_MAX_LETTERS);
    }
    expect(SMS_MAX_LETTERS).toBe(70);
  });

  it("diz o mesmo que a mensagem do WhatsApp, mais curto", () => {
    const sms = smsText("123456");
    const whatsapp = codeMessage("123456");
    expect(sms.startsWith("Zupz:")).toBe(true);
    for (const part of ["123456", "10 minutos", "Não passe para ninguém."]) {
      expect(sms).toContain(part);
      expect(whatsapp).toContain(part);
    }
    expect(whatsapp.length).toBeGreaterThan(SMS_MAX_LETTERS);
  });
});

describe("para quem o SMS vai (Etapa 104)", () => {
  it("só celular do Brasil, do jeito que o Supabase guarda", () => {
    expect(smsPhone("5535998887766")).toBe("+5535998887766");
    expect(smsPhone("553534445566")).toBe("+553534445566");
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

describe("o pedido à Twilio (Etapa 104)", () => {
  it("manda o SMS pela conta, com a chave, sem nada no endereço além da conta", () => {
    const { url, init } = twilioMessage(
      { sid: "AC123", token: "chave" },
      "+15550001111",
      "+5535998887766",
      smsText("123456"),
    );
    expect(url).toBe("https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe(`Basic ${btoa("AC123:chave")}`);
    expect(init.headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
    const body = new URLSearchParams(init.body);
    expect(body.get("To")).toBe("+5535998887766");
    expect(body.get("From")).toBe("+15550001111");
    expect(body.get("Body")).toBe(smsText("123456"));
  });

  it("acha o número de SMS da conta", () => {
    const list = {
      incoming_phone_numbers: [
        { phone_number: "+15550000000", capabilities: { sms: false } },
        { phone_number: "+15550001111", capabilities: { sms: true } },
        { phone_number: "+15550002222", capabilities: { sms: true } },
      ],
    };
    expect(smsNumberOf(list)).toBe("+15550001111");
    expect(smsNumberOf({ incoming_phone_numbers: [] })).toBeNull();
    expect(smsNumberOf(null)).toBeNull();
    expect(smsNumberOf({ message: "erro" })).toBeNull();
  });
});

describe("a função sms (Etapa 104)", () => {
  it("só atende o banco, com o segredo, e lê as chaves dos segredos do Supabase", () => {
    expect(fn).toContain(
      'if (!sameSecret(req.headers.get(SMS_SECRET_HEADER), Deno.env.get("SMS_SEGREDO"))) {',
    );
    expect(fn).toContain('return answer({ erro: "sem o segredo" }, 401);');
    expect(fn).toContain('Deno.env.get("TWILIO_ACCOUNT_SID")');
    expect(fn).toContain('Deno.env.get("TWILIO_AUTH_TOKEN")');
    expect(fn).toContain('Deno.env.get("TWILIO_FROM")');
  });

  it("nunca escreve o celular nem o código no registro", () => {
    const logs = fn.split("\n").filter((line) => line.includes("console."));
    expect(logs).toEqual(['    console.error("sms: a Twilio recusou", res.status, got.code);']);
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

  it("a Política de Privacidade conta que a Twilio manda o SMS", () => {
    const privacy = read("src/routes/privacidade.tsx");
    expect(privacy).toContain(
      "O código que confirma o seu celular chega por SMS, mandado pela Twilio (empresa dos Estados Unidos), ou pelo WhatsApp (da Meta)",
    );
    expect(privacy).not.toContain(
      "chega pelo WhatsApp (da Meta), mandado pela equipe da Zupz, que vê",
    );
  });
});
