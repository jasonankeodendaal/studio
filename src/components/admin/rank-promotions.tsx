
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpCircle } from "lucide-react";
import { ranks, type Player } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { useToast } from "@/hooks/use-toast";

type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
  const { toast } = useToast();
  const sortedPlayers = [...players].sort((a, b) => b.xp - a.xp);

  const getNextRank = (currentRankName: string) => {
    const currentRankIndex = ranks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= ranks.length) {
      return null;
    }
    return ranks[currentRankIndex + 1];
  }

  const isEligibleForPromotion = (player: Player) => {
    const nextRank = getNextRank(player.rank);
    if (!nextRank) return false;
    return player.xp >= nextRank.xp;
  };
  
  const handlePromote = async (player: Player) => {
    const nextRank = getNextRank(player.rank);
    if (!nextRank) return;

    try {
        onPromotePlayer(player.id, nextRank.name);
        toast({
            title: "Player Promoted!",
            description: `${player.codename} has been promoted to ${nextRank.name}.`
        });
    } catch(error) {
        toast({
            variant: "destructive",
            title: "Promotion Failed",
            description: `Could not promote ${player.codename}. Please try again.`
        });
    }
  }

  return (
    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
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
                  <div className="flex items-center gap-2">
                    <RankIcon rankName={player.rank} />
                    <Badge variant="outline">{player.rank}</Badge>
                  </div>
                </TableCell>
                <TableCell>{player.xp}</TableCell>
                <TableCell>
                  {isEligibleForPromotion(player) ? (
                    <span className="text-primary font-bold">Promotion to {getNextRank(player.rank)?.name}</span>
                  ) : (
                    <span className="text-muted-foreground">Sufficient</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {isEligibleForPromotion(player) && (
                    <Button size="sm" onClick={() => handlePromote(player)}>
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
