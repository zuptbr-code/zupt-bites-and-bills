// As 3 ideias do cardápio (pedido do dono em 28/12/2026: "Sim, pode fazer as 3 ideias do
// cardápio no automático"): o mesmo adicional mais de uma vez, a lista maior de adicionais e a
// frase curta embaixo do adicional. O que já existia continua igual.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { centsFromDigits } from "@/lib/cart";
import {
  MAX_CHOICES,
  MAX_EXTRAS,
  MAX_PICKS,
  checkGroupForm,
  cleanPicks,
  formHighest,
  groupFormOf,
  groupHint,
  groupOf,
  lineKey,
  missingPick,
  parseLineKey,
  pickedCount,
  picksText,
  readGroups,
  unitCents,
  type GroupForm,
  type OptionGroup,
} from "@/lib/options";

const extras = (repeat: boolean, max = 5): OptionGroup => ({
  id: "adicionais",
  name: "Adicionais",
  kind: "varios",
  max,
  ...(repeat ? { repeat: true } : {}),
  choices: [
    { id: "bacon", name: "Bacon", priceCents: 400, note: "Fatias crocantes" },
    { id: "cheddar", name: "Cheddar", priceCents: 300 },
    { id: "carne", name: "Carne extra", priceCents: 900, note: "Hambúrguer artesanal 120 g" },
  ],
});
const burger = (repeat: boolean, max = 5) => ({
  id: "x-burger",
  priceCents: 2500,
  options: [extras(repeat, max)],
});

describe("ideia 1: o mesmo adicional mais de uma vez", () => {
  it("conta cada um no preço e no texto (2 bacons)", () => {
    const item = burger(true);
    const picks = { adicionais: ["bacon", "cheddar", "bacon"] };
    expect(cleanPicks(item, picks)).toEqual({ adicionais: ["bacon", "bacon", "cheddar"] });
    expect(unitCents(item, picks)).toBe(2500 + 400 * 2 + 300);
    expect(picksText(item, picks)).toBe("Adicionais: 2x Bacon, Cheddar");
    expect(pickedCount(extras(true), 3)).toBe("3 de 5");
  });

  it("o máximo conta cada um, também os repetidos", () => {
    const item = burger(true, 3);
    const picks = { adicionais: ["bacon", "bacon", "bacon", "bacon", "cheddar"] };
    expect(cleanPicks(item, picks)).toEqual({ adicionais: ["bacon", "bacon", "bacon"] });
    expect(unitCents(item, picks)).toBe(2500 + 1200);
  });

  it("a mesma escolha, em qualquer ordem, é a mesma linha da sacola e volta igual", () => {
    const a = lineKey(
      "x-burger",
      cleanPicks(burger(true), { adicionais: ["bacon", "cheddar", "bacon"] }),
    );
    const b = lineKey(
      "x-burger",
      cleanPicks(burger(true), { adicionais: ["cheddar", "bacon", "bacon"] }),
    );
    expect(a).toBe(b);
    expect(a).toBe("x-burger|adicionais=bacon+bacon+cheddar");
    expect(parseLineKey(a).picks).toEqual({ adicionais: ["bacon", "bacon", "cheddar"] });
  });

  it("sem 'Pode repetir', tudo continua como antes: cada adicional uma vez só", () => {
    const item = burger(false);
    const picks = { adicionais: ["bacon", "bacon", "cheddar"] };
    expect(cleanPicks(item, picks)).toEqual({ adicionais: ["bacon", "cheddar"] });
    expect(unitCents(item, picks)).toBe(2500 + 400 + 300);
    expect(picksText(item, picks)).toBe("Adicionais: Bacon, Cheddar");
    expect(groupHint(extras(false))).toBe("Escolha até 5");
    expect(groupHint(extras(true))).toBe("Escolha até 5. Pode repetir.");
  });

  it("'Pode repetir' só vale em 'Escolhe vários' (tamanho e sabores, uma vez cada)", () => {
    const sizes: OptionGroup = {
      id: "tamanho",
      name: "Tamanho",
      kind: "um",
      max: 1,
      repeat: true,
      choices: [
        { id: "p", name: "Pequena", priceCents: 0 },
        { id: "g", name: "Grande", priceCents: 1000 },
      ],
    };
    const item = { id: "pizza", priceCents: 3000, options: [sizes] };
    expect(cleanPicks(item, { tamanho: ["g", "g"] })).toEqual({ tamanho: ["g"] });
    expect(unitCents(item, { tamanho: ["g", "g"] })).toBe(4000);
    expect(missingPick(item, {})).toEqual({ groupId: "tamanho", message: "Escolha: Tamanho" });
  });
});

