import { Picture } from "@/components/Picture";
import { galleryAlt, galleryWide } from "@/lib/gallery";

/**
 * Polimento 18 (pedido do dono, 23/12/2026): "Fotos da loja" in Sobre a loja, the photos the
 * store chose in the Perfil da loja (up to 6: fachada, cozinha, equipe, ambiente), two by two;
 * with an odd number, the first takes the whole width. Each photo waits on a light shape with a
 * shine and comes in smoothly (Polimento 1). Nothing shows while the store has no photo.
 */
export function StoreGallery({ name, photos }: { name: string; photos: string[] }) {
  if (photos.length === 0) return null;
  return (
    <section aria-labelledby="fotos-da-loja">
      <h2 id="fotos-da-loja" className="text-xl font-bold">
        Fotos da loja
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {photos.map((photo, index) => (
          <li
            key={photo}
            data-foto-da-loja=""
            className={galleryWide(photos.length, index) ? "col-span-2" : ""}
          >
            <Picture
              src={photo}
              alt={galleryAlt(name, index, photos.length)}
              loading="lazy"
              frame="aspect-[4/3] w-full rounded-3xl"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
