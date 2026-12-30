// Etapa 109 do plano final (auditoria final, linha i5): as proteções do site no navegador.
//
// - "Só abrir por https": a Vercel e o Lovable já mandam o Strict-Transport-Security nas respostas
//   dos 4 endereços (conferido em 30/12/2026). Ele não entra aqui, para não sair repetido.
// - "Não deixar outro site mostrar o Zupz dentro dele": as respostas do app pedem ao navegador que
//   só o próprio Zupz possa se mostrar dentro de uma moldura (iframe). O app não usa moldura
//   nenhuma hoje; o "'self'" deixa a porta aberta só para ele mesmo.
//
// Só o pedido da moldura: nada de uma política de conteúdo completa, que poderia barrar o captcha,
// o "Entrar com Google", as fotos, as fontes ou o mapa.

export const FRAME_PROTECTION: Readonly<Record<string, string>> = {
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "frame-ancestors 'self'",
};

/**
 * The same response, asking browsers to let only the Zupz itself show it inside a frame. A header
 * the response already has is kept as it is.
 */
export function withFrameProtection(response: Response): Response {
  const missing = Object.entries(FRAME_PROTECTION).filter(([name]) => !response.headers.has(name));
  if (missing.length === 0) return response;
  try {
    for (const [name, value] of missing) response.headers.set(name, value);
    return response;
  } catch {
    // Some responses cannot be changed (a redirect made with Response.redirect, a fetch result):
    // a copy goes out instead, with the same body, status and headers. A response outside the
    // 200–599 range cannot be copied and goes out as it is.
    if (response.status < 200 || response.status > 599) return response;
    const headers = new Headers(response.headers);
    for (const [name, value] of missing) headers.set(name, value);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
}
