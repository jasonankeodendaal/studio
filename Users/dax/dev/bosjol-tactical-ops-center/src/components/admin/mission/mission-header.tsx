

"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Mission } from "@/lib/types";
import { Play, Square, CheckCircle, MoreVertical, Pencil, Copy, Trash2, RotateCw, Skull, ClipboardCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


type MissionHeaderProps = {
  mission: Mission;
  onStatusChange: (status: "Upcoming" | "Active" | "Completed") => void;
  onEdit: () => void;
  onClone: () => void;
  onDelete: () => void;
  onTrackDeath: () => void;
  onFinalizeScores: () => void;
};

export function MissionHeader({ mission, onStatusChange, onEdit, onClone, onDelete, onTrackDeath, onFinalizeScores }: MissionHeaderProps) {
  const getStatusVariant = (status: Mission['status']) => {
    switch (status) {
      case 'Active': return 'default';
      case 'Completed': return 'destructive';
      case 'Scoring': return 'secondary';
      default: return 'secondary';
    }
  };

  const isEditable = mission.status === 'Upcoming';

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
        {mission.status === 'Upcoming' && (
          <Button onClick={() => onStatusChange('Active')}>
            <Play /> Start Mission
          </Button>
        )}
        {mission.status === 'Active' && (
          <>
            <Button onClick={onTrackDeath} variant="destructive">
              <Skull /> Track Elimination
            </Button>
            <Button onClick={() => onStatusChange('Completed')} variant="outline">
              <Square /> End Mission
            </Button>
          </>
        )}
         {mission.status === 'Scoring' && (
          <>
            <Button onClick={onFinalizeScores} variant="default">
              <ClipboardCheck /> Finalize Scores
            </Button>
            <Button onClick={() => onStatusChange('Upcoming')} variant="outline">
              <RotateCw /> Restart Mission
            </Button>
          </>
        )}
        {mission.status === 'Completed' && (
             <div className="flex items-center gap-2 text-primary p-2 rounded-md bg-primary/10 border border-primary/20">
                <CheckCircle />
                <span className="font-semibold">Mission Completed & Scored</span>
             </div>
        )}
        <AlertDialog>
          <DropdownMenu>
              <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                      <MoreVertical />
                  </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                  <DropdownMenuItem onSelect={onEdit} disabled={!isEditable}>
                    <Pencil className="mr-2 h-4 w-4" />
                    <span>Edit Mission</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onClone}>
                    <Copy className="mr-2 h-4 w-4" />
                    <span>Clone Mission</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Delete Mission</span>
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
              </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                      This will move the mission to the recycle bin. It can be restored or permanently deleted from there.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onDelete}>Move to Bin</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </header>
  );
}
