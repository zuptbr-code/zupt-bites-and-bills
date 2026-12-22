import { describe, expect, it } from "vitest";

import { authMessage, WEAK_PASSWORD } from "@/lib/auth";
import {
  CONFIRM_MISSING,
  PASSWORDS_DIFFERENT,
  checkConfirm,
  checkNewPassword,
  newPasswordProblem,
  passwordStrength,
} from "@/lib/password";

describe("o termômetro da senha nova", () => {
  it("vazia não mostra nada", () => {
    expect(passwordStrength("")).toBeNull();
  });

  it("curta, só letras ou só números é fraca", () => {
    expect(passwordStrength("abc1")).toBe("fraca");
    expect(passwordStrength("123456")).toBe("fraca");
    expect(passwordStrength("abcdefghij")).toBe("fraca");
    expect(passwordStrength("1234567890")).toBe("fraca");
  });

  it("8 ou mais com letras e números é razoável", () => {
    expect(passwordStrength("zupt2026")).toBe("razoavel");
    expect(passwordStrength("hamburguer10")).toBe("razoavel");
  });

  it("10 ou mais com maiúscula e minúscula, ou com sinal, é forte", () => {
    expect(passwordStrength("Hamburguer10")).toBe("forte");
    expect(passwordStrength("hamburguer@10")).toBe("forte");
    expect(passwordStrength("Zupt2026")).toBe("razoavel");
  });

  it("letras com acento contam como letras", () => {
    expect(passwordStrength("pão12345")).toBe("razoavel");
  });
});

describe("a senha nova e a confirmação", () => {
  it("pede 8 ou mais", () => {
    expect(checkNewPassword("abc123")).toBe("A senha precisa ter 8 letras ou números, ou mais.");
  });

  it("pede letras e números", () => {
    expect(checkNewPassword("abcdefgh")).toBe("Use letras e números na senha.");
    expect(checkNewPassword("12345678")).toBe("Use letras e números na senha.");
    expect(checkNewPassword("zupt2026")).toBeNull();
  });

  it("a confirmação precisa ser igual", () => {
    expect(checkConfirm("zupt2026", "")).toBe(CONFIRM_MISSING);
    expect(checkConfirm("zupt2026", "zupt2025")).toBe(PASSWORDS_DIFFERENT);
    expect(checkConfirm("zupt2026", "zupt2026")).toBeNull();
  });

  it("só passa com as duas certas", () => {
    expect(newPasswordProblem("zupt2026", "zupt2026")).toBeNull();
    expect(newPasswordProblem("zupt", "zupt")).not.toBeNull();
    expect(newPasswordProblem("zupt2026", "zupt")).toBe(PASSWORDS_DIFFERENT);
  });

  it("a recusa do banco vira a frase da senha", () => {
    expect(authMessage({ code: "weak_password", message: "Password should be..." })).toBe(
      WEAK_PASSWORD,
    );
  });
});
