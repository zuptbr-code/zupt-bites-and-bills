import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Store as StoreIcon, X } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { categories } from "@/components/categories";
import { ChoiceChips, TextField, boxClass } from "@/components/Field";
import { panelBarClass, StoreFrame, StoreNotFound } from "@/components/Panel";
import { NoPhotoButton, PhotoError, SendPhotoButton } from "@/components/PhotoUpload";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  ABOUT_LENGTH,
  checkStoreProfile,
  getStore,
  storeProfileOf,
  type ProfileForm,
} from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import type { CategoryId, Store } from "@/lib/sample-data";
import { addToGallery, GALLERY_MAX, removeFromGallery } from "@/lib/gallery";
import { COVER_HINT, LOGO_HINT, galleryHintFor } from "@/lib/upload";
import { panelWordsOf } from "@/lib/palavras";

export const Route = createFileRoute("/painel/$slug_/perfil")({
  head: () => pageHead("Perfil da loja | Zupt", "Logo, capa, nome e o texto sobre a loja.", true),
  component: StoreProfilePage,
});

function StoreProfilePage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/perfil`} />;
  if (!store) return <StoreNotFound />;

  return <ProfileFormScreen key={slug} store={store} />;
}

function ProfileFormScreen({ store }: { store: Store }) {
  const { saveStoreProfile, notify } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<ProfileForm>(storeProfileOf(store));
  const [tried, setTried] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [coverError, setCoverError] = useState("");
  const [galleryError, setGalleryError] = useState("");
  const errors = tried ? checkStoreProfile(form) : {};
  const set = <K extends keyof ProfileForm>(field: K, value: ProfileForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title="Perfil da loja" subtitle={store.name}>
        <Link
          to="/painel/$slug/dados"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="perfil-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          const saved = saveStoreProfile(store.slug, form);
          if (saved.ok) {
            notify("Dados salvos", "O app do cliente já mostra o que mudou.");
            void navigate({ to: "/painel/$slug/dados", params: { slug: store.slug } });
          } else if (saved.error) {
            // No room on the device: the message goes under the photo that changed.
            if (form.cover !== store.cover) setCoverError(saved.error);
            else if (form.gallery.join() !== (store.gallery ?? []).join()) {
              setGalleryError(saved.error);
            } else setLogoError(saved.error);
          }
        }}
        className="space-y-5 px-5 pt-2"
      >
        <section aria-label="Logo">
          <p className="text-[15px] font-bold">Logo</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{LOGO_HINT}</p>
          <div className="mt-2 flex items-center gap-3.5">
            <Picture
              src={form.photo}
              alt={form.photo ? `Logo da ${form.name.trim() || store.name}` : "Sem foto"}
              className="size-24 shrink-0 rounded-[22px] object-cover"
            />
            <div className="flex flex-col items-start gap-2">
              <SendPhotoButton
                kind="logo"
                label="Enviar logo do celular"
                onPhoto={(url) => {
                  setLogoError("");
                  set("photo", url);
                }}
                onError={setLogoError}
              />
              <NoPhotoButton
                label="Logo sem foto"
                onClick={() => {
                  setLogoError("");
                  set("photo", "");
                }}
              />
            </div>
          </div>
          <PhotoError message={logoError} />
        </section>

        <section aria-label="Capa">
          <p className="text-[15px] font-bold">Capa</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{COVER_HINT}</p>
          <Picture
            src={form.cover}
            alt={form.cover ? `Capa da ${form.name.trim() || store.name}` : "Sem foto"}
            className="mt-2 aspect-video w-full max-w-[480px] rounded-[22px] object-cover"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <SendPhotoButton
              kind="capa"
              label="Enviar capa do celular"
              onPhoto={(url) => {
                setCoverError("");
                set("cover", url);
              }}
              onError={setCoverError}
            />
            <NoPhotoButton
              label="Capa sem foto"
              onClick={() => {
                setCoverError("");
                set("cover", "");
              }}
            />
          </div>
          <PhotoError message={coverError} />
        </section>

        {/* Polimento 18 (pedido do dono, 23/12/2026): up to 6 photos, shown in Sobre a loja. */}
        <section aria-label="Fotos da loja">
          <p className="text-[15px] font-bold">Fotos da loja</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {galleryHintFor(panelWordsOf(store.category).galleryWhat)}
          </p>
          {form.gallery.length > 0 && (
            <ul className="mt-2 grid grid-cols-3 gap-2">
              {form.gallery.map((photo, index) => (
                <li key={photo} data-foto-galeria="" className="relative">
                  <Picture
                    src={photo}
                    alt={`Foto ${index + 1} da loja`}
                    frame="aspect-[4/3] w-full rounded-2xl"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Tirar a foto ${index + 1}`}
                    onClick={() => {
                      setGalleryError("");
                      setForm((current) => ({
                        ...current,
                        gallery: removeFromGallery(current.gallery, index),
                      }));
                    }}
                    className="absolute top-1 right-1 flex size-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm"
                  >
                    <X className="size-[18px]" strokeWidth={2.5} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {form.gallery.length < GALLERY_MAX ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <SendPhotoButton
                kind="galeria"
                label="Enviar foto da loja do celular"
                onPhoto={(url) => {
                  setGalleryError("");
                  setForm((current) => ({
                    ...current,
                    gallery: addToGallery(current.gallery, url),
                  }));
                }}
                onError={setGalleryError}
              />
              <span data-fotos-contador="" className="text-sm text-muted-foreground">
                {form.gallery.length} de {GALLERY_MAX} fotos
              </span>
            </div>
          ) : (
            <p data-fotos-contador="" className="mt-2 text-sm font-semibold text-foreground">
              Já são {GALLERY_MAX} fotos, o máximo. Para pôr outra, tire uma.
            </p>
          )}
          <PhotoError message={galleryError} />
        </section>

        <TextField
          label="Nome da loja"
          icon={StoreIcon}
          type="text"
          autoComplete="off"
          placeholder="Ex.: Pizzaria do Zé"
          value={form.name}
          onChange={(event) => set("name", event.target.value)}
          error={errors.name}
        />
        <ChoiceChips<CategoryId>
          label="Tipo"
          options={categories}
          value={form.category}
          onChange={(id) => set("category", id)}
          error={errors.category}
        />
        <TextField
          label="Especialidade"
          type="text"
          autoComplete="off"
          placeholder="Ex.: Pizza, Padaria, Remédios"
          value={form.kind}
          onChange={(event) => set("kind", event.target.value)}
          error={errors.kind}
        />

        <div>
          <label htmlFor="sobre-a-loja" className="block text-[15px] font-bold">
            Sobre a loja (opcional)
          </label>
          <textarea
            id="sobre-a-loja"
            rows={4}
            maxLength={ABOUT_LENGTH}
            placeholder="Conte um pouco sobre a loja"
            aria-invalid={errors.about ? true : undefined}
            value={form.about}
            onChange={(event) => set("about", event.target.value)}
            className={`mt-2 block h-[132px] w-full resize-none px-5 py-4 ${boxClass}`}
          />
          {errors.about ? (
            <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
              {errors.about}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {form.about.length} de {ABOUT_LENGTH} letras
            </p>
          )}
        </div>
      </form>

      <div className={panelBarClass}>
        <button
          type="submit"
          form="perfil-da-loja"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </StoreFrame>
  );
}
