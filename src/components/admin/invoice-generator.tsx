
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface LineItem {
  id: number;
  code: string;
  description: string;
  price: number;
  discount: number;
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
    { id: 1, code: "", description: "", price: 0, discount: 0 },
  ]);
  const [vatRate, setVatRate] = React.useState(15);
  const [currentDate, setCurrentDate] = React.useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);
  const invoiceRef = React.useRef<HTMLDivElement>(null);


  React.useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('en-ZA')); // Use a consistent locale format
  }, []);


  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setClientDetails({ ...clientDetails, [e.target.name]: e.target.value });
  };

  const handleItemChange = (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLineItems(
      lineItems.map((item) =>
        item.id === id ? { ...item, [name]: name === "price" || name === "discount" ? parseFloat(value) || 0 : value } : item
      )
    );
  };

  const addItem = () => {
    setLineItems([...lineItems, { id: Date.now(), code: "", description: "", price: 0, discount: 0 }]);
  };

  const removeItem = (id: number) => {
    setLineItems(lineItems.filter((item) => item.id !== id));
  };

  const subtotal = lineItems.reduce((acc, item) => acc + item.price * (1 - item.discount / 100), 0);
  const vatAmount = subtotal * (vatRate / 100);
  const total = subtotal + vatAmount;

  const handleDownloadPdf = async () => {
    const invoiceElement = invoiceRef.current;
    if (!invoiceElement) return;

    setIsGeneratingPdf(true);

    try {
        const canvas = await html2canvas(invoiceElement, {
            scale: 2, // Higher scale for better quality
            useCORS: true,
            backgroundColor: '#0a0a0a'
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
            <div className="flex-grow flex gap-4 overflow-hidden">
                {/* Control Panel */}
                <aside className="w-1/3 flex flex-col gap-4 overflow-y-auto pr-4">
                    <div className="space-y-2">
                        <Label>Document Type</Label>
                        <Select value={documentType} onValueChange={(value: "Invoice" | "Quote") => setDocumentType(value)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Invoice">Invoice</SelectItem>
                                <SelectItem value="Quote">Quote</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 p-3 border rounded-md">
                        <h4 className="font-semibold text-sm">Bill To</h4>
                        <Label>Contact Person</Label><Input name="contactPerson" placeholder="e.g. John Doe" value={clientDetails.contactPerson} onChange={handleClientChange} />
                        <Label>Company Name (Optional)</Label><Input name="companyName" placeholder="e.g. Acme Inc." value={clientDetails.companyName} onChange={handleClientChange} />
                        <Label>Email</Label><Input type="email" name="email" placeholder="e.g. john@acme.com" value={clientDetails.email} onChange={handleClientChange} />
                        <Label>Phone</Label><Input type="tel" name="phone" placeholder="e.g. 555-1234" value={clientDetails.phone} onChange={handleClientChange} />
                        <Label>Address</Label><Textarea name="address" placeholder="123 Main St, City" value={clientDetails.address} onChange={handleClientChange} />
                        <Label>VAT # (Optional)</Label><Input name="vat" placeholder="Client VAT Number" value={clientDetails.vat} onChange={handleClientChange} />
                        <Label>Reg No (Optional)</Label><Input name="regNo" placeholder="Company Registration Number" value={clientDetails.regNo} onChange={handleClientChange} />
                    </div>
                    <div className="space-y-2 p-3 border rounded-md">
                        <h4 className="font-semibold text-sm">Line Items</h4>
                        <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                         {lineItems.map((item) => (
                            <div key={item.id} className="flex items-center gap-2">
                                <Input name="description" placeholder="Description" value={item.description} onChange={(e) => handleItemChange(item.id, e)} className="flex-grow" />
                                <Input type="number" name="price" placeholder="Price" value={item.price} onChange={(e) => handleItemChange(item.id, e)} className="w-24" />
                                <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                         ))}
                        </div>
                        <Button onClick={addItem} variant="outline" size="sm" className="w-full"><PlusCircle className="mr-2" /> Add Item</Button>
                    </div>
                     <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf}>
                        {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2" />}
                        {isGeneratingPdf ? 'Generating...' : `Download ${documentType} as PDF`}
                    </Button>
                </aside>

                {/* Preview Panel */}
                <main className="w-2/3 bg-background border rounded-lg overflow-y-auto">
                    <div ref={invoiceRef} id="invoice-section" className="p-8 text-foreground bg-background">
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
                            <h2 className="text-3xl font-headline text-destructive tracking-wider">{documentType.toUpperCase()}</h2>
                            <div className="text-sm text-muted-foreground mt-2">
                                <p><strong>Date:</strong> {currentDate}</p>
                                <p><strong>{documentType} #:</strong> INV-001</p>
                            </div>
                        </div>
                        </header>
                         <section className="grid grid-cols-2 gap-8 mt-6">
                            <div>
                                <h3 className="font-semibold text-primary mb-2">Bill To:</h3>
                                <div className="text-sm text-foreground space-y-1">
                                    {clientDetails.companyName && <p className="font-bold">{clientDetails.companyName}</p>}
                                    <p>{clientDetails.contactPerson}</p>
                                    <p className="text-muted-foreground whitespace-pre-wrap">{clientDetails.address}</p>
                                    <p>{clientDetails.email}</p>
                                    <p>{clientDetails.phone}</p>
                                    {clientDetails.vat && <p>VAT #: {clientDetails.vat}</p>}
                                    {clientDetails.regNo && <p>Reg #: {clientDetails.regNo}</p>}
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
                                    <TableHead className="w-2/4">Description</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Discount (%)</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                                </TableHeader>
                                <TableBody>
                                {lineItems.map((item) => (
                                    <TableRow key={item.id}>
                                    <TableCell>{item.description}</TableCell>
                                    <TableCell className="font-mono">{item.price.toFixed(2)}</TableCell>
                                    <TableCell className="font-mono">{item.discount}%</TableCell>
                                    <TableCell className="font-mono text-right">{(item.price * (1 - item.discount / 100)).toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                        </section>

                        <section className="flex justify-end mt-8">
                            <div className="w-full max-w-xs space-y-2">
                                <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="font-mono">{settings.currencySymbol || 'R'}{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">VAT ({vatRate}%)</span>
                                <span className="font-mono">{settings.currencySymbol || 'R'}{vatAmount.toFixed(2)}</span>
                                </div>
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
                </main>
            </div>
        </DialogContent>
    </Dialog>
  );
}
