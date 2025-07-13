import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function PlayerLogs() {
  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Player Logs</CardTitle>
        <CardDescription>Review player activity, assign XP, and manage users.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Searchable player list and management tools will be implemented here.</p>
      </CardContent>
    </Card>
  );
}
