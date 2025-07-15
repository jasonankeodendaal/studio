
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankIcon } from "@/components/rank-icon";
import type { Player, Mission } from "@/lib/mock-data";
import { Award, Hash, Trash2, UserPlus, Gamepad2, Shirt, Hand, Target, CheckCircle, XCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { RegisteredPlayer as RegisteredPlayerType } from "@/lib/types";

type RegisteredPlayersProps = {
    players: (Player & RegisteredPlayerType)[];
    mission: Mission;
    onAssignXpClick: (player: Player) => void;
    onRegisterClick: () => void;
    onRemovePlayer: (playerId: string) => void;
    onTogglePayment: (playerId: string) => void;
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

export function RegisteredPlayers({ players, mission, onAssignXpClick, onRegisterClick, onRemovePlayer, onTogglePayment }: RegisteredPlayersProps) {

    const getPaymentStatusVariant = (status: 'Paid' | 'Unpaid') => {
        return status === 'Paid' ? 'default' : 'destructive';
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
                            <TableHead>Fee (R)</TableHead>
                            <TableHead>Payment</TableHead>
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
                                        <RankIcon rankName={player.rank} className="h-8 w-8"/>
                                        <span className="text-xs">{player.rank}</span>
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
                                 <TableCell className="font-mono">R{player.totalFee}</TableCell>
                                 <TableCell>
                                    <Badge variant={getPaymentStatusVariant(player.paymentStatus)}>
                                       {player.paymentStatus} ({player.paymentMethod})
                                    </Badge>
                                </TableCell>
                                <TableCell>{player.xp}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                 <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onTogglePayment(player.id)}>
                                                    {player.paymentStatus === 'Paid' ? <XCircle className="text-destructive" /> : <CheckCircle className="text-primary" />}
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Mark as {player.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid'}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>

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
                                <TableCell colSpan={7} className="text-center text-muted-foreground">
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
