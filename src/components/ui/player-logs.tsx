

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { type Player } from "@/lib/types";
import { MessageSquare, Ban, Hash } from "lucide-react";
import { Search } from "@/components/ui/search";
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
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

type PlayerLogsProps = {
  players: Player[];
  onSuspendPlayer: (playerId: string) => void;
};

export function PlayerLogs({ players, onSuspendPlayer }: PlayerLogsProps) {
  const [search, setSearch] = React.useState("");
  const { toast } = useToast();

  const filteredPlayers = players.filter(player =>
    player.codename.toLowerCase().includes(search.toLowerCase())
  );
  
  const handleSuspend = async (player: Player) => {
    try {
        await onSuspendPlayer(player.id);
        toast({
            title: "Player Suspended",
            description: `${player.codename} has been suspended.`,
            variant: "destructive"
        });
    } catch(error) {
        toast({
        title: "Error Suspending Player",
        description: "Could not suspend the player. Please try again.",
        variant: "destructive"
        });
    }
  }

  return (
    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="font-headline text-destructive">Player Logs</CardTitle>
          <CardDescription>Review player activity and manage users.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Search
              placeholder="Search by codename..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
                {filteredPlayers.map((player) => (
                  <TableRow key={player.id} className={player.status === 'suspended' ? 'bg-destructive/20' : ''}>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
                          <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{player.codename}</span>
                           <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                              <Hash className="h-3 w-3" />
                              <span>{player.playerCode}</span>
                          </div>
                          {player.status === 'suspended' && <Badge variant="destructive" className="w-fit mt-1">Suspended</Badge>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                          <RankIcon rankName={player.rank} className="h-8 w-8" />
                          <span className="text-xs">{player.rank}</span>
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
                                  <AlertDialogAction onClick={() => handleSuspend(player)}>Suspend Player</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
  );
}
