import type { ProductArtKind } from '../lib/types';
import cremaFacial from '../assets/products/crema-facial.webp';
import cremaCorporal from '../assets/products/crema-corporal.webp';
import desmaquillante from '../assets/products/desmaquillante.webp';
import jabonLiquido from '../assets/products/jabon-liquido.webp';
import jabonBarra from '../assets/products/jabon-barra.webp';

/** Fotografías oficiales de producto (optimizadas a WebP 640 px en src/assets/products). */
export const PRODUCT_IMAGES: Record<ProductArtKind, string> = {
  'crema-facial': cremaFacial,
  'crema-corporal': cremaCorporal,
  desmaquillante,
  'jabon-liquido': jabonLiquido,
  'jabon-barra': jabonBarra,
};

/**
 * Imagen de producto. Las fotos tienen fondo blanco: `mix-blend-multiply`
 * sobre el fondo crema las integra con la paleta sin recortes.
 */
export function ProductArt({ kind, className = 'h-44 w-full', alt = '' }: { kind: ProductArtKind; className?: string; alt?: string }) {
  return (
    <div className={`bg-gradient-to-b from-[#FBF8F2] to-[#F3EADB] ${className}`}>
      <img
        src={PRODUCT_IMAGES[kind]}
        alt={alt}
        loading="lazy"
        draggable={false}
        className="h-full w-full object-contain mix-blend-multiply brightness-[1.06] contrast-[1.03] transition duration-500 group-hover:scale-[1.04]"
      />
    </div>
  );
}
