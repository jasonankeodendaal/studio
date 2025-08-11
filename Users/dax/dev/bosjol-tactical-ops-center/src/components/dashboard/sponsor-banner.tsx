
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
              <Card className="bg-card/30 backdrop-blur-sm border-2 border-primary/10 hover:border-primary/50 transition-all group">
                <CardContent className="relative flex flex-col items-center text-center gap-4 p-6">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/10 opacity-50 group-hover:opacity-100 transition-opacity"/>
                     <Image
                        src={sponsor.logoUrl}
                        alt={`${sponsor.name} logo`}
                        width={128}
                        height={128}
                        className="rounded-lg object-contain h-24 w-32 flex-shrink-0 z-10"
                        data-ai-hint="company logo"
                    />
                    <div className="z-10">
                        <p className="text-lg font-bold text-primary">{sponsor.name}</p>
                        <p className="text-sm font-semibold text-foreground">{sponsor.sponsorshipDetails}</p>
                        <p className="text-xs text-muted-foreground italic mt-2">
                          "{sponsor.gratitudeMessage}"
                        </p>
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
