import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function RankPromotions() {
  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Rank Promotions</CardTitle>
        <CardDescription>Approve promotions for eligible operators.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Player list sorted by XP for promotion approval will be implemented here.</p>
      </CardContent>
    </Card>
  );
}
