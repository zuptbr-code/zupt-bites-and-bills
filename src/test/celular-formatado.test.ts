import { describe, expect, it } from "vitest";

import { checkPhone, typingPhone } from "@/lib/validation";

describe("o celular toma forma enquanto é digitado", () => {
  it("vai formando número por número", () => {
    expect(typingPhone("")).toBe("");
    expect(typingPhone("3")).toBe("(3");
    expect(typingPhone("35")).toBe("(35");
    expect(typingPhone("359")).toBe("(35) 9");
    expect(typingPhone("3599999")).toBe("(35) 99999");
    expect(typingPhone("35999990")).toBe("(35) 99999-0");
    expect(typingPhone("35999990000")).toBe("(35) 99999-0000");
  });

  it("apagar continua funcionando", () => {
    expect(typingPhone("(35) 99999-")).toBe("(35) 99999");
    expect(typingPhone("(35) ")).toBe("(35");
    expect(typingPhone("(35)")).toBe("(35");
    expect(typingPhone("(")).toBe("");
  });

  it("para em 11 números e tira o +55 de um número colado", () => {
    expect(typingPhone("359999900001")).toBe("(35) 99999-0000");
    expect(typingPhone("+55 35 99999-0000")).toBe("(35) 99999-0000");
    expect(typingPhone("abc")).toBe("");
  });

  it("o número formado passa na conferência", () => {
    expect(checkPhone(typingPhone("35999990000"))).toBeNull();
  });
});
