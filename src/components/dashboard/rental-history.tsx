
"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Mission, Player } from '@/lib/types';
import { Shirt } from 'lucide-react';

type RentalHistoryItem = {
    missionName: string;
    date: string;
    item: string;
    price: number;
};

export function RentalHistory({ missions, player }: { missions: Mission[], player: Player }) {

    const rentalHistory = React.useMemo(() => {
        return missions.flatMap(mission => {
            const registration = mission.registeredPlayers.find(rp => rp.id === player.id);
            if (!registration || !registration.rentals) return [];
            
            return registration.rentals.map(rental => ({
                missionName: mission.name,
                date: mission.date,
                item: rental.name,
                price: rental.price,
            }));
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [missions, player.id]);

    const totalSpentOnRentals = rentalHistory.reduce((sum, item) => sum + item.price, 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <Shirt />
                    Rental History
                </CardTitle>
                <CardDescription>All gear this player has rented. Total spent: <span className="font-bold text-primary">R{totalSpentOnRentals}</span></CardDescription>
            </CardHeader>
            <CardContent>
                {rentalHistory.length > 0 ? (
                    <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {rentalHistory.map((rental, index) => (
                            <li key={index} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                                <div>
                                    <p className="font-semibold">{rental.item}</p>
                                    <p className="text-xs text-muted-foreground">{rental.missionName} - {new Date(rental.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                </div>
                                <span className="font-mono text-sm">R{rental.price}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground text-center py-4">No rental history found.</p>
                )}
            </CardContent>
        </Card>
    );
}
