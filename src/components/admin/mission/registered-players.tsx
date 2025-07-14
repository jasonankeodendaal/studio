
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankIcon } from "@/components/rank-icon";
import type { Player, Mission } from "@/lib/mock-data";
import { Award, Hash, Trash2, UserPlus, Gamepad2, Shirt, Hand, Target } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


export type RegisteredPlayer = {
    id: string;
    rentals: {
        guns: boolean;
        vests: boolean;
        gloves: boolean;
        bbBullets: boolean;
    }
};

type RegisteredPlayersProps = {
    players: (Player & RegisteredPlayer)[];
    mission: Mission;
    onAssignXpClick: (player: Player) => void;
    onRegisterClick: () => void;
    onRemovePlayer: (playerId: string) => void;
};

const RentalIcon = ({ icon: Icon, label, isRented }: { icon: React.ElementType, label: string, isRented: boolean }) => {
    if (!isRented) return null;
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{label}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

export function RegisteredPlayers({ players, mission, onAssignXpClick, onRegisterClick, onRemovePlayer }: RegisteredPlayersProps) {
    const calculateTotalFee = (player: RegisteredPlayer) => {
        let total = mission.gameFee;
        if (player.rentals.guns && mission.gearRentals.guns.available) {
            total += mission.gearRentals.guns.price || 0;
        }
        if (player.rentals.vests && mission.gearRentals.vests.available) {
            total += mission.gearRentals.vests.price || 0;
        }
        if (player.rentals.gloves && mission.gearRentals.gloves.available) {
            total += mission.gearRentals.gloves.price || 0;
        }
        if (player.rentals.bbBullets && mission.gearRentals.bbBullets.available) {
            total += mission.gearRentals.bbBullets.price || 0;
        }
        return total;
    };
    
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-destructive">Registered Players ({players.length})</CardTitle>
                <Button variant="outline" onClick={onRegisterClick}>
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
                            <TableHead>Rentals</TableHead>
                            <TableHead>Fees (R)</TableHead>
                            <TableHead>XP</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {players.map((player) => (
                            <TableRow key={player.id}>
                                <TableCell>
                                    <div className="flex items-center gap-4">
                                        <Avatar>
                                            <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
                                            <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="font-medium">{player.codename}</div>
                                            <div className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                                                <Hash className="h-3 w-3" />
                                                {player.playerCode}
                                            </div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <RankIcon rankName={player.rank} />
                                        <Badge variant="secondary">{player.rank}</Badge>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <RentalIcon icon={Gamepad2} label="Gun" isRented={player.rentals.guns} />
                                        <RentalIcon icon={Shirt} label="Vest" isRented={player.rentals.vests} />
                                        <RentalIcon icon={Hand} label="Gloves" isRented={player.rentals.gloves} />
                                        <RentalIcon icon={Target} label="BBs" isRented={player.rentals.bbBullets} />
                                    </div>
                                </TableCell>
                                 <TableCell className="font-mono">R{calculateTotalFee(player)}</TableCell>
                                <TableCell>{player.xp}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => onAssignXpClick(player)}>
                                        <Award />
                                        Assign XP
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => onRemovePlayer(player.id)}>
                                        <Trash2 />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                         {players.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground">
                                    No players registered for this mission yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
