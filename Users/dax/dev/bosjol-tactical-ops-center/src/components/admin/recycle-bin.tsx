

"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Trash2, RotateCcw } from "lucide-react";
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
} from "@/components/ui/alert-dialog";
import { Mission } from "@/lib/types";

type RecycleBinProps = {
    deletedMissionTypes: MissionType[];
    deletedMissionThemes: Theme[];
    deletedMissions: Mission[];
    onRestoreType: (id: string) => void;
    onDeleteType: (id: string, permanent: boolean) => void;
    onRestoreTheme: (id: string) => void;
    onDeleteTheme: (id: string, permanent: boolean) => void;
    onRestoreMission: (id: string) => void;
    onDeleteMission: (id: string, permanent: boolean) => void;
};

const DeletedItem = ({ item, onRestore, onDelete }: { item: MissionType | Theme | Mission, onRestore: (id: string) => void, onDelete: (id: string, permanent: boolean) => void }) => {
    return (
        <div className="flex items-center justify-between p-2 rounded-md bg-muted/50">
            <span className="font-medium text-sm">{item.name}</span>
            <div className="space-x-2">
                <Button variant="outline" size="xs" onClick={() => onRestore(item.id!)}>
                    <RotateCcw className="mr-2 h-3 w-3" /> Restore
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="xs">
                            <Trash2 className="mr-2 h-3 w-3" /> Delete
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the item.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(item.id!, true)}>
                                Yes, delete permanently
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}

export function RecycleBin({ 
    deletedMissionTypes, 
    deletedMissionThemes,
    deletedMissions,
    onRestoreType,
    onDeleteType,
    onRestoreTheme,
    onDeleteTheme,
    onRestoreMission,
    onDeleteMission
}: RecycleBinProps) {
    const hasDeletedItems = deletedMissionTypes.length > 0 || deletedMissionThemes.length > 0 || deletedMissions.length > 0;

    return (
        <Card className="bg-black/50 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <Trash2 />
                    Recycle Bin
                </CardTitle>
                <CardDescription>
                    Deleted items are stored here. You can restore them or delete them permanently.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!hasDeletedItems ? (
                    <p className="text-center text-muted-foreground py-8">The recycle bin is empty.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <h3 className="font-semibold mb-2">Deleted Missions ({deletedMissions.length})</h3>
                            {deletedMissions.length > 0 ? (
                                <div className="space-y-2 p-2 border rounded-md">
                                    {deletedMissions.map(item => (
                                        <DeletedItem key={item.id} item={item} onRestore={() => onRestoreMission(item.id!)} onDelete={() => onDeleteMission(item.id!, true)} />
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground p-4 text-center border rounded-md border-dashed">None</p>
                            )}
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Deleted Mission Types ({deletedMissionTypes.length})</h3>
                            {deletedMissionTypes.length > 0 ? (
                                <div className="space-y-2 p-2 border rounded-md">
                                    {deletedMissionTypes.map(item => (
                                        <DeletedItem key={item.id} item={item} onRestore={() => onRestoreType(item.id!)} onDelete={() => onDeleteType(item.id!, true)} />
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground p-4 text-center border rounded-md border-dashed">None</p>
                            )}
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Deleted Mission Themes ({deletedMissionThemes.length})</h3>
                            {deletedMissionThemes.length > 0 ? (
                                <div className="space-y-2 p-2 border rounded-md">
                                    {deletedMissionThemes.map(item => (
                                         <DeletedItem key={item.id} item={item} onRestore={() => onRestoreTheme(item.id!)} onDelete={() => onDeleteTheme(item.id!, true)} />
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground p-4 text-center border rounded-md border-dashed">None</p>
                            )}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
