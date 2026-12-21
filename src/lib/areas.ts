// The four areas of the app (fonte da verdade, seção 14.1 and 15.1) and where each one starts.
// The "Voltar ao início" of the page not found and of the error page goes to the start of the
// area the address belongs to (Etapa 44, seção 16.19).

/** The start of the area of a path: Painel da loja, Painel da Zupt, app do entregador or app do cliente. */
export function areaHome(pathname: string): "/painel" | "/admin" | "/entregador" | "/" {
  const first = pathname.split("/")[1] ?? "";
  if (first === "painel") return "/painel";
  if (first === "admin") return "/admin";
  if (first === "entregador") return "/entregador";
  return "/";
}
