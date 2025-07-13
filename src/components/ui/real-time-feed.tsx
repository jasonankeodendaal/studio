
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rss } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type FeedItem = {
    id: string;
    message: string;
    timestamp: Date;
};

const mockFeed: FeedItem[] = [
    { id: '1', message: 'XP updated for Ghost_07. New total: 2250', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
    { id: '2', message: 'New mission created: Urban Onslaught', timestamp: new Date(Date.now() - 1000 * 60 * 30) },
    { id: '3', message: 'Player Blaze registered for Operation Serpent Strike', timestamp: new Date(Date.now() - 1000 * 60 * 120) },
    { id: '4', message: 'Viper promoted to Corporal!', timestamp: new Date(Date.now() - 1000 * 60 * 180) }
];


export function RealTimeFeed() {
    const [feed, setFeed] = React.useState<FeedItem[]>(mockFeed);

    // In a real-time app, a useEffect with a listener (e.g., onSnapshot) would go here.
    // For a static site, we just use the initial mock data.

    return (
        <Card className="bg-card/50 border-primary/20">
            <CardHeader className="p-2">
                <CardTitle className="text-sm font-headline text-primary flex items-center gap-2">
                    <Rss className="h-4 w-4" />
                    Live Feed
                </CardTitle>
            </CardHeader>
            <CardContent className="p-2 text-xs h-24 overflow-y-auto">
                <ul className="space-y-1">
                    {feed.map((item) => (
                        <li key={item.id} className="text-muted-foreground flex justify-between">
                           <span><span className="text-primary/50">&gt;</span> {item.message}</span>
                           <span className="text-primary/50 shrink-0 ml-2">
                            {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                           </span>
                        </li>
                    ))}
                     {feed.length === 0 && <li className="text-muted-foreground">No feed items yet.</li>}
                </ul>
            </CardContent>
        </Card>
    );
}
