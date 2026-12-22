import { describe, expect, it } from "vitest";

import { checkSettings } from "@/lib/finance";
import { settingsOfRow, settingsRow } from "@/lib/money-db";
import { defaultGeneral } from "@/lib/billing";
import { checkPixKey, guessPixType, pixKeyToCopy, pixTypeOf, typingPixKey } from "@/lib/pix";

describe("a chave Pix toma a forma do tipo", () => {
  it("CPF", () => {
    expect(typingPixKey("cpf", "529")).toBe("529");
    expect(typingPixKey("cpf", "5299822")).toBe("529.982.2");
    expect(typingPixKey("cpf", "52998224725")).toBe("529.982.247-25");
    expect(typingPixKey("cpf", "529982247251")).toBe("529.982.247-25");
  });

  it("CNPJ", () => {
    expect(typingPixKey("cnpj", "11222333000181")).toBe("11.222.333/0001-81");
    expect(typingPixKey("cnpj", "11222")).toBe("11.222");
  });

  it("celular, e-mail e aleatória", () => {
    expect(typingPixKey("celular", "14997732018")).toBe("(14) 99773-2018");
    expect(typingPixKey("email", " Zupt.BR@gmail.com ")).toBe("zupt.br@gmail.com");
    expect(typingPixKey("aleatoria", " ABC ")).toBe("abc");
  });
});

describe("a conferência de cada tipo", () => {
  it("CPF e CNPJ conferem os dígitos", () => {
    expect(checkPixKey("cpf", "529.982.247-25")).toBeNull();
    expect(checkPixKey("cpf", "529.982.247-26")).toBe("Confira o CPF: os números não batem.");
    expect(checkPixKey("cpf", "111.111.111-11")).not.toBeNull();
    expect(checkPixKey("cnpj", "11.222.333/0001-81")).toBeNull();
    expect(checkPixKey("cnpj", "11.222.333/0001-80")).toBe("Confira o CNPJ: os números não batem.");
  });

  it("celular, e-mail e aleatória", () => {
    expect(checkPixKey("celular", "(14) 99773-2018")).toBeNull();
    expect(checkPixKey("celular", "(14) 9977")).not.toBeNull();
    expect(checkPixKey("email", "zupt.br@gmail.com")).toBeNull();
    expect(checkPixKey("email", "zupt")).not.toBeNull();
    expect(checkPixKey("aleatoria", "123e4567-e89b-12d3-a456-426614174000")).toBeNull();
    expect(checkPixKey("aleatoria", "123")).not.toBeNull();
    expect(checkPixKey("cpf", " ")).toBe("Escreva a chave Pix.");
  });

  it("Salvar confere pelo tipo escolhido", () => {
    const ok = { pixKey: "529.982.247-25", receiver: "Zupt", dueDay: 10 };
    expect(checkSettings({ ...ok, pixType: "cpf" })).toEqual({});
    expect(checkSettings({ ...ok, pixType: "cnpj" }).pixKey).toBe(
      "Confira o CNPJ: os números não batem.",
    );
  });
});

describe("a loja copia a chave no formato do banco", () => {
  it("CPF e CNPJ só os números, celular com +55", () => {
    expect(pixKeyToCopy("cpf", "529.982.247-25")).toBe("52998224725");
    expect(pixKeyToCopy("cnpj", "11.222.333/0001-81")).toBe("11222333000181");
    expect(pixKeyToCopy("celular", "(14) 99773-2018")).toBe("+5514997732018");
    expect(pixKeyToCopy("email", "zupt.br@gmail.com")).toBe("zupt.br@gmail.com");
  });
});

describe("uma chave salva antes do tipo", () => {
  it("o tipo sai do jeito da chave", () => {
    expect(guessPixType("financeiro@zupt.exemplo")).toBe("email");
    expect(guessPixType("529.982.247-25")).toBe("cpf");
    expect(guessPixType("11.222.333/0001-81")).toBe("cnpj");
    expect(guessPixType("(14) 99773-2018")).toBe("celular");
    expect(guessPixType("123e4567-e89b-12d3-a456-426614174000")).toBe("aleatoria");
    expect(pixTypeOf({ pixKey: "529.982.247-25", pixType: "celular" })).toBe("celular");
  });

  it("o tipo vai e volta do banco", () => {
    const row = settingsRow(
      { pixKey: "529.982.247-25", receiver: "Zupt", dueDay: 10, pixType: "cpf" },
      defaultGeneral,
    );
    expect(row.pix_type).toBe("cpf");
    expect(settingsOfRow(row).ownerSettings.pixType).toBe("cpf");
    expect(settingsOfRow({ ...row, pix_type: "" }).ownerSettings.pixType).toBeUndefined();
  });
});
