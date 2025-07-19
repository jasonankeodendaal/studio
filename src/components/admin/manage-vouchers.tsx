

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, Ticket, Loader2, Calendar as CalendarIcon, Infinity, Share2, Search, Printer } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { Player, Voucher } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Switch } from "../ui/switch";
import { getSettings, getPlayers, redeemVoucher } from "@/services/localDataService";
import { VoucherStickerDialog } from "./voucher-sticker-dialog";
import { VoucherBookletDialog } from "./voucher-booklet-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"


type ManageVouchersProps = {
  vouchers: Voucher[];
  players: Player[];
  onAdd: (voucher: Omit<Voucher, 'id' | 'createdAt' | 'isUsed'>, quantity?: number) => Promise<void>;
  onDelete: (voucherId: string) => Promise<void>;
};

export function ManageVouchers({ vouchers, players, onAdd, onDelete }: ManageVouchersProps) {
  const [newCode, setNewCode] = React.useState("");
  const [newDiscountType, setNewDiscountType] = React.useState<'fixed' | 'percentage'>('fixed');
  const [newDiscountValue, setNewDiscountValue] = React.useState<number | "">("");
  const [newExpiresAt, setNewExpiresAt] = React.useState<Date | undefined>();
  const [isSingleUse, setIsSingleUse] = React.useState<boolean>(true);
  const [assignedPlayerId, setAssignedPlayerId] = React.useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [settings, setSettings] = React.useState<{[key:string]:any}>({});
  const [selectedVoucher, setSelectedVoucher] = React.useState<Voucher | null>(null);
  const [selectedBooklet, setSelectedBooklet] = React.useState<Voucher[] | null>(null);
  const [isStickerDialogOpen, setIsStickerDialogOpen] = React.useState(false);
  const [isBookletDialogOpen, setIsBookletDialogOpen] = React.useState(false);
  const [logoDataUri, setLogoDataUri] = React.useState<string | null>(null);
  const [isBookletMode, setIsBookletMode] = React.useState(false);
  const [isRaffleMode, setIsRaffleMode] = React.useState(false);
  const [bookletQuantity, setBookletQuantity] = React.useState<number>(10);
  const [allVouchers, setAllVouchers] = React.useState(vouchers);
  const [redeemCode, setRedeemCode] = React.useState("");
  const [isRedeeming, setIsRedeeming] = React.useState(false);
  const [newRafflePrice, setNewRafflePrice] = React.useState<number | "">("");
  const { toast } = useToast();

  React.useEffect(() => {
    setAllVouchers(vouchers);
  }, [vouchers]);

  React.useEffect(() => {
    getSettings().then(async (s) => {
        setSettings(s);
        if (s.logoUrl) {
            try {
                // Fetch the image and convert it to a data URI
                const response = await fetch(s.logoUrl);
                if (!response.ok) throw new Error('Network response was not ok');
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onloadend = () => {
                    setLogoDataUri(reader.result as string);
                };
                reader.readAsDataURL(blob);
            } catch (error) {
                console.error("Failed to fetch and convert logo:", error);
                setLogoDataUri(null); // Fallback
            }
        }
    });
  }, []);

  const handleBookletModeChange = (checked: boolean) => {
    setIsBookletMode(checked);
    if(checked) setIsRaffleMode(false);
  };
  
  const handleRaffleModeChange = (checked: boolean) => {
    setIsRaffleMode(checked);
    if(checked) setIsBookletMode(false);
  };

  const isBulkMode = isBookletMode || isRaffleMode;

  const handleAddVoucher = async () => {
    if ((!newCode.trim() || (!isRaffleMode && !newDiscountValue)) || (isRaffleMode && !newRafflePrice) || isSubmitting) {
        toast({variant: "destructive", title: "Missing fields", description: "Please fill in all required fields."})
        return;
    }
    setIsSubmitting(true);
    
    try {
        const quantity = isBulkMode ? bookletQuantity : 1;
        await onAdd({
            code: newCode.trim().toUpperCase(),
            discountType: isRaffleMode ? 'fixed' : newDiscountType,
            discountValue: isRaffleMode ? 0 : newDiscountValue as number,
            price: isRaffleMode ? newRafflePrice as number : undefined,
            expiresAt: newExpiresAt ? newExpiresAt.toISOString() : undefined,
            isSingleUse: isBulkMode ? true : isSingleUse,
            playerId: isBulkMode ? undefined : assignedPlayerId,
            isBooklet: isBulkMode,
        }, quantity);

        // Reset form
        setNewCode("");
        setNewDiscountType('fixed');
        setNewDiscountValue("");
        setNewRafflePrice("");
        setNewExpiresAt(undefined);
        setIsSingleUse(true);
        setAssignedPlayerId(undefined);
        setIsBookletMode(false);
        setIsRaffleMode(false);
        setBookletQuantity(10);

    } catch(e) {
        // error toast is handled by the parent
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleRedeemVoucher = async () => {
    if (!redeemCode.trim()) return;
    setIsRedeeming(true);
    try {
      const result = await redeemVoucher(redeemCode);
      if (result.success && result.voucher) {
        toast({ title: "Voucher Redeemed!", description: `Code ${result.voucher.code} has been marked as used.` });
        setAllVouchers(prev => prev.map(v => v.id === result.voucher!.id ? { ...v, isUsed: true } : v));
        setRedeemCode("");
      } else {
        toast({ variant: "destructive", title: "Redemption Failed", description: result.error });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not redeem voucher." });
    } finally {
      setIsRedeeming(false);
    }
  };

  const handleShareClick = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setIsStickerDialogOpen(true);
  };
  
  const handleBookletClick = (bookletVouchers: Voucher[]) => {
      setSelectedBooklet(bookletVouchers);
      setIsBookletDialogOpen(true);
  };

  const { singleVouchers, bookletGroups } = React.useMemo(() => {
    const groups: { [key: string]: Voucher[] } = {};
    const singles: Voucher[] = [];
  
    allVouchers.forEach(v => {
      if (!v) return;
  
      // Regex to find a prefix before a final dash and number sequence
      const bookletMatch = v.code.match(/^(.*)-(\d+)$/);
  
      if (v.isBooklet && bookletMatch) {
        const prefix = bookletMatch[1];
        if (!groups[prefix]) {
          groups[prefix] = [];
        }
        groups[prefix].push(v);
      } else {
        singles.push(v);
      }
    });
  
    const sortedBooklets = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
    sortedBooklets.forEach(([, bookletVouchers]) => {
      bookletVouchers.sort((a, b) => {
        const numA = parseInt(a.code.split('-').pop() || '0');
        const numB = parseInt(b.code.split('-').pop() || '0');
        return numA - numB;
      });
    });
  
    return {
      singleVouchers: singles.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
      bookletGroups: sortedBooklets,
    }
  }, [allVouchers]);
  
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Vouchers & Promotions</CardTitle>
        <CardDescription>
          Create and manage discount codes, printable booklets, and raffle tickets.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Creation Form */}
        <div className="space-y-4 p-4 border rounded-md">
           <div className="grid grid-cols-2 gap-4">
               <div className="flex items-center justify-between rounded-lg border p-3">
                    <Label htmlFor="booklet-mode" className="flex flex-col space-y-1">
                        <span>Booklet Mode</span>
                        <span className="font-normal leading-snug text-muted-foreground text-xs">
                            Generate numbered vouchers.
                        </span>
                    </Label>
                    <Switch
                        id="booklet-mode"
                        checked={isBookletMode}
                        onCheckedChange={handleBookletModeChange}
                        disabled={isSubmitting}
                    />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                    <Label htmlFor="raffle-mode" className="flex flex-col space-y-1">
                        <span>Raffle Ticket Mode</span>
                        <span className="font-normal leading-snug text-muted-foreground text-xs">
                            Generate numbered tickets.
                        </span>
                    </Label>
                    <Switch
                        id="raffle-mode"
                        checked={isRaffleMode}
                        onCheckedChange={handleRaffleModeChange}
                        disabled={isSubmitting}
                    />
                </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="new-voucher-code">{isBulkMode ? 'Code Prefix' : 'Voucher Code'}</Label>
                <Input
                    id="new-voucher-code"
                    placeholder={isBulkMode ? "e.g., RAFFLE" : "e.g., NEWPLAYER10"}
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    disabled={isSubmitting}
                />
              </div>
              {isBulkMode ? (
                 <div>
                    <Label htmlFor="booklet-quantity">Quantity (1-100)</Label>
                    <Input
                        id="booklet-quantity"
                        type="number"
                        min="1"
                        max="100"
                        value={bookletQuantity}
                        onChange={(e) => setBookletQuantity(Math.max(1, Math.min(100, Number(e.target.value))))}
                        disabled={isSubmitting}
                    />
                </div>
              ) : (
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
              )}
           </div>
           {isRaffleMode ? (
             <div>
                <Label htmlFor="new-raffle-price">Raffle Ticket Price (R)</Label>
                <Input
                    id="new-raffle-price"
                    type="number"
                    placeholder="e.g., 20"
                    value={newRafflePrice}
                    onChange={(e) => setNewRafflePrice(Number(e.target.value))}
                    disabled={isSubmitting}
                />
            </div>
           ) : (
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
           )}
           {!isBulkMode && (
            <>
                <div>
                    <Label htmlFor="assign-player">Assign to Player (Optional)</Label>
                    <Select value={assignedPlayerId} onValueChange={setAssignedPlayerId}>
                        <SelectTrigger id="assign-player">
                            <SelectValue placeholder="Select a player to assign this voucher to..."/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">No specific player</SelectItem>
                            {players.map(p => (
                                <SelectItem key={p.id} value={p.id}>{p.codename}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                        <Label htmlFor="is-single-use" className="flex flex-col space-y-1">
                            <span>One-Time Use</span>
                            <span className="font-normal leading-snug text-muted-foreground text-xs">
                                If enabled, this voucher can only be used once.
                            </span>
                        </Label>
                        <Switch
                            id="is-single-use"
                            checked={isSingleUse}
                            onCheckedChange={setIsSingleUse}
                            disabled={isSubmitting}
                        />
                    </div>
            </>
           )}
           <Button onClick={handleAddVoucher} className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle />}
                {isSubmitting ? "Creating..." : isBulkMode ? `Create ${bookletQuantity} Vouchers` : "Create Voucher"}
            </Button>
        </div>
        
        <Separator className="my-6" />

        {/* Redemption Form */}
        <div className="space-y-4 p-4 border rounded-md">
           <h3 className="font-semibold text-primary">Manual Voucher Redemption</h3>
           <div className="flex gap-2">
            <Input 
                placeholder="Enter full voucher code to redeem..."
                value={redeemCode}
                onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                disabled={isRedeeming}
            />
            <Button onClick={handleRedeemVoucher} disabled={isRedeeming || !redeemCode}>
                {isRedeeming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Ticket />}
                Redeem
            </Button>
           </div>
        </div>

        <Separator className="my-6" />

        {/* List of Vouchers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Column 1: Individual Vouchers */}
            <div className="space-y-3">
                <h3 className="font-bold text-lg">Individual Vouchers ({singleVouchers.length})</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                    {singleVouchers.length > 0 ? (
                        singleVouchers.map((voucher) => (
                             <div key={voucher.id} className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50">
                                <div className="flex items-center gap-2">
                                   <Ticket className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className={cn("font-semibold font-mono text-primary", voucher.isUsed && "line-through text-muted-foreground")}>{voucher.code}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {voucher.price ? `Price: R${voucher.price}` : `Discount: ${voucher.discountType === 'fixed' ? `R${voucher.discountValue}` : `${voucher.discountValue}%`}`}
                                            {' | '}
                                            Use: {voucher.isSingleUse ? (voucher.isUsed ? 'Used' : 'Single Use') : 'Multiple Use'}
                                            {voucher.playerId && ` | For: ${players.find(p => p.id === voucher.playerId)?.codename || 'Unknown Player'}`}
                                            {voucher.expiresAt && ` | Expires: ${format(new Date(voucher.expiresAt), 'PPP')}`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="xs" onClick={() => handleShareClick(voucher)}>
                                        <Share2 className="h-3 w-3 mr-1" /> Share
                                    </Button>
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
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No individual vouchers created.</p>
                    )}
                </div>
            </div>

             {/* Column 2: Voucher Booklets */}
            <div className="space-y-3">
                 <h3 className="font-bold text-lg">Voucher Booklets ({bookletGroups.length})</h3>
                <Accordion type="single" collapsible className="w-full space-y-2">
                    {bookletGroups.length > 0 ? (
                        bookletGroups.map(([prefix, bookletVouchers]) => (
                            <AccordionItem value={prefix} key={prefix} className="border rounded-md bg-muted/30">
                                <AccordionTrigger className="px-4 py-2 hover:no-underline">
                                    <div className="flex items-center justify-between w-full">
                                        <div>
                                            <p className="font-semibold font-mono text-primary">{prefix}</p>
                                            <p className="text-xs text-muted-foreground text-left">{bookletVouchers.length} Vouchers</p>
                                        </div>
                                         <Button variant="outline" size="xs" onClick={(e) => { e.stopPropagation(); handleBookletClick(bookletVouchers)}}>
                                            <Printer className="h-3 w-3 mr-1" /> Print Booklet
                                        </Button>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-2 pb-2">
                                    <div className="max-h-80 overflow-y-auto space-y-1 pr-2">
                                        {bookletVouchers.map(voucher => (
                                            <div key={voucher.id} className="flex items-center justify-between gap-4 p-2 rounded-md bg-background/50">
                                                <div>
                                                    <p className={cn("font-semibold font-mono text-sm text-primary", voucher.isUsed && "line-through text-muted-foreground")}>{voucher.code}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {voucher.isUsed ? 'Status: Used' : 'Status: Unused'}
                                                    </p>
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
                                </AccordionContent>
                            </AccordionItem>
                        ))
                    ) : (
                         <p className="text-sm text-muted-foreground text-center py-4">No voucher booklets created.</p>
                    )}
                </Accordion>
            </div>
        </div>

      </CardContent>
       {selectedVoucher && (
         <VoucherStickerDialog
            isOpen={isStickerDialogOpen}
            onOpenChange={setIsStickerDialogOpen}
            voucher={selectedVoucher}
            settings={{...settings, logoUrl: logoDataUri}}
        />
      )}
      {selectedBooklet && (
        <VoucherBookletDialog
            isOpen={isBookletDialogOpen}
            onOpenChange={setIsBookletDialogOpen}
            vouchers={selectedBooklet}
            settings={{...settings, logoUrl: logoDataUri}}
        />
      )}
    </>
  );
}
