
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { players as initialPlayers, type Mission, type Player } from "@/lib/mock-data";
import { MessageSquare, Ban } from "lucide-react";
import { Search } from "@/components/ui/search";
import { RankIcon } from "../rank-icon";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { MissionType, Theme } from "./manage-mission-types";

type PlayerLogsProps = {
  missions: Mission[];
  missionTypes: MissionType[];
  missionThemes: Theme[];
};

export function PlayerLogs({ missions, missionTypes, missionThemes }: PlayerLogsProps) {
  const [search, setSearch] = React.useState("");
  const [players] = useLocalStorage<Player[]>("players", initialPlayers);

  const filteredPlayers = players.filter(player =>
    player.codename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Card className="border-destructive/30">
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
                        <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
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
                     <Button variant="outline" size="sm"><MessageSquare /> Message</Button>
                     <Button variant="destructive" size="sm"><Ban /> Suspend</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
