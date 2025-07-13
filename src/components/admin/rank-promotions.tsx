
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpCircle } from "lucide-react";
import { players as allPlayers, ranks, type Player } from "@/lib/mock-data";
import { RankIcon } from "../rank-icon";
import { useLocalStorage } from "@/hooks/use-local-storage";

export function RankPromotions() {
  const [players] = useLocalStorage<Player[]>("players", allPlayers);
  const sortedPlayers = [...players].sort((a, b) => b.xp - a.xp);

  const isEligibleForPromotion = (player: Player) => {
    const currentRankIndex = ranks.findIndex(r => r.name === player.rank);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= ranks.length) {
      return false; // Not found or already max rank
    }
    const nextRank = ranks[currentRankIndex + 1];
    return player.xp >= nextRank.xp;
  };

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Rank Promotions</CardTitle>
        <CardDescription>Approve promotions for eligible operators based on XP.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Codename</TableHead>
              <TableHead>Rank</TableHead>
              <TableHead>Rank Badge</TableHead>
              <TableHead>XP</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedPlayers.map(player => (
              <TableRow key={player.id} className={isEligibleForPromotion(player) ? "bg-secondary/30" : ""}>
                <TableCell className="font-medium">{player.codename}</TableCell>
                <TableCell>
                  <Badge variant="outline">{player.rank}</Badge>
                </TableCell>
                <TableCell>
                  <RankIcon rankName={player.rank} />
                </TableCell>
                <TableCell>{player.xp}</TableCell>
                <TableCell>
                  {isEligibleForPromotion(player) ? (
                    <span className="text-primary font-bold">Promotion Eligible</span>
                  ) : (
                    <span className="text-muted-foreground">Sufficient</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {isEligibleForPromotion(player) && (
                    <Button size="sm">
                      <ArrowUpCircle />
                      Promote
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
