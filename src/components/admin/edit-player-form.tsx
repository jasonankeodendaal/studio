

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
import { Input } from "@/components/ui/input";
import { Loader2, Upload } from "lucide-react";
import type { Player } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "../ui/textarea";

const formSchema = z.object({
  codename: z.string().min(3, "Codename must be at least 3 characters.").max(20, "Codename must be 20 characters or less."),
  fullName: z.string().min(1, "Full name is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().min(1, "Phone number is required."),
  age: z.coerce.number().min(16, "You must be at least 16 years old.").max(99),
  location: z.string().min(1, "Location is required."),
  bio: z.string().max(200, "Bio must be 200 characters or less.").optional(),
  avatarFile: z.instanceof(File).optional(),
});

type EditPlayerFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  player: Player;
  onPlayerSubmit: (playerData: Partial<Omit<Player, 'id' | 'avatar'>>, avatarFile?: File) => Promise<void>;
  isOwnProfile: boolean;
  canEditAvatar: boolean;
};

export function EditPlayerForm({ isOpen, onOpenChange, player, onPlayerSubmit, isOwnProfile, canEditAvatar }: EditPlayerFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      codename: player.codename,
      fullName: player.fullName,
      email: player.email,
      phone: player.phone,
      age: player.age,
      location: player.location,
      bio: player.bio,
    },
  });

  React.useEffect(() => {
    if (isOpen) {
        form.reset({
             codename: player.codename,
            fullName: player.fullName,
            email: player.email,
            phone: player.phone,
            age: player.age,
            location: player.location,
            bio: player.bio,
            avatarFile: undefined,
        });
    }
  }, [isOpen, form, player]);
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const { avatarFile, ...playerData } = values;
    try {
      await onPlayerSubmit(playerData, avatarFile);
      onOpenChange(false);
    } catch (error) {
       toast({
          variant: "destructive",
          title: "Operation Failed",
          description: `An error occurred while updating the player.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Profile: {player.codename}</DialogTitle>
          <DialogDescription>
             Update your operator details.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="codename"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Codename</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Ghost_07" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Alex Mercer" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="e.g., a.mercer@email.com" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 555-0101" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g., 28" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
             <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>City / Province</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Johannesburg, Gauteng" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Short Bio (Optional)</FormLabel>
                    <FormControl>
                        <Textarea placeholder="Tell us about your play style or gear." {...field} disabled={isSubmitting} rows={3} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             {(isOwnProfile || canEditAvatar) && (
                <FormField
                    control={form.control}
                    name="avatarFile"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Update Profile Picture</FormLabel>
                        <FormControl>
                            <Input 
                                type="file" 
                                onChange={(e) => field.onChange(e.target.files?.[0])}
                                accept="image/png, image/jpeg, image/gif"
                                disabled={isSubmitting}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSubmitting}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
