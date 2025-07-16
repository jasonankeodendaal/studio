
"use client";

import * as React from 'react';
import { FinancialAnalytics } from './financial-analytics';
import { PlayerLeaderboard } from './player-leaderboard';
import type { Mission, Player } from '@/lib/types';


export default function AnalyticsClientPage({ missions, players }: { missions: Mission[], players: Player[] }) {

    return (
        <div className="space-y-8 text-foreground">
            <header className="mb-8">
                <h1 className="font-headline text-3xl md:text-5xl font-bold tracking-wider text-white">Analytics Dashboard</h1>
                <p className="text-muted-foreground">Deep dive into mission and player statistics.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                    <FinancialAnalytics missions={missions} players={players}/>
                </div>
                 <div className="lg:col-span-2">
                    <PlayerLeaderboard players={players} missions={missions} />
                </div>
            </div>
        </div>
    );
}

    