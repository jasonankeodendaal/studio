
"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { UnknownBadge } from "./cs-rank-badge";

type RankIconProps = {
    rankName: string;
    className?: string;
};

export function RankIcon({ rankName, className }: RankIconProps) {
  const rank = ranks.find(r => r.name === rankName);
  const IconComponent = rank ? rank.icon : UnknownBadge;
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("flex items-center justify-center", className)}>
             <IconComponent className="w-full h-full" />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{rankName}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
