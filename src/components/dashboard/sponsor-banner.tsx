
"use client"

import * as React from "react"
import Autoplay from "embla-carousel-autoplay"
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import Image from "next/image"
import type { Sponsor } from "@/lib/types"

export function SponsorBanner({ sponsors }: { sponsors: Sponsor[] }) {
  if (sponsors.length === 0) {
    return null
  }

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  )

  return (
    <Carousel
      plugins={[plugin.current]}
      className="w-full"
      opts={{
        align: "start",
        loop: true,
      }}
    >
      <CarouselContent>
        {sponsors.map((sponsor) => (
          <CarouselItem key={sponsor.id} className="md:basis-1/2 lg:basis-1/3">
            <div className="p-1">
              <Card className="bg-card/30 backdrop-blur-sm">
                <CardContent className="flex items-center gap-4 p-3">
                  <Image
                    src={sponsor.logoUrl}
                    alt={`${sponsor.name} logo`}
                    width={64}
                    height={64}
                    className="rounded-md object-contain h-16 w-16 flex-shrink-0"
                    data-ai-hint="company logo"
                  />
                  <div>
                    <p className="text-xs text-muted-foreground italic">
                      {sponsor.gratitudeMessage}
                    </p>
                    <p className="text-sm font-semibold text-primary">{sponsor.name}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
