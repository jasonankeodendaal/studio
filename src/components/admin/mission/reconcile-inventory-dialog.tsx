
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Loader2, PackageCheck } from "lucide-react";
import type { Mission } from "@/lib/types";

const reconciliationItemSchema = z.object({
  itemId: z.string(),
  name: z.string(),
  totalRented: z.number(),
  returned: z.coerce.number().min(0),
  damaged: z.coerce.number().min(0),
  lost: z.coerce.number().min(0),
}).refine(data => data.returned + data.damaged + data.lost <= data.totalRented, {
  message: "Returned + Damaged + Lost cannot exceed the total amount rented.",
  path: ["returned"],
});

const formSchema = z.object({
  items: z.array(reconciliationItemSchema),
});

type ReconcileInventoryDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mission: Mission;
  onConfirm: (reconciliationData: { [itemId: string]: { returned: number; damaged: number; lost: number } }) => Promise<void>;
};

export function ReconcileInventoryDialog({ isOpen, onOpenChange, mission, onConfirm }: ReconcileInventoryDialogProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const rentedItemsSummary = React.useMemo(() => {
    const summary = new Map<string, { name: string; count: number }>();
    mission.registeredPlayers.forEach(player => {
      player.rentals.forEach(rental => {
        const current = summary.get(rental.itemId) || { name: rental.name, count: 0 };
        summary.set(rental.itemId, { ...current, count: current.count + 1 });
      });
    });
    return Array.from(summary.entries()).map(([itemId, data]) => ({
      itemId,
      name: data.name,
      totalRented: data.count,
      returned: data.count, // Default to all returned
      damaged: 0,
      lost: 0
    }));
  }, [mission]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      items: rentedItemsSummary,
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "items",
  });

  React.useEffect(() => {
    if (isOpen) {
      form.reset({ items: rentedItemsSummary });
    }
  }, [isOpen, form, rentedItemsSummary]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const reconciliationData = values.items.reduce((acc, item) => {
        acc[item.itemId] = {
            returned: item.returned,
            damaged: item.damaged,
            lost: item.lost,
        };
        return acc;
    }, {} as { [itemId: string]: { returned: number; damaged: number; lost: number } });
    
    await onConfirm(reconciliationData);
    setIsSubmitting(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Reconcile Inventory & End Mission</DialogTitle>
          <DialogDescription>
            Confirm the status of all rented items for "{mission.name}". This will update your inventory stock.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
            {fields.map((field, index) => (
              <div key={field.id} className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold">{field.name} <span className="text-muted-foreground font-normal">({field.totalRented} Rented)</span></h3>
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name={`items.${index}.returned`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Returned OK</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.damaged`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Damaged</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.lost`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lost / MIA</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                 <FormMessage>
                    {form.formState.errors.items?.[index]?.root?.message}
                </FormMessage>
              </div>
            ))}
            {fields.length === 0 && (
                <p className="text-center text-muted-foreground p-8">No items were rented out for this mission.</p>
            )}

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSubmitting}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PackageCheck />}
                {isSubmitting ? 'Processing...' : 'Confirm & End Mission'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
