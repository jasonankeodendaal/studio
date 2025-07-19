
"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { type Player, type Rank } from "@/lib/types";
import { Ban, UserPlus, ArrowUpCircle, Settings, UserCog, Shield, Award } from "lucide-react";
import { RankIcon } from "../rank-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import { PlayerLogsFilters } from "./player-logs-filters";
import { SignUpForm } from "../signup-form";
import { ranks } from "@/lib/mock-data";


type PlayerLogsProps = {
  players: Player[];
  onSuspendPlayer: (playerId: string) => void;
  onAddPlayer: (player: Omit<Player, 'id'>) => Promise<void>;
  onPromotePlayer: (playerId:string, newRank:string) => void;
};

const PlayerCard = ({ player }: { player: Player }) => {
    // This check makes the component resilient to partially-formed objects
    if (!player || !player.id) {
        return (
            <Card className="bg-muted/30 flex flex-col animate-pulse">
                 <CardHeader className="p-4"><div className="w-1/2 h-5 bg-muted rounded-md"></div></CardHeader>
                 <CardContent className="p-4 flex-grow space-y-3"><div className="w-full h-8 bg-muted rounded-md"></div></CardContent>
                 <CardFooter className="p-4 pt-0"><div className="w-full h-10 bg-muted rounded-md"></div></CardFooter>
            </Card>
        );
    }
    
    return (
        <Card className="bg-muted/30 hover:border-primary/50 transition-colors duration-300 flex flex-col">
            <CardHeader className="p-4 relative">
                 <div className="flex items-start justify-between gap-4">
                    <Avatar className="h-16 w-16 border-2 border-muted">
                        <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
                        <AvatarFallback>{player.codename?.charAt(0) ?? '?'}</AvatarFallback>
                    </Avatar>
                     <Badge variant={player.status === 'active' ? 'default' : 'destructive'} className="absolute top-2 right-2">
                        {player.status === 'active' ? 'Active' : 'Suspended'}
                    </Badge>
                </div>
                <div className="mt-2">
                    <Link href={`/admin/player/${player.id}`} className="hover:underline">
                        <CardTitle className="font-headline text-lg text-primary">{player.codename}</CardTitle>
                    </Link>
                    <CardDescription>{player.fullName}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow space-y-3">
                 <div className="flex items-center gap-2 text-sm">
                    <RankIcon rankName={player.rank} className="h-6 w-6" />
                    <span className="font-medium text-muted-foreground">{player.rank}</span>
                </div>
                 <div className="flex items-center gap-2 text-sm">
                    <Award className="h-6 w-6 text-muted-foreground" />
                    <span className="font-mono">{(player.xp || 0).toLocaleString()} XP</span>
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Button asChild className="w-full">
                    <Link href={`/admin/player/${player.id}`}>
                        <UserCog />
                        Manage Player
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    )
}

export function PlayerLogs({ players, onSuspendPlayer, onAddPlayer, onPromotePlayer }: PlayerLogsProps) {
  const { toast } = useToast();
  const [isAddPlayerOpen, setIsAddPlayerOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [rankFilter, setRankFilter] = React.useState("All");
  const [statusFilter, setStatusFilter] = React.useState<"All" | "active" | "suspended">("All");
  const [sortOrder, setSortOrder] = React.useState<"newest" | "oldest">("newest");

  const handleSuspend = async (playerId: string) => {
    try {
        await onSuspendPlayer(playerId);
    } catch(error) {
        toast({
        title: "Error Suspending Player",
        description: "Could not suspend the player. Please try again.",
        variant: "destructive"
        });
    }
  }

  const getNextRank = (currentRankName: string): Rank | null => {
    const currentRankIndex = ranks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= ranks.length) {
      return null;
    }
    return ranks[currentRankIndex + 1];
  }

  const filteredAndSortedPlayers = React.useMemo(() => {
    let filtered = players;

    if (searchTerm) {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(player =>
        (player.codename && player.codename.toLowerCase().includes(lowercasedSearchTerm)) ||
        (player.fullName && player.fullName.toLowerCase().includes(lowercasedSearchTerm))
      );
    }

    if (rankFilter !== "All") {
      filtered = filtered.filter(player => player.rank === rankFilter);
    }
    
    if (statusFilter !== "All") {
      filtered = filtered.filter(player => player.status === statusFilter);
    }
    
    // The mock data doesn't have a signup date, so we'll sort by ID for now.
    // In a real app, you'd sort by a 'createdAt' timestamp.
    const sorted = [...filtered].sort((a, b) => {
        if (sortOrder === 'newest') {
            return (b.id || '').localeCompare(a.id || '');
        } else {
            return (a.id || '').localeCompare(b.id || '');
        }
    });

    return sorted;
  }, [players, searchTerm, rankFilter, statusFilter, sortOrder]);

  return (
    <>
      <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between">
            <div>
                <CardTitle className="font-headline text-destructive">Player Roster</CardTitle>
                <CardDescription>Review player activity and manage users.</CardDescription>
            </div>
            <Button onClick={() => setIsAddPlayerOpen(true)}>
                <UserPlus />
                Create Player
            </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <PlayerLogsFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              rankFilter={rankFilter}
              onRankChange={setRankFilter}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
            />
          </div>
           <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredAndSortedPlayers.map((player) => (
                <PlayerCard key={player.id} player={player} />
              ))}
          </div>
            {filteredAndSortedPlayers.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                    No players found matching your criteria.
                </div>
            )}
        </CardContent>
      </Card>
      <SignUpForm 
        isOpen={isAddPlayerOpen}
        onOpenChange={setIsAddPlayerOpen}
        onPlayerSubmit={onAddPlayer}
      />
    </>
  );
}
