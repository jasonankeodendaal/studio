

"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankIcon } from "@/components/rank-icon";
import type { Player, Mission, Team } from "@/lib/mock-data";
import { Award, Hash, Trash2, UserPlus, Gamepad2, CheckCircle, XCircle, Users, User, UserMinus } from "lucide-react";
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

const RentalIcon = ({ name }: { name: string }) => {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <Gamepad2 className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{name}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

const getTeamBadgeVariant = (team: Team) => {
    switch (team) {
        case 'Alpha':
            return 'default';
        case 'Bravo':
            return 'destructive';
        case 'Floater':
            return 'secondary';
        case 'Sit Out':
            return 'outline';
        default:
            return 'secondary';
    }
};

const TeamIcon = ({ team }: { team: Team }) => {
    switch (team) {
        case 'Alpha':
            return <Users className="h-4 w-4 text-primary" />;
        case 'Bravo':
            return <Users className="h-4 w-4 text-destructive" />;
        case 'Floater':
            return <User className="h-4 w-4 text-muted-foreground" />;
        case 'Sit Out':
            return <UserMinus className="h-4 w-4 text-muted-foreground" />;
        default:
            return null;
    }
}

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
                    <span className="hidden sm:inline ml-2">Register Player</span>
                </Button>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Player</TableHead>
                            <TableHead>Team</TableHead>
                            <TableHead>Rentals</TableHead>
                            <TableHead>Fee (R)</TableHead>
                            <TableHead>Payment</TableHead>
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
                                            <div className="text-xs text-muted-foreground flex items-center gap-2">
                                                <RankIcon rankName={player.rank} className="h-4 w-4"/>
                                                {player.rank} ({player.xp} XP)
                                            </div>
                                        </div>
                                    </div>
                                </TableCell>
                                 <TableCell>
                                    <Badge variant={getTeamBadgeVariant(player.team)}>
                                        <TeamIcon team={player.team} />
                                        {player.team}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {player.rentals.map(r => <RentalIcon key={r.itemId} name={r.name} />)}
                                    </div>
                                </TableCell>
                                 <TableCell className="font-mono">R{player.totalFee.toFixed(2)}</TableCell>
                                 <TableCell>
                                    <Badge variant={getPaymentStatusVariant(player.paymentStatus)}>
                                       {player.paymentStatus} ({player.paymentMethod})
                                    </Badge>
                                </TableCell>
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
                                        <span className="hidden sm:inline ml-2">Assign XP</span>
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
