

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
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { InventoryItem, InventoryCategories, ItemConditions, Supplier } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  name: z.string().min(1, "Item name is required."),
  category: z.enum(InventoryCategories, { required_error: "A category is required." }),
  condition: z.enum(ItemConditions, { required_error: "A condition is required." }),
  quantity_total: z.coerce.number().int().min(0, "Total quantity must be a positive number."),
  quantity_checked_out: z.coerce.number().int().min(0, "Checked out quantity must be positive.").optional().default(0),
  quantity_damaged: z.coerce.number().int().min(0, "Damaged quantity must be positive.").optional().default(0),
  rental: z.boolean().default(false),
  costPrice: z.coerce.number().min(0, "Cost price must be a positive number."),
  rentalPrice: z.coerce.number().min(0, "Rental price must be a positive number."),
  notes: z.string().optional(),
  serial_number: z.string().optional(),
  supplierId: z.string().optional(),
}).refine(data => data.quantity_total >= (data.quantity_checked_out || 0) + (data.quantity_damaged || 0), {
    message: "Total quantity cannot be less than checked out + damaged.",
    path: ["quantity_total"],
});

type AddInventoryItemDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddItem: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
  item?: InventoryItem; // For editing
  suppliers: Supplier[];
};

export function AddInventoryItemDialog({ isOpen, onOpenChange, onAddItem, item, suppliers }: AddInventoryItemDialogProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const isEditMode = !!item;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: isEditMode && item ? {
        ...item,
    } : {
      name: "",
      category: undefined,
      condition: "Good",
      quantity_total: 1,
      quantity_checked_out: 0,
      quantity_damaged: 0,
      rental: false,
      costPrice: 0,
      rentalPrice: 0,
      notes: "",
      serial_number: "",
      supplierId: "",
    },
  });

  React.useEffect(() => {
    if (isOpen) {
        form.reset(isEditMode && item ? {
            ...item
        } : {
          name: "",
          category: undefined,
          condition: "Good",
          quantity_total: 1,
          quantity_checked_out: 0,
          quantity_damaged: 0,
          rental: false,
          costPrice: 0,
          rentalPrice: 0,
          notes: "",
          serial_number: "",
          supplierId: "",
        });
    }
  }, [isOpen, isEditMode, item, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    
    const quantity_available = values.quantity_total - (values.quantity_checked_out || 0) - (values.quantity_damaged || 0);
    const selectedSupplier = suppliers.find(s => s.id === values.supplierId);

    const newItemData = {
        ...values,
        quantity_available,
        supplierName: selectedSupplier?.name,
        status: values.condition === 'Damaged' || values.condition === 'Maintenance' 
            ? values.condition
            : quantity_available > 0 ? 'Available' : 'In Use',
        low_stock: quantity_available <= 2, // Example low stock threshold
    };
    
    try {
      await onAddItem(newItemData);
      onOpenChange(false);
    } catch (error) {
       toast({
          variant: "destructive",
          title: "Operation Failed",
          description: `An error occurred while ${isEditMode ? 'saving' : 'creating'} the item.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Inventory Item' : 'Add New Item to Inventory'}</DialogTitle>
          <DialogDescription>
             {isEditMode ? 'Update the details for this item.' : 'Fill in the details for the new inventory item.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., CM16 Raider AEG" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
               <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {InventoryCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="condition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condition</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select condition" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ItemConditions.map(con => <SelectItem key={con} value={con}>{con}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            
             <div className="grid grid-cols-3 gap-4">
                 <FormField
                    control={form.control}
                    name="quantity_total"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Total Qty</FormLabel>
                        <FormControl>
                        <Input type="number" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="quantity_checked_out"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Checked Out</FormLabel>
                        <FormControl>
                        <Input type="number" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="quantity_damaged"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Damaged</FormLabel>
                        <FormControl>
                        <Input type="number" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="costPrice"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Cost Price (R)</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="e.g., 3500" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="rentalPrice"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Rental/Sale Price (R)</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="e.g., 200" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormDescription>Set to 0 if not for rent/sale.</FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
            
             <FormField
                control={form.control}
                name="supplierId"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Supplier (Optional)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a supplier" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />

            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="serial_number"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Serial Number (Optional)</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., CM16-0102" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="rental"
                    render={({ field }) => (
                    <FormItem className="flex flex-col rounded-lg border p-3 justify-center">
                        <FormLabel>Available for Rental?</FormLabel>
                        <FormControl>
                            <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={isSubmitting}
                            />
                        </FormControl>
                    </FormItem>
                    )}
                />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Last serviced June 2025" {...field} disabled={isSubmitting} />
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
                {isSubmitting ? (isEditMode ? 'Saving...' : 'Adding Item...') : (isEditMode ? 'Save Changes' : 'Add Item')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
