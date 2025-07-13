import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { missions } from "@/lib/mock-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

export function MissionDisplay() {
  return (
    <Card className="h-full border-primary/20 bg-card/80 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-primary">Upcoming Missions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <TooltipProvider>
          {missions.map((mission, index) => (
            <Card key={index} className="bg-secondary/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4">
                <div className="flex items-center gap-3">
                  <mission.icon className="h-6 w-6 text-primary" />
                  <CardTitle className="text-lg font-semibold">{mission.name}</CardTitle>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-5 w-5 text-muted-foreground hover:text-foreground cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent side="left" className="max-w-xs">
                    <p>{mission.details}</p>
                  </TooltipContent>
                </Tooltip>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Terrain: {mission.terrain}</span>
                  <span>Limit: {mission.teamLimit}</span>
                </div>
                <p className="mt-2 text-muted-foreground">Gear: {mission.gear}</p>
              </CardContent>
            </Card>
          ))}
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
