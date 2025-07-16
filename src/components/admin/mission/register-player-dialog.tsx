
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
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import type { Player, Mission } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { RegisteredPlayer } from "@/lib/types";
import { Calculator } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const formSchema = z.object({
  playerId: z.string().min(1, "You must select a player."),
  rentals: z.array(z.string()).default([]),
  paymentStatus: z.boolean().default(false),
  paymentMethod: z.enum(['Cash', 'Card', 'EFT', 'Unspecified']).default('Cash'),
});

type RegisterPlayerDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mission: Mission;
  availablePlayers: Player[];
  onRegister: (registration: RegisteredPlayer) => void;
};

export function RegisterPlayerDialog({ 
  isOpen, 
  onOpenChange, 
  mission, 
  availablePlayers,
  onRegister 
}: RegisterPlayerDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      playerId: "",
      rentals: [],
      paymentStatus: false,
      paymentMethod: 'Cash',
    },
  });

  const [totalFee, setTotalFee] = React.useState(mission.gameFee);
  const watchedRentals = form.watch("rentals");

  React.useEffect(() => {
    let currentTotal = mission.gameFee;
    watchedRentals.forEach(itemId => {
        const rentalInfo = mission.availableRentals.find(r => r.itemId === itemId);
        if (rentalInfo) {
            currentTotal += rentalInfo.price;
        }
    });
    setTotalFee(currentTotal);
  }, [watchedRentals, mission]);

  React.useEffect(() => {
    if (isOpen) {
      form.reset({
        playerId: "",
        rentals: [],
        paymentStatus: false,
        paymentMethod: 'Cash',
      });
      setTotalFee(mission.gameFee);
    }
  }, [isOpen, form, mission.gameFee]);

  const RentalItem = ({ name, itemId, price }: { name: string; itemId: string; price: number }) => {
    return (
        <FormField
            control={form.control}
            name="rentals"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <FormLabel>{name}</FormLabel>
                        <FormMessage />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="font-mono text-sm">R{price || '0'}</span>
                        <FormControl>
                            <Checkbox
                                checked={field.value?.includes(itemId)}
                                onCheckedChange={(checked) => {
                                    return checked
                                    ? field.onChange([...(field.value || []), itemId])
                                    : field.onChange(
                                        field.value?.filter(
                                            (value) => value !== itemId
                                        )
                                        );
                                }}
                            />
                        </FormControl>
                    </div>
                </FormItem>
            )}
        />
    );
  };


  function onSubmit(values: z.infer<typeof formSchema>) {
    const rentedItems = mission.availableRentals
        .filter(item => values.rentals.includes(item.itemId))
        .map(item => ({ itemId: item.itemId, name: item.name, price: item.price }));
        
    const registrationData: RegisteredPlayer = {
      id: values.playerId,
      rentals: rentedItems,
      paymentStatus: values.paymentStatus ? 'Paid' : 'Unpaid',
      paymentMethod: values.paymentStatus ? values.paymentMethod : 'Unspecified',
      totalFee: totalFee,
      team: 'Unassigned',
    };
    onRegister(registrationData);
    onOpenChange(false);
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Register Player for Mission</DialogTitle>
          <DialogDescription>
            Select a player and any rental gear they require.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="playerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Player</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a player..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availablePlayers.length > 0 ? availablePlayers.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.codename} ({p.rank})
                        </SelectItem>
                      )) : <SelectItem value="none" disabled>No available players</SelectItem>}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
                <FormLabel>Select Gear Rentals</FormLabel>
                <div className="text-xs text-muted-foreground">Base game fee is R{mission.gameFee}.</div>
                <div className="space-y-2">
                     {mission.availableRentals.map(item => (
                        <RentalItem key={item.itemId} name={item.name} itemId={item.itemId} price={item.price} />
                    ))}
                </div>
            </div>
            
            <Separator />

             <div className="space-y-4">
                <div className="flex justify-between items-center bg-muted p-3 rounded-md">
                    <div className="flex items-center gap-2 font-bold">
                        <Calculator className="h-4 w-4" />
                        Total Fee:
                    </div>
                    <div className="text-xl font-headline text-primary">R{totalFee}</div>
                </div>
                 <FormField
                    control={form.control}
                    name="paymentStatus"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <FormLabel>Mark as Paid</FormLabel>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
                 {form.watch("paymentStatus") && (
                     <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Payment Method</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select payment method" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="Cash">Cash</SelectItem>
                                        <SelectItem value="Card">Card</SelectItem>
                                        <SelectItem value="EFT">EFT</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                 )}
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={!form.getValues("playerId")}>
                Register Player
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
