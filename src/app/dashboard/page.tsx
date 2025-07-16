
"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import type { Player, Broadcast, Sponsor } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RankIcon } from "@/components/rank-icon";
import { BarChart, LogOut, Shield, Swords, Hash, Loader2, MapPin } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, XAxis, YAxis, CartesianGrid, BarChart as RechartsBarChart } from "recharts";
import { getPlayers, getBroadcasts, getSponsors } from "@/services/localDataService";
import { ranks } from "@/lib/mock-data";
import { RecentBroadcasts } from "@/components/dashboard/recent-broadcasts";
import { SponsorBanner } from "@/components/dashboard/sponsor-banner";


export default function PlayerDashboardPage() {
    const router = useRouter();
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [broadcasts, setBroadcasts] = React.useState<Broadcast[]>([]);
    const [sponsors, setSponsors] = React.useState<Sponsor[]>([]);
    const [dataLoaded, setDataLoaded] = React.useState(false);
    const [loggedInPlayerId, setLoggedInPlayerId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
        if (!storedPlayerId) {
            router.push('/');
        } else {
            setLoggedInPlayerId(storedPlayerId);
        }
    }, [router]);
    
    React.useEffect(() => {
        if (loggedInPlayerId) {
            Promise.all([getPlayers(), getBroadcasts(), getSponsors()]).then(([playerData, broadcastData, sponsorData]) => {
                setPlayers(playerData);
                setBroadcasts(broadcastData);
                setSponsors(sponsorData);
                setDataLoaded(true);
            });
        }
    }, [loggedInPlayerId]);

    const handleLogout = () => {
        sessionStorage.removeItem('loggedInPlayerId');
        router.push('/');
    };

    if (!dataLoaded || !loggedInPlayerId) {
        return (
             <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading Player Data...</p>
            </div>
        );
    }
    
    const player = players.find(p => p.id === loggedInPlayerId);

    if (!player) {
         // This can happen if the stored ID is invalid, so redirect to login
        handleLogout();
        return (
             <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Redirecting to login...</p>
            </div>
        );
    }

    const currentRank = ranks.find(r => r.name === player.rank);
    const nextRankIndex = ranks.findIndex(r => r.name === player.rank) + 1;
    const nextRank = nextRankIndex < ranks.length ? ranks[nextRankIndex] : null;

    const xpForNextRank = nextRank ? nextRank.xp - (currentRank?.xp || 0) : 0;
    const xpGainedInCurrentRank = player.xp - (currentRank?.xp || 0);
    const progressPercentage = xpForNextRank > 0 ? (xpGainedInCurrentRank / xpForNextRank) * 100 : 100;
    
    const rankProgressionData = ranks.slice(0, 15).map(rank => ({
        name: rank.name,
        xp: rank.xp,
        playerHas: player.xp >= rank.xp
    }));
    
    const chartConfig = {
        xp: {
          label: "XP",
        },
        playerHas: {
          label: "Player has",
          color: "hsl(var(--primary))",
        },
    }

    return (
        <div className="relative min-h-screen bg-background text-foreground">
             <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-20"
                style={{ backgroundImage: "url('https://iili.io/FVxP3ap.jpg')" }}
                data-ai-hint="airsoft player"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 to-background" />

            <div className="relative z-10 p-4 md:p-8">
                <header className="flex justify-between items-center mb-4">
                    <div>
                        <Button variant="outline" size="sm" onClick={handleLogout} className="mb-2">
                            <LogOut />
                            Logout
                        </Button>
                         <h1 className="font-headline text-3xl md:text-4xl text-white">Player Dashboard</h1>
                    </div>
                    <Link href="/admin">
                        <Button variant="destructive">
                            <Shield />
                            Admin Command
                        </Button>
                    </Link>
                </header>

                <div className="mb-8">
                    <SponsorBanner sponsors={sponsors} />
                </div>

                <div className="grid grid-cols-1 gap-8 desktop:grid-cols-3">
                    {/* Player Info Card */}
                    <Card className="desktop:col-span-3 bg-black/30 backdrop-blur-sm border-white/20">
                        <CardHeader className="flex flex-col items-center text-center">
                           <Avatar className="h-24 w-24 mb-4 border-4 border-primary">
                                <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar"/>
                                <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline text-3xl text-primary">{player.codename}</CardTitle>
                             <div className="flex items-center gap-4 text-muted-foreground font-mono text-sm mt-1">
                                <div className="flex items-center gap-1">
                                    <Hash className="h-4 w-4" />
                                    <span>{player.playerCode}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <MapPin className="h-4 w-4" />
                                    <span>{player.location}</span>
                                </div>
                             </div>
                            <CardDescription className="flex items-center gap-2 mt-2">
                                <RankIcon rankName={player.rank} />
                                {player.rank}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-center">
                                <p className="text-sm text-muted-foreground">Total XP</p>
                                <p className="font-headline text-4xl">{player.xp}</p>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-muted-foreground">Progress to <span className="text-primary font-bold">{nextRank?.name || 'Max Rank'}</span></span>
                                    <span>{xpGainedInCurrentRank.toLocaleString()} / {xpForNextRank.toLocaleString()} XP</span>
                                </div>
                                <Progress value={progressPercentage} />
                            </div>
                             <div className="text-center">
                                <Link href="/missions">
                                    <Button size="lg" className="w-full">
                                        <Swords/>
                                        View &amp; Register for Missions
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    <RecentBroadcasts broadcasts={broadcasts} />

                    {/* Rank Progression Card */}
                    <Card className="desktop:col-span-2 bg-black/30 backdrop-blur-sm border-white/20">
                        <CardHeader>
                            <CardTitle className="font-headline text-destructive flex items-center gap-2">
                                <BarChart />
                                Rank Progression
                            </CardTitle>
                            <CardDescription>Your journey through the ranks.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <ChartContainer config={chartConfig} className="w-full h-80">
                                <RechartsBarChart accessibilityLayer data={rankProgressionData} layout="vertical" margin={{ left: 120 }}>
                                    <CartesianGrid horizontal={false} />
                                    <XAxis type="number" dataKey="xp" hide/>
                                    <YAxis 
                                        dataKey="name" 
                                        type="category" 
                                        tickLine={false} 
                                        axisLine={false} 
                                        tick={{ fill: 'hsl(var(--foreground))' }}
                                        width={120}
                                    />
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent hideLabel />}
                                    />
                                    <Bar dataKey="xp" fill="hsl(var(--muted))" radius={5} />
                                    <Bar dataKey="playerHas" fill="hsl(var(--primary))" radius={5} />
                                </RechartsBarChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
