
"use client";

import Image from "next/image";

const icons = [
  { src: "https://iili.io/FV1Ao2n.png", alt: "Icon 1" },
  { src: "https://iili.io/FV1AqBI.png", alt: "Icon 2" },
  { src: "https://iili.io/FV1AKLN.png", alt: "Icon 3" },
  { src: "https://iili.io/FV1ACrX.png", alt: "Icon 4" },
  { src: "https://iili.io/FV1AuI4.png", alt: "Icon 5" },
  { src: "https://iili.io/FV1AIpf.png", alt: "Icon 6" },
  { src: "https://iili.io/FV1AAhl.png", alt: "Icon 7" },
  { src: "https://iili.io/FV1ARQ2.png", alt: "Icon 8" },
  { src: "https://iili.io/FVlDhGe.png", alt: "Icon 9" },
];

// We duplicate the icons to create a seamless looping effect
const allIcons = [...icons, ...icons];

export function IconMarquee() {
  return (
    <div className="relative flex w-full overflow-hidden py-4 my-4 bg-black/30 border-y border-destructive/50">
      <div className="flex min-w-full shrink-0 items-center justify-around animate-marquee">
        {allIcons.map((icon, index) => (
          <div key={index} className="flex-shrink-0 mx-4">
            <Image
              src={icon.src}
              alt={icon.alt}
              width={80}
              height={80}
              className="object-contain h-20 w-auto"
              data-ai-hint="weapon icon"
            />
          </div>
        ))}
      </div>
       <div className="absolute top-0 left-0 flex min-w-full shrink-0 items-center justify-around animate-marquee [animation-delay:-15s]">
         {allIcons.map((icon, index) => (
          <div key={index} className="flex-shrink-0 mx-4">
            <Image
              src={icon.src}
              alt={icon.alt}
              width={80}
              height={80}
              className="object-contain h-20 w-auto"
              data-ai-hint="weapon icon"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
