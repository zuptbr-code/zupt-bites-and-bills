import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useId, useState } from "react";

import { AdminGate, AdminLayout, PanelCard } from "@/components/Admin";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { TextField, boxClass } from "@/components/Field";
import {
  PIX_KEY_LENGTH,
  RECEIVER_LENGTH,
  checkSettings,
  dueDays,
  type OwnerSettings,
} from "@/lib/finance";
import { pageHead } from "@/lib/head";
import { sampleOwnerSettings } from "@/lib/sample-data";

export const Route = createFileRoute("/admin/configuracoes")({
  head: () =>
    pageHead("Configurações | Painel da Zupt", "Chave Pix e vencimento das comissões.", true),
  component: AdminSettingsPage,
});

/** Tela 52 — Configurações (dono), Etapa 20. */
function AdminSettingsPage() {
  return (
    <AdminGate back="/admin/configuracoes">
      <AdminSettings />
    </AdminGate>
  );
}

function AdminSettings() {
  const { ownerSettings, saveOwnerSettings, ownerResetDemo, notify } = useApp();
  const [form, setForm] = useState<OwnerSettings>(ownerSettings);
  const [tried, setTried] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const dayId = useId();
  const errors = tried ? checkSettings(form) : {};

  return (
    <AdminLayout active="configuracoes" title="Configurações">
      <main className="space-y-6">
        <PanelCard title="Recebimento das comissões">
          <form
            noValidate
            className="space-y-5 lg:max-w-xl"
            onSubmit={(event) => {
              event.preventDefault();
              setTried(true);
              if (saveOwnerSettings(form)) {
                setTried(false);
                setForm((current) => ({
                  ...current,
                  pixKey: current.pixKey.trim(),
                  receiver: current.receiver.trim(),
                }));
                notify("Configurações salvas", "As comissões já seguem o que mudou.");
              }
            }}
          >
            <TextField
              label="Chave Pix da Zupt"
              value={form.pixKey}
              maxLength={PIX_KEY_LENGTH}
              autoComplete="off"
              error={errors.pixKey}
              onChange={(event) => setForm({ ...form, pixKey: event.target.value })}
            />
            <TextField
              label="Nome de quem recebe"
              value={form.receiver}
              maxLength={RECEIVER_LENGTH}
              autoComplete="off"
              error={errors.receiver}
              onChange={(event) => setForm({ ...form, receiver: event.target.value })}
            />
            <div>
              <label htmlFor={dayId} className="block text-[15px] font-bold">
                Vencimento das comissões
              </label>
              <select
                id={dayId}
                value={form.dueDay}
                onChange={(event) => setForm({ ...form, dueDay: Number(event.target.value) })}
                className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
              >
                {dueDays.map((day) => (
                  <option key={day} value={day}>
                    Dia {day} do mês seguinte
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground lg:w-64"
            >
              Salvar
            </button>
          </form>
        </PanelCard>

        <PanelCard>
          <button
            type="button"
            onClick={() => setAskReset(true)}
            className="flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
          >
            <RotateCcw className="size-5" strokeWidth={2} />
            Recomeçar com os dados de exemplo
          </button>
        </PanelCard>
      </main>

      <AlertDialog open={askReset} onOpenChange={setAskReset}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Recomeçar?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              O app do cliente, o Painel da loja e o Painel da Zupt voltam a ser os de exemplo. Você
              continua no Painel da Zupt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={appMainButtonClass}
              onClick={() => {
                ownerResetDemo();
                setForm(sampleOwnerSettings);
                setTried(false);
              }}
            >
              Recomeçar
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
