
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import type { Player, Broadcast, Sponsor, Mission, Rank, MissionLogEvent, Voucher } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RankIcon } from "@/components/rank-icon";
import { LogOut, Shield, Swords, Hash, Loader2, MapPin, History, Trophy, ArrowRight, BarChart, Rss, Gamepad2, Award, Gavel, Gift, Check, Ticket, X, RefreshCw } from "lucide-react";
import { getPlayers, getBroadcasts, getSponsors, getMissions, getRanks, getSettings, getMissionLogForPlayer, getVouchersForPlayer } from "@/services/localDataService";
import { RecentBroadcasts } from "@/components/dashboard/recent-broadcasts";
import { SponsorBanner } from "@/components/dashboard/sponsor-banner";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { MissionHistory } from "@/components/dashboard/mission-history";
import { RentalHistory } from "@/components/dashboard/rental-history";
import { PlayerXpHistory } from "@/components/dashboard/player-xp-history";
import { AmbientAudioPlayer } from "@/components/ambient-audio-player";
import { cn } from "@/lib/utils";
import { AnimatedBackground } from "@/components/background/AnimatedBackground";


const PlayerStatsCard = ({ player, ranks, missionsAttendedCount }: { player: Player, ranks: Rank[], missionsAttendedCount: number }) => {
    const currentRank = ranks.find(r => r.name === player.rank);
    const nextRankIndex = ranks.findIndex(r => r.name === player.rank) + 1;
    const nextRank = nextRankIndex < ranks.length ? ranks[nextRankIndex] : null;

    const xpForNextRank = nextRank ? nextRank.xp - (currentRank?.xp || 0) : 0;
    const xpGainedInCurrentRank = player.xp - (currentRank?.xp || 0);
    const progressPercentage = xpForNextRank > 0 ? (xpGainedInCurrentRank / xpForNextRank) * 100 : 100;

    return (
        <Card className="bg-card/30 backdrop-blur-sm border-white/20 h-full">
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
                        <p className="font-headline text-4xl">{missionsAttendedCount || 0}</p>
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

const LoyaltyRewardsCard = ({ player, settings, vouchers }: { player: Player, settings: { [key: string]: any }, vouchers: Voucher[] }) => {
    const { loyaltyEnabled, loyaltyMissions, loyaltyDiscount } = settings.loyaltyProgram || {};
    if (!loyaltyEnabled || !settings?.dashboardVisibility?.player?.loyalty) return null;

    const missionsAttended = player.missionsAttended || 0;
    const progress = (missionsAttended % loyaltyMissions);

    const playerLoyaltyVouchers = vouchers.filter(v => 
        v.playerId === player.id && v.code.includes('-LOYALTY')
    );

    return (
        <Card className="bg-card/30 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <Gift /> Loyalty Rewards
                </CardTitle>
                <CardDescription>Get rewarded for your dedication.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="text-center bg-muted/50 p-4 rounded-md">
                    <p className="text-sm text-muted-foreground">Attend {loyaltyMissions} missions to get</p>
                    <p className="text-2xl font-bold text-primary my-1">{loyaltyDiscount}% OFF</p>
                    <p className="text-xs text-muted-foreground">your next game fee!</p>
                </div>
                <div className="flex justify-center items-center gap-2">
                    {Array.from({ length: loyaltyMissions }).map((_, i) => (
                        <div key={i} className={cn(
                            "w-10 h-10 flex items-center justify-center rounded-md border text-lg font-bold",
                            i < progress ? "bg-primary border-primary text-primary-foreground" : "bg-muted border-border"
                        )}>
                            {i < progress ? <Check /> : i + 1}
                        </div>
                    ))}
                </div>
                 {playerLoyaltyVouchers.length > 0 && (
                    <div className="pt-4 border-t">
                        <h4 className="font-semibold mb-2">Your Available Rewards:</h4>
                        <div className="space-y-2">
                            {playerLoyaltyVouchers.map(v => (
                                <div key={v.id} className="flex items-center justify-between text-sm bg-primary/10 border border-primary/20 p-2 rounded-md">
                                    <div className="flex items-center gap-2">
                                        <Ticket className="h-4 w-4 text-primary"/>
                                        <span className="font-mono font-bold">{v.code}</span>
                                    </div>
                                    <span className="font-semibold">{v.discountValue}% OFF</span>
                                </div>
                            ))}
                        </div>
                    </div>
                 )}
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
    const [settings, setSettings] = React.useState<{ [key: string]: any } | null>(null);
    const [xpLog, setXpLog] = React.useState<MissionLogEvent[]>([]);
    const [playerVouchers, setPlayerVouchers] = React.useState<Voucher[]>([]);
    const [isInitialLoad, setIsInitialLoad] = React.useState(true);
    const [isRefreshing, setIsRefreshing] = React.useState(false);
    const [lastUpdated, setLastUpdated] = React.useState<Date | null>(null);
    const [loggedInPlayerId, setLoggedInPlayerId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
        if (!storedPlayerId) {
            router.push('/');
        } else {
            setLoggedInPlayerId(storedPlayerId);
        }
    }, [router]);
    
    const fetchData = React.useCallback(async (isManualRefresh = false) => {
        if (!loggedInPlayerId) return;

        if (isManualRefresh) {
            setIsRefreshing(true);
        }

        try {
             const [
                playerData, 
                missionData, 
                broadcastData, 
                sponsorData, 
                rankData, 
                settingsData,
                xpLogData,
                voucherData,
            ] = await Promise.all([
                getPlayers(), 
                getMissions(), 
                getBroadcasts(), 
                getSponsors(), 
                getRanks(), 
                getSettings(),
                getMissionLogForPlayer(loggedInPlayerId),
                getVouchersForPlayer(loggedInPlayerId),
            ]);

            setPlayers(playerData);
            setMissions(missionData);
            setBroadcasts(broadcastData);
            setSponsors(sponsorData);
            setRanks(rankData);
            setSettings(settingsData);
            setXpLog(xpLogData);
            setPlayerVouchers(voucherData);
            setLastUpdated(new Date());

        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
        } finally {
            if (isInitialLoad) setIsInitialLoad(false);
            if (isManualRefresh) setIsRefreshing(false);
        }
    }, [loggedInPlayerId, isInitialLoad]);

    React.useEffect(() => {
        if (loggedInPlayerId) {
            fetchData(true); // Initial fetch with loader
            const interval = setInterval(() => fetchData(false), 5000); // Poll every 5 seconds without loader
            return () => clearInterval(interval); // Cleanup on unmount
        }
    }, [loggedInPlayerId, fetchData]);

    const handleLogout = () => {
        sessionStorage.removeItem('loggedInPlayerId');
        sessionStorage.removeItem('isSuperAdmin');
        router.push('/');
    };

    if (isInitialLoad || !settings) {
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
    const { dashboardVisibility } = settings;

    return (
        <div className="relative min-h-screen text-foreground">
            <AnimatedBackground />
            <AmbientAudioPlayer />
             
            <div className="relative z-10 p-4 md:p-8">
                <header className="flex justify-between items-start mb-4">
                    <div>
                        <Button variant="outline" size="sm" onClick={handleLogout} className="mb-2">
                            <LogOut />
                            Logout
                        </Button>
                         <h1 className="font-headline text-3xl md:text-4xl text-white">Player Ops Center</h1>
                    </div>
                     <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => fetchData(true)} disabled={isRefreshing}>
                           <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                        </Button>
                        <div className="text-xs text-muted-foreground hidden sm:block">
                           {lastUpdated && <>Last updated: {lastUpdated.toLocaleTimeString()}</>}
                        </div>
                     </div>
                </header>

                <div className="mb-8">
                    <SponsorBanner sponsors={sponsors} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Player Info */}
                    <div className="lg:col-span-1 space-y-8">
                        {dashboardVisibility.player.stats && <PlayerStatsCard player={player} ranks={ranks} missionsAttendedCount={missionsAttended.length} />}
                        {settings.loyaltyProgram && <LoyaltyRewardsCard player={player} settings={settings} vouchers={playerVouchers} />}
                    </div>

                    {/* Right Column: Community & Ranks */}
                    <div className="lg:col-span-2 space-y-8">
                        {dashboardVisibility.player.missionHub && <Button asChild size="lg" className="w-full h-20 font-headline text-2xl">
                            <Link href="/missions">
                                <Swords className="mr-4" />
                                Mission Hub
                            </Link>
                        </Button>}
                       <Tabs defaultValue="history" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            {dashboardVisibility.player.history && <TabsTrigger value="history"><History /> My History</TabsTrigger>}
                            {dashboardVisibility.player.ranks && <TabsTrigger value="ranks"><Trophy/> Ranks</TabsTrigger>}
                            {dashboardVisibility.player.broadcasts && <TabsTrigger value="broadcasts"><Rss/> Broadcasts</TabsTrigger>}
                        </TabsList>

                         {dashboardVisibility.player.history && <TabsContent value="history" className="mt-4 space-y-6">
                            <MissionHistory missions={missionsAttended} />
                            <RentalHistory missions={missionsAttended} player={player} />
                            <PlayerXpHistory xpLog={xpLog} />
                        </TabsContent>}
                        {dashboardVisibility.player.ranks && <TabsContent value="ranks" className="mt-4">
                            <RankPromotions />
                        </TabsContent>}
                        {dashboardVisibility.player.broadcasts && <TabsContent value="broadcasts" className="mt-4">
                            <RecentBroadcasts broadcasts={broadcasts} />
                        </TabsContent>}
                       </Tabs>
                    </div>
                </div>

                {dashboardVisibility.player.universalRules && settings.universalRules && (
                    <Card className="mt-8 bg-card/30 backdrop-blur-sm border-white/20">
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
