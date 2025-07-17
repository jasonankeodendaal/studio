
"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { type MissionLogEvent } from '@/lib/types';
import { Award, ShieldHalf, Skull, History } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export function PlayerXpHistory({ xpLog }: { xpLog: MissionLogEvent[] }) {

    if (!xpLog) {
        return null;
    }
    
    const getIcon = (type: MissionLogEvent['type']) => {
        switch (type) {
            case 'achievement': return <Award className="h-5 w-5 text-primary" />;
            case 'elimination': return <Skull className="h-5 w-5 text-destructive" />;
            default: return <ShieldHalf className="h-5 w-5 text-muted-foreground" />;
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <History />
                    XP & Event Log
                </CardTitle>
                <CardDescription>A detailed history of all your recorded actions and XP changes.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-60 pr-4">
                    {xpLog.length > 0 ? (
                        <ul className="space-y-4">
                            {xpLog.map(event => (
                                <li key={event.id} className="flex items-start gap-4 text-sm">
                                    <div className="flex-shrink-0 pt-1">
                                        {getIcon(event.type)}
                                    </div>
                                    <div className="flex-grow">
                                        <p className="font-medium">
                                            {event.message}
                                            <span className={`ml-2 font-bold ${event.xpChange >= 0 ? 'text-primary' : 'text-destructive'}`}>
                                                ({event.xpChange > 0 ? '+' : ''}{event.xpChange} XP)
                                            </span>
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {format(parseISO(event.timestamp), 'dd MMM yyyy, HH:mm')}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-muted-foreground text-center py-4">No events logged yet.</p>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
