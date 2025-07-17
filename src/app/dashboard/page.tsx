
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import type { Player, Broadcast, Sponsor, Mission, Rank, MissionLogEvent } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RankIcon } from "@/components/rank-icon";
import { LogOut, Shield, Swords, Hash, Loader2, MapPin, History, Trophy, ArrowRight, BarChart, Rss, Gamepad2, Award, Gavel } from "lucide-react";
import { getPlayers, getBroadcasts, getSponsors, getMissions, getRanks, getSettings, getMissionLogForPlayer } from "@/services/localDataService";
import { RecentBroadcasts } from "@/components/dashboard/recent-broadcasts";
import { SponsorBanner } from "@/components/dashboard/sponsor-banner";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { MissionHistory } from "@/components/dashboard/mission-history";
import { RentalHistory } from "@/components/dashboard/rental-history";
import { PlayerXpHistory } from "@/components/dashboard/player-xp-history";


const UpcomingMissionCard = ({ mission }: { mission: Mission }) => {
    return (
        <Card className="flex flex-col bg-card/80 backdrop-blur-sm hover:border-primary transition-all overflow-hidden group">
            <CardHeader className="p-4">
                <CardTitle className="font-headline text-lg">{mission.name}</CardTitle>
                <CardDescription>{new Date(mission.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow text-sm space-y-2">
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{mission.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Trophy className="h-4 w-4" />
                    <span>{mission.missionType}</span>
                </div>
            </CardContent>
            <CardContent className="p-4 pt-0">
                <Button asChild className="w-full">
                    <Link href={`/missions/${mission.id}`}>
                        View Details & Register
                        <ArrowRight />
                    </Link>
                </Button>
            </CardContent>
        </Card>
    );
}

const PlayerStatsCard = ({ player, missionsAttended, ranks }: { player: Player, missionsAttended: number, ranks: Rank[] }) => {
    const currentRank = ranks.find(r => r.name === player.rank);
    const nextRankIndex = ranks.findIndex(r => r.name === player.rank) + 1;
    const nextRank = nextRankIndex < ranks.length ? ranks[nextRankIndex] : null;

    const xpForNextRank = nextRank ? nextRank.xp - (currentRank?.xp || 0) : 0;
    const xpGainedInCurrentRank = player.xp - (currentRank?.xp || 0);
    const progressPercentage = xpForNextRank > 0 ? (xpGainedInCurrentRank / xpForNextRank) * 100 : 100;

    return (
        <Card className="bg-black/30 backdrop-blur-sm border-white/20 h-full">
            <CardHeader className="flex flex-col items-center text-center">
                 <div className="relative mb-4">
                    <Avatar className="h-24 w-24 border-4 border-primary">
                        <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar"/>
                        <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                    </Avatar>
                     <div className="absolute -bottom-4 -right-4 w-16 h-16">
                        <RankIcon rankName={player.rank} />
                     </div>
                </div>
                <CardTitle className="font-headline text-3xl text-primary">{player.codename}</CardTitle>
                <CardDescription className="font-mono text-sm text-muted-foreground">
                    #{player.playerCode}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-2">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-sm text-muted-foreground">TOTAL XP</p>
                        <p className="font-headline text-4xl">{player.xp.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">MISSIONS</p>
                        <p className="font-headline text-4xl">{missionsAttended}</p>
                    </div>
                </div>
                 <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Progress to <span className="text-primary font-bold">{nextRank?.name || 'Max Rank'}</span></span>
                        <span>{xpGainedInCurrentRank.toLocaleString()} / {xpForNextRank.toLocaleString()} XP</span>
                    </div>
                    <Progress value={progressPercentage} />
                </div>
                 <div className="mt-4">
                    <Button asChild variant="outline" className="w-full">
                        <Link href={`/admin/player/${player.id}`}>
                            View Full Profile & Edit
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}


export default function PlayerDashboardPage() {
    const router = useRouter();
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [missions, setMissions] = React.useState<Mission[]>([]);
    const [broadcasts, setBroadcasts] = React.useState<Broadcast[]>([]);
    const [sponsors, setSponsors] = React.useState<Sponsor[]>([]);
    const [ranks, setRanks] = React.useState<Rank[]>([]);
    const [settings, setSettings] = React.useState<{ [key: string]: any }>({});
    const [xpLog, setXpLog] = React.useState<MissionLogEvent[]>([]);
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
            Promise.all([
                getPlayers(), 
                getMissions(), 
                getBroadcasts(), 
                getSponsors(), 
                getRanks(), 
                getSettings(),
                getMissionLogForPlayer(loggedInPlayerId)
            ]).then(([
                playerData, 
                missionData, 
                broadcastData, 
                sponsorData, 
                rankData, 
                settingsData,
                xpLogData
            ]) => {
                setPlayers(playerData);
                setMissions(missionData);
                setBroadcasts(broadcastData);
                setSponsors(sponsorData);
                setRanks(rankData);
                setSettings(settingsData);
                setXpLog(xpLogData);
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
        handleLogout();
        return (
             <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Redirecting to login...</p>
            </div>
        );
    }
    
    const missionsAttended = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === player.id));
    const upcomingMissions = missions.filter(m => m.status === 'Upcoming').sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());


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
                         <h1 className="font-headline text-3xl md:text-4xl text-white">Player Ops Center</h1>
                    </div>
                </header>

                <div className="mb-8">
                    <SponsorBanner sponsors={sponsors} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Player Info */}
                    <div className="lg:col-span-1 space-y-8">
                        <PlayerStatsCard player={player} missionsAttended={missionsAttended.length} ranks={ranks} />
                    </div>

                    {/* Right Column: Community & Ranks */}
                    <div className="lg:col-span-2 space-y-8">
                       <Tabs defaultValue="missions" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="missions"><Swords/>Missions</TabsTrigger>
                            <TabsTrigger value="history"><History /> My History</TabsTrigger>
                            <TabsTrigger value="ranks"><Trophy/> Ranks</TabsTrigger>
                            <TabsTrigger value="broadcasts"><Rss/> Broadcasts</TabsTrigger>
                        </TabsList>

                        <TabsContent value="missions" className="mt-4">
                            <Card className="bg-black/30 backdrop-blur-sm border-white/20">
                                <CardHeader>
                                    <CardTitle className="font-headline text-destructive flex items-center gap-2">
                                        <Swords />
                                        Upcoming Missions
                                    </CardTitle>
                                    <CardDescription>Your next assignments. Click to view details and register.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {upcomingMissions.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {upcomingMissions.slice(0, 4).map(mission => (
                                                <UpcomingMissionCard key={mission.id} mission={mission} />
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-center py-8">No upcoming missions scheduled. Check back soon.</p>
                                    )}
                                    {upcomingMissions.length > 4 && (
                                        <Button asChild variant="outline" className="w-full mt-4">
                                            <Link href="/missions">View All Upcoming Missions</Link>
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                         <TabsContent value="history" className="mt-4 space-y-6">
                            <MissionHistory missions={missionsAttended} />
                            <RentalHistory missions={missionsAttended} player={player} />
                            <PlayerXpHistory xpLog={xpLog} />
                        </TabsContent>
                        <TabsContent value="ranks" className="mt-4">
                            <RankPromotions />
                        </TabsContent>
                        <TabsContent value="broadcasts" className="mt-4">
                            <RecentBroadcasts broadcasts={broadcasts} />
                        </TabsContent>
                       </Tabs>
                    </div>
                </div>

                {settings.universalRules && (
                    <Card className="mt-8 bg-black/30 backdrop-blur-sm border-white/20">
                        <CardHeader>
                            <CardTitle className="font-headline text-destructive flex items-center gap-2">
                                <Gavel />
                                Universal Rules of Engagement
                            </CardTitle>
                            <CardDescription>These rules apply to all players at all times.</CardDescription>
                        </CardHeader>
                        <CardContent className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
                            {settings.universalRules}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
