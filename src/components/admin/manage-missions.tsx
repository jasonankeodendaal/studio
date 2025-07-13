import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function ManageMissions() {
  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Manage Missions</CardTitle>
        <CardDescription>Create, edit, and deploy new operations.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Mission management table and controls will be implemented here.</p>
      </CardContent>
    </Card>
  );
}
