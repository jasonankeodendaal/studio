
"use client";

import { useFormContext } from "react-hook-form";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Bold, AlignLeft, AlignCenter, AlignRight } from "lucide-react";

export const textBlockSchema = z.object({
    text: z.string(),
    x: z.number(),
    y: z.number(),
    size: z.number(),
    color: z.string(),
    font: z.enum(['Exo 2', 'Inter']),
    weight: z.enum(['normal', 'bold']),
    align: z.enum(['left', 'center', 'right']),
    transform: z.enum(['none', 'uppercase', 'lowercase']),
});

export const TextControls = ({ name, label }: { name: "headline" | "body" | "price" | "subtitle", label: string }) => {
    const { control } = useFormContext();

    return (
        <div className="space-y-4 p-3 border rounded-md">
            <h4 className="font-semibold">{label}</h4>
            <FormField control={control} name={`${name}.text`} render={({ field }) => (<FormItem><FormControl><Input {...field} /></FormControl></FormItem>)} />
            <div className="grid grid-cols-2 gap-4">
                 <FormField control={control} name={`${name}.size`} render={({ field }) => (<FormItem><FormLabel>Size</FormLabel><FormControl><Slider onValueChange={(v) => field.onChange(v[0])} value={[field.value]} max={150} step={1} /></FormControl></FormItem>)} />
                 <FormField control={control} name={`${name}.color`} render={({ field }) => (<FormItem><FormLabel>Color</FormLabel><FormControl><Input type="color" {...field} className="h-9" /></FormControl></FormItem>)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={control}
                    name={`${name}.font`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Font</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="Exo 2">Headline</SelectItem>
                                <SelectItem value="Inter">Body</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                />
                 <FormField
                    control={control}
                    name={`${name}.transform`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Case</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="none">Normal</SelectItem>
                                <SelectItem value="uppercase">Uppercase</SelectItem>
                                <SelectItem value="lowercase">Lowercase</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                 <FormField
                    control={control}
                    name={`${name}.weight`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Weight</FormLabel>
                        <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={field.onChange} className="w-full">
                            <ToggleGroupItem value="normal" className="flex-1">Normal</ToggleGroupItem>
                            <ToggleGroupItem value="bold" className="flex-1"><Bold /></ToggleGroupItem>
                        </ToggleGroup>
                        </FormItem>
                    )}
                />
                 <FormField
                    control={control}
                    name={`${name}.align`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Align</FormLabel>
                        <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={field.onChange} className="w-full">
                            <ToggleGroupItem value="left" className="flex-1"><AlignLeft /></ToggleGroupItem>
                            <ToggleGroupItem value="center" className="flex-1"><AlignCenter /></ToggleGroupItem>
                            <ToggleGroupItem value="right" className="flex-1"><AlignRight /></ToggleGroupItem>
                        </ToggleGroup>
                        </FormItem>
                    )}
                />
            </div>
        </div>
    )
}
