
"use client";

import * as React from "react";
import html2canvas from "html2canvas";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Voucher } from "@/lib/types";
import Image from "next/image";
import { Download, Image as ImageIcon, Loader2 } from "lucide-react";

type VoucherStickerDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  voucher: Voucher;
  settings: { [key: string]: any };
};

// This is a self-contained component for rendering the sticker visually
const VoucherSticker = React.forwardRef<HTMLDivElement, { voucher: Voucher, settings: { [key: string]: any } }>(
  ({ voucher, settings }, ref) => {
    const discount = voucher.discountType === 'fixed'
      ? `${settings.currencySymbol || 'R'}${voucher.discountValue}`
      : `${voucher.discountValue}%`;

    return (
      <div
        ref={ref}
        className="w-[400px] h-[225px] p-4 bg-gray-800 text-white font-sans flex flex-col justify-between rounded-xl shadow-lg border-2 border-dashed border-gray-500"
        style={{
          backgroundImage: `
            radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0),
            radial-gradient(circle at 10px 10px, rgba(255,255,255,0.2) 1px, transparent 0)
          `,
          backgroundSize: '20px 20px',
        }}
      >
        <div className="flex justify-between items-start">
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
            <p className="text-4xl font-black text-yellow-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">{discount}</p>
            <p className="text-lg font-bold -mt-1">OFF</p>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-300">Use code at checkout:</p>
          <p className="font-mono text-3xl font-bold bg-gray-900/50 border border-gray-600 rounded-md px-4 py-1 inline-block my-1">
            {voucher.code}
          </p>
        </div>

        <div className="flex justify-between items-end text-xs text-gray-400">
          <p>{voucher.isSingleUse ? "VALID FOR SINGLE USE" : "MULTI-USE VOUCHER"}</p>
          {voucher.expiresAt && (
            <p>Expires: {new Date(voucher.expiresAt).toLocaleDateString('en-ZA')}</p>
          )}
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
        backgroundColor: null, // for transparency in PNG
        scale: 3, // for higher resolution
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
      <DialogContent className="max-w-max">
        <DialogHeader>
          <DialogTitle>Share Voucher: {voucher.code}</DialogTitle>
        </DialogHeader>
        
        {/* Rendered Sticker */}
        <div className="p-4 flex justify-center">
          <VoucherSticker ref={stickerRef} voucher={voucher} settings={settings} />
        </div>

        <DialogFooter>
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

