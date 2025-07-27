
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
import type { Mission, RequiredGearItem, InventoryItem } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";
import type { MissionType, Theme } from "./manage-mission-types";
import { useToast } from "@/hooks/use-toast";
import { getSettings } from "@/services/localDataService";
import { fileToDataUri } from "@/lib/utils";
import type { LocationType } from "@/app/admin/admin-client-page";
import { Switch } from "@/components/ui/switch";

const RandIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <text
      x="50%"
      y="50%"
      dominantBaseline="middle"
      textAnchor="middle"
      fontSize="14"
      fontWeight="bold"
      fill="currentColor"
    >
      R
    </text>
  </svg>
);


const rentalItemSchema = z.object({
    itemId: z.string(),
    name: z.string(),
    price: z.coerce.number().min(0, "Price must be a positive number.")
});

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
  status: z.enum(["Upcoming", "Active", "Scoring", "Completed"]),
  gameFee: z.coerce.number().min(0, "Game fee must be a positive number."),
  deathPenalty: z.coerce.number().min(0, "Death penalty must be a positive number.").default(10),
  availableRentals: z.array(rentalItemSchema).default([]),
  imageFile: z.instanceof(File).optional(),
});

type AddMissionFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  missionTypes: MissionType[];
  missionThemes: Theme[];
  locations: LocationType[];
  requiredGearItems: RequiredGearItem[];
  inventory: InventoryItem[];
  onMissionSubmit: (mission: Omit<Mission, 'id'>) => Promise<void>;
  mission?: Mission;
};

