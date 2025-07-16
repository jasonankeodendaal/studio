
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Player, Rank } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { ranks } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowUpCircle } from "lucide-react";

type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

const getNextRank = (currentRankName: string): Rank | null => {
    const currentRankIndex = ranks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= ranks.length) {
      return null;
    }
    return ranks[currentRankIndex + 1];
}

export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
  
  const playersByRank: { [key: string]: Player[] } = ranks.reduce((acc, rank) => {
    acc[rank.name] = players.filter(p => p.rank === rank.name);
    return acc;
  }, {} as { [key: string]: Player[] });

  return (
    <>
      <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="font-headline text-destructive">Rank Promotions &amp; Progression</CardTitle>
          <CardDescription>
            This is the complete list of all available ranks and the XP required to achieve them. Promotions are awarded automatically as players earn XP, but can be manually overridden.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[60vh] pr-4">
            <Accordion type="single" collapsible className="w-full">
              {ranks.map((rank) => {
                const playersAtThisRank = playersByRank[rank.name] || [];
                const nextRank = getNextRank(rank.name);

                return (
                  <AccordionItem value={rank.name} key={rank.name}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-4">
                        <RankIcon rankName={rank.name} className="h-10 w-10" />
                        <div>
                          <h3 className="text-lg font-semibold">{rank.name}</h3>
                          <p className="text-sm text-muted-foreground">{rank.xp.toLocaleString()} XP Required</p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {playersAtThisRank.length > 0 ? (
                        <div className="p-4 bg-muted/30 rounded-md">
                          <h4 className="font-semibold mb-2">Players at this rank ({playersAtThisRank.length}):</h4>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Player</TableHead>
                                <TableHead>Progress to {nextRank?.name || 'Max Rank'}</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {playersAtThisRank.map(player => {
                                const xpForNextRank = nextRank ? nextRank.xp - rank.xp : 0;
                                const xpGainedInCurrentRank = player.xp - rank.xp;
                                const progressPercentage = xpForNextRank > 0 ? (xpGainedInCurrentRank / xpForNextRank) * 100 : 100;

                                return (
                                  <TableRow key={player.id}>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <Avatar className="h-8 w-8">
                                          <AvatarImage src={player.avatar} alt={player.codename} />
                                          <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        {player.codename}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <Progress value={progressPercentage} className="w-40" />
                                        <span className="text-xs text-muted-foreground font-mono">
                                            {xpGainedInCurrentRank.toLocaleString()} / {xpForNextRank.toLocaleString()} XP
                                        </span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {nextRank && (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => onPromotePlayer(player.id, nextRank.name)}
                                        >
                                          <ArrowUpCircle />
                                          Promote Manually
                                        </Button>
                                      )}
                                    </TableCell>
                                  </TableRow>
                                )
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <p className="text-center text-muted-foreground text-sm py-4">No players currently at this rank.</p>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </ScrollArea>
        </CardContent>
      </Card>
    </>
  );
}
