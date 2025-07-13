
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Player, Mission } from "@/lib/mock-data";
import type { MissionType, Theme, XPAction } from "./manage-configuration";
import { useToast } from "@/hooks/use-toast";
import { Award, Calculator } from "lucide-react";

const formSchema = z.object({
  missionId: z.string().min(1, "Please select a mission."),
  xpActions: z.array(z.string()).default([]),
});

type AssignXpDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  player: Player;
  missions: Mission[];
  missionTypes: MissionType[];
  missionThemes: Theme[];
  onAssignXp: (playerId: string, xp: number) => void;
};

export function AssignXpDialog({ 
  isOpen, 
  onOpenChange, 
  player, 
  missions, 
  missionTypes, 
  missionThemes, 
  onAssignXp 
}: AssignXpDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      missionId: "",
      xpActions: [],
    },
  });
  const { toast } = useToast();
  const [availableXpActions, setAvailableXpActions] = React.useState<XPAction[]>([]);
  const [totalXp, setTotalXp] = React.useState(0);

  const missionId = form.watch("missionId");
  const selectedActionIds = form.watch("xpActions");

  React.useEffect(() => {
    if (missionId) {
      const selectedMission = missions.find(m => m.id === missionId);
      if (selectedMission) {
        const typeActions = missionTypes.find(t => t.name === selectedMission.missionType)?.xpActions || [];
        const themeActions = missionThemes.find(t => t.name === selectedMission.theme)?.xpActions || [];
        // Combine and remove duplicates
        const combined = [...typeActions, ...themeActions];
        const uniqueActions = combined.filter((action, index, self) => 
            index === self.findIndex((a) => a.action === action.action && a.value === action.value)
        );
        setAvailableXpActions(uniqueActions);
      }
    } else {
      setAvailableXpActions([]);
    }
    form.setValue("xpActions", []); // Reset checkboxes when mission changes
  }, [missionId, missions, missionTypes, missionThemes, form]);

  React.useEffect(() => {
      const calculatedXp = selectedActionIds.reduce((total, actionId) => {
          const action = availableXpActions.find(a => `${a.action}-${a.value}` === actionId);
          return total + (action ? action.value : 0);
      }, 0);
      setTotalXp(calculatedXp);
  }, [selectedActionIds, availableXpActions]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAssignXp(player.id, totalXp);
    toast({
        title: "XP Assigned!",
        description: `${totalXp} XP has been awarded to ${player.codename}.`,
    });
    onOpenChange(false);
    form.reset();
  }

  // Filter for completed missions that the player has participated in
  const completedPlayerMissions = missions.filter(m => 
    m.status === 'Completed' && player.missionsCompleted.includes(m.id)
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign XP to <span className="text-primary">{player.codename}</span></DialogTitle>
          <DialogDescription>
            Select a mission and check off the completed actions to calculate and assign XP.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="missionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Mission</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a completed mission..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {completedPlayerMissions.length > 0 ? (
                        completedPlayerMissions.map(mission => (
                          <SelectItem key={mission.id} value={mission.id}>{mission.name}</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>No completed missions found for this player.</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {availableXpActions.length > 0 && (
              <FormField
                control={form.control}
                name="xpActions"
                render={() => (
                  <FormItem>
                     <FormLabel>Completed Actions</FormLabel>
                    <ScrollArea className="h-48 rounded-md border p-4">
                      {availableXpActions.map((action) => {
                          const actionId = `${action.action}-${action.value}`;
                          return (
                            <FormField
                                key={actionId}
                                control={form.control}
                                name="xpActions"
                                render={({ field }) => {
                                    return (
                                    <FormItem
                                        key={actionId}
                                        className="flex flex-row items-start space-x-3 space-y-0 py-2"
                                    >
                                        <FormControl>
                                        <Checkbox
                                            checked={field.value?.includes(actionId)}
                                            onCheckedChange={(checked) => {
                                            return checked
                                                ? field.onChange([...(field.value || []), actionId])
                                                : field.onChange(
                                                    field.value?.filter(
                                                    (value) => value !== actionId
                                                    )
                                                )
                                            }}
                                        />
                                        </FormControl>
                                        <FormLabel className="font-normal flex justify-between w-full">
                                            <span>{action.action}</span>
                                            <span className="text-primary font-bold">+{action.value} XP</span>
                                        </FormLabel>
                                    </FormItem>
                                    )
                                }}
                                />
                          )
                      })}
                    </ScrollArea>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            <Separator />
            
            <div className="flex justify-between items-center bg-muted p-4 rounded-md">
                <div className="flex items-center gap-2 text-lg font-bold">
                    <Calculator className="h-5 w-5" />
                    Total XP to Award:
                </div>
                <div className="text-2xl font-headline text-primary">{totalXp} XP</div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={totalXp === 0}>
                <Award className="mr-2" />
                Assign XP
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
