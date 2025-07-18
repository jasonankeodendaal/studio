
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, Ticket, Loader2, Calendar as CalendarIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { Voucher } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


type ManageVouchersProps = {
  vouchers: Voucher[];
  onAdd: (voucher: Omit<Voucher, 'id' | 'createdAt'>) => Promise<void>;
  onDelete: (voucherId: string) => Promise<void>;
};

export function ManageVouchers({ vouchers, onAdd, onDelete }: ManageVouchersProps) {
  const [newCode, setNewCode] = React.useState("");
  const [newDiscountType, setNewDiscountType] = React.useState<'fixed' | 'percentage'>('fixed');
  const [newDiscountValue, setNewDiscountValue] = React.useState<number | "">("");
  const [newExpiresAt, setNewExpiresAt] = React.useState<Date | undefined>();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const handleAddVoucher = async () => {
    if (!newCode.trim() || !newDiscountValue || isSubmitting) {
        toast({variant: "destructive", title: "Missing fields", description: "Please fill in all required fields."})
        return;
    }
    setIsSubmitting(true);
    
    try {
        await onAdd({
            code: newCode.trim().toUpperCase(),
            discountType: newDiscountType,
            discountValue: newDiscountValue,
            expiresAt: newExpiresAt ? newExpiresAt.toISOString() : undefined,
        });

        // Reset form
        setNewCode("");
        setNewDiscountType('fixed');
        setNewDiscountValue("");
        setNewExpiresAt(undefined);
    } catch(e) {
        // error toast is handled by the parent
    } finally {
        setIsSubmitting(false);
    }
  };
  
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Vouchers & Promotions</CardTitle>
        <CardDescription>
          Create discount codes for your players.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 p-4 border rounded-md">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="new-voucher-code">Voucher Code</Label>
                <Input
                    id="new-voucher-code"
                    placeholder="e.g., NEWPLAYER10"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    disabled={isSubmitting}
                />
              </div>
              <div>
                <Label htmlFor="new-voucher-expires">Expiry Date (Optional)</Label>
                <Popover>
                    <PopoverTrigger asChild>
                         <Button
                            id="new-voucher-expires"
                            variant={"outline"}
                            className={cn("w-full justify-start text-left font-normal", !newExpiresAt && "text-muted-foreground")}
                            disabled={isSubmitting}
                            >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {newExpiresAt ? format(newExpiresAt, "PPP") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={newExpiresAt}
                            onSelect={setNewExpiresAt}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>
              </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="new-voucher-type">Discount Type</Label>
                 <Select value={newDiscountType} onValueChange={(v: 'fixed' | 'percentage') => setNewDiscountType(v)} disabled={isSubmitting}>
                    <SelectTrigger id="new-voucher-type"><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="fixed">Fixed Amount (R)</SelectItem>
                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                    </SelectContent>
                </Select>
              </div>
               <div>
                <Label htmlFor="new-voucher-value">Discount Value</Label>
                <Input
                    id="new-voucher-value"
                    type="number"
                    placeholder={newDiscountType === 'fixed' ? "e.g., 50" : "e.g., 10"}
                    value={newDiscountValue}
                    onChange={(e) => setNewDiscountValue(Number(e.target.value))}
                    disabled={isSubmitting}
                />
              </div>
           </div>
           <Button onClick={handleAddVoucher} className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle />}
                {isSubmitting ? "Creating..." : "Create Voucher"}
            </Button>
        </div>
        <Separator className="my-4" />
        <div className="space-y-3">
            <h3 className="font-bold text-lg">Active Vouchers</h3>
            {vouchers.length > 0 ? (
                 <div className="space-y-2">
                    {vouchers.map((voucher) => (
                        <div key={voucher.id} className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50">
                            <div className="flex items-center gap-2">
                                <Ticket className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-semibold font-mono text-primary">{voucher.code}</p>
                                    <p className="text-xs text-muted-foreground">
                                        Discount: {voucher.discountType === 'fixed' ? `R${voucher.discountValue}` : `${voucher.discountValue}%`}
                                        {voucher.expiresAt && ` | Expires: ${format(new Date(voucher.expiresAt), 'PPP')}`}
                                    </p>
                                </div>
                            </div>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0">
                                        <Trash2 size={16} />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>This will permanently delete the voucher <span className="font-bold">{voucher.code}</span>.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => onDelete(voucher.id)}>Delete</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                    No active vouchers.
                </p>
            )}
        </div>
      </CardContent>
    </>
  );
}
