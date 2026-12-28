import { ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";

import { appDialogClass, appMainButtonClass, appQuietButtonClass } from "@/components/AppProvider";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  FRAME_MAX_ZOOM,
  FRAMED_IN_THE_MIDDLE,
  frameBox,
  frameShape,
  keepInside,
  type FramedKind,
  type Framing,
} from "@/lib/upload";

/**
 * "Enquadre a logo" / "Enquadre a capa" (pedido do dono, 23/12/2026): after choosing the photo,
 * the store drags it and uses "Aproximar" until the frame shows what it wants. What is inside
 * the frame is exactly what the app shows (the logo square, the capa 16 × 9). Polimento 18:
 * "Enquadre a foto" for the gallery, 4 × 3.
 */
export function PhotoFrame({
  kind,
  src,
  width,
  height,
  onUse,
  onCancel,
}: {
  kind: FramedKind;
  /** The chosen photo, to show inside the frame. */
  src: string;
  width: number;
  height: number;
  onUse: (framing: Framing) => void;
  onCancel: () => void;
}) {
  const [framing, setFraming] = useState<Framing>(FRAMED_IN_THE_MIDDLE);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; from: Framing } | null>(null);

  const box = frameBox(kind, width, height, framing);
  // Polimento 18: a photo of the gallery is "a foto".
  // Etapa 80: the photo of the courier is "a foto" too, in a circle (as the app shows it).
  const name = kind === "galeria" || kind === "rosto" ? "foto" : kind;

  const moveTo = (next: Framing) => setFraming(keepInside(kind, width, height, next));

  return (
    <AlertDialog open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-1 text-left sm:text-left">
          <AlertDialogTitle className="text-[22px] font-bold">Enquadre a {name}</AlertDialogTitle>
          <AlertDialogDescription className="text-base leading-snug text-muted-foreground">
            Arraste a foto e use o Aproximar. O que fica dentro do quadro é o que aparece no app.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div
          ref={frame}
          role="img"
          aria-label={`Como a ${name} vai ficar`}
          className={`relative w-full cursor-grab touch-none overflow-hidden bg-muted select-none active:cursor-grabbing ${kind === "logo" ? "mx-auto max-w-[240px] rounded-[22px]" : kind === "rosto" ? "mx-auto max-w-[240px] rounded-full" : "rounded-xl"}`}
          style={{ aspectRatio: String(frameShape(kind)) }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
              from: framing,
            };
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            const shown = frame.current?.getBoundingClientRect();
            if (!start || start.id !== event.pointerId || !shown || shown.width < 1) return;
            // Screen pixels into photo pixels: the frame shows box.sw photo pixels across.
            const from = frameBox(kind, width, height, start.from);
            const perPixel = from.sw / shown.width;
            moveTo({
              ...start.from,
              x: start.from.x - ((event.clientX - start.x) * perPixel) / width,
              y: start.from.y - ((event.clientY - start.y) * perPixel) / height,
            });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute"
            style={{
              maxWidth: "none",
              left: `${(-box.sx / box.sw) * 100}%`,
              top: `${(-box.sy / box.sh) * 100}%`,
              width: `${(width / box.sw) * 100}%`,
              height: `${(height / box.sh) * 100}%`,
            }}
          />
        </div>

        <label className="flex items-center gap-3">
          <ZoomOut className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
          <span className="sr-only">Aproximar</span>
          <input
            type="range"
            min={1}
            max={FRAME_MAX_ZOOM}
            step={0.01}
            value={framing.zoom}
            onChange={(event) => moveTo({ ...framing, zoom: Number(event.currentTarget.value) })}
            className="h-11 w-full accent-brand"
          />
          <ZoomIn className="size-5 shrink-0 text-brand" strokeWidth={2} />
        </label>

        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <button type="button" className={appMainButtonClass} onClick={() => onUse(framing)}>
            Usar esta foto
          </button>
          <button type="button" className={appQuietButtonClass} onClick={onCancel}>
            Cancelar
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
