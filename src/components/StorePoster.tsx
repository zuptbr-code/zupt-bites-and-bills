import { Download, Printer } from "lucide-react";
import { useMemo } from "react";

import { useApp } from "@/components/AppProvider";
import { Picture } from "@/components/Picture";
import { ZuptLogo } from "@/components/ZuptLogo";
import { QR_BORDER, qrFileName, qrMatrix, qrPath } from "@/lib/qr";
import type { Store } from "@/lib/sample-data";

// Etapa 75 do plano do fechamento final (pedido do dono em 28/12/2026): o cartaz com o QR code
// da loja, para o balcão, a mesa ou a porta. O mesmo no Painel da loja e no Painel da Zupt.

/** The QR code of a link, drawn sharp at any size (screen and paper). */
export function QrCode({
  text,
  label,
  className,
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const matrix = useMemo(() => qrMatrix(text), [text]);
  const side = matrix.length + QR_BORDER * 2;
  return (
    <svg
      viewBox={`${-QR_BORDER} ${-QR_BORDER} ${side} ${side}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect x={-QR_BORDER} y={-QR_BORDER} width={side} height={side} fill="#FFFFFF" />
      <path d={qrPath(matrix)} fill="#000000" />
    </svg>
  );
}

/**
 * Only the cartaz goes to the paper, on a whole A4 sheet. The sizes inside the cartaz follow
 * its width (cqw), so the screen shows the same cartaz the printer prints.
 */
const PRINT_STYLE = `
@media print {
  @page { size: A4 portrait; margin: 0; }
  html, body { background: #FFFFFF !important; }
  body * { visibility: hidden !important; }
  [data-cartaz], [data-cartaz] * { visibility: visible !important; }
  [data-cartaz] {
    position: fixed !important; left: 0 !important; top: 0 !important;
    width: 210mm !important; height: 297mm !important; max-width: none !important;
    margin: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
    print-color-adjust: exact; -webkit-print-color-adjust: exact;
  }
}`;

/** The cartaz: logo and name of the store, "Peça pelo Zupt", the QR code and the link. */
export function StorePoster({ store, link }: { store: Store; link: string }) {
  return (
    <div
      data-cartaz=""
      className="@container mx-auto flex aspect-[210/297] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl border border-border bg-white text-foreground shadow-sm"
    >
      <div className="flex flex-1 flex-col items-center px-[8cqw] pt-[8cqw] text-center">
        <Picture
          src={store.photo}
          alt={`Logo da ${store.name}`}
          className="size-[18cqw] rounded-[4.5cqw] object-cover"
        />
        <p className="mt-[3cqw] text-[7.5cqw] leading-tight font-bold break-words">{store.name}</p>
        <p className="mt-[1cqw] text-[5cqw] font-semibold text-brand">Peça pelo Zupt</p>
        <QrCode
          text={link}
          label={`QR code do link da ${store.name}`}
          className="mt-[4cqw] w-[60cqw]"
        />
        <p className="mt-[2cqw] text-[4.6cqw] font-bold">Aponte a câmera do celular</p>
        <p className="mt-[1cqw] text-[3.4cqw] break-all text-muted-foreground">{link}</p>
      </div>
      <div className="flex items-center justify-center bg-brand py-[4cqw]">
        <ZuptLogo className="w-[24cqw]" />
      </div>
    </div>
  );
}

/** The QR code as a picture (for the Instagram or the WhatsApp status), with the store name. */
async function downloadQr(store: Store, link: string) {
  const size = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const draw = canvas.getContext("2d");
  if (!draw) return false;
  await document.fonts?.load("700 54px Gabarito").catch(() => undefined);
  draw.fillStyle = "#FFFFFF";
  draw.fillRect(0, 0, size, size);
  const matrix = qrMatrix(link);
  const cell = Math.floor(760 / (matrix.length + QR_BORDER * 2));
  const qrSide = cell * matrix.length;
  const left = Math.round((size - qrSide) / 2);
  const top = 90 + cell * QR_BORDER;
  draw.fillStyle = "#000000";
  matrix.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) draw.fillRect(left + x * cell, top + y * cell, cell, cell);
    }),
  );
  draw.textAlign = "center";
  draw.fillStyle = "#0F3D2E";
  draw.font = "700 54px Gabarito, sans-serif";
  const nameTop = top + qrSide + cell * QR_BORDER + 70;
  draw.fillText(store.name, size / 2, nameTop, size - 120);
  draw.font = "600 40px Gabarito, sans-serif";
  draw.fillText("Peça pelo Zupt", size / 2, nameTop + 62, size - 120);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = qrFileName(store.slug);
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

/** The preview, Imprimir and Baixar o QR code. */
export function StorePosterScreen({ store, link }: { store: Store; link: string }) {
  const { notify } = useApp();
  return (
    <div className="space-y-4">
      <style>{PRINT_STYLE}</style>
      <p className="text-base text-muted-foreground">
        Imprima e deixe no balcão, na mesa ou na porta. Quem apontar a câmera do celular abre a loja
        no Zupt.
      </p>
      <StorePoster store={store} link={link} />
      <div className="mx-auto grid max-w-[420px] gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          <Printer className="size-5" strokeWidth={2.25} />
          Imprimir
        </button>
        <button
          type="button"
          onClick={async () => {
            const ok = await downloadQr(store, link).catch(() => false);
            if (!ok) notify("Não deu para baixar", "Tente de novo daqui a pouco.");
          }}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-border bg-card text-base font-bold"
        >
          <Download className="size-5" strokeWidth={2.25} />
          Baixar o QR code
        </button>
        <p className="text-center text-[15px] text-muted-foreground">
          A imagem do QR code serve para o Instagram e o status do WhatsApp.
        </p>
      </div>
    </div>
  );
}
