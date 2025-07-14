
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { type Player } from "@/lib/types";
import { MessageSquare, Ban, UserPlus } from "lucide-react";
import { RankIcon } from "../rank-icon";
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
import { useToast } from "@/hooks/use-toast";
import { PlayerLogsFilters } from "./player-logs-filters";
import { AddPlayerForm } from "./add-player-form";

type PlayerLogsProps = {
  players: Player[];
  onSuspendPlayer: (playerId: string) => void;
  onAddPlayer: (player: Omit<Player, 'id'>) => Promise<void>;
};

export function PlayerLogs({ players, onSuspendPlayer, onAddPlayer }: PlayerLogsProps) {
  const { toast } = useToast();
  const [isAddPlayerOpen, setIsAddPlayerOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [rankFilter, setRankFilter] = React.useState("All");
  const [statusFilter, setStatusFilter] = React.useState<"All" | "active" | "suspended">("All");
  const [sortOrder, setSortOrder] = React.useState<"newest" | "oldest">("newest");

  const handleSuspend = async (playerId: string) => {
    try {
        await onSuspendPlayer(playerId);
    } catch(error) {
        toast({
        title: "Error Suspending Player",
        description: "Could not suspend the player. Please try again.",
        variant: "destructive"
        });
    }
  }

  const filteredAndSortedPlayers = React.useMemo(() => {
    let filtered = players;

    if (searchTerm) {
      filtered = filtered.filter(player =>
        player.codename.toLowerCase().includes(searchTerm.toLowerCase()) ||
        player.fullName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (rankFilter !== "All") {
      filtered = filtered.filter(player => player.rank === rankFilter);
    }
    
    if (statusFilter !== "All") {
      filtered = filtered.filter(player => player.status === statusFilter);
    }
    
    // The mock data doesn't have a signup date, so we'll sort by ID for now.
    // In a real app, you'd sort by a 'createdAt' timestamp.
    const sorted = [...filtered].sort((a, b) => {
        if (sortOrder === 'newest') {
            return b.id.localeCompare(a.id);
        } else {
            return a.id.localeCompare(b.id);
        }
    });

    return sorted;
  }, [players, searchTerm, rankFilter, statusFilter, sortOrder]);

  return (
    <>
      <Card className="border-destructive/30">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-destructive">Player Roster</CardTitle>
            <CardDescription>Review player activity and manage users.</CardDescription>
          </div>
           <Button onClick={() => setIsAddPlayerOpen(true)}>
            <UserPlus />
            Create Player
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <PlayerLogsFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              rankFilter={rankFilter}
              onRankChange={setRankFilter}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
            />
          </div>
           <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>Rank</TableHead>
                    <TableHead>Current XP</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedPlayers.map((player) => (
                    <TableRow key={player.id} className={player.status === 'suspended' ? 'bg-destructive/20' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
                            <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-medium">{player.codename}</span>
                             <span className="text-xs text-muted-foreground">{player.fullName}</span>
                            {player.status === 'suspended' && <Badge variant="destructive" className="w-fit mt-1">Suspended</Badge>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                            <RankIcon rankName={player.rank} />
                            <Badge variant="secondary">{player.rank}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>{player.xp}</TableCell>
                      <TableCell className="text-right space-x-2">
                         <Button variant="outline" size="sm"><MessageSquare /> Message</Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="destructive" size="sm" disabled={player.status === 'suspended'}><Ban /> Suspend</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will mark the player as suspended. They will not be able to register for missions.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleSuspend(player.id)}>Suspend Player</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredAndSortedPlayers.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                            No players found matching your criteria.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
          </div>
        </CardContent>
      </Card>
      <AddPlayerForm
        isOpen={isAddPlayerOpen}
        onOpenChange={setIsAddPlayerOpen}
        onPlayerSubmit={onAddPlayer}
      />
    </>
  );
}