export function AddMissionForm({
  isOpen,
  onOpenChange,
  missionTypes,
  missionThemes,
  locations,
  requiredGearItems,
  inventory,
  onMissionSubmit,
  mission
}: AddMissionFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [defaultSettings, setDefaultSettings] = React.useState<{[key:string]: any}>({});
  const { toast } = useToast();
  const isEditMode = !!mission;

  const rentalInventory = React.useMemo(() => inventory.filter(item => item.rental && (item.rentalPrice ?? 0) > 0), [inventory]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "availableRentals",
  });
  const availableRentalIds = (form.watch('availableRentals') || []).map(r => r.itemId);
  
  const missionTypeName = form.watch("missionType");
  const themeName = form.watch("theme");
  const deathPenalty = form.watch("deathPenalty");

  React.useEffect(() => {
    getSettings().then(setDefaultSettings);
  }, []);


  React.useEffect(() => {
    const missionTypeObj = missionTypes.find(t => t.name === missionTypeName);
    const themeObj = missionThemes.find(t => t.name === themeName);

    if (missionTypeObj && themeObj) {
      const missionIntel = `Mission Intel: ${themeObj.description}. Your primary objective is based on the mission type: ${missionTypeObj.name}.`;
      const primaryObjective = `Primary Objective: ${missionTypeObj.description}.`;
      
      const allRules = [
        `Death Penalty: -${deathPenalty} XP on elimination.`,
        ...(missionTypeObj.rules || []),
        ...(themeObj.rules || []),
      ];
      const rulesOfEngagement = `Rules of Engagement:\n- ${allRules.join('\n- ')}`;

      const allXpActions = [
        ...(missionTypeObj.xpActions || []),
        ...(themeObj.xpActions || [])
      ].map(xp => `${xp.action}: +${xp.value} XP`);
      const xpAwards = `XP Awards:\n- ${allXpActions.join('\n- ')}`;

      const closingStatement = "Execute with precision. Good luck, Operator.";

      const fullDetails = [
        missionIntel,
        primaryObjective,
        rulesOfEngagement,
        xpAwards,
        closingStatement
      ].join('\n\n');

      form.setValue("details", fullDetails);
    } else {
        form.setValue("details", "Select a mission type and theme to automatically generate the briefing.");
    }
  }, [missionTypeName, themeName, deathPenalty, missionTypes, missionThemes, form]);


  React.useEffect(() => {
    if (isOpen) {
        form.reset(isEditMode && mission ? {
            ...mission,
            date: new Date(mission.date),
        } : {
          name: "",
          location: "",
          commander: defaultSettings.defaultCommander || "Cmdr. van der Merwe",
          status: "Upcoming",
          gear: [],
          details: "Select a mission type and theme to generate the briefing.",
          gameFee: defaultSettings.defaultGameFee || 0,
          deathPenalty: defaultSettings.defaultDeathPenalty || 10,
          availableRentals: [],
        });
    }
  }, [isOpen, isEditMode, mission, form, defaultSettings]);
  

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    
    let imageUrl: string | undefined = isEditMode && mission ? mission.imageUrl : undefined;
    
    if (values.imageFile) {
        try {
            imageUrl = await fileToDataUri(values.imageFile);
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
      registeredPlayers: isEditMode && mission ? mission.registeredPlayers : [],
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
  const watchedValues = form.watch();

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
                          {locations.map(location => <SelectItem key={location.id} value={location.name}>{location.name}</SelectItem>)}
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
                          {missionThemes.map(theme => <SelectItem key={theme.id} value={theme.name}>{theme.name}</SelectItem>)}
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
                          {missionTypes.map(type => <SelectItem key={type.id} value={type.name}>{type.name}</SelectItem>)}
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
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2 p-4 border rounded-md">
                    {(requiredGearItems || []).map((item) => (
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
                      <Textarea placeholder="Select a Mission Type and Theme to automatically generate the briefing." {...field} rows={10} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <div>
              <FormLabel>Gear Rentals Available</FormLabel>
              <FormDescription>Select which items can be rented. You can override the default rental price for this mission.</FormDescription>
              <div className="grid grid-cols-1 gap-2 mt-2 p-4 border rounded-md max-h-60 overflow-y-auto">
                 {rentalInventory.length > 0 ? rentalInventory.map((item) => {
                    const isSelected = availableRentalIds.includes(item.id);
                    const selectedFieldIndex = fields.findIndex(f => f.itemId === item.id);
                    return (
                        <div key={item.id} className={cn("rounded-lg border p-3 shadow-sm transition-colors", isSelected ? "bg-muted" : "")}>
                            <div className="flex items-center justify-between">
                                <FormLabel className="font-normal flex-grow flex items-center gap-2">
                                     <Switch
                                        checked={isSelected}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                append({ itemId: item.id, name: item.name, price: item.rentalPrice ?? 0 });
                                            } else {
                                                const indexToRemove = fields.findIndex(f => f.itemId === item.id);
                                                if(indexToRemove > -1) remove(indexToRemove);
                                            }
                                        }}
                                        disabled={isLoading}
                                    />
                                    {item.name} <span className="text-muted-foreground text-xs">({item.category})</span>
                                </FormLabel>
                                <span className="font-mono text-xs text-muted-foreground">Default: R{item.rentalPrice}</span>
                            </div>
                            {isSelected && (
                                <FormField
                                    control={form.control}
                                    name={`availableRentals.${selectedFieldIndex}.price`}
                                    render={({ field }) => (
                                        <FormItem className="mt-2">
                                            <FormLabel className="text-xs">Mission Rental Price (R)</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                     <RandIcon className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                    <Input type="number" {...field} className="pl-8" />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                        </div>
                    )
                 }) : (
                    <p className="text-sm text-center text-muted-foreground p-4">No items marked as "Available for Rental" in your inventory.</p>
                 )}
              </div>
            </div>
             <FormField
                control={form.control}
                name="imageFile"
                render={({ field: { value, onChange, ...fieldProps } }) => (
                  <FormItem>
                    <FormLabel>Display Image</FormLabel>
                     <FormControl>
                        <Input 
                            {...fieldProps}
                            type="file" 
                            onChange={(e) => onChange(e.target.files?.[0])}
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
              <Button type="submit" disabled={isLoading || (isEditMode ? false : !watchedValues.name || !watchedValues.details)}>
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



    
