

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
    const discount = voucher.discountType === 'fixed'
      ? `${settings.currencySymbol || 'R'}${voucher.discountValue}`
      : `${voucher.discountValue}%`;

    const isExpired = voucher.expiresAt && new Date(voucher.expiresAt) < new Date();
    
    const footerText = [
        voucher.isSingleUse ? "VALID FOR SINGLE USE" : "MULTI-USE VOUCHER",
        voucher.expiresAt ? `EXPIRES: ${new Date(voucher.expiresAt).toLocaleDateString('en-CA')}` : null
    ].filter(Boolean).join(' • ');


    return (
      <div
        ref={ref}
        className="w-[400px] bg-[#2C2F33] text-white font-sans flex flex-col justify-between rounded-xl shadow-lg border-2 border-dashed border-gray-500 pb-4"
      >
        <div className="flex justify-between items-start p-4">
          <div className="flex items-center gap-3">
            {settings.logoUrl && (
              <Image src={settings.logoUrl} alt="Logo" width={48} height={48} className="rounded-full bg-white p-1" />
            )}
            <div>
              <p className="font-bold text-lg uppercase tracking-wider">{settings.companyName || 'BOSJOL TACTICAL'}</p>
              <p className="text-xs text-gray-400">Official Field Voucher</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-4xl font-black text-yellow-400" style={{ textShadow: '0 2px 2px rgba(0,0,0,0.5)' }}>{discount}</p>
            <p className="text-lg font-bold -mt-1">OFF</p>
          </div>
        </div>

        <div className="text-center my-4">
          <p className="text-sm text-gray-300">Use code at checkout:</p>
            {isExpired ? (
                 <p className="font-mono text-3xl font-bold bg-destructive/50 border border-destructive rounded-md px-4 py-1 inline-block my-1 text-destructive-foreground">
                    EXPIRED
                </p>
            ) : (
                <p className="font-mono text-3xl font-bold bg-gray-900/50 border border-gray-600 rounded-md px-4 py-1 inline-block my-1">
                    {voucher.code}
                </p>
            )}
        </div>

        <div className="text-center text-xs text-gray-400 mt-auto pt-2 px-4">
            <p>{footerText}</p>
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
