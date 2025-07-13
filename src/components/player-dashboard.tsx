import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { playerData } from "@/lib/mock-data";
import { CheckCircle2 } from "lucide-react";

export function PlayerDashboard() {
  return (
    <Card className="h-full border-primary/20 bg-card/80 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-primary">{playerData.name}</CardTitle>
        <CardDescription>{playerData.rank}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="mb-2 flex justify-between text-sm text-muted-foreground">
            <span>XP Progress</span>
            <span>{playerData.xp}%</span>
          </div>
          <Progress value={playerData.xp} className="h-3" />
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          {playerData.stats.map((stat) => (
            <div key={stat.name}>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.name}</p>
            </div>
          ))}
        </div>

        <Separator />

        <div>
          <h3 className="font-headline text-lg mb-4">Rank Progression</h3>
          <div className="relative pl-6">
            <div className="absolute left-2.5 top-2 h-full w-0.5 bg-border"></div>
            {playerData.rankProgression.map((item, index) => (
              <div key={index} className="relative mb-4 flex items-center">
                <div className="absolute left-[-6px] z-10">
                   <item.icon className="h-5 w-5 text-primary bg-background rounded-full p-0.5" />
                </div>
                <p className="text-sm">{item.rank}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
