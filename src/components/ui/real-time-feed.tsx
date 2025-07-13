
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rss } from "lucide-react";

export function RealTimeFeed() {
    // This is now a static feed for the prototype
    const feed = [
        { id: 1, message: "XP successfully granted to ‘Ghost_07’", time: "2m ago" },
        { id: 2, message: "Squad Bravo has checked in.", time: "5m ago" },
        { id: 3, message: "New mission deployed by Admin", time: "1h ago" },
    ];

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
                            {item.time}
                           </span>
                        </li>
                    ))}
                     {feed.length === 0 && <li className="text-muted-foreground">No feed items yet.</li>}
                </ul>
            </CardContent>
        </Card>
    );
}
