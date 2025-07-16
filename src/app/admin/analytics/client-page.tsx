
"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, BarChart, Users, DollarSign, Trophy, Calendar, ClipboardList } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ComposedChart, Line } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search } from '@/components/ui/search';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Mission, Player } from '@/lib/types';
import { cn } from '@/lib/utils';


const kpiCardClasses = "bg-card/50 backdrop-blur-sm border-primary/20";

const calculateMissionRevenueDetails = (mission: any) => {
    const paidPlayers = mission.registeredPlayers?.filter((p: any) => p.paymentStatus === 'Paid') || [];
    const attendance = paidPlayers.length || 0;
    if (attendance === 0) {
        return {
            totalRevenue: 0,
            gameFeesTotal: 0,
            rentalRevenueTotal: 0,
            rentalQuantities: { guns: 0, vests: 0, gloves: 0, bbBullets: 0 },
        };
    }

    let gameFeesTotal = 0;
    let rentalRevenueTotal = 0;
    const rentalQuantities = { guns: 0, vests: 0, gloves: 0, bbBullets: 0 };

    paidPlayers.forEach((player: any) => {
        gameFeesTotal += mission.gameFee || 0;
        if (player.rentals) {
            if (player.rentals.guns && mission.gearRentals?.guns?.available) {
                const price = mission.gearRentals.guns.price || 0;
                rentalRevenueTotal += price;
                rentalQuantities.guns += 1;
            }
            if (player.rentals.vests && mission.gearRentals?.vests?.available) {
                const price = mission.gearRentals.vests.price || 0;
                rentalRevenueTotal += price;
                rentalQuantities.vests += 1;
            }
            if (player.rentals.gloves && mission.gearRentals?.gloves?.available) {
                const price = mission.gearRentals.gloves.price || 0;
                rentalRevenueTotal += price;
                rentalQuantities.gloves += 1;
            }
            if (player.rentals.bbBullets && mission.gearRentals?.bbBullets?.available) {
                const price = mission.gearRentals.bbBullets.price || 0;
                rentalRevenueTotal += price;
                rentalQuantities.bbBullets += 1;
            }
        }
    });

    return {
        totalRevenue: gameFeesTotal + rentalRevenueTotal,
        gameFeesTotal,
        rentalRevenueTotal,
        rentalQuantities,
    };
};

