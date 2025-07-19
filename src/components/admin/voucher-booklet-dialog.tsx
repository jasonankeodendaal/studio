

"use client";

import * as React from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Voucher } from "@/lib/types";
import { Loader2, Printer } from "lucide-react";
import { VoucherSticker } from "./voucher-sticker-dialog";

type VoucherBookletDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  vouchers: Voucher[];
  settings: { [key: string]: any };
};

export function VoucherBookletDialog({ isOpen, onOpenChange, vouchers, settings }: VoucherBookletDialogProps) {
  const [isDownloading, setIsDownloading] = React.useState(false);
  const printContainerRef = React.useRef<HTMLDivElement>(null);
  const codePrefix = vouchers.length > 0 ? vouchers[0].code.split('-').slice(0, -1).join('-') : "Booklet";

  const handleDownloadPdf = async () => {
    if (!printContainerRef.current) return;
    setIsDownloading(true);

    const pdf = new jsPDF('p', 'mm', 'a4');
    const page = printContainerRef.current;
    
    // Temporarily make the hidden div visible for rendering
    page.style.position = 'fixed';
    page.style.left = '0';
    page.style.top = '0';
    page.style.zIndex = '9999';
    page.style.visibility = 'visible';
    page.style.backgroundColor = 'white'; // Ensure background for canvas

    const canvas = await html2canvas(page, {
        scale: 2, // Increase resolution
        useCORS: true,
    });
    
    // Hide it again
    page.style.position = 'absolute';
    page.style.left = '-9999px';
    page.style.zIndex = '-1';
    page.style.visibility = 'hidden';


    const imgData = canvas.toDataURL('image/png');
    const pageWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    const ratio = canvasWidth / canvasHeight;
    let pdfWidth = pageWidth;
    let pdfHeight = pdfWidth / ratio;
    
    // If the content is taller than it is wide, but should be landscape on A4
    if (pdfHeight > pageHeight) {
        pdfHeight = pageHeight;
        pdfWidth = pdfHeight * ratio;
    }

    let heightLeft = pdfHeight;
    let position = 0;
    
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;
    
    while (heightLeft > 0) {
        position = -pageHeight * (Math.abs(heightLeft / pdfHeight));
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
    }
    
    pdf.save(`${codePrefix}-booklet.pdf`);
    setIsDownloading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Voucher Booklet: {codePrefix}</DialogTitle>
          <DialogDescription>
            Preview of all vouchers in this booklet. You can download a print-ready PDF.
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Preview Area */}
        <div className="flex-grow overflow-y-auto bg-muted/30 p-4 rounded-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {vouchers.map(v => (
                    <VoucherSticker key={v.id} voucher={v} settings={settings} />
                ))}
            </div>
        </div>

        <DialogFooter>
          <Button onClick={handleDownloadPdf} disabled={isDownloading} className="w-full">
            {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2" />}
            {isDownloading ? "Generating PDF..." : "Download as Print-Ready PDF"}
          </Button>
        </DialogFooter>

        {/* Hidden container for PDF generation */}
        <div ref={printContainerRef} style={{ position: 'absolute', left: '-9999px', width: '210mm', visibility: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0mm', padding: '5mm' }}>
                {vouchers.map(v => (
                    <div key={`print-${v.id}`} style={{ padding: '2mm', boxSizing: 'border-box' }}>
                       <VoucherSticker voucher={v} settings={settings} />
                    </div>
                ))}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
