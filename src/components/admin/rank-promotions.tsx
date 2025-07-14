

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart } from "lucide-react";
import type { Player } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { ranks } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";


type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
  
  return (
    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader>
            <div className="flex items-center gap-2 mb-4">
                <BarChart className="h-5 w-5 text-destructive" />
                <CardTitle className="font-headline text-destructive">Rank Structure</CardTitle>
            </div>
            <CardDescription>
                The rank system is fully automated based on player XP. As players participate in missions and earn experience, they will automatically be promoted to the next rank upon reaching the required XP threshold. This table serves as a reference for the entire rank structure and the XP needed for each level.
            </CardDescription>
        </CardHeader>
        <CardContent>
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
                                        <span className="text-sm">{rank.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right font-mono text-sm">{rank.xp.toLocaleString()}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </ScrollArea>
        </CardContent>
    </Card>
  );
}
