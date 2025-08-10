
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, UserPlus } from "lucide-react";
import type { Player } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { fileToDataUri } from "@/lib/utils";
import { Textarea } from "./ui/textarea";
import { addPlayer } from "@/services/localDataService";
import { useRouter } from "next/navigation";


const formSchema = z.object({
  codename: z.string().min(3, "Codename must be at least 3 characters.").max(20, "Codename must be 20 characters or less."),
  fullName: z.string().min(1, "Full name is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().min(1, "Phone number is required."),
  age: z.coerce.number().min(16, "You must be at least 16 years old.").max(99),
  location: z.string().min(1, "Location is required."),
  bio: z.string().max(200, "Bio must be 200 characters or less.").optional(),
  pin: z.string().length(4, "PIN must be exactly 4 digits.").regex(/^\d{4}$/, "PIN must be numeric."),
  avatarFile: z.instanceof(File).optional(),
}).refine(data => {
    // This is a placeholder for a real check against the player list
    // In the real app, this check is done in the onSubmit handler
    return true;
});


type SignUpFormProps = {
  players: Player[];
};

export function SignUpForm({ players }: SignUpFormProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      codename: "",
      fullName: "",
      email: "",
      phone: "",
      age: 18,
      location: "",
      bio: "",
      pin: "",
    },
  });

  React.useEffect(() => {
    if (isOpen) {
        form.reset();
    }
  }, [isOpen, form]);
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    
    // Check for existing codename or email
    const codenameExists = players.some(p => p.codename.toLowerCase() === values.codename.toLowerCase());
    if (codenameExists) {
        toast({ variant: "destructive", title: "Registration Failed", description: "This codename is already taken." });
        setIsSubmitting(false);
        return;
    }
    
    let avatarUrl: string | undefined = undefined;
    
    if (values.avatarFile) {
        try {
            avatarUrl = await fileToDataUri(values.avatarFile);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Image Upload Failed",
                description: "Could not upload profile picture. Please try again.",
            });
            setIsSubmitting(false);
            return;
        }
    }

    const { avatarFile, ...playerData } = values;

    const newPlayer: Omit<Player, 'id'> = {
        ...playerData,
        playerCode: `${values.codename.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
        rank: 'Civilian',
        xp: 0,
        avatar: avatarUrl,
        status: 'active',
        missionsCompleted: [],
        role: 'player'
    };
    
    try {
      await addPlayer(newPlayer);
      toast({ title: "Registration Successful!", description: `Welcome to the roster, ${newPlayer.codename}!` });
      setIsOpen(false);
      router.refresh(); // Refresh the page to get the new player in the list for login
    } catch (error: any) {
       toast({
          variant: "destructive",
          title: "Operation Failed",
          description: error.message || `An error occurred while creating your profile.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
             <Button variant="outline" className="w-full">
                <UserPlus />
                Sign Up for Duty
            </Button>
        </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Operator Sign-Up</DialogTitle>
          <DialogDescription>
             Create your profile to join the ranks.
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
             <div className="grid grid-cols-2 gap-4">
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
                    name="pin"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>4-Digit Login PIN</FormLabel>
                        <FormControl>
                            <Input type="password" maxLength={4} placeholder="e.g., 1234" {...field} disabled={isSubmitting} />
                        </FormControl>
                         <FormDescription>Set once. Admin reset only.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
             </div>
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
            <FormField
                control={form.control}
                name="avatarFile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile Picture</FormLabel>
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
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSubmitting}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Registering...' : 'Complete Sign Up'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