describe("ideia 2: lista maior de adicionais", () => {
  it("até 20 opções por grupo e até 10 em 'Escolhe vários'; sabores continuam até 4", () => {
    expect(MAX_CHOICES).toBe(20);
    expect(MAX_EXTRAS).toBe(10);
    expect(MAX_PICKS).toBe(4);
    expect(formHighest("varios", false, 18)).toBe(10);
    expect(formHighest("varios", false, 3)).toBe(3);
    expect(formHighest("varios", true, 1)).toBe(10);
    expect(formHighest("sabores", false, 18)).toBe(4);
    expect(formHighest("sabores", false, 1)).toBe(2);
  });

  it("o formulário aceita 18 adicionais escolhendo até 5, e 1 adicional repetido até 3", () => {
    const many: GroupForm = {
      id: "g1",
      name: "Adicionais",
      kind: "varios",
      max: 5,
      repeat: false,
      choices: Array.from({ length: 18 }, (_, n) => ({
        id: `c${n + 1}`,
        name: `Adicional ${n + 1}`,
        price: "100",
        note: "",
      })),
    };
    expect(checkGroupForm(many)).toBeNull();
    expect(checkGroupForm({ ...many, max: 11 })).toBe("Escolha um número de 1 a 10.");
    const one: GroupForm = {
      ...many,
      max: 3,
      choices: [{ id: "c1", name: "Bacon", price: "400", note: "" }],
    };
    expect(checkGroupForm(one)).toBe("Escolha um número de 1 a 1.");
    expect(checkGroupForm({ ...one, repeat: true })).toBeNull();
  });
});

describe("ideia 3: a frase curta embaixo do adicional", () => {
  it("vai do formulário para o grupo, sem espaços sobrando e até 60 letras", () => {
    const form: GroupForm = {
      id: "g1",
      name: "Adicionais",
      kind: "varios",
      max: 2,
      repeat: true,
      choices: [
        { id: "c1", name: "Carne extra", price: "900", note: "  Hambúrguer artesanal 120 g  " },
        { id: "c2", name: "Bacon", price: "400", note: "   " },
        { id: "c3", name: "Ovo", price: "", note: "x".repeat(80) },
      ],
    };
    const group = groupOf(form, centsFromDigits);
    expect(group.repeat).toBe(true);
    expect(group.choices[0]).toEqual({
      id: "c1",
      name: "Carne extra",
      priceCents: 900,
      note: "Hambúrguer artesanal 120 g",
    });
    expect(group.choices[1]).toEqual({ id: "c2", name: "Bacon", priceCents: 400 });
    expect(group.choices[2]?.note).toHaveLength(60);
    expect(groupFormOf(group).choices[1]?.note).toBe("");
    expect(groupFormOf(group).repeat).toBe(true);
    // "Pode repetir" fica de fora quando a loja muda para outro jeito de escolher.
    expect(groupOf({ ...form, kind: "um" }, centsFromDigits).repeat).toBeUndefined();
  });

  it("um grupo guardado sem frase nem 'Pode repetir' continua igual; dado estragado fica de fora", () => {
    const old = [
      {
        id: "adicionais",
        name: "Adicionais",
        kind: "varios",
        max: 3,
        choices: [{ id: "bacon", name: "Bacon", priceCents: 400 }],
      },
    ];
    expect(readGroups(old)).toEqual(old);
    expect(
      readGroups([
        {
          ...old[0],
          repeat: "sim",
          choices: [{ id: "bacon", name: "Bacon", priceCents: 400, note: 5 }],
        },
      ]),
    ).toEqual(old);
    expect(readGroups([extras(true)])).toEqual([extras(true)]);
  });

  it("a tela do item mostra a frase e o − e + dos repetidos; o formulário da loja tem os campos", () => {
    const screen = readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8");
    expect(screen).toContain("{choice.note}");
    expect(screen).toContain("function RepeatRow");
    expect(screen).toContain("Tirar um ${name}");
    const editor = readFileSync("src/components/OptionsEditor.tsx", "utf8");
    expect(editor).toContain('label="Frase embaixo (opcional)"');
    expect(editor).toContain("Pode repetir o mesmo");
  });
});
