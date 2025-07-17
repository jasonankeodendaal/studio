
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2, Download, Loader2 } from "lucide-react";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface LineItem {
  id: number;
  qty: string;
  description: string;
  price: string;
  discount: string;
}

interface ClientDetails {
    contactPerson: string;
    companyName: string;
    email: string;
    phone: string;
    address: string;
    vat: string;
    regNo: string;
}

export function InvoiceGenerator({ isOpen, onOpenChange, settings }: { isOpen: boolean, onOpenChange: (open: boolean) => void, settings: { [key: string]: any } }) {
  const [documentType, setDocumentType] = React.useState<"Invoice" | "Quote">("Invoice");
  const [clientDetails, setClientDetails] = React.useState<ClientDetails>({
    contactPerson: "", companyName: "", email: "", phone: "", address: "", vat: "", regNo: ""
  });
  const [lineItems, setLineItems] = React.useState<LineItem[]>([
    { id: 1, qty: "1", description: "", price: "", discount: "" },
  ]);
  const [vatRate, setVatRate] = React.useState(15);
  const [currentDate, setCurrentDate] = React.useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);
  const invoiceRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('en-ZA'));
  }, []);

  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setClientDetails({ ...clientDetails, [e.target.name]: e.target.value });
  };

  const handleItemChange = (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLineItems(
      lineItems.map((item) =>
        item.id === id ? { ...item, [name]: value } : item
      )
    );
  };

  const addItem = () => {
    setLineItems([...lineItems, { id: Date.now(), qty: "1", description: "", price: "", discount: "" }]);
  };

  const removeItem = (id: number) => {
    setLineItems(lineItems.filter((item) => item.id !== id));
  };
  
  const hasVat = !!settings.vatNumber;
  const subtotal = lineItems.reduce((acc, item) => {
      const qty = parseFloat(item.qty) || 0;
      const price = parseFloat(item.price) || 0;
      const discount = parseFloat(item.discount) || 0;
      return acc + (qty * price * (1 - discount / 100));
  }, 0);
  const vatAmount = hasVat ? subtotal * (vatRate / 100) : 0;
  const total = subtotal + vatAmount;

  const handleDownloadPdf = async () => {
    const invoiceElement = invoiceRef.current;
    if (!invoiceElement) return;

    setIsGeneratingPdf(true);

    try {
        const canvas = await html2canvas(invoiceElement, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#0a0a0a',
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });

        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${documentType}-${clientDetails.companyName || clientDetails.contactPerson || 'document'}.pdf`);

    } catch (error) {
        console.error("Failed to generate PDF", error);
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>Invoice & Quote Generator</DialogTitle>
                <DialogDescription>Create and download financial documents.</DialogDescription>
            </DialogHeader>
            <div className="flex-grow overflow-y-auto pr-4">
                <div ref={invoiceRef} id="invoice-section" className="p-8 text-foreground bg-background rounded-lg border">
                    <header className="flex justify-between items-start pb-6 border-b">
                        <div className="flex items-start gap-4">
                            {settings.logoUrl && <Image src={settings.logoUrl} alt="Company Logo" width={80} height={80} className="object-contain" />}
                            <div>
                                <h1 className="text-xl font-bold text-foreground">{settings.companyName || "Your Company"}</h1>
                                <p className="text-sm text-muted-foreground">{settings.address}</p>
                                <p className="text-sm text-muted-foreground">{settings.phone}</p>
                                <p className="text-sm text-muted-foreground">{settings.email}</p>
                                {settings.vatNumber && <p className="text-sm text-muted-foreground">VAT #: {settings.vatNumber}</p>}
                                {settings.registrationNumber && <p className="text-sm text-muted-foreground">Reg #: {settings.registrationNumber}</p>}
                            </div>
                        </div>
                        <div className="text-right">
                           <Select value={documentType} onValueChange={(value: "Invoice" | "Quote") => setDocumentType(value)}>
                                <SelectTrigger className="w-[180px] mb-2"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Invoice">Invoice</SelectItem>
                                    <SelectItem value="Quote">Quote</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="text-sm text-muted-foreground mt-2">
                                <p><strong>Date:</strong> {currentDate}</p>
                                <p><strong>{documentType} #:</strong> INV-001</p>
                            </div>
                        </div>
                    </header>
                    <section className="grid grid-cols-2 gap-8 mt-6">
                        <div>
                            <h3 className="font-semibold text-primary mb-2">Bill To:</h3>
                            <div className="text-sm text-foreground space-y-2">
                                <Input name="contactPerson" placeholder="Contact Person" value={clientDetails.contactPerson} onChange={handleClientChange} />
                                <Input name="companyName" placeholder="Company Name (Optional)" value={clientDetails.companyName} onChange={handleClientChange} />
                                <Textarea name="address" placeholder="Client Address" value={clientDetails.address} onChange={handleClientChange} rows={2}/>
                                <Input type="email" name="email" placeholder="Email Address" value={clientDetails.email} onChange={handleClientChange} />
                                <Input type="tel" name="phone" placeholder="Phone Number" value={clientDetails.phone} onChange={handleClientChange} />
                                <Input name="vat" placeholder="VAT # (Optional)" value={clientDetails.vat} onChange={handleClientChange} />
                                <Input name="regNo" placeholder="Reg No (Optional)" value={clientDetails.regNo} onChange={handleClientChange} />
                            </div>
                        </div>
                        <div className="text-right">
                            <h3 className="font-semibold text-primary mb-2">Banking Details:</h3>
                            <div className="text-sm text-muted-foreground">
                                <p><strong>Bank:</strong> {settings.bankName}</p>
                                <p><strong>Account Holder:</strong> {settings.accountHolder}</p>
                                <p><strong>Account Number:</strong> {settings.accountNumber}</p>
                                <p><strong>Branch Code:</strong> {settings.branchCode}</p>
                                <p><strong>Reference:</strong> {settings.paymentReference}</p>
                            </div>
                        </div>
                    </section>
                    <section className="mt-8">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50%]">Description</TableHead>
                                    <TableHead>QTY</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Discount (%)</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lineItems.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell><Input name="description" placeholder="Item or service description" value={item.description} onChange={(e) => handleItemChange(item.id, e)} /></TableCell>
                                        <TableCell><Input type="number" name="qty" placeholder="1" value={item.qty} onChange={(e) => handleItemChange(item.id, e)} className="w-16"/></TableCell>
                                        <TableCell><Input type="number" name="price" placeholder="0.00" value={item.price} onChange={(e) => handleItemChange(item.id, e)} className="w-24"/></TableCell>
                                        <TableCell><Input type="number" name="discount" placeholder="0" value={item.discount} onChange={(e) => handleItemChange(item.id, e)} className="w-20"/></TableCell>
                                        <TableCell className="font-mono text-right">{((parseFloat(item.qty) || 0) * (parseFloat(item.price) || 0) * (1 - (parseFloat(item.discount) || 0) / 100)).toFixed(2)}</TableCell>
                                        <TableCell><Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                         <Button onClick={addItem} variant="outline" size="sm" className="mt-4"><PlusCircle className="mr-2" /> Add Item</Button>
                    </section>

                    <section className="flex justify-end mt-8">
                        <div className="w-full max-w-xs space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="font-mono">{settings.currencySymbol || 'R'}{subtotal.toFixed(2)}</span>
                            </div>
                            {hasVat && (
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">VAT ({vatRate}%)</span>
                                    <span className="font-mono">{settings.currencySymbol || 'R'}{vatAmount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-bold text-lg pt-2 border-t">
                                <span className="text-foreground">Total</span>
                                <span className="font-mono text-primary">{settings.currencySymbol || 'R'}{total.toFixed(2)}</span>
                            </div>
                        </div>
                    </section>

                    <footer className="mt-12 pt-6 border-t text-center text-xs text-muted-foreground">
                        <p>Thank you for your business!</p>
                        <p>{settings.companyName} - {settings.companySlogan}</p>
                    </footer>
                </div>
            </div>
             <DialogFooter className="mt-4">
                 <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf} className="w-full">
                    {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2" />}
                    {isGeneratingPdf ? 'Generating...' : `Download ${documentType} as PDF`}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
  );
}
