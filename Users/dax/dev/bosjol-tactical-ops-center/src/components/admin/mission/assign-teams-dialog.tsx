
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Mission, Player, RegisteredPlayer, Team } from "@/lib/types";
import { Loader2, Play, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";

type AssignTeamsDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mission: Mission;
  players: (Player & RegisteredPlayer)[];
  onConfirm: (assignments: { [playerId: string]: Team }) => Promise<void>;
};

export function AssignTeamsDialog({ isOpen, onOpenChange, mission, players, onConfirm }: AssignTeamsDialogProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [assignments, setAssignments] = React.useState<{ [playerId: string]: Team }>({});

  React.useEffect(() => {
    if (isOpen) {
      const initialAssignments = players.reduce((acc, player) => {
        acc[player.id] = player.team || 'Unassigned';
        return acc;
      }, {} as { [playerId: string]: Team });
      setAssignments(initialAssignments);
    }
  }, [isOpen, players]);

  const handleAssignmentChange = (playerId: string, team: Team) => {
    setAssignments(prev => ({ ...prev, [playerId]: team }));
  };

  const handleAutoBalance = () => {
    const shuffledPlayers = [...players].sort(() => 0.5 - Math.random());
    const newAssignments: { [playerId: string]: Team } = {};
    const midPoint = Math.ceil(shuffledPlayers.length / 2);
    
    shuffledPlayers.forEach((player, index) => {
        newAssignments[player.id] = index < midPoint ? 'Alpha' : 'Bravo';
    });
    setAssignments(newAssignments);
  };
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onConfirm(assignments);
    setIsSubmitting(false);
  };

  const isReadyToStart = players.every(p => assignments[p.id] && assignments[p.id] !== 'Unassigned');
  const teamAlphaCount = Object.values(assignments).filter(t => t === 'Alpha').length;
  const teamBravoCount = Object.values(assignments).filter(t => t === 'Bravo').length;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Assign Teams & Start Mission</DialogTitle>
          <DialogDescription>
            Assign each player to a team. The mission cannot start until all players are assigned.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-between items-center p-2 bg-muted rounded-md">
            <div className="flex gap-4">
                <div className="font-bold">Team Alpha: <span className="text-primary">{teamAlphaCount}</span></div>
                <div className="font-bold">Team Bravo: <span className="text-destructive">{teamBravoCount}</span></div>
            </div>
            <Button variant="outline" size="sm" onClick={handleAutoBalance}><Shuffle className="mr-2 h-4 w-4" /> Auto-Balance</Button>
        </div>

        <ScrollArea className="h-96 pr-4">
            <div className="space-y-2">
                {players.map(player => (
                    <div key={player.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-x-4 gap-y-2 p-2 border rounded-md">
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar"/>
                                <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">{player.codename}</span>
                        </div>
                        <RadioGroup 
                            value={assignments[player.id]} 
                            onValueChange={(value: Team) => handleAssignmentChange(player.id, value)}
                            className="flex-grow grid grid-cols-3 sm:grid-cols-5 gap-1"
                        >
                            <Label className={cn("flex items-center justify-center p-1 rounded-md border cursor-pointer text-xs h-8", assignments[player.id] === 'Unassigned' && 'bg-secondary ring-2 ring-ring')}>
                                <RadioGroupItem value="Unassigned" className="sr-only" /> Unassigned
                            </Label>
                            <Label className={cn("flex items-center justify-center p-1 rounded-md border cursor-pointer text-xs h-8", assignments[player.id] === 'Alpha' && 'bg-primary/80 ring-2 ring-primary')}>
                                <RadioGroupItem value="Alpha" className="sr-only" /> Alpha
                            </Label>
                             <Label className={cn("flex items-center justify-center p-1 rounded-md border cursor-pointer text-xs h-8", assignments[player.id] === 'Bravo' && 'bg-destructive/80 ring-2 ring-destructive')}>
                                <RadioGroupItem value="Bravo" className="sr-only" /> Bravo
                            </Label>
                             <Label className={cn("flex items-center justify-center p-1 rounded-md border cursor-pointer text-xs h-8", assignments[player.id] === 'Floater' && 'bg-muted-foreground/80 ring-2 ring-muted-foreground')}>
                                <RadioGroupItem value="Floater" className="sr-only" /> Floater
                            </Label>
                             <Label className={cn("flex items-center justify-center p-1 rounded-md border cursor-pointer text-xs h-8", assignments[player.id] === 'Sit Out' && 'bg-muted/80 ring-2 ring-muted')}>
                                <RadioGroupItem value="Sit Out" className="sr-only" /> Sit Out
                            </Label>
                        </RadioGroup>
                    </div>
                ))}
            </div>
        </ScrollArea>
        
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting || !isReadyToStart} onClick={handleSubmit}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play />}
            {isSubmitting ? 'Starting...' : 'Confirm Teams & Start Mission'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
