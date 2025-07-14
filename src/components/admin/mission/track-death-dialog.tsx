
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
import type { Player } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Skull } from "lucide-react";
import { Input } from "@/components/ui/input";

type TrackDeathDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  registeredPlayers: Player[];
  onConfirm: (playerId: string) => void;
};

export function TrackDeathDialog({
  isOpen,
  onOpenChange,
  registeredPlayers,
  onConfirm,
}: TrackDeathDialogProps) {
  const { toast } = useToast();

  // Create a Zod schema that dynamically validates against the list of registered players.
  const formSchema = z.object({
    playerCodename: z.string()
      .min(1, { message: "Player codename is required." })
      .refine(
        (codename) => registeredPlayers.some(p => p.codename.toLowerCase() === codename.toLowerCase()),
        { message: "This codename is not registered for the mission." }
      ),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      playerCodename: "",
    },
  });

  React.useEffect(() => {
    if (isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const player = registeredPlayers.find(p => p.codename.toLowerCase() === values.playerCodename.toLowerCase());

    if (player) {
      onConfirm(player.id);
      toast({
        title: "Elimination Logged",
        description: `${player.codename} has been marked as eliminated.`,
        variant: "destructive",
      });
      onOpenChange(false);
    } 
    // The Zod resolver should prevent this case, but it's good practice to handle it.
    else {
        toast({
            title: "Player Not Found",
            description: `Could not find a player with the codename "${values.playerCodename}".`,
            variant: "destructive",
        });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Skull className="text-destructive" />
            Track Player Elimination
          </DialogTitle>
          <DialogDescription>
            Enter a player's codename to confirm their elimination and apply the XP penalty.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="playerCodename"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Player Codename</FormLabel>
                   <FormControl>
                     <Input
                        placeholder="e.g., Ghost_07"
                        autoComplete="off"
                        {...field}
                      />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" variant="destructive" disabled={!form.formState.isValid}>
                Confirm Elimination
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
