// Etapa 56 (S2, plano do banco): fazer o pedido no servidor.
//
// The phone sends only the bag and the choices (the address it picked, the way to pay, the
// split). This function reads the stores, the items, the charge of the stores and the regra
// geral from the banco, and runs the same rules of the app (src/lib/order-check.ts, with the
// clock of the server, in Brasília). Only then the banco saves the order and gives its number
// and delivery code (place_checked_order). So the price never comes from the phone.
//
// It is built with the rules of src/lib into one file before it goes to the Supabase:
//   bun build supabase/functions/pedido/index.ts --target=browser --format=esm \
//     --outfile <pasta>/index.ts
// When a rule of the price changes in src/lib, the function is built and sent again. The built
// file must have the Brasília time ("America/Sao_Paulo"; src/test/horario-no-servidor.test.ts
// builds it and checks).
//
// Etapa 101 do plano final (U3, parte 1): it reads only the store of the order, its charge and
// its items (in parts, src/lib/db-pages.ts), never the items of all the stores. A bag has one
// store (Cart.storeSlug), so the check sees the same store and items as before.
//
// Etapa 112 (docs/plano-cidades.md): it reads the cities the dono liberated (public.cities) and has
// the list of the cities of Brazil inside (src/data/cidades.txt, built in as text), so it knows the
// city of the store and of the address the same way the app does: a store of a city not liberated
// takes no new order, and delivery goes only to the store's city (picking up, from anywhere). A
// banco without the cities, or with none, checks nothing, as before.
import { applyBrasiliaTime } from "./hora-de-brasilia.ts";
import { createClient } from "@supabase/supabase-js";
import { setCurrentGeneral, defaultGeneral, type GeneralBilling } from "@/lib/billing";
import { setCurrentCatalog, type Catalog } from "@/lib/catalog";
import cityText from "@/data/cidades.txt";
import { readCityList } from "@/lib/cidades";
import { cityRowsOf, missingTable } from "@/lib/cidades-db";
import {
  catalogOfRows,
  ITEM_COLUMNS,
  STORE_COLUMNS,
  type ItemRow,
  type StoreRow,
} from "@/lib/catalog-db";
import type { Cart, Payment, Split } from "@/lib/cart";
import { readAllPages } from "@/lib/db-pages";
import { placeCheck } from "@/lib/order-check";
import { orderToPlace } from "@/lib/orders-db";
import { confirmedOf, isConfirmed } from "@/lib/phone-code";
import type { Address } from "@/lib/sample-data";

// Erro do horário (fonte da verdade 7.237): the rules read the day and the hour in Brasília.
// Called, and not only imported, so the build never leaves it out.
applyBrasiliaTime();

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function answer(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

/** What the phone sends. */
type Sent = {
  cart?: Cart;
  notes?: Record<string, string>;
  addressId?: string;
  payment?: Payment;
  split?: Split;
  /** Polimento 67: "Retirar na loja": no address is sent. */
  pickup?: boolean;
};

const emptyCatalog: Catalog = { stores: [], items: [], couriers: {} };

// Etapa 112: the list of the cities of Brazil, read once when the function starts.
const cityList = readCityList(cityText);

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return answer({ problem: "metodo" }, 405);
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const server = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // Who is asking: the account of the customer, from the entry of the phone.
  const token = (request.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: who } = await server.auth.getUser(token);
  const customerId = who?.user?.id;
  if (!customerId) return answer({ problem: "entre-na-conta" }, 401);

  let sent: Sent;
  try {
    sent = (await request.json()) as Sent;
  } catch {
    return answer({ problem: "pedido-errado" }, 400);
  }
  // Polimento 67: picking up at the store, the order goes without an address.
  const pickup = sent.pickup === true;
  if (!sent.cart || !sent.payment || (!pickup && !sent.addressId)) {
    return answer({ problem: "pedido-errado" }, 400);
  }

  const slug = sent.cart.storeSlug ?? "";
  const [stores, items, billing, settings, address, profile, cities] = await Promise.all([
    server.from("stores").select(STORE_COLUMNS).eq("slug", slug),
    readAllPages((from, to) =>
      server
        .from("menu_items")
        .select(ITEM_COLUMNS)
        .eq("store_slug", slug)
        .order("id")
        .range(from, to),
    ),
    server.from("store_billing").select("store_slug, billing").eq("store_slug", slug),
    server.from("owner_settings").select("billing").maybeSingle(),
    pickup
      ? Promise.resolve({ data: null, error: null })
      : server
          .from("addresses")
          .select("id, label, street, number, complement, district, city, reference")
          .eq("user_id", customerId)
          .eq("id", sent.addressId ?? "")
          .maybeSingle(),
    server.from("profiles").select("name, phone").eq("id", customerId).maybeSingle(),
    server.from("cities").select("code, name, uf, status"),
  ]);
  if (stores.error || items.error || billing.error || settings.error || address.error) {
    return answer({ problem: "sem-conexao" }, 503);
  }
  // Etapa 112: a banco without the cities yet checks no city, as before.
  if (cities.error && !missingTable(cities.error)) return answer({ problem: "sem-conexao" }, 503);
  const cityRows = cities.error ? [] : cityRowsOf(cities.data);
  if (!pickup && !address.data) return answer({ problem: "endereco" }, 400);
  // Etapa 57: the phone of the profile was confirmed by code in the account.
  if (!who.user || !isConfirmed(confirmedOf(who.user), profile.data?.phone ?? "")) {
    return answer({ problem: "celular" }, 409);
  }

  const billingOf = new Map(
    (billing.data as { store_slug: string; billing: unknown }[]).map((row) => [
      row.store_slug,
      row.billing,
    ]),
  );
  const catalog = catalogOfRows(
    {
      stores: (stores.data as unknown as StoreRow[]).map((row) => ({
        ...row,
        billing: (billingOf.get(row.slug) ?? null) as StoreRow["billing"],
      })),
      items: items.data as unknown as ItemRow[],
    },
    emptyCatalog,
  );
  const general =
    ((settings.data as { billing: GeneralBilling } | null)?.billing ?? null) || defaultGeneral;
  // The rules read the current catalog and regra geral; nothing waits between here and the
  // check, so two orders at the same time never mix.
  setCurrentCatalog(catalog);
  setCurrentGeneral(general);
  const result = placeCheck(
    {
      cart: sent.cart,
      notes: sent.notes ?? {},
      address: pickup ? null : (address.data as Address),
      payment: sent.payment,
      split: sent.split ?? { friends: [], units: {} },
      pickup,
    },
    catalog,
    { name: profile.data?.name ?? "", phone: profile.data?.phone ?? "" },
    new Date(),
    { rows: cityRows, list: cityList },
  );
  if ("problem" in result) return answer({ problem: result.problem }, 409);

  const saved = await server.rpc("place_checked_order", {
    p_customer: customerId,
    p_order: orderToPlace(result.order),
  });
  if (saved.error) return answer({ problem: "sem-conexao" }, 503);
  return answer(saved.data);
});
