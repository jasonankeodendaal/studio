

"use client";

import * as React from "react";
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Trash2, Calendar, MapPin, Users, Settings } from "lucide-react";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import type { Mission, RequiredGearItem, InventoryItem } from "@/lib/types";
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
import type { LocationType } from "@/app/admin/admin-client-page";


const getStatusVariant = (status: Mission['status']) => {
    switch (status) {
      case 'Active': return 'default';
      case 'Completed': return 'destructive';
      default: return 'secondary';
    }
};

const MissionCard = ({ mission, onDelete }: { mission: Mission; onDelete: (id: string) => void; }) => {
    return (
        <Card className="flex flex-col bg-card/80 backdrop-blur-sm hover:border-primary transition-all overflow-hidden group">
            {mission.imageUrl && (
                <div className="relative h-40 w-full overflow-hidden">
                    <Image
                        src={mission.imageUrl}
                        alt={mission.name}
                        fill
                        className="object-cover rounded-t-lg group-hover:scale-105 transition-transform duration-300"
                        data-ai-hint="airsoft battle"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <Badge variant={getStatusVariant(mission.status)} className="absolute top-2 left-2">{mission.status}</Badge>
                </div>
            )}
            <CardHeader className="pt-4">
                <CardTitle className="font-headline text-xl">{mission.name}</CardTitle>
                <CardDescription>{mission.theme}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(mission.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{mission.location}</span>
                </div>
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{mission.registeredPlayers?.length || 0} Registered</span>
                </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between gap-2">
                <Button asChild className="w-full">
                    <Link href={`/admin/mission/${mission.id}`}>
                        <Settings /> Manage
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
                                This will move the mission to the recycle bin. You can restore it or delete it permanently from there.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(mission.id)}>Move to Bin</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
        </Card>
    )
}


type ManageMissionsProps = {
  missions: Mission[];
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: LocationType[];
  requiredGearItems: RequiredGearItem[];
  inventory: InventoryItem[];
  onMissionAdd: (mission: Omit<Mission, 'id'>) => Promise<void>;
  onMissionDelete: (missionId: string, permanent?: boolean) => Promise<void>;
};

export function ManageMissions({ missions, missionTypes, missionThemes, locations, requiredGearItems, inventory, onMissionAdd, onMissionDelete }: ManageMissionsProps) {
  const [isAddMissionOpen, setIsAddMissionOpen] = React.useState(false);
  const { toast } = useToast();
  
  const handleDelete = async (missionId: string) => {
    try {
        await onMissionDelete(missionId, false); // Explicitly call soft delete
        toast({
            title: "Mission Moved to Recycle Bin",
            description: "The mission can be restored or permanently deleted from the Config tab.",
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

  const activeMissions = missions.filter(m => !m.isDeleted);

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
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {activeMissions.map((mission) => (
                    <MissionCard key={mission.id} mission={mission} onDelete={() => handleDelete(mission.id)} />
                ))}
            </div>
            {activeMissions.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                    No missions created yet. Click "Add Mission" to get started.
                </div>
            )}
        </CardContent>
      </Card>
      <AddMissionForm
        isOpen={isAddMissionOpen}
        onOpenChange={setIsAddMissionOpen}
        missionTypes={missionTypes}
        missionThemes={missionThemes}
        locations={locations}
        requiredGearItems={requiredGearItems}
        inventory={inventory}
        onMissionSubmit={onMissionAdd}
      />
    </>
  );
}
