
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
  FormDescription,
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
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Mission } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";
import type { MissionType, Theme } from "./manage-mission-types";
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "@/services/localDataService";

const requiredGearItems = [
    { id: "goggles", label: "ANSI Z87.1 Rated Goggles" },
    { id: "facepro", label: "Lower Face Protection (Mesh/Hard)" },
    { id: "comms", label: "Radio Communication Device" },
    { id: "boots", label: "Boots (Ankle Support)" },
    { id: "chrono", label: "All guns must be chronographed" },
] as const;

const formSchema = z.object({
  name: z.string().min(1, "Mission name is required."),
  theme: z.string().min(1, "A theme is required."),
  location: z.string().min(1, "Location is required."),
  date: z.date({ required_error: "A date is required." }),
  missionType: z.string().min(1, "A mission type is required."),
  commander: z.string().min(1, "Event host is required."),
  gear: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You must select at least one required gear item.",
  }),
  details: z.string().min(1, "Mission details are required."),
  status: z.enum(["Upcoming", "Active", "Completed"]),
  gameFee: z.coerce.number().min(0, "Game fee must be a positive number."),
  deathPenalty: z.coerce.number().min(0, "Death penalty must be a positive number.").default(10),
  gearRentals: z.object({
    guns: z.object({ available: z.boolean(), price: z.coerce.number().optional() }).default({ available: false }),
    vests: z.object({ available: z.boolean(), price: z.coerce.number().optional() }).default({ available: false }),
    gloves: z.object({ available: z.boolean(), price: z.coerce.number().optional() }).default({ available: false }),
    bbBullets: z.object({ available: z.boolean(), price: z.coerce.number().optional() }).default({ available: false }),
  }).default({
    guns: { available: false },
    vests: { available: false },
    gloves: { available: false },
    bbBullets: { available: false },
  }),
  imageFile: z.instanceof(File).optional(),
});

type AddMissionFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: string[];
  onMissionSubmit: (mission: Omit<Mission, 'id'>) => Promise<void>;
  mission?: Mission;
};

