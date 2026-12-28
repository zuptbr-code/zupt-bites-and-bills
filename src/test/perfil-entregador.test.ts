// Etapa 80 (plano do perfil do entregador): as regras da foto, do veículo, da placa e da chave Pix.
import { describe, expect, it } from "vitest";

import {
  NO_DETAILS,
  PIX_TOO_LONG,
  PLATE_MISSING,
  PLATE_WRONG,
  MODEL_TOO_LONG,
  cleanDetails,
  cleanPlate,
  courierSince,
  deliveriesText,
  detailsErrors,
  initialOf,
  isPlate,
  vehicleText,
  type CourierDetails,
} from "@/lib/courier-profile";
import { detailsOfRow, rowOfDetails } from "@/lib/courier-profile-db";
import { sampleCourierDetails } from "@/lib/sample-data";
import { frameShape, isFramed } from "@/lib/upload";

const moto: CourierDetails = {
  photo: null,
  vehicle: "moto",
  vehicleModel: "Honda CG preta",
  plate: "ABC1D23",
};

describe("a placa", () => {
  it("fica só com letras e números, em maiúsculas", () => {
    expect(cleanPlate("abc-1d23")).toBe("ABC1D23");
    expect(cleanPlate(" abc 1234 ")).toBe("ABC1234");
    expect(cleanPlate("ABC1D234567")).toBe("ABC1D23");
  });
  it("aceita a antiga e a do Mercosul", () => {
    expect(isPlate("ABC1234")).toBe(true);
    expect(isPlate("ABC1D23")).toBe(true);
    expect(isPlate("AB12345")).toBe(false);
    expect(isPlate("ABC12D3")).toBe(false);
  });
});

describe("os erros de Meus dados", () => {
  it("tudo vazio passa (tudo é opcional)", () => {
    expect(detailsErrors(NO_DETAILS, "")).toEqual({});
  });
  it("moto e carro pedem a placa certa", () => {
    expect(detailsErrors({ ...moto, plate: "" }, "").plate).toBe(PLATE_MISSING);
    expect(detailsErrors({ ...moto, vehicle: "carro", plate: "AB1" }, "").plate).toBe(PLATE_WRONG);
    expect(detailsErrors(moto, "")).toEqual({});
  });
  it("bicicleta e a pé não pedem placa", () => {
    expect(detailsErrors({ ...moto, vehicle: "bicicleta", plate: "" }, "")).toEqual({});
    expect(detailsErrors({ ...moto, vehicle: "a-pe", plate: "" }, "")).toEqual({});
  });
  it("modelo até 40 letras e chave Pix até 77", () => {
    expect(detailsErrors({ ...moto, vehicleModel: "a".repeat(41) }, "").vehicleModel).toBe(
      MODEL_TOO_LONG,
    );
    expect(detailsErrors(moto, "a".repeat(78)).pixKey).toBe(PIX_TOO_LONG);
    expect(detailsErrors(moto, "a".repeat(77))).toEqual({});
  });
});

describe("o que é guardado", () => {
  it("a pé sai sem modelo e sem placa; bicicleta sem placa", () => {
    expect(cleanDetails({ ...moto, vehicle: "a-pe" })).toEqual({
      photo: null,
      vehicle: "a-pe",
      vehicleModel: "",
      plate: "",
    });
    expect(cleanDetails({ ...moto, vehicle: "bicicleta" }).plate).toBe("");
  });
  it("vai e volta do banco igual", () => {
    const row = rowOfDetails("u1", { ...moto, vehicleModel: "  Honda   CG  preta " });
    expect(row).toMatchObject({
      user_id: "u1",
      vehicle: "moto",
      vehicle_model: "Honda CG preta",
      plate: "ABC1D23",
    });
    expect(detailsOfRow(row)).toEqual(moto);
    expect(detailsOfRow(null)).toEqual(NO_DETAILS);
    expect(
      detailsOfRow({ photo: null, vehicle: "patinete", vehicle_model: null, plate: null }),
    ).toEqual(NO_DETAILS);
  });
});

describe("os textos", () => {
  it("o veículo", () => {
    expect(vehicleText(moto)).toBe("Moto · Honda CG preta · ABC1D23");
    expect(vehicleText(moto, false)).toBe("Moto · Honda CG preta");
    expect(vehicleText({ ...NO_DETAILS, vehicle: "a-pe" })).toBe("A pé");
    expect(vehicleText({ ...NO_DETAILS, vehicle: "bicicleta" })).toBe("Bicicleta");
    expect(vehicleText(NO_DETAILS)).toBe("");
    expect(vehicleText(null)).toBe("");
  });
  it("entregador desde, entregas e a letra", () => {
    expect(courierSince("2026-12-03T12:00:00Z")).toBe("Entregador desde dezembro de 2026");
    expect(courierSince(null)).toBe("");
    expect(courierSince("x")).toBe("");
    expect(deliveriesText(1)).toBe("1 entrega");
    expect(deliveriesText(12)).toBe("12 entregas");
    expect(initialOf(" rafael")).toBe("R");
    expect(initialOf("")).toBe("?");
  });
});

it("a foto do rosto é quadrada, enquadrada", () => {
  expect(isFramed("rosto")).toBe(true);
  expect(frameShape("rosto")).toBe(1);
});

it("o exemplo do Rafael: moto com placa, sem foto", () => {
  const details: CourierDetails = {
    photo: null,
    vehicle: sampleCourierDetails.vehicle,
    vehicleModel: sampleCourierDetails.vehicleModel,
    plate: sampleCourierDetails.plate,
  };
  expect(detailsErrors(details, sampleCourierDetails.pixKey)).toEqual({});
  expect(vehicleText(details)).toBe("Moto · Honda CG preta · ABC1D23");
});
