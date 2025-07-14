
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skull, Award } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export type MissionLogEvent = {
    id: string;
    missionId: string;
    type: 'elimination' | 'achievement';
    message: string;
    timestamp: string;
    playerCodename: string;
    xpChange: number;
    playerId?: string;
};

type MissionLogProps = {
    events: MissionLogEvent[];
};

export function MissionLog({ events }: MissionLogProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Mission Log</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          {events.length > 0 ? (
            <ul className="space-y-4">
              {events.map((event) => (
                <li key={event.id} className="flex items-start gap-4 text-sm">
                  <div className="flex-shrink-0 pt-1">
                    {event.type === 'elimination' ? (
                        <Skull className="h-5 w-5 text-destructive" />
                    ) : (
                        <Award className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-grow">
                     <p className="font-medium">
                        {event.playerCodename}
                        <span className={`ml-2 font-bold ${event.xpChange < 0 ? 'text-destructive' : 'text-primary'}`}>
                            ({event.xpChange > 0 ? '+' : ''}{event.xpChange} XP)
                        </span>
                    </p>
                    <p className="text-muted-foreground">{event.message}</p>
                  </div>
                  <div className="text-xs text-muted-foreground flex-shrink-0">
                    {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              No mission events logged yet.
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
