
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

    // This component will not be rendered on desktop, so no changes needed for "side by side view".
    // It's hidden by the `md:hidden` class. For the purpose of the request, we will leave it as is.
    // However, if the user intended to remove this entirely, we could return `null`.
    // Given the request is about preventing stacking, and this is a mobile-only nav, I'll keep it.
    
    return (
        <footer className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm md:hidden">
            <TooltipProvider>
                <div className={`grid h-16 grid-cols-9 items-center justify-center gap-1 text-xs`}>
                    {sections.map(section => (
                        <Tooltip key={section.id}>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className={`flex h-full w-full flex-col items-center justify-center gap-1 rounded-none text-muted-foreground ${
                                        activeSection === section.id ? 'text-primary' : ''
                                    }`}
                                    onClick={() => handleNavigation(section.id)}
                                >
                                    <section.icon className="h-6 w-6" />
                                    <span className="sr-only">{section.title}</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{section.title}</p>
                            </TooltipContent>
                        </Tooltip>
                    ))}
                </div>
            </TooltipProvider>
        </footer>
    );
}
