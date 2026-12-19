import { describe, expect, it } from "vitest";

import {
  checkEmail,
  checkName,
  checkPassword,
  checkPhone,
  checkProfile,
  cleanProfile,
  formatPhone,
  safeReturn,
} from "@/lib/validation";

describe("conferência dos campos", () => {
  it("pede o nome", () => {
    expect(checkName("")).toBe("Digite o seu nome.");
    expect(checkName("   ")).toBe("Digite o seu nome.");
    expect(checkName("Marina")).toBeNull();
  });

  it("aceita só celular com 11 números", () => {
    expect(checkPhone("(35) 99999-0000")).toBeNull();
    expect(checkPhone("35999990000")).toBeNull();
    expect(checkPhone("3599999000")).not.toBeNull();
    expect(checkPhone("359999900001")).not.toBeNull();
    expect(checkPhone("")).toBe("Digite o celular com DDD: 11 números.");
  });

  it("escreve o celular sempre do mesmo jeito", () => {
    expect(formatPhone("35999990000")).toBe("(35) 99999-0000");
    expect(formatPhone(" (35) 9 9999-0000 ")).toBe("(35) 99999-0000");
  });

  it("confere o e-mail: @ e ponto", () => {
    expect(checkEmail("marina@exemplo.com")).toBeNull();
    expect(checkEmail(" marina@exemplo.com.br ")).toBeNull();
    for (const wrong of [
      "",
      "marina",
      "marina@",
      "@exemplo.com",
      "marina@exemplo",
      "marina@exemplo.",
      "ma rina@exemplo.com",
      "a@b@c.com",
      "marina@.com",
    ]) {
      expect(checkEmail(wrong)).toBe("Digite um e-mail válido, como nome@email.com.");
    }
  });

  it("senha com 6 letras ou mais", () => {
    expect(checkPassword("12345")).toBe("A senha precisa ter 6 letras ou mais.");
    expect(checkPassword("123456")).toBeNull();
  });

  it("mostra o erro de cada campo do perfil", () => {
    expect(checkProfile({ name: "", phone: "123", email: "x" })).toEqual({
      name: "Digite o seu nome.",
      phone: "Digite o celular com DDD: 11 números.",
      email: "Digite um e-mail válido, como nome@email.com.",
    });
    expect(checkProfile({ name: "Ana", phone: "35988887777", email: "ana@email.com" })).toEqual({});
  });

  it("guarda o perfil limpo", () => {
    expect(cleanProfile({ name: " Ana ", phone: "35988887777", email: " Ana@Email.com " })).toEqual(
      {
        name: "Ana",
        phone: "(35) 98888-7777",
        email: "ana@email.com",
      },
    );
  });

  it("depois de entrar, volta só para telas do app", () => {
    expect(safeReturn("/sacola")).toBe("/sacola");
    expect(safeReturn(undefined)).toBe("/");
    expect(safeReturn("https://outro.site")).toBe("/");
    expect(safeReturn("//outro.site")).toBe("/");
  });
});
