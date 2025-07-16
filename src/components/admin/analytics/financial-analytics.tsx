
"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Users } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Mission, Player } from '@/lib/types';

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


export function FinancialAnalytics({ missions, players }: { missions: Mission[], players: Player[] }) {
    const analytics = React.useMemo(() => {
        const completedMissions = missions.filter(m => m.status === 'Completed');
        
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

        const totalRevenue = missionPerformance.reduce((sum, m) => sum + m.totalRevenue, 0);
        const totalAttendance = missionPerformance.reduce((sum, m) => sum + m.attendance, 0);
        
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
            avgAttendance: completedMissions.length > 0 ? Math.round(totalAttendance / completedMissions.length) : 0,
            missionPerformance,
            monthlySummary,
            grandTotals,
        };
    }, [missions]);

    const chartConfig = {
      revenue: { label: "Revenue (R)", color: "hsl(var(--primary))" },
      attendance: { label: "Attendance", color: "hsl(var(--destructive))" },
    };

    return (
        <div className="space-y-8">
            <header className="mb-4">
                <h1 className="font-headline text-3xl font-bold tracking-wider text-white">Financial Analytics</h1>
                <p className="text-muted-foreground">Deep dive into mission revenue and performance.</p>
            </header>

            <div className="flex flex-wrap gap-4">
                <Card className={`${kpiCardClasses} flex-1 min-w-[200px]`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue (Completed)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">R{analytics.grandTotals.totalRevenue.toLocaleString()}</div>
                    </CardContent>
                </Card>
                 <Card className={`${kpiCardClasses} flex-1 min-w-[200px]`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Attendance / Mission</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analytics.avgAttendance}</div>
                    </CardContent>
                </Card>
            </div>
            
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
    );
}
