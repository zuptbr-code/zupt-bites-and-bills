import type { Address } from "./sample-data";

/** "Avenida Brasil, 900, sala 12" */
export function addressLine(address: Address) {
  return [address.street, address.number, address.complement].filter(Boolean).join(", ");
}

/** "Centro, perto da praça" */
export function addressDetail(address: Address) {
  return [address.district, address.reference].filter(Boolean).join(", ");
}

/** Where the address and payment screens return to. */
export function returnPath(from: string | undefined) {
  if (from === "sacola") return "/sacola" as const;
  if (from === "perfil") return "/perfil" as const;
  return "/" as const;
}
