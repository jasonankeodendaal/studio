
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Player } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Skull } from "lucide-react";

const formSchema = z.object({
  playerId: z.string().min(1, { message: "You must select a player." }),
});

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
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      playerId: "",
    },
  });
  const { toast } = useToast();

  React.useEffect(() => {
    if (isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    onConfirm(values.playerId);
    const player = registeredPlayers.find(p => p.id === values.playerId);
    toast({
      title: "Elimination Logged",
      description: `${player?.codename} has been marked as eliminated.`,
      variant: "destructive",
    });
    onOpenChange(false);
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
            Select a player to confirm their elimination and apply the XP penalty.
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
                      {registeredPlayers.length > 0 ? (
                        registeredPlayers.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.codename} ({p.rank})
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No players registered for this mission.
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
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
