
"use client";

import * as React from "react";
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle } from "lucide-react";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import type { Mission } from "@/lib/types";
import type { MissionType, Theme } from "./manage-mission-types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";


type ManageMissionsProps = {
  missions: Mission[];
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: string[];
  onMissionAdd: (mission: Omit<Mission, 'id'>) => Promise<void>;
  onMissionDelete: (missionId: string) => Promise<void>;
};

export function ManageMissions({ missions, missionTypes, missionThemes, locations, onMissionAdd, onMissionDelete }: ManageMissionsProps) {
  const [isAddMissionOpen, setIsAddMissionOpen] = React.useState(false);
  const { toast } = useToast();
  
  const handleDelete = async (missionId: string) => {
    try {
        await onMissionDelete(missionId);
        toast({
            title: "Mission Deleted",
            description: "The mission has been successfully removed.",
            variant: "destructive"
        })
    } catch (error) {
         toast({
            title: "Error Deleting Mission",
            description: "Could not remove mission. Please try again.",
            variant: "destructive"
        })
    }
  }

  const handleMissionSubmit = async (missionData: Omit<Mission, 'id'>) => {
    try {
        await onMissionAdd(missionData);
        setIsAddMissionOpen(false);
        toast({
            title: "Mission Created",
            description: `Operation ${missionData.name} has been added to the roster.`,
        });
    } catch (error) {
        toast({
            title: "Error Creating Mission",
            description: "Could not create the mission. Please try again.",
            variant: "destructive"
        });
    }
  };

  return (
    <>
      <Card className="bg-black/50 backdrop-blur-sm border-white/20">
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
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {missions.map((mission) => (
                <TableRow key={mission.id}>
                  <TableCell className="font-medium">{mission.name}</TableCell>
                  <TableCell>
                    <Badge variant={mission.status === 'Active' ? 'default' : mission.status === 'Completed' ? 'destructive' : 'secondary'}>
                      {mission.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(mission.date).toLocaleDateString('en-ZA')}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button asChild variant="outline" size="sm">
                       <Link href={`/admin/mission/${mission.id}`}>Manage</Link>
                    </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="sm"><Trash2/></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the mission
                                    and all associated log data.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(mission.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
               {missions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No missions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AddMissionForm
        isOpen={isAddMissionOpen}
        onOpenChange={setIsAddMissionOpen}
        missionTypes={missionTypes}
        missionThemes={missionThemes}
        locations={locations}
        onMissionSubmit={handleMissionSubmit}
      />
    </>
  );
}
