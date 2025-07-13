
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import type { Mission } from "@/lib/mock-data";
import type { MissionType, Theme } from "./manage-mission-types";

type ManageMissionsProps = {
  missions: Mission[];
  setMissions: React.Dispatch<React.SetStateAction<Mission[]>>;
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: string[];
};

export function ManageMissions({ missions, setMissions, missionTypes, missionThemes, locations }: ManageMissionsProps) {
  const [isAddMissionOpen, setIsAddMissionOpen] = React.useState(false);

  React.useEffect(() => {
    // On mount, if missions are empty, load from mock-data
    if (missions.length === 0) {
      import('@/lib/mock-data').then(mock => setMissions(mock.missions));
    }
  }, [missions.length, setMissions]);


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
                  <TableCell>${mission.gameFee}</TableCell>
                  <TableCell className="text-destructive">-{mission.deathPenalty}</TableCell>
                  <TableCell>
                    <Badge variant={mission.status === 'Active' ? 'default' : mission.status === 'Completed' ? 'destructive' : 'secondary'}>
                      {mission.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{mission.date}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