export default function AnalyticsClientPage({ missions, players }: { missions: Mission[], players: Player[] }) {
    const router = useRouter();
    const [search, setSearch] = React.useState("");
    const [leaderboardLimit, setLeaderboardLimit] = React.useState<number | null>(null);

    const analytics = React.useMemo(() => {
        const completedMissions = missions.filter(m => m.status === 'Completed');
        const topPlayer = players.length > 0 ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current) : null;
        
        const missionPerformance = missions.map(m => {
            const revenueDetails = calculateMissionRevenueDetails(m);
            const attendance = m.registeredPlayers?.length || 0;
            return {
                id: m.id,
                name: m.name,
                ...revenueDetails,
                attendance,
                rpp: attendance > 0 ? revenueDetails.totalRevenue / attendance : 0,
                status: m.status,
                month: new Date(m.date).toLocaleString('default', { month: 'long', year: 'numeric' }),
            }
        });

        const totalRevenue = missionPerformance.reduce((sum, m) => sum + m.totalRevenue, 0);
        const totalAttendance = missionPerformance.reduce((sum, m) => sum + m.attendance, 0);
        
        const playerLeaderboard = players.map(p => {
             const attendedMissions = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === p.id));
             const xpPerMission = attendedMissions.length > 0 ? p.xp / attendedMissions.length : 0;
             return {
                ...p,
                missionsAttended: attendedMissions.length,
                xpPerMission: Math.round(xpPerMission)
             }
        }).sort((a,b) => b.xp - a.xp);

        const monthlySummary = missionPerformance.reduce((acc, mission) => {
            if (mission.status !== 'Completed') return acc;
            
            const month = mission.month;
            if (!acc[month]) {
                acc[month] = {
                    totalRevenue: 0,
                    gameFeesTotal: 0,
                    rentalRevenueTotal: 0,
                    attendance: 0,
                    missions: 0,
                    rentalQuantities: { guns: 0, vests: 0, gloves: 0, bbBullets: 0 }
                };
            }
            acc[month].totalRevenue += mission.totalRevenue;
            acc[month].gameFeesTotal += mission.gameFeesTotal;
            acc[month].rentalRevenueTotal += mission.rentalRevenueTotal;
            acc[month].attendance += mission.attendance;
            acc[month].missions += 1;
            acc[month].rentalQuantities.guns += mission.rentalQuantities.guns;
            acc[month].rentalQuantities.vests += mission.rentalQuantities.vests;
            acc[month].rentalQuantities.gloves += mission.rentalQuantities.gloves;
            acc[month].rentalQuantities.bbBullets += mission.rentalQuantities.bbBullets;

            return acc;
        }, {} as Record<string, { totalRevenue: number; gameFeesTotal: number, rentalRevenueTotal: number, attendance: number, missions: number, rentalQuantities: any }>);

         const grandTotals = missionPerformance.reduce((acc, mission) => {
            if (mission.status !== 'Completed') return acc;
            acc.totalRevenue += mission.totalRevenue;
            acc.gameFeesTotal += mission.gameFeesTotal;
            acc.rentalRevenueTotal += mission.rentalRevenueTotal;
            acc.attendance += mission.attendance;
            acc.missions += 1;
            acc.rentalQuantities.guns += mission.rentalQuantities.guns;
            acc.rentalQuantities.vests += mission.rentalQuantities.vests;
            acc.rentalQuantities.gloves += mission.rentalQuantities.gloves;
            acc.rentalQuantities.bbBullets += mission.rentalQuantities.bbBullets;
            return acc;
        }, { totalRevenue: 0, gameFeesTotal: 0, rentalRevenueTotal: 0, attendance: 0, missions: 0, rentalQuantities: { guns: 0, vests: 0, gloves: 0, bbBullets: 0 } });

        return {
            totalRevenue,
            totalAttendance,
            totalPlayers: players.length,
            avgAttendance: completedMissions.length > 0 ? Math.round(totalAttendance / completedMissions.length) : 0,
            topPlayer,
            missionPerformance,
            playerLeaderboard,
            monthlySummary,
            grandTotals,
        };
    }, [missions, players]);

    const chartConfig = {
      revenue: { label: "Revenue (R)", color: "hsl(var(--primary))" },
      attendance: { label: "Attendance", color: "hsl(var(--destructive))" },
    };

    const filteredLeaderboard = React.useMemo(() => {
        const list = analytics.playerLeaderboard.filter(p => 
            p && p.codename && p.codename.toLowerCase().includes(search.toLowerCase())
        );
        if (leaderboardLimit) {
            return list.slice(0, leaderboardLimit);
        }
        return list;
    }, [analytics.playerLeaderboard, search, leaderboardLimit]);

    return (
        <div className="text-foreground">
                <header className="mb-8">
                    <h1 className="font-headline text-3xl md:text-5xl font-bold tracking-wider text-white">Analytics &amp; Performance</h1>
                    <p className="text-muted-foreground">Deep dive into mission and player statistics.</p>
                </header>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Card className={kpiCardClasses}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue (Completed)</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">R{analytics.grandTotals.totalRevenue.toLocaleString()}</div>
                        </CardContent>
                    </Card>
                     <Card className={kpiCardClasses}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Attendance / Mission</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.avgAttendance}</div>
                        </CardContent>
                    </Card>
                     <Card className={kpiCardClasses}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Active Players</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.totalPlayers}</div>
                        </CardContent>
                    </Card>
                    <Card className={kpiCardClasses}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Top Operator</CardTitle>
                            <Trophy className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.topPlayer?.codename || 'N/A'}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts and Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-3 space-y-8">
                        {/* Revenue & Attendance Chart */}
                        <Card className={kpiCardClasses}>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive">Mission Performance</CardTitle>
                                <CardDescription>Revenue and attendance per mission.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ChartContainer config={chartConfig} className="w-full h-80">
                                    <RechartsBarChart accessibilityLayer data={analytics.missionPerformance} barGap={4}>
                                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border)/.5)" />
                                        <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                                        <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--primary))" tick={{ fill: 'hsl(var(--primary))', fontSize: 12 }} label={{ value: 'Revenue (R)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--primary))' }} />
                                        <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--destructive))" tick={{ fill: 'hsl(var(--destructive))', fontSize: 12 }} label={{ value: 'Attendance', angle: 90, position: 'insideRight', fill: 'hsl(var(--destructive))' }} />
                                        <Tooltip content={<ChartTooltipContent />} />
                                        <Legend />
                                        <Bar yAxisId="left" dataKey="totalRevenue" name="Revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                        <Bar yAxisId="right" dataKey="attendance" name="Attendance" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                                    </RechartsBarChart>
                                </ChartContainer>
                            </CardContent>
                        </Card>
                         {/* Mission Performance Table */}
                        <Card className={kpiCardClasses}>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive">Mission Breakdown</CardTitle>
                                <CardDescription>Detailed performance metrics for each mission.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Mission</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Game Fees</TableHead>
                                            <TableHead>Rental Revenue</TableHead>
                                            <TableHead>Total Revenue</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {analytics.missionPerformance.map(m => (
                                            <TableRow key={m.id}>
                                                <TableCell className="font-medium">{m.name}</TableCell>
                                                <TableCell>{m.status}</TableCell>
                                                <TableCell>R{m.gameFeesTotal.toLocaleString()}</TableCell>
                                                <TableCell>R{m.rentalRevenueTotal.toLocaleString()}</TableCell>
                                                <TableCell className="font-bold">R{m.totalRevenue.toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-2 space-y-8">
                         {/* Player Leaderboard */}
                        <Card className={kpiCardClasses}>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive">Player Leaderboard</CardTitle>
                                 <div className="flex justify-between items-center">
                                    <CardDescription>Top operators by total XP.</CardDescription>
                                    <div className="w-48">
                                       <Search placeholder="Search player..." value={search} onChange={(e) => setSearch(e.target.value)} />
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 pt-2">
                                    <Button size="xs" variant={leaderboardLimit === 3 ? 'default' : 'outline'} onClick={() => setLeaderboardLimit(3)}>Top 3</Button>
                                    <Button size="xs" variant={leaderboardLimit === 5 ? 'default' : 'outline'} onClick={() => setLeaderboardLimit(5)}>Top 5</Button>
                                    <Button size="xs" variant={leaderboardLimit === 10 ? 'default' : 'outline'} onClick={() => setLeaderboardLimit(10)}>Top 10</Button>
                                    <Button size="xs" variant={!leaderboardLimit ? 'default' : 'outline'} onClick={() => setLeaderboardLimit(null)}>All</Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="max-h-[500px] overflow-y-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Player</TableHead>
                                            <TableHead>XP</TableHead>
                                            <TableHead>Missions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredLeaderboard.map(p => (
                                            <TableRow key={p.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Avatar className="h-8 w-8">
                                                            <AvatarImage src={p.avatar} />
                                                            <AvatarFallback>{p.codename?.charAt(0) ?? '?'}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-medium">{p.codename}</p>
                                                            <p className="text-xs text-muted-foreground">{p.rank}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-mono">{p.xp.toLocaleString()}</TableCell>
                                                <TableCell>{p.missionsAttended}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                </div>
                            </CardContent>
                        </Card>
                        {/* Financial Summary */}
                        <Card className={kpiCardClasses}>
                             <CardHeader>
                                <CardTitle className="font-headline text-destructive">Financial Summary</CardTitle>
                                <CardDescription>Revenue totals for completed missions.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Tabs defaultValue="grand">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="grand">Grand Total</TabsTrigger>
                                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="grand" className="mt-4 space-y-4 text-sm">
                                        <div className="space-y-2">
                                            <h4 className="font-semibold">Revenue Streams</h4>
                                            <div className="flex justify-between"><span>Game Fees:</span> <span>R{analytics.grandTotals.gameFeesTotal.toLocaleString()}</span></div>
                                            <div className="flex justify-between"><span>Rental Revenue:</span> <span>R{analytics.grandTotals.rentalRevenueTotal.toLocaleString()}</span></div>
                                            <div className="flex justify-between font-bold border-t pt-2 mt-2"><span>Grand Total:</span> <span>R{analytics.grandTotals.totalRevenue.toLocaleString()}</span></div>
                                        </div>
                                         <div className="space-y-2">
                                            <h4 className="font-semibold">Rental Breakdown</h4>
                                            <div className="flex justify-between"><span>Guns Rented:</span> <span>{analytics.grandTotals.rentalQuantities.guns}</span></div>
                                            <div className="flex justify-between"><span>Vests Rented:</span> <span>{analytics.grandTotals.rentalQuantities.vests}</span></div>
                                            <div className="flex justify-between"><span>Gloves Rented:</span> <span>{analytics.grandTotals.rentalQuantities.gloves}</span></div>
                                            <div className="flex justify-between"><span>BBs Sold:</span> <span>{analytics.grandTotals.rentalQuantities.bbBullets}</span></div>
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="monthly" className="mt-4">
                                        <div className="max-h-64 overflow-y-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Month</TableHead>
                                                    <TableHead>Revenue</TableHead>
                                                    <TableHead>Attendance</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {Object.entries(analytics.monthlySummary).map(([month, summary]) => (
                                                    <TableRow key={month}>
                                                        <TableCell>{month}</TableCell>
                                                        <TableCell>R{summary.totalRevenue.toLocaleString()}</TableCell>
                                                        <TableCell>{summary.attendance}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>
                </div>
        </div>
    );

    
