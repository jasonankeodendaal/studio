
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import type { Player, Broadcast, Sponsor, Mission, Rank, MissionLogEvent, Voucher } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RankIcon } from "@/components/rank-icon";
import { LogOut, Shield, Swords, Hash, Loader2, MapPin, History, Trophy, ArrowRight, BarChart, Rss, Gamepad2, Award, Gavel, Gift, Check, Ticket, X, RefreshCw } from "lucide-react";
import { getAllMissions, getPlayers, getBroadcasts, getSponsors, getRanks, getSettings, getMissionLogForPlayer, getVouchersForPlayer } from "@/services/localDataService";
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

// --- SWR Fetcher ---
const fetchDashboardData = async (playerId: string) => {
    if (!playerId) return null;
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
            getAllMissions(), // Use getAllMissions to include completed missions for accurate history
            getBroadcasts(), 
            getSponsors(), 
            getRanks(), 
            getSettings(),
            getMissionLogForPlayer(playerId),
            getVouchersForPlayer(playerId),
        ]);

        const loggedInPlayer = playerData.find(p => p.id === playerId);
        if (!loggedInPlayer) {
            // Player not found, perhaps deleted. Trigger logout.
            throw new Error("Player not found");
        }

        return {
            player: loggedInPlayer,
            missions: missionData,
            broadcasts: broadcastData,
            sponsors: sponsorData,
            ranks: rankData,
            settings: settingsData,
            xpLog: xpLogData,
            playerVouchers: voucherData,
        };
    } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        throw error;
    }
};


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
                        <RankIcon rankName={player.rank} rank={ranks.find(r => r.name === player.rank)} />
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

const MyVouchersCard = ({ vouchers }: { vouchers: Voucher[] }) => {
    if (vouchers.length === 0) {
        return null;
    }

    return (
        <Card className="bg-card/30 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <Ticket /> My Vouchers
                </CardTitle>
                <CardDescription>Your available rewards and discounts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                {vouchers.map(v => (
                    <div key={v.id} className="flex items-center justify-between text-sm bg-primary/10 border border-primary/20 p-2 rounded-md">
                        <div className="flex items-center gap-2">
                            <Ticket className="h-4 w-4 text-primary"/>
                            <span className="font-mono font-bold">{v.code}</span>
                        </div>
                        <span className="font-semibold">
                            {v.discountType === 'fixed' ? `R${v.discountValue}` : `${v.discountValue}%`} OFF
                        </span>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
};


const LoyaltyRewardsCard = ({ player, settings, vouchers }: { player: Player, settings: { [key: string]: any }, vouchers: Voucher[] }) => {
    const { enabled, missions, discount } = settings.loyaltyProgram || {};
    if (!enabled || !settings?.dashboardVisibility?.player?.loyalty) return null;

    const missionsAttended = player.missionsAttended || 0;
    const progress = (missionsAttended % missions);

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
                    <p className="text-sm text-muted-foreground">Attend {missions} missions to get</p>
                    <p className="text-2xl font-bold text-primary my-1">{discount}% OFF</p>
                    <p className="text-xs text-muted-foreground">your next game fee!</p>
                </div>
                <div className="flex justify-center items-center gap-2">
                    {Array.from({ length: missions }).map((_, i) => (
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
    const [loggedInPlayerId, setLoggedInPlayerId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
        if (!storedPlayerId) {
            router.push('/');
        } else {
            setLoggedInPlayerId(storedPlayerId);
        }
    }, [router]);
    
    const { data, error, isLoading } = useSWR(
        loggedInPlayerId ? ['dashboardData', loggedInPlayerId] : null,
        () => fetchDashboardData(loggedInPlayerId!),
        { 
            refreshInterval: 5000, // Poll every 5 seconds
            revalidateOnFocus: true, // Revalidate when the window gets focus
        }
    );

    const handleLogout = () => {
        sessionStorage.removeItem('loggedInPlayerId');
        sessionStorage.removeItem('isSuperAdmin');
        router.push('/');
    };
    
    if (error) {
        // If the fetcher throws an error (e.g., player not found), log out.
        handleLogout();
        return (
             <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Session expired. Redirecting to login...</p>
            </div>
        );
    }
    
    if (isLoading || !data) {
        return (
             <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading Player Data...</p>
            </div>
        );
    }
    
    const { player, missions, broadcasts, sponsors, ranks, settings, xpLog, playerVouchers } = data;
    const missionsAttended = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === player.id && m.status === 'Completed'));
    const { dashboardVisibility } = settings;

    return (
        <div className="relative min-h-screen text-foreground bg-black">
            <AmbientAudioPlayer />
             
            <div className="relative z-10 p-4">
                <header className="flex justify-between items-start mb-4">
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Player Info */}
                    <div className="col-span-1 space-y-8">
                        {dashboardVisibility.player.stats && <PlayerStatsCard player={player} ranks={ranks} missionsAttendedCount={missionsAttended.length} />}
                        {settings.loyaltyProgram && dashboardVisibility.player.loyalty && <LoyaltyRewardsCard player={player} settings={settings} vouchers={playerVouchers} />}
                        {dashboardVisibility.player.vouchers && <MyVouchersCard vouchers={playerVouchers} />}
                    </div>

                    {/* Right Column: Community & Ranks */}
                    <div className="col-span-2 space-y-8">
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


