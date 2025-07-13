import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/admin/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { RealTimeFeed } from "@/components/admin/real-time-feed";
import { ShieldAlert } from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ShieldAlert className="h-8 w-8 text-destructive" />
          <h1 className="font-headline text-2xl md:text-4xl font-bold tracking-wider">
            ADMIN COMMAND
          </h1>
        </div>
        <div className="w-1/3">
           <RealTimeFeed />
        </div>
      </header>

      <main>
        <Tabs defaultValue="missions">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="missions">Manage Missions</TabsTrigger>
            <TabsTrigger value="logs">Player Logs</TabsTrigger>
            <TabsTrigger value="promotions">Rank Promotions</TabsTrigger>
          </TabsList>
          <TabsContent value="missions" className="mt-6">
            <ManageMissions />
          </TabsContent>
          <TabsContent value="logs" className="mt-6">
            <PlayerLogs />
          </TabsContent>
          <TabsContent value="promotions" className="mt-6">
            <RankPromotions />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
