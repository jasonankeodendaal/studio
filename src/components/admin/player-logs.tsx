
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { players as allPlayers } from "@/lib/mock-data";
import { PlusCircle, MessageSquare, Ban } from "lucide-react";
import { Search } from "@/components/ui/search";

export function PlayerLogs() {
  const [search, setSearch] = React.useState("");
  const filteredPlayers = allPlayers.filter(player =>
    player.codename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Player Logs</CardTitle>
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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlayers.map(player => (
            <Card key={player.id} className="bg-card/50">
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar>
                  <AvatarImage src={player.avatar} alt={player.codename} />
                  <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{player.codename}</CardTitle>
                  <CardDescription>
                    <Badge variant="secondary" className="mr-2">{player.rank}</Badge>
                    {player.xp} XP
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground mb-4">
                  <h4 className="font-bold text-foreground mb-1">Missions Attended:</h4>
                  {player.missionsCompleted.length > 0 ? (
                     <ul>
                        {player.missionsCompleted.map(missionId => <li key={missionId}>Op #{missionId}</li>)}
                     </ul>
                  ) : (
                    <p>No missions attended yet.</p>
                  )}
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm"><PlusCircle /> Assign XP</Button>
                    <Button variant="outline" size="sm"><MessageSquare /> Message</Button>
                    <Button variant="destructive" size="sm"><Ban /> Suspend</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
