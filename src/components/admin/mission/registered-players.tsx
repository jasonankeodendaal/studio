
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankIcon } from "@/components/rank-icon";
import type { Player } from "@/lib/mock-data";
import { Award, UserPlus } from "lucide-react";

type RegisteredPlayersProps = {
    players: Player[];
    onAssignXpClick: (player: Player) => void;
};

export function RegisteredPlayers({ players, onAssignXpClick }: RegisteredPlayersProps) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-destructive">Registered Players ({players.length})</CardTitle>
                <Button variant="outline">
                    <UserPlus />
                    Register Player
                </Button>
            </CardHeader>
            <CardContent>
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
                        {players.map((player) => (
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
                                    <Button variant="outline" size="sm" onClick={() => onAssignXpClick(player)}>
                                        <Award />
                                        Assign XP
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
