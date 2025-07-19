

"use client";

import * as React from "react";
import html2canvas from "html2canvas";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Voucher } from "@/lib/types";
import Image from "next/image";
import { Download, Image as ImageIcon, Loader2 } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";


type VoucherStickerDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  voucher: Voucher;
  settings: { [key: string]: any }; // logoUrl here can be a data URI
};

// This is a self-contained component for rendering the sticker visually
export const VoucherSticker = React.forwardRef<HTMLDivElement, { voucher: Voucher, settings: { [key: string]: any }, className?: string }>(
  ({ voucher, settings, className }, ref) => {
    const discountValue = voucher.price || voucher.discountValue;
    const discountType = voucher.price ? (settings.currencySymbol || 'R') : (voucher.discountType === 'fixed' ? settings.currencySymbol || 'R' : '%');
    const primaryText = voucher.price ? "RAFFLE TICKET" : `${discountValue}${discountType} OFF`;
    const subText = voucher.price ? `PRICE: R${voucher.price}` : "Your next mission registration";

    const isExpired = voucher.expiresAt && new Date(voucher.expiresAt) < new Date();
    const expiryDate = voucher.expiresAt ? `Expires: ${new Date(voucher.expiresAt).toLocaleDateString('en-CA')}` : 'No Expiry';
    const useType = voucher.isSingleUse ? "Single-Use" : "Multi-Use";

    return (
      <div
        ref={ref}
        className="w-[550px] font-sans rounded-xl shadow-lg bg-gray-900 text-white flex overflow-hidden"
      >
        {/* Left Side (Main) */}
        <div className="flex flex-col justify-between p-4 flex-grow bg-gradient-to-br from-cyan-900 via-blue-900 to-cyan-900">
          <div>
            <div className="flex items-center gap-3 mb-1">
              {settings.logoUrl && (
                <Image src={settings.logoUrl} alt="Logo" width={32} height={32} className="rounded-full bg-white p-0.5" />
              )}
              <h3 className="font-bold text-sm uppercase tracking-wider text-cyan-200">{settings.companyName || 'BOSJOL TACTICAL'}</h3>
            </div>
             <p className="text-red-400/70 text-[9px] font-mono tracking-widest ml-[44px] -mt-1 mb-2">
              {voucher.id}
            </p>
            <p className="text-white font-mono text-5xl font-black drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
              {primaryText}
            </p>
            <p className="text-cyan-200/80 text-sm mt-1">{subText}</p>
          </div>
          <div className="text-left mt-2 flex justify-center">
            <div className="flex items-center justify-center">
                 {isExpired ? (
                  <div className="font-mono text-2xl font-bold tracking-widest text-destructive-foreground bg-destructive rounded-md px-4 py-2 flex items-center justify-center">
                      EXPIRED
                  </div>
                  ) : (
                  <div className="flex items-center justify-center font-mono text-2xl font-bold tracking-widest rounded-md px-6 py-2 border-2 border-dashed border-cyan-400/50">
                      {voucher.code}
                  </div>
                  )}
            </div>
          </div>
        </div>

        {/* Right Side / Stub (Dark Blue) */}
        <div className="relative w-[150px] flex-shrink-0 flex flex-col justify-between items-center text-center p-3 bg-gradient-to-br from-blue-950 to-slate-900">
            <div 
                className="absolute top-0 bottom-0 -left-px w-px bg-repeat-y"
                style={{
                    backgroundImage: "radial-gradient(circle at center, transparent 3px, #4a5568 3px)",
                    backgroundSize: "1px 12px"
                }}
            />
            {settings.logoUrl && (
                <Image src={settings.logoUrl} alt="Logo" width={40} height={40} className="rounded-full opacity-30" />
            )}
             <div className="text-center text-blue-200">
                <p className="font-bold text-lg">{primaryText}</p>
                <p className="text-xs font-mono tracking-wider">{voucher.code}</p>
             </div>
             <div className="text-[10px] text-blue-300/60 tracking-wider space-y-1">
               <p className="text-red-400/50 text-[8px] font-mono">{voucher.id}</p>
               <p className="font-bold">{useType}</p>
               <p>{expiryDate}</p>
            </div>
        </div>
      </div>
    );
  }
);
VoucherSticker.displayName = 'VoucherSticker';


export function VoucherStickerDialog({ isOpen, onOpenChange, voucher, settings }: VoucherStickerDialogProps) {
  const stickerRef = React.useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleDownload = async (format: 'png' | 'jpeg') => {
    if (!stickerRef.current) return;
    setIsDownloading(true);

    try {
      const canvas = await html2canvas(stickerRef.current, {
        allowTaint: true,
        useCORS: true,
        backgroundColor: null,
        scale: 3, 
      });

      const dataUrl = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.9 : 1.0);
      const link = document.createElement("a");

      link.href = dataUrl;
      link.download = `${voucher.code}-sticker.${format}`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error("Failed to download image:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-max bg-transparent border-none shadow-none">
        <DialogHeader>
            <VisuallyHidden>
                <DialogTitle>Voucher Sticker Preview for {voucher.code}</DialogTitle>
            </VisuallyHidden>
        </DialogHeader>

        {/* Rendered Sticker */}
        <div className="p-4 flex justify-center">
          <VoucherSticker ref={stickerRef} voucher={voucher} settings={settings} />
        </div>

        <DialogFooter className="justify-center gap-4">
          <Button variant="outline" onClick={() => handleDownload('png')} disabled={isDownloading}>
            {isDownloading ? <Loader2 className="animate-spin" /> : <ImageIcon />}
            Download PNG (Sticker)
          </Button>
          <Button onClick={() => handleDownload('jpeg')} disabled={isDownloading}>
             {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
            Download JPG
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}



