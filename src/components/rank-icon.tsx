
"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { RankBadge } from "./rank-badge";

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
          <div className={cn("flex items-center justify-center h-8 w-8", className)}>
             {rank ? <RankBadge rankName={rank.name} /> : <HelpCircle className="h-5 w-5 text-muted-foreground" />}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{rankName}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
