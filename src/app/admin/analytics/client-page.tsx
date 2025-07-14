
"use client";

import * as React from 'react';
import { useData } from '@/services/localDataService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, BarChart, Users, DollarSign, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Line, ComposedChart, CartesianGrid } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search } from '@/components/ui/search';

const kpiCardClasses = "bg-card/50 backdrop-blur-sm border-primary/20";

const calculateMissionRevenue = (mission: any) => {
    return mission.registeredPlayers.reduce((total: number, player: any) => {
        let playerFee = mission.gameFee || 0;
        if (player.rentals) {
            if (player.rentals.guns) playerFee += mission.gearRentals.guns.price || 0;
            if (player.rentals.vests) playerFee += mission.gearRentals.vests.price || 0;
            if (player.rentals.gloves) playerFee += mission.gearRentals.gloves.price || 0;
            if (player.rentals.bbBullets) playerFee += mission.gearRentals.bbBullets.price || 0;
        }
        return total + playerFee;
    }, 0);
};

export default function AnalyticsClientPage() {
    const router = useRouter();
    const { missions, players, dataLoaded } = useData();
    const [search, setSearch] = React.useState("");

    const analytics = React.useMemo(() => {
        if (!dataLoaded) return null;

        const completedMissions = missions.filter(m => m.status === 'Completed');
        const totalRevenue = completedMissions.reduce((sum, m) => sum + calculateMissionRevenue(m), 0);
        const totalAttendance = completedMissions.reduce((sum, m) => sum + m.registeredPlayers.length, 0);
        const topPlayer = players.length > 0 ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current) : null;
        
        const missionPerformance = missions.map(m => ({
            name: m.name,
            revenue: calculateMissionRevenue(m),
            attendance: m.registeredPlayers.length,
            rpp: m.registeredPlayers.length > 0 ? calculateMissionRevenue(m) / m.registeredPlayers.length : 0,
            status: m.status
        }));
        
        const playerLeaderboard = players.map(p => {
             const attendedMissions = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === p.id));
             const xpPerMission = attendedMissions.length > 0 ? p.xp / attendedMissions.length : 0;
             return {
                ...p,
                missionsAttended: attendedMissions.length,
                xpPerMission: Math.round(xpPerMission)
             }
        }).sort((a,b) => b.xp - a.xp);

        return {
            totalRevenue,
            totalAttendance,
            totalPlayers: players.length,
            avgAttendance: completedMissions.length > 0 ? Math.round(totalAttendance / completedMissions.length) : 0,
            topPlayer,
            missionPerformance,
            playerLeaderboard,
        };
    }, [missions, players, dataLoaded]);

    if (!dataLoaded || !analytics) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading Analytics...</p>
            </div>
        );
    }
    
    const chartConfig = {
      revenue: { label: "Revenue (R)", color: "hsl(var(--primary))" },
      attendance: { label: "Attendance", color: "hsl(var(--destructive))" },
    };

    const filteredLeaderboard = analytics.playerLeaderboard.filter(p => p.codename.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
            <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-10"
                style={{ backgroundImage: "url('https://iili.io/FVlDXn9.png')" }}
                data-ai-hint="camo background"
            />
            <div className="absolute inset-0 bg-black/70" />

            <div className="relative z-10">
                <Button variant="outline" size="sm" onClick={() => router.push('/admin')} className="mb-6">
                    <ArrowLeft />
                    Back to Admin Dashboard
                </Button>

                <header className="mb-8">
                    <h1 className="font-headline text-3xl md:text-5xl font-bold tracking-wider text-white">Analytics & Performance</h1>
                    <p className="text-muted-foreground">Deep dive into mission and player statistics.</p>
                </header>

                {/* KPI Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
                    <Card className={kpiCardClasses}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue (Completed)</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">R{analytics.totalRevenue.toLocaleString()}</div>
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
                                    <ComposedChart data={analytics.missionPerformance}>
                                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border)/.5)" />
                                        <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                                        <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--primary))" tick={{ fill: 'hsl(var(--primary))', fontSize: 12 }} label={{ value: 'Revenue (R)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--primary))' }} />
                                        <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--destructive))" tick={{ fill: 'hsl(var(--destructive))', fontSize: 12 }} label={{ value: 'Attendance', angle: 90, position: 'insideRight', fill: 'hsl(var(--destructive))' }} />
                                        <Tooltip content={<ChartTooltipContent />} />
                                        <Legend />
                                        <Bar dataKey="revenue" yAxisId="left" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                        <Line type="monotone" dataKey="attendance" yAxisId="right" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{r: 4, fill: "hsl(var(--destructive))"}} activeDot={{r: 6}} />
                                    </ComposedChart>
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
                                            <TableHead>Attendance</TableHead>
                                            <TableHead>Revenue</TableHead>
                                            <TableHead>Revenue/Player</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {analytics.missionPerformance.map(m => (
                                            <TableRow key={m.name}>
                                                <TableCell className="font-medium">{m.name}</TableCell>
                                                <TableCell>{m.status}</TableCell>
                                                <TableCell>{m.attendance}</TableCell>
                                                <TableCell>R{m.revenue.toLocaleString()}</TableCell>
                                                <TableCell>R{m.rpp.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-2">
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
                            </CardHeader>
                            <CardContent>
                                <div className="max-h-[800px] overflow-y-auto">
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
                                                            <AvatarFallback>{p.codename.charAt(0)}</AvatarFallback>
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
                    </div>
                </div>
            </div>
        </div>
    );
}
