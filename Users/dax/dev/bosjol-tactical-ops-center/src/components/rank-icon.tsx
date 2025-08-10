

"use client";

import * as React from "react";
import Image from "next/image";
import { ranks } from "@/lib/mock-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import BadgeIcon from "./rank-badge-v3"; // Use the new V3 badge
import type { Rank } from "@/lib/types";

type RankIconProps = {
    rankName?: string;
    rank?: Rank;
    className?: string;
};

export function RankIcon({ rankName, rank: rankProp, className }: RankIconProps) {
  const rank = rankProp || ranks.find(r => r.name === rankName);
  
  if (!rank) {
      return <div className={cn("w-full h-full bg-muted rounded-md flex items-center justify-center text-foreground", className)}>?</div>;
  }
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("flex items-center justify-center", className)}>
             {rank.imageUrl ? (
                <Image src={rank.imageUrl} alt={rank.name} width={64} height={64} className="object-contain w-full h-full" />
             ) : rank.style && rank.division !== undefined ? (
                <BadgeIcon style={rank.style} division={rank.division} />
             ) : (
                <div className="w-full h-full bg-muted rounded-md flex items-center justify-center text-foreground">?</div>
             )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{rank.name} ({rank.tier})</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
