
"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import * as React from "react";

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
            <div className={`grid h-16 grid-cols-${sections.length + 1} items-center justify-center gap-1 text-xs`}>
                {sections.map(section => (
                    <Button
                        key={section.id}
                        variant="ghost"
                        className={`flex h-full w-full flex-col items-center justify-center gap-1 rounded-none text-muted-foreground ${
                            activeSection === section.id ? 'text-primary' : ''
                        }`}
                        onClick={() => handleNavigation(section.id)}
                    >
                        <section.icon className="h-5 w-5" />
                        <span className="truncate text-[10px]">{section.title}</span>
                    </Button>
                ))}
                 <Button
                    variant="ghost"
                    className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-none text-muted-foreground"
                    onClick={onLogout}
                >
                    <LogOut className="h-5 w-5" />
                    <span className="text-[10px]">Logout</span>
                </Button>
            </div>
        </footer>
    );
}
