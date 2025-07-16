
"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import BadgeIcon from "./rank-badge-v3"; // Use the new V3 badge

type RankIconProps = {
    rankName: string;
    className?: string;
};

export function RankIcon({ rankName, className }: RankIconProps) {
  const rank = ranks.find(r => r.name === rankName);
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("flex items-center justify-center", className)}>
             {rank && rank.style && rank.division !== undefined ? (
                <BadgeIcon style={rank.style} division={rank.division} />
             ) : (
                <div className="w-full h-full bg-muted rounded-md flex items-center justify-center text-foreground">?</div>
             )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{rankName} ({rank?.tier})</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
