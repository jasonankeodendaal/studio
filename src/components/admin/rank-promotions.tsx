

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpCircle, BarChart } from "lucide-react";
import type { Player, Rank } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { useToast } from "@/hooks/use-toast";
import { ranks } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "../ui/separator";


type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
  const { toast } = useToast();
  const sortedPlayers = [...players].sort((a, b) => b.xp - a.xp);

  const getNextRank = (currentRankName: string): Rank | null => {
    const currentRankIndex = ranks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= ranks.length) {
      return null;
    }
    return ranks[currentRankIndex + 1];
  }

  const isEligibleForPromotion = (player: Player): boolean => {
    const nextRank = getNextRank(player.rank);
    if (!nextRank) return false;
    return player.xp >= nextRank.xp;
  };
  
  const handlePromote = async (player: Player) => {
    const nextRank = getNextRank(player.rank);
    if (!nextRank) return;

    try {
        await onPromotePlayer(player.id, nextRank.name);
         toast({
            title: "Player Promoted!",
            description: `${player.codename} has been promoted to ${nextRank.name}.`,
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
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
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
                            {sortedPlayers.map(player => {
                            const nextRank = getNextRank(player.rank);
                            const eligible = isEligibleForPromotion(player);
                            return (
                                <TableRow key={player.id} className={eligible ? "bg-secondary/30" : ""}>
                                <TableCell className="font-medium">{player.codename}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                    <RankIcon rankName={player.rank} />
                                    <Badge variant="outline">{player.rank}</Badge>
                                    </div>
                                </TableCell>
                                <TableCell>{player.xp} / {nextRank ? nextRank.xp : 'Max'}</TableCell>
                                <TableCell>
                                    {eligible && nextRank ? (
                                    <span className="text-primary font-bold">Promotion to {nextRank.name}</span>
                                    ) : (
                                    <span className="text-muted-foreground">Sufficient</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    {eligible && (
                                    <Button size="sm" onClick={() => handlePromote(player)} disabled={!nextRank}>
                                        <ArrowUpCircle />
                                        Promote
                                    </Button>
                                    )}
                                </TableCell>
                                </TableRow>
                            )
                            })}
                        </TableBody>
                    </Table>
                </div>

                <div className="lg:col-span-1 border-l border-white/20 pl-8">
                    <div className="flex items-center gap-2 mb-4">
                        <BarChart className="h-5 w-5 text-destructive" />
                        <h3 className="font-headline text-destructive">Rank Structure</h3>
                    </div>
                     <ScrollArea className="h-96">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Rank</TableHead>
                                    <TableHead className="text-right">XP Needed</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ranks.map(rank => (
                                    <TableRow key={rank.name}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <RankIcon rankName={rank.name} className="h-6 w-6"/>
                                                <span className="text-xs">{rank.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs">{rank.xp}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
            </div>
        </CardContent>
    </Card>
  );
}
