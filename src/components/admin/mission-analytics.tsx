

"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type Mission, type Player } from '@/lib/types';
import { DollarSign, Users, Trophy, BarChart2 } from 'lucide-react';
import { RegisteredPlayer } from './mission/registered-players';

type MissionAnalyticsProps = {
  missions: Mission[];
  players: Player[];
};

const AnalyticsCard = ({ title, value, icon: Icon }: { title: string, value: string | number, icon: React.ElementType }) => (
  <Card className="bg-muted/30 border-primary/20">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

const calculateMissionRevenue = (mission: Mission) => {
    return mission.registeredPlayers.reduce((total, player) => {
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

export function MissionAnalytics({ missions, players }: MissionAnalyticsProps) {
  const analytics = React.useMemo(() => {
    const completedMissions = missions.filter(m => m.status === 'Completed');
    
    const totalRevenue = completedMissions.reduce((sum, m) => sum + calculateMissionRevenue(m), 0);
    const totalAttendance = completedMissions.reduce((sum, m) => sum + m.registeredPlayers.length, 0);

    const topPlayer = players.length > 0 
        ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current) 
        : null;

    const mostAttendedMission = missions.length > 0
        ? missions.reduce((prev, current) => (prev.registeredPlayers.length > current.registeredPlayers.length) ? prev : current)
        : null;

    return {
      totalRevenue,
      totalAttendance,
      topPlayer,
      mostAttendedMission,
    };
  }, [missions, players]);

  return (
    <div className="space-y-4">
      <AnalyticsCard 
        title="Total Revenue (Completed)" 
        value={`R${analytics.totalRevenue.toLocaleString()}`} 
        icon={DollarSign} 
      />
      <AnalyticsCard 
        title="Total Attendance (Completed)" 
        value={analytics.totalAttendance} 
        icon={Users} 
      />
      <AnalyticsCard 
        title="Top Operator (by XP)" 
        value={analytics.topPlayer?.codename || 'N/A'} 
        icon={Trophy} 
      />
       <AnalyticsCard 
        title="Most Attended Mission" 
        value={analytics.mostAttendedMission?.name || 'N/A'} 
        icon={BarChart2} 
      />
    </div>
  );
}
