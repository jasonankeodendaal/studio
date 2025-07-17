
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Broadcast } from "@/lib/types";
import { Megaphone } from "lucide-react";
import { formatDistanceToNow, isValid } from "date-fns";

type RecentBroadcastsProps = {
    broadcasts: Broadcast[];
};

export function RecentBroadcasts({ broadcasts }: RecentBroadcastsProps) {
    const [prevBroadcastCount, setPrevBroadcastCount] = React.useState(broadcasts.length);
    const [isNew, setIsNew] = React.useState(false);

    const sortedBroadcasts = React.useMemo(() => {
        return [...broadcasts].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [broadcasts]);

    React.useEffect(() => {
        if (broadcasts.length > prevBroadcastCount) {
            setIsNew(true);
            const timer = setTimeout(() => setIsNew(false), 3000); // Animation duration
            setPrevBroadcastCount(broadcasts.length);
            return () => clearTimeout(timer);
        }
    }, [broadcasts.length, prevBroadcastCount]);


  return (
    <Card className="desktop:col-span-1 bg-black/30 backdrop-blur-sm border-white/20">
        <CardHeader>
            <CardTitle className={`font-headline text-destructive flex items-center gap-2 ${isNew ? 'animate-pulse' : ''}`}>
                <Megaphone />
                Recent Broadcasts
            </CardTitle>
            <CardDescription>Updates from Command.</CardDescription>
        </CardHeader>
        <CardContent>
            <ScrollArea className="h-80">
                 {sortedBroadcasts.length > 0 ? (
                    <ul className="space-y-4">
                        {sortedBroadcasts.map((broadcast) => {
                            const date = new Date(broadcast.timestamp);
                            const displayDate = isValid(date) 
                                ? formatDistanceToNow(date, { addSuffix: true })
                                : "a moment ago";
                            
                            return (
                                <li key={broadcast.id} className="text-sm">
                                    <p className="text-foreground whitespace-pre-wrap">{broadcast.message}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {displayDate}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                 ) : (
                    <p className="text-center text-muted-foreground py-8">No recent broadcasts.</p>
                 )}
            </ScrollArea>
        </CardContent>
    </Card>
  );
}
