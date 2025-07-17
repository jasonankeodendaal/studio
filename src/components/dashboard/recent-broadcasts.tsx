
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Broadcast } from "@/lib/types";
import { Megaphone, ChevronLeft, ChevronRight } from "lucide-react";
import { format, isValid, startOfDay, isSameDay } from "date-fns";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

type RecentBroadcastsProps = {
    broadcasts: Broadcast[];
};

export function RecentBroadcasts({ broadcasts }: RecentBroadcastsProps) {
    const [prevBroadcastCount, setPrevBroadcastCount] = React.useState(broadcasts.length);
    const [isNew, setIsNew] = React.useState(false);

    const sortedBroadcasts = React.useMemo(() => {
        return [...broadcasts].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [broadcasts]);

    const broadcastDays = React.useMemo(() => {
        const days = new Set<string>();
        sortedBroadcasts.forEach(b => {
            if (isValid(new Date(b.timestamp))) {
                days.add(startOfDay(new Date(b.timestamp)).toISOString());
            }
        });
        return Array.from(days);
    }, [sortedBroadcasts]);

    const [selectedDayIndex, setSelectedDayIndex] = React.useState(0);

    const filteredByDay = React.useMemo(() => {
        if (broadcastDays.length === 0) return [];
        const selectedDate = new Date(broadcastDays[selectedDayIndex]);
        return sortedBroadcasts.filter(b => isValid(new Date(b.timestamp)) && isSameDay(new Date(b.timestamp), selectedDate));
    }, [sortedBroadcasts, broadcastDays, selectedDayIndex]);

    React.useEffect(() => {
        if (broadcasts.length > prevBroadcastCount) {
            setIsNew(true);
            const timer = setTimeout(() => setIsNew(false), 3000); // Animation duration
            setPrevBroadcastCount(broadcasts.length);
            return () => clearTimeout(timer);
        }
    }, [broadcasts.length, prevBroadcastCount]);

    const handleDateChange = (direction: 'next' | 'prev') => {
        if (direction === 'next') {
            setSelectedDayIndex(prev => Math.max(0, prev - 1));
        } else {
            setSelectedDayIndex(prev => Math.min(broadcastDays.length - 1, prev + 1));
        }
    };

  return (
    <Card className="bg-black/30 backdrop-blur-sm border-white/20">
        <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle className={cn("font-headline text-destructive flex items-center gap-2", isNew && "animate-pulse")}>
                        <Megaphone />
                        Recent Broadcasts
                    </CardTitle>
                    <CardDescription>Updates from Command.</CardDescription>
                </div>
                {broadcastDays.length > 0 && (
                     <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={() => handleDateChange('next')} disabled={selectedDayIndex === 0}>
                            <ChevronLeft/>
                        </Button>
                        <span className="font-mono text-sm w-28 text-center">{format(new Date(broadcastDays[selectedDayIndex]), 'MMM do')}</span>
                        <Button variant="outline" size="icon" onClick={() => handleDateChange('prev')} disabled={selectedDayIndex === broadcastDays.length - 1}>
                           <ChevronRight/>
                        </Button>
                    </div>
                )}
            </div>
        </CardHeader>
        <CardContent>
            <ScrollArea className="h-60">
                 {filteredByDay.length > 0 ? (
                    <ul className="space-y-4">
                        {filteredByDay.map((broadcast) => {
                            const date = new Date(broadcast.timestamp);
                            const displayTime = isValid(date) 
                                ? format(date, 'p') // e.g., 2:30 PM
                                : "a moment ago";
                            
                            return (
                                <li key={broadcast.id} className="text-sm">
                                    <p className="text-xs text-muted-foreground mb-1">{displayTime}</p>
                                    <p className="text-foreground whitespace-pre-wrap">{broadcast.message}</p>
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
