import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rss } from "lucide-react";

export function RealTimeFeed() {
    // This would ideally connect to a WebSocket or Firebase listener
    const feed = [
        "XP successfully granted to ‘Ghost_07’",
        "Squad Bravo has checked in.",
        "New mission deployed by Admin",
    ];

    return (
        <Card className="bg-card/50 border-primary/20">
            <CardHeader className="p-2">
                <CardTitle className="text-sm font-headline text-primary flex items-center gap-2">
                    <Rss className="h-4 w-4" />
                    Live Feed
                </CardTitle>
            </CardHeader>
            <CardContent className="p-2 text-xs h-16 overflow-y-auto">
                <ul className="space-y-1">
                    {feed.map((item, index) => (
                        <li key={index} className="text-muted-foreground animate-pulse animate-duration-3000">
                           <span className="text-primary/50">&gt;</span> {item}
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}
