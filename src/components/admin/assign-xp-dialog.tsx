
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Player, Mission } from "@/lib/mock-data";
import type { MissionType, Theme, XPAction } from "./manage-mission-types";
import { useToast } from "@/hooks/use-toast";
import { Award, Calculator } from "lucide-react";

const formSchema = z.object({
  missionId: z.string().min(1, "Please select a mission."),
  booleanActions: z.array(z.string()).default([]),
  numericActions: z.record(z.coerce.number().min(0).optional()),
  timesEliminated: z.coerce.number().min(0).default(0),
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
      booleanActions: [],
      numericActions: {},
      timesEliminated: 0,
    },
  });
  const { toast } = useToast();
  const [availableXpActions, setAvailableXpActions] = React.useState<XPAction[]>([]);
  const [totalXp, setTotalXp] = React.useState(0);
  const [deathPenalty, setDeathPenalty] = React.useState(10);

  const missionId = form.watch("missionId");
  const formValues = form.watch();

  const isNumericAction = (actionName: string) => {
    const keywords = ["kill", "assist", "capture", "hold", "defend", "neutralize", "carry", "complete", "upload", "secure", "extract", "tag", "per", "times"];
    return keywords.some(keyword => actionName.toLowerCase().includes(keyword));
  };
  
  const booleanXpActions = availableXpActions.filter(a => !isNumericAction(a.action));
  const numericXpActions = availableXpActions.filter(a => isNumericAction(a.action));

  React.useEffect(() => {
    if (missionId) {
      const selectedMission = missions.find(m => m.id === missionId);
      if (selectedMission) {
        const typeActions = missionTypes.find(t => t.name === selectedMission.missionType)?.xpActions || [];
        const themeActions = missionThemes.find(t => t.name === selectedMission.theme)?.xpActions || [];
        const combined = [...typeActions, ...themeActions];
        const uniqueActions = combined.filter((action, index, self) => 
            index === self.findIndex((a) => a.action === action.action && a.value === action.value)
        );
        setAvailableXpActions(uniqueActions);
        setDeathPenalty(selectedMission.deathPenalty || 10);
      }
    } else {
      setAvailableXpActions([]);
      setDeathPenalty(10);
    }
    // Reset form fields except missionId when mission changes
    form.reset({ missionId, booleanActions: [], numericActions: {}, timesEliminated: 0 });
  }, [missionId, missions, missionTypes, missionThemes, form]);

  React.useEffect(() => {
      const { booleanActions, numericActions, timesEliminated } = formValues;
      
      const booleanTotal = booleanActions.reduce((total, actionId) => {
          const action = booleanXpActions.find(a => `${a.action}-${a.value}` === actionId);
          return total + (action ? action.value : 0);
      }, 0);

      const numericTotal = Object.entries(numericActions).reduce((total, [actionId, quantity]) => {
          if (quantity && quantity > 0) {
            const action = numericXpActions.find(a => `${a.action}-${a.value}` === actionId);
            return total + (action ? action.value * quantity : 0);
          }
          return total;
      }, 0);

      const penalty = timesEliminated * deathPenalty * -1;

      setTotalXp(booleanTotal + numericTotal + penalty);
  }, [formValues, booleanXpActions, numericXpActions, deathPenalty]);

  function onSubmit() {
    onAssignXp(player.id, totalXp);
    toast({
        title: "XP Assigned!",
        description: `${totalXp} XP has been awarded to ${player.codename}.`,
    });
    onOpenChange(false);
    form.reset();
  }

  const completedPlayerMissions = React.useMemo(() => {
    // For prototyping, we allow assigning XP for any mission marked 'Completed'
    // In a real app, you might check if this player participated.
    return missions.filter(m => m.status === 'Completed');
  }, [missions]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Assign XP to <span className="text-primary">{player.codename}</span></DialogTitle>
          <DialogDescription>
            Select a mission and log the player's performance to calculate and assign XP.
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
                        <SelectItem value="none" disabled>No completed missions found.</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {availableXpActions.length > 0 && (
              <ScrollArea className="h-60 rounded-md border p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  {/* Numeric Actions */}
                  {numericXpActions.length > 0 && (
                     <div className="space-y-4">
                        <FormLabel>Achievements (Quantity)</FormLabel>
                        {numericXpActions.map((action) => {
                             const actionId = `${action.action}-${action.value}`;
                             return (
                                <FormField
                                    key={actionId}
                                    control={form.control}
                                    name={`numericActions.${actionId}`}
                                    render={({ field }) => (
                                        <FormItem className="flex items-center justify-between">
                                            <FormLabel className="font-normal flex-grow">{action.action} <span className="text-primary/80 font-bold">(+{action.value} XP)</span></FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} className="w-20" placeholder="0" onChange={e => field.onChange(e.target.valueAsNumber || 0)}/>
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                             )
                        })}
                     </div>
                  )}

                  {/* Boolean Actions */}
                  {booleanXpActions.length > 0 && (
                    <div className="space-y-4">
                      <FormLabel>Bonuses (Completed)</FormLabel>
                      {booleanXpActions.map((action) => {
                           const actionId = `${action.action}-${action.value}`;
                          return (
                            <FormField
                                key={actionId}
                                control={form.control}
                                name="booleanActions"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 py-2">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(actionId)}
                                                onCheckedChange={(checked) => {
                                                    return checked
                                                        ? field.onChange([...(field.value || []), actionId])
                                                        : field.onChange(field.value?.filter((v) => v !== actionId))
                                                }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal flex justify-between w-full">
                                            <span>{action.action}</span>
                                            <span className="text-primary font-bold">+{action.value} XP</span>
                                        </FormLabel>
                                    </FormItem>
                                )}
                            />
                          )
                      })}
                    </div>
                  )}
                </div>
                
                 <Separator className="my-4" />

                {/* Penalties */}
                 <div className="space-y-2">
                    <FormLabel className="text-destructive">Penalties</FormLabel>
                     <FormField
                        control={form.control}
                        name="timesEliminated"
                        render={({ field }) => (
                            <FormItem className="flex items-center justify-between">
                                <FormLabel className="font-normal flex-grow text-muted-foreground">Times Eliminated <span className="text-destructive/80 font-bold">(-{deathPenalty} XP)</span></FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} className="w-20" placeholder="0" onChange={e => field.onChange(e.target.valueAsNumber || 0)} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                 </div>
              </ScrollArea>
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
              <Button type="submit" disabled={!missionId || totalXp === 0}>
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
