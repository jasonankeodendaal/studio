
"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Mission } from '@/lib/types';
import { History } from 'lucide-react';

export function MissionHistory({ missions }: { missions: Mission[] }) {
    
    const getStatusVariant = (status: Mission['status']) => {
        switch (status) {
        case 'Active': return 'default';
        case 'Completed': return 'destructive';
        default: return 'secondary';
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <History />
                    Mission History
                </CardTitle>
                <CardDescription>All missions this player has attended.</CardDescription>
            </CardHeader>
            <CardContent>
                {missions.length > 0 ? (
                    <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {missions.map(mission => (
                            <li key={mission.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50 transition-colors hover:bg-muted">
                                <div>
                                    <p className="font-semibold">{mission.name}</p>
                                    <p className="text-xs text-muted-foreground">{new Date(mission.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                </div>
                                <Badge variant={getStatusVariant(mission.status)}>{mission.status}</Badge>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground text-center py-4">No missions attended yet.</p>
                )}
            </CardContent>
        </Card>
    );
}
