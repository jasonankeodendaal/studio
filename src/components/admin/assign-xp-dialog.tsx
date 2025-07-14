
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Player, Mission } from "@/lib/types";
import type { MissionType, Theme, XPAction } from "./manage-mission-types";
import { useToast } from "@/hooks/use-toast";
import { Award, Calculator } from "lucide-react";

const formSchema = z.object({
  booleanActions: z.array(z.string()).default([]),
  numericActions: z.record(z.coerce.number().min(0).optional()),
  timesEliminated: z.coerce.number().min(0).default(0),
});

type AssignXpDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  player: Player;
  mission: Mission;
  missionTypes: MissionType[];
  missionThemes: Theme[];
  onAssignXp: (playerId: string, xpToAdd: number, actions: { name: string, quantity: number, value: number }[]) => void;
};

export function AssignXpDialog({ 
  isOpen, 
  onOpenChange, 
  player, 
  mission, 
  missionTypes, 
  missionThemes, 
  onAssignXp
}: AssignXpDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      booleanActions: [],
      numericActions: {},
      timesEliminated: 0,
    },
  });
  const { toast } = useToast();
  const [availableXpActions, setAvailableXpActions] = React.useState<XPAction[]>([]);
  const [totalXp, setTotalXp] = React.useState(0);
  const [deathPenalty, setDeathPenalty] = React.useState(10);
  const [isSubmitting, setIsSubmitting] = React.useState(false);


  const formValues = form.watch();

  const isNumericAction = (actionName: string) => {
    const keywords = ["kill", "assist", "capture", "hold", "defend", "neutralize", "carry", "complete", "upload", "secure", "extract", "tag", "per", "times"];
    return keywords.some(keyword => actionName.toLowerCase().includes(keyword));
  };
  
  const booleanXpActions = availableXpActions.filter(a => !isNumericAction(a.action));
  const numericXpActions = availableXpActions.filter(a => isNumericAction(a.action));

  React.useEffect(() => {
    if (mission) {
      const typeActions = missionTypes.find(t => t.name === mission.missionType)?.xpActions || [];
      const themeActions = missionThemes.find(t => t.name === mission.theme)?.xpActions || [];
      const combined = [...typeActions, ...themeActions];
      const uniqueActions = combined.filter((action, index, self) => 
          index === self.findIndex((a) => a.action === action.action && a.value === action.value)
      );
      setAvailableXpActions(uniqueActions);
      setDeathPenalty(mission.deathPenalty || 10);
    } else {
      setAvailableXpActions([]);
      setDeathPenalty(10);
    }
    form.reset({ booleanActions: [], numericActions: {}, timesEliminated: 0 });
  }, [mission, missionTypes, missionThemes, form, isOpen]);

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

  async function onSubmit() {
    setIsSubmitting(true);
    try {
        const { booleanActions, numericActions, timesEliminated } = form.getValues();
        const actionsSummary: { name: string, quantity: number, value: number }[] = [];

        booleanActions.forEach(actionId => {
            const action = booleanXpActions.find(a => `${a.action}-${a.value}` === actionId);
            if(action) actionsSummary.push({ name: action.action, quantity: 1, value: action.value });
        });
        
        Object.entries(numericActions).forEach(([actionId, quantity]) => {
            if (quantity && quantity > 0) {
                const action = numericXpActions.find(a => `${a.action}-${a.value}` === actionId);
                if (action) actionsSummary.push({ name: action.action, quantity: quantity, value: action.value });
            }
        });

        if (timesEliminated > 0) {
            actionsSummary.push({ name: "Times Eliminated", quantity: timesEliminated, value: -deathPenalty });
        }

        onAssignXp(player.id, totalXp, actionsSummary);
        onOpenChange(false);
        form.reset();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Failed to Assign XP",
            description: "An error occurred while updating player XP.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Assign XP to <span className="text-primary">{player.codename}</span></DialogTitle>
          <DialogDescription>
            Log performance for mission: <span className="font-bold text-foreground">{mission.name}</span>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="text-sm font-medium">Mission: <span className="font-normal text-muted-foreground">{mission.name}</span></div>

            {availableXpActions.length > 0 ? (
              <ScrollArea className="h-60 rounded-md border p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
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
            ) : (
                <div className="text-center text-muted-foreground p-4 border border-dashed rounded-md">
                    No XP actions configured for this mission's type or theme.
                </div>
            )}
            
            <Separator />
            
            <div className="flex justify-between items-center bg-muted p-4 rounded-md">
                <div className="flex items-center gap-2 text-lg font-bold">
                    <Calculator className="h-5 w-5" />
                    Total XP to Award:
                </div>
                <div className={`text-2xl font-headline ${totalXp >= 0 ? 'text-primary' : 'text-destructive'}`}>{totalXp} XP</div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSubmitting}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Assigning...' : 'Assign XP'}
                <Award />
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
