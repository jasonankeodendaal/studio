
"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Users } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search } from '@/components/ui/search';
import type { Mission, Player } from '@/lib/types';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';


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
            player.rentals.forEach((rental: any) => {
                rentalRevenueTotal += rental.price || 0;
                const key = rental.name.toLowerCase().includes('gun') ? 'guns'
                          : rental.name.toLowerCase().includes('vest') ? 'vests'
                          : rental.name.toLowerCase().includes('gloves') ? 'gloves'
                          : rental.name.toLowerCase().includes('bb') ? 'bbBullets'
                          : 'other';
                if(key !== 'other') rentalQuantities[key as keyof typeof rentalQuantities]++;
            });
        }
    });

    return {
        totalRevenue: gameFeesTotal + rentalRevenueTotal,
        gameFeesTotal,
        rentalRevenueTotal,
        rentalQuantities,
    };
};

export function PlayerLeaderboard({ players, missions }: { players: Player[], missions: Mission[] }) {
    const [search, setSearch] = React.useState("");
    const [leaderboardLimit, setLeaderboardLimit] = React.useState<number | null>(null);

    const analytics = React.useMemo(() => {
        const topPlayer = players.length > 0 ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current) : null;
        
        const playerLeaderboard = players.map(p => {
             const attendedMissions = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === p.id));
             const xpPerMission = attendedMissions.length > 0 ? p.xp / attendedMissions.length : 0;
             return {
                ...p,
                missionsAttended: attendedMissions.length,
                xpPerMission: Math.round(xpPerMission)
             }
        }).sort((a,b) => b.xp - a.xp);
        
        const missionPerformance = missions.map(m => {
            const revenueDetails = calculateMissionRevenueDetails(m);
            const attendance = m.registeredPlayers?.filter(p => p.paymentStatus === 'Paid').length || 0;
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

        return {
            totalPlayers: players.length,
            topPlayer,
            playerLeaderboard,
            missionPerformance
        };
    }, [missions, players]);

    const filteredLeaderboard = React.useMemo(() => {
        const list = analytics.playerLeaderboard.filter(p => 
            p && p.codename && p.codename.toLowerCase().includes(search.toLowerCase())
        );
        if (leaderboardLimit) {
            return list.slice(0, leaderboardLimit);
        }
        return list;
    }, [analytics.playerLeaderboard, search, leaderboardLimit]);
    
    const chartConfig = {
      revenue: { label: "Revenue (R)", color: "hsl(var(--primary))" },
      attendance: { label: "Attendance", color: "hsl(var(--destructive))" },
    };

    return (
        <div className="space-y-8">
            <header className="mb-4">
                <h1 className="font-headline text-3xl font-bold tracking-wider text-white">Player Analytics</h1>
                <p className="text-muted-foreground">Top operators and overall player statistics.</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                                <AvatarImage src={p.avatar} alt={p.codename} data-ai-hint="player avatar" />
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

            <Card className={kpiCardClasses}>
                <CardHeader>
                    <CardTitle className="font-headline text-destructive">Mission Attendance</CardTitle>
                    <CardDescription>Player attendance per mission.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="w-full h-80">
                        <RechartsBarChart accessibilityLayer data={analytics.missionPerformance} barGap={4}>
                            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border)/.5)" />
                            <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                            <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--destructive))" tick={{ fill: 'hsl(var(--destructive))', fontSize: 12 }} label={{ value: 'Attendance', angle: 90, position: 'insideRight', fill: 'hsl(var(--destructive))' }} />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Legend />
                            <Bar yAxisId="right" dataKey="attendance" name="Attendance" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                        </RechartsBarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
        </div>
    );
}
