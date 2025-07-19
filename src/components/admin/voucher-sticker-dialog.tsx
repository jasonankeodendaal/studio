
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
const VoucherSticker = React.forwardRef<HTMLDivElement, { voucher: Voucher, settings: { [key: string]: any } }>(
  ({ voucher, settings }, ref) => {
    const discountValue = voucher.discountValue;
    const discountType = voucher.discountType === 'fixed' ? settings.currencySymbol || 'R' : '%';
    const isExpired = voucher.expiresAt && new Date(voucher.expiresAt) < new Date();
    const expiryDate = voucher.expiresAt ? `Expires: ${new Date(voucher.expiresAt).toLocaleDateString('en-CA')}` : 'No Expiry';
    const useType = voucher.isSingleUse ? "Single-Use" : "Multi-Use";

    return (
      <div
        ref={ref}
        className="w-[550px] font-sans rounded-xl shadow-lg bg-gradient-to-br from-gray-900 to-gray-800 text-white flex"
      >
        {/* Left Side */}
        <div className="flex flex-col justify-between p-4 flex-grow">
          <div>
            <div className="flex items-center gap-3 mb-1">
              {settings.logoUrl && (
                <Image src={settings.logoUrl} alt="Logo" width={32} height={32} className="rounded-full bg-white p-0.5" />
              )}
              <h3 className="font-bold text-sm uppercase tracking-wider text-gray-300">{settings.companyName || 'BOSJOL TACTICAL'}</h3>
            </div>
             <p className="text-red-500/70 text-[9px] font-mono tracking-widest ml-[44px] -mt-1 mb-2">
              {voucher.id}
            </p>
            <p className="text-red-500 font-mono text-5xl font-black drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
              {discountValue}<span className="text-3xl">{discountType}</span> OFF
            </p>
            <p className="text-gray-400 text-sm mt-1">Your next mission registration</p>
          </div>
          <div className="text-left mt-2">
            <p className="text-xs text-gray-500">Use Code:</p>
            <div className="flex justify-center">
                {isExpired ? (
                <div className="font-mono text-2xl font-bold tracking-widest text-destructive-foreground bg-destructive rounded-md px-4 py-1 flex items-center justify-center">
                    EXPIRED
                </div>
                ) : (
                <div className="flex items-center justify-center font-mono text-2xl font-bold tracking-widest rounded-md px-6 py-2 border border-gray-600">
                    {voucher.code}
                </div>
                )}
            </div>
          </div>
        </div>

        {/* Right Side / Stub */}
        <div className="relative w-[120px] flex-shrink-0 flex flex-col justify-between items-center text-center p-3 bg-black/20">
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
             <div className="text-[10px] text-gray-400 tracking-wider space-y-1">
               <p className="text-red-500/50 text-[8px] font-mono">{voucher.id}</p>
               <p className="font-bold">{useType}</p>
               <p className="text-gray-500">{expiryDate}</p>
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
