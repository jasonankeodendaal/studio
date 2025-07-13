
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rss } from "lucide-react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { formatDistanceToNow } from "date-fns";

type FeedItem = {
    id: string;
    message: string;
    timestamp: { seconds: number, nanoseconds: number };
};

export function RealTimeFeed() {
    const [feed, setFeed] = React.useState<FeedItem[]>([]);

    React.useEffect(() => {
        const feedQuery = query(collection(db, "feed"), orderBy("timestamp", "desc"), limit(5));
        
        const unsubscribe = onSnapshot(feedQuery, (snapshot) => {
            const feedData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as FeedItem[];
            setFeed(feedData);
        });

        return () => unsubscribe();
    }, []);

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
                            {formatDistanceToNow(new Date(item.timestamp.seconds * 1000), { addSuffix: true })}
                           </span>
                        </li>
                    ))}
                     {feed.length === 0 && <li className="text-muted-foreground">No feed items yet.</li>}
                </ul>
            </CardContent>
        </Card>
    );
}
