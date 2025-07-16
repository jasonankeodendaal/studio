
"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import * as React from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


type MobileFooterNavProps = {
    sections: { id: string; title: string; icon: React.ElementType }[];
    activeSection: string;
    setActiveSection: (sectionId: string) => void;
    onLogout: () => void;
};

export function MobileFooterNav({ sections, activeSection, setActiveSection, onLogout }: MobileFooterNavProps) {
    const handleNavigation = (sectionId: string) => {
        // Use window.location.href to ensure a full page reload and data refresh on mobile
        window.location.href = `/admin?tab=${sectionId}`;
    };

    return (
        <footer className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm md:hidden">
            <TooltipProvider>
                <div className={`grid h-16 grid-cols-8 items-center justify-center gap-1 text-xs`}>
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
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-none text-muted-foreground"
                                onClick={onLogout}
                            >
                                <LogOut className="h-6 w-6" />
                                <span className="sr-only">Logout</span>
                            </Button>
                        </TooltipTrigger>
                         <TooltipContent>
                            <p>Logout</p>
                        </TooltipContent>
                    </Tooltip>
                </div>
            </TooltipProvider>
        </footer>
    );
}
