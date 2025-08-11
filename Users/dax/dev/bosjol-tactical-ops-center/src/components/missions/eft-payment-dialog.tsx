
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, Banknote, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "../ui/separator";

type EftPaymentDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  settings: { [key: string]: any };
  onSubmit: (popFile: File) => Promise<void>;
  isSubmitting: boolean;
};

const InfoRow = ({ label, value }: { label: string, value?: string }) => {
    const { toast } = useToast();
    const handleCopy = () => {
        if(value) {
            navigator.clipboard.writeText(value);
            toast({title: `${label} Copied!`})
        }
    }
    if (!value) return null;
    return (
        <div className="flex justify-between items-center text-sm py-2">
            <span className="font-semibold text-muted-foreground">{label}:</span>
            <div className="flex items-center gap-2">
                <span className="font-mono text-foreground">{value}</span>
                 <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
};


export function EftPaymentDialog({ isOpen, onOpenChange, settings, onSubmit, isSubmitting }: EftPaymentDialogProps) {
  const [popFile, setPopFile] = React.useState<File | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPopFile(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!popFile) {
        toast({variant: "destructive", title: "No file selected", description: "Please upload your proof of payment."});
        return;
    }
    onSubmit(popFile);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Banknote /> EFT Payment & POP Upload
          </DialogTitle>
          <DialogDescription>
            Use the details below to make an EFT payment, then upload your proof of payment to complete registration.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
            <h4 className="font-semibold text-primary">Banking Details</h4>
            <div className="p-4 rounded-md border bg-muted/50 space-y-2">
                <InfoRow label="Bank Name" value={settings.bankName}/>
                <InfoRow label="Account Holder" value={settings.accountHolder}/>
                <InfoRow label="Account Number" value={settings.accountNumber}/>
                <InfoRow label="Payment Reference" value={settings.paymentReference}/>
            </div>
             <Separator className="my-4"/>
             <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label htmlFor="pop-upload">Upload Proof of Payment</Label>
                    <Input id="pop-upload" type="file" onChange={handleFileChange} accept="image/png, image/jpeg, application/pdf" disabled={isSubmitting} />
                </div>
                
                 <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting || !popFile}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                        {isSubmitting ? 'Uploading...' : 'Submit POP & Register'}
                    </Button>
                </DialogFooter>
            </form>
        </div>

      </DialogContent>
    </Dialog>
  );
}
