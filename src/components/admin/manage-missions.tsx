
"use client";

import * as React from "react";
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Trash2, Calendar, FileText } from "lucide-react";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import type { Mission, RequiredGearItem } from "@/lib/types";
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
import { useIsMobile } from "@/hooks/use-mobile";


type ManageMissionsProps = {
  missions: Mission[];
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: string[];
  requiredGearItems: RequiredGearItem[];
  onMissionAdd: (mission: Omit<Mission, 'id'>) => Promise<void>;
  onMissionDelete: (missionId: string) => Promise<void>;
};

export function ManageMissions({ missions, missionTypes, missionThemes, locations, requiredGearItems, onMissionAdd, onMissionDelete }: ManageMissionsProps) {
  const [isAddMissionOpen, setIsAddMissionOpen] = React.useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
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
  };
  
  const getStatusVariant = (status: Mission['status']) => {
    switch (status) {
      case 'Active': return 'default';
      case 'Completed': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <>
      <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="font-headline text-destructive">Manage Missions</CardTitle>
            <CardDescription>Create, edit, and deploy new operations.</CardDescription>
          </div>
          <Button onClick={() => setIsAddMissionOpen(true)} className="w-full sm:w-auto">
            <PlusCircle className="mr-2" />
            Add Mission
          </Button>
        </CardHeader>
        <CardContent>
          {isMobile ? (
             <div className="space-y-4">
              {missions.length > 0 ? missions.map((mission) => (
                <Card key={mission.id} className="bg-card/50">
                  <CardHeader className="p-4">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg font-headline leading-tight">{mission.name}</CardTitle>
                      <Badge variant={getStatusVariant(mission.status)}>{mission.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 text-sm text-muted-foreground space-y-2">
                     <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(mission.date).toLocaleDateString('en-ZA')}</span>
                     </div>
                  </CardContent>
                  <CardContent className="p-4 pt-0 flex gap-2">
                    <Button asChild variant="outline" size="sm" className="flex-1">
                       <Link href={`/admin/mission/${mission.id}`}>
                         <FileText />
                         Manage
                       </Link>
                    </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="icon"><Trash2/></Button>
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
                  </CardContent>
                </Card>
              )) : (
                 <p className="text-center text-muted-foreground py-8">No missions found.</p>
              )}
            </div>
          ) : (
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
                      <Badge variant={getStatusVariant(mission.status)}>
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
                             <Button variant="destructive" size="icon"><Trash2/></Button>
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
          )}
        </CardContent>
      </Card>
      <AddMissionForm
        isOpen={isAddMissionOpen}
        onOpenChange={setIsAddMissionOpen}
        missionTypes={missionTypes}
        missionThemes={missionThemes}
        locations={locations.map(l => l.name)}
        requiredGearItems={requiredGearItems}
        onMissionSubmit={onMissionAdd}
      />
    </>
  );
}
