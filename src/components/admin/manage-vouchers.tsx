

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
  const [isStickerDialogOpen, setIsStickerDialogOpen] = React.useState(false);
  const [logoDataUri, setLogoDataUri] = React.useState<string | null>(null);
  const [isRaffleMode, setIsRaffleMode] = React.useState(false);
  const [raffleQuantity, setRaffleQuantity] = React.useState<number>(1);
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

  const handleRaffleModeChange = (checked: boolean) => {
    setIsRaffleMode(checked);
    // Reset fields when switching modes
    setNewCode("");
    setNewDiscountType('fixed');
    setNewDiscountValue("");
    setNewRafflePrice("");
  };

  const handleAddVoucher = async () => {
    if ((isRaffleMode && (!newCode.trim() || !newRafflePrice)) || (!isRaffleMode && (!newCode.trim() || !newDiscountValue)) || isSubmitting) {
        toast({variant: "destructive", title: "Missing fields", description: "Please fill in all required fields."})
        return;
    }
    setIsSubmitting(true);
    
    try {
        const quantity = isRaffleMode ? raffleQuantity : 1;
        await onAdd({
            code: newCode.trim().toUpperCase(),
            discountType: isRaffleMode ? 'fixed' : newDiscountType,
            discountValue: isRaffleMode ? 0 : newDiscountValue as number,
            price: isRaffleMode ? newRafflePrice as number : undefined,
            expiresAt: newExpiresAt ? newExpiresAt.toISOString() : undefined,
            isSingleUse: isRaffleMode ? true : isSingleUse,
            playerId: isRaffleMode ? undefined : assignedPlayerId,
        }, quantity);

        // Reset form
        setNewCode("");
        setNewDiscountType('fixed');
        setNewDiscountValue("");
        setNewRafflePrice("");
        setNewExpiresAt(undefined);
        setIsSingleUse(true);
        setAssignedPlayerId(undefined);
        setIsRaffleMode(false);
        setRaffleQuantity(1);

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
  
  const { standardVouchers, raffleTickets } = React.useMemo(() => {
    const standards: Voucher[] = [];
    const raffles: Voucher[] = [];

    allVouchers.forEach(v => {
      if (!v) return;
      if (v.price !== undefined && v.price > 0) {
          raffles.push(v);
      } else {
          standards.push(v);
      }
    });

    return {
      standardVouchers: standards.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
      raffleTickets: raffles.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    };
  }, [allVouchers]);

  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Vouchers & Promotions</CardTitle>
        <CardDescription>
          Create and manage discount codes and printable raffle tickets.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Creation Form */}
        <div className="space-y-4 p-4 border rounded-md">
           <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="raffle-mode" className="flex flex-col space-y-1">
                  <span>Raffle Ticket Mode</span>
                  <span className="font-normal leading-snug text-muted-foreground text-xs">
                      Generate priced, numbered tickets instead of discount vouchers.
                  </span>
              </Label>
              <Switch
                  id="raffle-mode"
                  checked={isRaffleMode}
                  onCheckedChange={handleRaffleModeChange}
                  disabled={isSubmitting}
              />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="new-voucher-code">{isRaffleMode ? 'Code Prefix' : 'Voucher Code'}</Label>
                <Input
                    id="new-voucher-code"
                    placeholder={isRaffleMode ? "e.g., RAFFLE-2024" : "e.g., NEWPLAYER10"}
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    disabled={isSubmitting}
                />
              </div>
              {isRaffleMode ? (
                 <div>
                    <Label htmlFor="raffle-quantity">Quantity (1-100)</Label>
                    <Input
                        id="raffle-quantity"
                        type="number"
                        min="1"
                        max="100"
                        value={raffleQuantity}
                        onChange={(e) => setRaffleQuantity(Math.max(1, Math.min(100, Number(e.target.value))))}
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
           {!isRaffleMode && (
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
                {isSubmitting ? "Creating..." : isRaffleMode ? `Create ${raffleQuantity} Tickets` : "Create Voucher"}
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
            {/* Column 1: Standard Vouchers */}
            <div className="space-y-3">
                <h3 className="font-bold text-lg">Standard Vouchers ({standardVouchers.length})</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                    {standardVouchers.length > 0 ? (
                        standardVouchers.map((voucher) => (
                             <div key={voucher.id} className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50">
                                <div className="flex items-center gap-2">
                                   <Ticket className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className={cn("font-semibold font-mono text-primary", voucher.isUsed && "line-through text-muted-foreground")}>{voucher.code}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {`Discount: ${voucher.discountType === 'fixed' ? `R${voucher.discountValue}` : `${voucher.discountValue}%`}`}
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
                        <p className="text-sm text-muted-foreground text-center py-4">No standard vouchers created.</p>
                    )}
                </div>
            </div>

             {/* Column 2: Raffle Tickets */}
            <div className="space-y-3">
                 <h3 className="font-bold text-lg">Raffle Tickets ({raffleTickets.length})</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                    {raffleTickets.length > 0 ? (
                        raffleTickets.map((voucher) => (
                             <div key={voucher.id} className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50">
                                <div className="flex items-center gap-2">
                                   <Ticket className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className={cn("font-semibold font-mono text-primary", voucher.isUsed && "line-through text-muted-foreground")}>{voucher.code}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {`Price: R${voucher.price}`}
                                            {' | '}
                                            {voucher.isUsed ? 'Redeemed' : 'Not Redeemed'}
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
                                                <AlertDialogDescription>This will permanently delete the ticket <span className="font-bold">{voucher.code}</span>.</AlertDialogDescription>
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
                        <p className="text-sm text-muted-foreground text-center py-4">No raffle tickets created.</p>
                    )}
                </div>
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
    </>
  );
}