export function AddMissionForm({ isOpen, onOpenChange, missionTypes, missionThemes, locations, onMissionSubmit, mission }: AddMissionFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { toast } = useToast();
  const isEditMode = !!mission;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: isEditMode && mission ? {
        ...mission,
        date: new Date(mission.date),
    } : {
      name: "",
      location: "",
      commander: "Cmdr. van der Merwe",
      status: "Upcoming",
      gear: [],
      details: "",
      gameFee: 0,
      deathPenalty: 10,
      gearRentals: {
        guns: { available: false, price: 0 },
        vests: { available: false, price: 0 },
        gloves: { available: false, price: 0 },
        bbBullets: { available: false, price: 0 },
      },
    },
  });

  const selectedMissionTypeName = form.watch("missionType");
  const selectedThemeName = form.watch("theme");
  const deathPenaltyValue = form.watch("deathPenalty");

  React.useEffect(() => {
    if (isOpen) {
        form.reset(isEditMode && mission ? {
            ...mission,
            date: new Date(mission.date),
        } : {
            name: "",
            theme: "",
            missionType: "",
            location: "",
            commander: "Cmdr. van der Merwe",
            status: "Upcoming",
            gear: [],
            details: "",
            gameFee: 0,
            deathPenalty: 10,
            gearRentals: {
                guns: { available: false, price: 0 },
                vests: { available: false, price: 0 },
                gloves: { available: false, price: 0 },
                bbBullets: { available: false, price: 0 },
            },
        });
    }
  }, [isOpen, isEditMode, mission, form]);
  
  React.useEffect(() => {
    const missionTypeObj = missionTypes.find(t => t.name === selectedMissionTypeName);
    const themeObj = missionThemes.find(t => t.name === selectedThemeName);

    if (!missionTypeObj || !themeObj) {
      form.setValue("details", "");
      return;
    }

    const briefingParts = [];
    
    briefingParts.push(`**Mission Intel**`);
    briefingParts.push(`Objective: ${missionTypeObj.name} - ${missionTypeObj.description}`);
    briefingParts.push(`Atmosphere: ${themeObj.name} - ${themeObj.description}`);
    briefingParts.push(``);

    briefingParts.push(`**RULES OF ENGAGEMENT:**`);
    briefingParts.push(`- Elimination Penalty: -${deathPenaltyValue} XP`);
    if (missionTypeObj.rules) {
        missionTypeObj.rules.forEach(rule => briefingParts.push(`- ${rule}`));
    }
    if (themeObj.rules) {
        themeObj.rules.forEach(rule => briefingParts.push(`- ${rule}`));
    }
    briefingParts.push(``);

    briefingParts.push(`**XP AWARDS:**`);
    if (missionTypeObj.xpActions) {
        missionTypeObj.xpActions.forEach(xp => briefingParts.push(`- ${xp.action}: +${xp.value} XP`));
    }
    if (themeObj.xpActions) {
        themeObj.xpActions.forEach(xp => briefingParts.push(`- ${xp.action}: +${xp.value} XP`));
    }

    form.setValue("details", briefingParts.join('\n'));

  }, [selectedMissionTypeName, selectedThemeName, deathPenaltyValue, missionTypes, missionThemes, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    
    let imageUrl = isEditMode ? mission.imageUrl : 'https://placehold.co/800x600.png';
    
    if (values.imageFile) {
        try {
            imageUrl = await uploadImage(values.imageFile, `missions/${values.name.replace(/\s+/g, '-')}-${Date.now()}`);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Image Upload Failed",
                description: "Could not upload mission image. Please try again.",
            });
            setIsSubmitting(false);
            return;
        }
    }
    
    const missionData: Omit<Mission, 'id'> = {
      ...values,
      date: format(values.date, "yyyy-MM-dd"), // format date to string
      imageUrl,
      registeredPlayers: isEditMode ? mission.registeredPlayers : [],
    };
    
    try {
      await onMissionSubmit(missionData);
      onOpenChange(false);
    } catch (error) {
       toast({
          variant: "destructive",
          title: "Operation Failed",
          description: `An error occurred while ${isEditMode ? 'saving' : 'creating'} the mission.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  const isLoading = isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Mission / Event' : 'New Mission / Event Setup'}</DialogTitle>
          <DialogDescription>
             {isEditMode ? 'Update the parameters for this operation.' : 'Configure the parameters for the new operation.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mission Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Operation Nightfall" {...field} disabled={isLoading} />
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
                       <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {locations.map(location => <SelectItem key={location} value={location}>{location}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="theme"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mission Theme</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a theme" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {missionThemes.map(theme => <SelectItem key={theme.name} value={theme.name}>{theme.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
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
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select mission type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {missionTypes.map(type => <SelectItem key={type.name} value={type.name}>{type.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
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
                              disabled={isLoading}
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
                              date < new Date(new Date().setDate(new Date().getDate() - 1)) || isLoading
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
                    name="commander"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Event Host</FormLabel>
                        <FormControl>
                        <Input placeholder="Cmdr. van der Merwe" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="gameFee"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Game Fee (R)</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="250" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="deathPenalty"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>XP deduction for each time you die</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="10" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <FormField
              control={form.control}
              name="gear"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel>Player's Own Gear (Required)</FormLabel>
                    <FormDescription>
                      Select all gear that players must bring themselves.
                    </FormDescription>
                  </div>
                  <div className="space-y-2 p-4 border rounded-md">
                    {requiredGearItems.map((item) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="gear"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.label)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item.label])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== item.label
                                          )
                                        );
                                  }}
                                  disabled={isLoading}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item.label}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

             <FormField
                control={form.control}
                name="details"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between mb-2">
                        <FormLabel>Mission Briefing</FormLabel>
                    </div>
                    <FormControl>
                      <Textarea placeholder="Select a Mission Type and Theme to automatically generate a briefing." {...field} rows={10} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <div>
              <FormLabel>Gear Rentals Available</FormLabel>
              <FormDescription>Select which items can be rented by players and set the price.</FormDescription>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-2 p-4 border rounded-md">
                 <FormField
                    control={form.control}
                    name="gearRentals.guns.available"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">Guns (AEGs/Pistols)</FormLabel>
                      </FormItem>
                    )}
                  />
                  {form.watch("gearRentals.guns.available") && (
                     <FormField
                        control={form.control}
                        name="gearRentals.guns.price"
                        render={({ field }) => (
                        <FormItem>
                            <FormControl>
                            <Input type="number" placeholder="Price (R)" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name="gearRentals.vests.available"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">Vests / Plate Carriers</FormLabel>
                      </FormItem>
                    )}
                  />
                  {form.watch("gearRentals.vests.available") && (
                     <FormField
                        control={form.control}
                        name="gearRentals.vests.price"
                        render={({ field }) => (
                        <FormItem>
                            <FormControl>
                            <Input type="number" placeholder="Price (R)" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name="gearRentals.gloves.available"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">Gloves</FormLabel>
                      </FormItem>
                    )}
                  />
                  {form.watch("gearRentals.gloves.available") && (
                     <FormField
                        control={form.control}
                        name="gearRentals.gloves.price"
                        render={({ field }) => (
                        <FormItem>
                            <FormControl>
                            <Input type="number" placeholder="Price (R)" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                  )}
                   <FormField
                    control={form.control}
                    name="gearRentals.bbBullets.available"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">BBs / Ammunition</FormLabel>
                      </FormItem>
                    )}
                  />
                   {form.watch("gearRentals.bbBullets.available") && (
                     <FormField
                        control={form.control}
                        name="gearRentals.bbBullets.price"
                        render={({ field }) => (
                        <FormItem>
                            <FormControl>
                            <Input type="number" placeholder="Price (R)" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                  )}
              </div>
            </div>
             <FormField
                control={form.control}
                name="imageFile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Image</FormLabel>
                     <FormControl>
                        <Input 
                            type="file" 
                            onChange={(e) => field.onChange(e.target.files?.[0])}
                            accept="image/png, image/jpeg, image/gif"
                            disabled={isLoading}
                        />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isLoading}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isLoading}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? (isEditMode ? 'Saving...' : 'Creating...') : (isEditMode ? 'Save Changes' : 'Create Event')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
