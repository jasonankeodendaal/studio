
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

const MarqueeRow = ({ icons, animationClass }: { icons: typeof icons, animationClass: string }) => (
  <div className={`flex min-w-full shrink-0 items-center justify-around ${animationClass}`}>
    {icons.map((icon, index) => (
      <div key={index} className="flex-shrink-0 mx-8">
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
);

export function IconMarquee() {
  const allIcons = [...icons, ...icons, ...icons]; // Triple the icons for smoother loop

  return (
    <div className="absolute inset-0 z-0 flex flex-col justify-around h-full w-full overflow-hidden opacity-5 space-y-4 py-8">
       <div className="relative flex w-full overflow-hidden">
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-left" />
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-left" />
       </div>
       <div className="relative flex w-full overflow-hidden">
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-right" />
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-right" />
       </div>
       <div className="relative flex w-full overflow-hidden">
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-left" />
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-left" />
       </div>
       <div className="relative flex w-full overflow-hidden">
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-right" />
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-right" />
       </div>
        <div className="relative flex w-full overflow-hidden">
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-left" />
        <MarqueeRow icons={allIcons} animationClass="animate-marquee-left" />
       </div>
    </div>
  );
}
