
"use client";

import {
    Target,
    Shield,
    Users,
    Gem,
    Crown,
    Rocket,
    Skull,
    Crosshair,
    Swords,
    Map,
    Bird,
    Flame,
    Ghost,
    Bone,
    BrainCircuit,
    MountainSnow,
    Diamond
} from 'lucide-react';
import { cn } from "@/lib/utils";

const icons = [
  Target, Shield, Users, Gem, Crown, Rocket, Skull, Crosshair,
  Swords, Map, Bird, Flame, Ghost, Bone, BrainCircuit, MountainSnow, Diamond
];

const IconRow = ({ icons, className }: { icons: React.ElementType[], className?: string }) => (
    <div className={cn("flex flex-shrink-0 items-center justify-around", className)}>
        {icons.map((Icon, i) => (
            <div key={i} className="px-6">
                <Icon className="h-6 w-6 text-primary/30" />
            </div>
        ))}
    </div>
);

export function IconMarquee() {
    return (
        <div className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none z-10">
            <div className="relative flex whitespace-nowrap py-4">
                <div className="animate-marquee-left flex">
                    <IconRow icons={icons} />
                    <IconRow icons={icons} />
                </div>
            </div>
            <div className="relative flex whitespace-nowrap py-4">
                 <div className="animate-marquee-right flex">
                    <IconRow icons={icons} />
                    <IconRow icons={icons} />
                </div>
            </div>
        </div>
    );
}
