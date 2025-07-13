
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { Mission } from "@/lib/mock-data";

const formSchema = z.object({
  name: z.string().min(1, "Mission name is required."),
  location: z.string().min(1, "Location is required."),
  date: z.date({ required_error: "A date is required." }),
  missionType: z.enum(["Assault", "Recon", "Domination"]),
  commander: z.string().min(1, "Commander is required."),
  teamLimit: z.string().min(1, "Team limit is required"),
  gear: z.string().min(1, "Required gear is required."),
  details: z.string().min(1, "Mission details are required."),
  status: z.enum(["Upcoming", "Active", "Completed"]),
});

type AddMissionFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddMission: (data: Omit<Mission, 'id' | 'icon'>) => void;
};

export function AddMissionForm({ isOpen, onOpenChange, onAddMission }: AddMissionFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      location: "",
      missionType: "Assault",
      commander: "",
      status: "Upcoming",
      teamLimit: "",
      gear: "",
      details: ""
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const missionData = {
      ...values,
      date: format(values.date, "yyyy-MM-dd"), // format date to string
      terrain: "Mixed", // Example default
    };
    onAddMission(missionData);
    onOpenChange(false);
    form.reset();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Mission</DialogTitle>
          <DialogDescription>
            Fill in the details for the new operation. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mission Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Operation Nightfall" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="Abandoned Airfield" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date & Time</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < new Date(new Date().setDate(new Date().getDate() - 1))
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              <FormField
                control={form.control}
                name="missionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mission Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select mission type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Assault">Assault</SelectItem>
                        <SelectItem value="Recon">Recon</SelectItem>
                        <SelectItem value="Domination">Domination</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
                control={form.control}
                name="commander"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Commander's Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Sgt. Bosjol" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
                control={form.control}
                name="gear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Required Gear</FormLabel>
                    <FormControl>
                      <Input placeholder="Goggles, Vest, Comms" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
              </DialogClose>
              <Button type="submit">Add Mission</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
