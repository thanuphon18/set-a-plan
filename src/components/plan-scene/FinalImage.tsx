import Image from "next/image";
import houseAtDusk from "@/assets/house-dusk.jpg";

/**
 * Rendering of the sample house, framed to match FRAME in draw.ts so the line
 * model lands on it. Replace the file with a real 16:9 front-on photo, then
 * adjust FRAME to the photo's facade position.
 */
export function FinalImage({ alt }: { alt: string }) {
  return (
    <>
      <Image
        src={houseAtDusk}
        alt={alt}
        fill
        loading="eager"
        // Covers the viewport at 16:9, so tall screens need more than 100vw
        sizes="max(100vw, 178vh)"
        className="object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/75 to-transparent" />
    </>
  );
}
