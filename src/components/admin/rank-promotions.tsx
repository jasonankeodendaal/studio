
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Player, Rank } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { ranks } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Separator } from "../ui/separator";
import { Award, BarChart, Gem, Trophy, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

const tiers = {
    "Tier 1: Recruits": ranks.slice(0, 7),
    "Tier 2: Fighters": ranks.slice(7, 14),
    "Tier 3: Leaders": ranks.slice(14, 22),
    "Tier 4: Legends": ranks.slice(22, 32),
    "Tier 5: Mythic Prestige": ranks.slice(32),
};

export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
    const [api, setApi] = React.useState<CarouselApi>()
    const [current, setCurrent] = React.useState(0)
    const [count, setCount] = React.useState(0)
    
    React.useEffect(() => {
        if (!api) return;

        setCount(api.scrollSnapList().length);
        setCurrent(api.selectedScrollSnap() + 1);

        api.on("select", () => {
            setCurrent(api.selectedScrollSnap() + 1);
        });
    }, [api]);

  return (
    <>
      <Card className="bg-transparent border-none shadow-none">
        <CardContent className="p-0">
          <Carousel 
            setApi={setApi} 
            className="w-full"
            opts={{
                align: "start",
            }}
          >
            <CarouselContent>
              {Object.entries(tiers).map(([tierName, tierRanks]) =>
                tierRanks.map((rank, index) => (
                  <CarouselItem key={rank.name} className="basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5">
                    <div className="p-1 h-full">
                       <div className="flex flex-col items-center justify-between text-center bg-card/50 backdrop-blur-sm border-white/20 p-4 rounded-lg h-full">
                         {index === 0 && (
                            <p className="text-xs font-bold text-destructive tracking-widest uppercase absolute -top-2 bg-background px-2">{tierName}</p>
                         )}
                         <div className="flex-grow flex flex-col items-center justify-center">
                            <RankIcon rankName={rank.name} className="w-24 h-24 md:w-32 md:h-32 my-4" />
                            <h3 className="font-headline text-lg text-white">{rank.name}</h3>
                         </div>
                         <p className="font-mono text-sm text-primary">{rank.xp.toLocaleString()}+ XP</p>
                       </div>
                    </div>
                  </CarouselItem>
                ))
              )}
            </CarouselContent>
            <CarouselPrevious className="left-0 md:-left-12" />
            <CarouselNext className="right-0 md:-right-12" />
          </Carousel>
        </CardContent>
      </Card>
    </>
  );
}
