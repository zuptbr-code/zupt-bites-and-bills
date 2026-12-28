import { encode } from "uqr";

// Etapa 75 do plano do fechamento final (28/12/2026): o QR code do cartaz da loja, feito no
// próprio aparelho, sem mandar o link para nenhum site de fora.

/** The squares of the QR code (true is black), without the white border. */
export function qrMatrix(text: string): boolean[][] {
  return encode(text, { ecc: "M", border: 0 }).data;
}

/** The white border every reader needs around the code, in squares. */
export const QR_BORDER = 4;

/** The black squares as one drawing (each run of a line is one rectangle). */
export function qrPath(matrix: boolean[][]): string {
  const parts: string[] = [];
  matrix.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      let end = x;
      while (end < row.length && row[end]) end += 1;
      parts.push(`M${x} ${y}h${end - x}v1h-${end - x}z`);
      x = end;
    }
  });
  return parts.join("");
}

/** The name of the downloaded picture: qr-code-curto-burguer.png. */
export function qrFileName(slug: string) {
  return `qr-code-${slug}.png`;
}
