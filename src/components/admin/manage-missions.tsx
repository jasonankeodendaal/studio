
"use client";

import * as React from "react";
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle } from "lucide-react";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import type { Mission } from "@/lib/mock-data";
import type { MissionType, Theme } from "./manage-mission-types";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { missions as initialMissions } from "@/lib/mock-data";

type ManageMissionsProps = {
  missions: Mission[];
  setMissions: React.Dispatch<React.SetStateAction<Mission[]>>;
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: string[];
};

export function ManageMissions({ missions, setMissions, missionTypes, missionThemes, locations }: ManageMissionsProps) {
  const [isAddMissionOpen, setIsAddMissionOpen] = React.useState(false);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const handleAddMission = (newMissionData: Omit<Mission, 'id' | 'icon' | 'terrain' | 'teamLimit'>) => {
    const newMission: Mission = {
      ...newMissionData,
      id: `op-${Date.now()}`,
      icon: PlusCircle, // Default icon
      terrain: "Mixed", // Example default, can be added to form
      teamLimit: "N/A" // Example default, can be added to form
    };
    setMissions(prev => [newMission, ...prev]);
  };

  if (!isClient) {
    // Render a skeleton or loading state on the server and initial client render
    return (
        <Card className="border-destructive/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline text-destructive">Manage Missions</CardTitle>
                <CardDescription>Create, edit, and deploy new operations.</CardDescription>
              </div>
              <Button disabled>
                <PlusCircle className="mr-2" />
                Add Mission
              </Button>
            </CardHeader>
            <CardContent>
                <div className="w-full h-48 flex items-center justify-center text-muted-foreground">
                    Loading mission data...
                </div>
            </CardContent>
        </Card>
    );
  }

  return (
    <>
      <Card className="border-destructive/30">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-destructive">Manage Missions</CardTitle>
            <CardDescription>Create, edit, and deploy new operations.</CardDescription>
          </div>
          <Button onClick={() => setIsAddMissionOpen(true)}>
            <PlusCircle className="mr-2" />
            Add Mission
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mission</TableHead>
                <TableHead>Event Host</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Death XP</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {missions.map((mission) => (
                <TableRow key={mission.id}>
                  <TableCell className="font-medium">{mission.name}</TableCell>
                  <TableCell>{mission.commander}</TableCell>
                  <TableCell>R{mission.gameFee}</TableCell>
                  <TableCell className="text-destructive">-{mission.deathPenalty}</TableCell>
                  <TableCell>
                    <Badge variant={mission.status === 'Active' ? 'default' : mission.status === 'Completed' ? 'destructive' : 'secondary'}>
                      {mission.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(mission.date).toLocaleDateString('en-ZA')}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                       <Link href={`/admin/mission/${mission.id}`}>Manage Mission</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AddMissionForm
        isOpen={isAddMissionOpen}
        onOpenChange={setIsAddMissionOpen}
        onAddMission={handleAddMission}
        missionTypes={missionTypes}
        missionThemes={missionThemes}
        locations={locations}
      />
    </>
  );
}
