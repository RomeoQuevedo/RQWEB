import Image, { type StaticImageData } from "next/image";
import cubaFlag from "@/public/images/romeo-cuba-flag.jpg";
import studio from "@/public/images/romeo-portrait.jpg";
import { Monogram } from "./Monogram";

const PHOTOS: Record<"flag" | "studio", { src: StaticImageData; alt: string }> = {
  // Home page
  flag: {
    src: cubaFlag,
    alt: "Romeo Quevedo in his ring gear and wide-brim hat, holding a Cuban flag over his shoulder against a red backdrop",
  },
  // About page
  studio: {
    src: studio,
    alt: "Romeo Quevedo in his ring gear: wide-brim hat, sunglasses, gold chains and a black and neon-print singlet, posing for the camera",
  },
};

/**
 * Portrait of Romeo in the sunset sticker frame. The frame takes the photo's own shape so nothing is
 * cropped, and a blurred preview shows while it loads.
 */
export function Portrait({ photo = "flag", priority = false }: { photo?: keyof typeof PHOTOS; priority?: boolean }) {
  const { src, alt } = PHOTOS[photo];
  return (
    <figure className="photo-frame" style={{ aspectRatio: `${src.width} / ${src.height}` }}>
      <Image
        src={src}
        alt={alt}
        fill
        quality={90}
        placeholder="blur"
        priority={priority}
        sizes="(min-width: 480px) 440px, calc(100vw - 32px)"
      />
      <Monogram className="photo-frame__mark" />
    </figure>
  );
}
