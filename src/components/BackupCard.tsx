import { Download } from "lucide-react";
import { useState } from "react";

import { PanelCard } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { useLastBackup } from "@/components/useLastBackup";
import { NO_CONNECTION } from "@/lib/auth";
import { clockNow } from "@/lib/clock";
import { backupFile, backupFileName, lastBackupText, readBackupLists } from "@/lib/copia";

/**
 * Etapa 78 do plano do fechamento final (pedido do dono em 28/12/2026): Cópia de segurança, em
 * Configurações. "Baixar cópia agora" baixa um arquivo com as lojas, o cardápio, os pedidos, os
 * entregadores, as avaliações e o dinheiro; fora dele, os contatos dos clientes e as fotos.
 */
export function BackupCard() {
  const { notify, testBank } = useApp();
  const { last, read, remember } = useLastBackup();
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    const lists = await readBackupLists();
    setBusy(false);
    if (!lists) {
      notify("Não deu para baixar a cópia", NO_CONNECTION);
      return;
    }
    const madeAt = clockNow();
    const file = new Blob([JSON.stringify(backupFile(lists, madeAt, testBank), null, 2)], {
      type: "application/json",
    });
    const address = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = address;
    link.download = backupFileName(madeAt);
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(address), 1000);
    remember(madeAt);
    notify("Cópia baixada", "Guarde o arquivo no computador ou no Google Drive.");
  };

  return (
    <PanelCard title="Cópia de segurança">
      <div className="space-y-4 lg:max-w-xl">
        <p className="text-[15px] leading-snug text-muted-foreground">
          Um arquivo com as lojas, o cardápio, os pedidos, os entregadores, as avaliações e o
          dinheiro. Guarde no computador ou no Google Drive, sem mandar para ninguém.
        </p>
        <p className="rounded-2xl bg-background px-4 py-3 text-[15px] leading-snug">
          Ficam fora do arquivo o celular, o e-mail e o endereço dos clientes (pela lei de dados) e
          as fotos, que continuam guardadas no Supabase.
        </p>
        <button
          type="button"
          onClick={() => void download()}
          disabled={busy}
          aria-busy={busy || undefined}
          className="flex h-[58px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[17px] font-bold text-primary-foreground disabled:opacity-60 lg:w-64"
        >
          <Download className="size-5" strokeWidth={2.25} />
          {busy ? "Baixando a cópia…" : "Baixar cópia agora"}
        </button>
        <p role="status" className="min-h-6 text-[15px] text-muted-foreground">
          {read ? lastBackupText(last) : ""}
        </p>
      </div>
    </PanelCard>
  );
}
