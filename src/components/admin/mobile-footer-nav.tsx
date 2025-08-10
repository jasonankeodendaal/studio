
"use client";

import { Button } from "@/components/ui/button";
import * as React from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


type MobileFooterNavProps = {
    sections: { id: string; title: string; icon: React.ElementType }[];
    activeSection: string;
};

export function MobileFooterNav({ sections, activeSection }: MobileFooterNavProps) {
    const handleNavigation = (sectionId: string) => {
        window.location.href = `/admin?tab=${sectionId}`;
    };
    
    // This component is now hidden entirely to enforce the desktop view.
    return null;
}
