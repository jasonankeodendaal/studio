
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { players as initialPlayers, Player } from "@/lib/mock-data";
import { MessageSquare, Ban, Award } from "lucide-react";
import { Search } from "@/components/ui/search";
import { AssignXpDialog } from "./assign-xp-dialog";
import type { Mission } from "@/lib/mock-data";
import type { MissionType, Theme } from "./manage-mission-types";
import { RankIcon } from "../rank-icon";
import { useLocalStorage } from "@/hooks/use-local-storage";

type PlayerLogsProps = {
  missions: Mission[];
  missionTypes: MissionType[];
  missionThemes: Theme[];
};

export function PlayerLogs({ missions, missionTypes, missionThemes }: PlayerLogsProps) {
  const [search, setSearch] = React.useState("");
  const [players, setPlayers] = useLocalStorage<Player[]>("players", initialPlayers);
  const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
  const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);

  const filteredPlayers = players.filter(player =>
    player.codename.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenXpDialog = (player: Player) => {
    setSelectedPlayer(player);
    setIsXpDialogOpen(true);
  };
  
  const handleAssignXp = (playerId: string, xpToAdd: number) => {
    setPlayers(prevPlayers => 
      prevPlayers.map(p => 
        p.id === playerId ? { ...p, xp: p.xp + xpToAdd } : p
      )
    );
    // Here you would typically also make an API call to save the new XP value
  };

  return (
    <>
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="font-headline text-destructive">Player Logs & XP</CardTitle>
          <CardDescription>Review player activity, assign XP, and manage users.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Search
              placeholder="Search by codename..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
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
                <TableRow key={player.id}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={player.avatar} alt={player.codename} />
                        <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{player.codename}</span>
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
                     <Button variant="outline" size="sm" onClick={() => handleOpenXpDialog(player)}>
                        <Award /> Assign XP
                     </Button>
                     <Button variant="outline" size="sm"><MessageSquare /> Message</Button>
                     <Button variant="destructive" size="sm"><Ban /> Suspend</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {selectedPlayer && (
        <AssignXpDialog
          isOpen={isXpDialogOpen}
          onOpenChange={setIsXpDialogOpen}
          player={selectedPlayer}
          missions={missions}
          missionTypes={missionTypes}
          missionThemes={missionThemes}
          onAssignXp={handleAssignXp}
        />
      )}
    </>
  );
}
