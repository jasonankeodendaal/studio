
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Mission } from "@/lib/mock-data";
import { Play, Square, CheckCircle, MoreVertical, Skull } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type MissionHeaderProps = {
  mission: Mission;
  onStatusChange: (status: "Upcoming" | "Active" | "Completed") => void;
  onTrackDeathClick: () => void;
};

export function MissionHeader({ mission, onStatusChange, onTrackDeathClick }: MissionHeaderProps) {
  const getStatusVariant = (status: Mission['status']) => {
    switch (status) {
      case 'Active': return 'default';
      case 'Completed': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <Badge variant={getStatusVariant(mission.status)}>{mission.status}</Badge>
        <h1 className="font-headline text-3xl md:text-5xl font-bold tracking-wider mt-2">
          {mission.name}
        </h1>
        <p className="text-muted-foreground mt-1">Mission ID: {mission.id}</p>
      </div>
      <div className="flex items-center gap-2">
        {mission.status === 'Active' && (
          <Button onClick={onTrackDeathClick} variant="destructive">
            <Skull /> Track Elimination
          </Button>
        )}
        {mission.status === 'Upcoming' && (
          <Button onClick={() => onStatusChange('Active')}>
            <Play /> Start Mission
          </Button>
        )}
        {mission.status === 'Active' && (
          <Button onClick={() => onStatusChange('Completed')} variant="destructive">
            <Square /> End Mission
          </Button>
        )}
         {mission.status === 'Completed' && (
          <Button disabled variant="outline">
            <CheckCircle /> Mission Complete
          </Button>
        )}
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <MoreVertical />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Edit Mission</DropdownMenuItem>
                <DropdownMenuItem>Clone Mission</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Delete Mission</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
