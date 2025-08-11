"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Voucher } from "@/lib/types";
import { Gift, Copy, Check } from "lucide-react";

type WelcomeVoucherDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  voucher: Voucher;
};

export function WelcomeVoucherDialog({ isOpen, onOpenChange, voucher }: WelcomeVoucherDialogProps) {
    const [hasCopied, setHasCopied] = React.useState(false);

    const handleCopy = () => {
        if (voucher?.code) {
            navigator.clipboard.writeText(voucher.code);
            setHasCopied(true);
            setTimeout(() => setHasCopied(false), 2000);
        }
    };

    if (!voucher) {
        return null;
    }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
            <div className="rounded-full bg-primary/20 p-4 mb-4">
                <Gift className="h-12 w-12 text-primary" />
            </div>
          <DialogTitle className="text-2xl font-headline">Welcome to the Unit!</DialogTitle>
          <DialogDescription>
             As a new recruit, here's a special voucher for your first mission.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div className="text-center">
                <p className="text-sm text-muted-foreground">You've received a</p>
                <p className="text-4xl font-bold text-primary my-1">
                    {voucher.discountType === 'fixed' ? `R${voucher.discountValue}` : `${voucher.discountValue}%`} OFF
                </p>
                <p className="text-sm text-muted-foreground">voucher!</p>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 rounded-md border-2 border-dashed bg-muted">
                <span className="font-mono text-lg font-bold">{voucher.code}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                    {hasCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
            </div>
             <p className="text-xs text-muted-foreground text-center">
                Use this code during mission registration to apply your discount. You can also find it on your dashboard.
            </p>
        </div>
        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)} className="w-full">
            Awesome!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
