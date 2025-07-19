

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

// A new component designed specifically for clean PDF output
const PrintableInvoice = React.forwardRef<HTMLDivElement, {
    documentType: string;
    currentDate: string;
    clientDetails: ClientDetails;
    settings: { [key: string]: any };
    lineItems: LineItem[];
    subtotal: number;
    vatAmount: number;
    vatRate: number;
    total: number;
    hasVat: boolean;
}>(({ 
    documentType, currentDate, clientDetails, settings, lineItems, subtotal, vatAmount, vatRate, total, hasVat 
}, ref) => {
    return (
        <div ref={ref} className="bg-white text-black p-8 font-sans" style={{ width: '210mm', minHeight: '297mm' }}>
            {/* Header */}
            <header className="flex justify-between items-start pb-6 border-b border-gray-300">
                <div className="flex items-start gap-4">
                    {settings.logoUrl && <Image src={settings.logoUrl} alt="Company Logo" width={96} height={96} className="object-contain" />}
                    <div>
                        <h1 className="text-2xl font-bold text-black">{settings.companyName || "Your Company"}</h1>
                        <p className="text-xs text-gray-600 whitespace-pre-line">{settings.address}</p>
                        <p className="text-xs text-gray-600">{settings.phone}</p>
                        <p className="text-xs text-gray-600">{settings.email}</p>
                        {settings.vatNumber && <p className="text-xs text-gray-600">VAT #: {settings.vatNumber}</p>}
                    </div>
                </div>
                <div className="text-right">
                    <h2 className="text-4xl font-bold uppercase text-gray-700">{documentType}</h2>
                    <div className="text-sm text-gray-600 mt-2">
                        <p><strong>Date:</strong> {currentDate}</p>
                        <p><strong>{documentType} #:</strong> INV-001</p>
                    </div>
                </div>
            </header>

            {/* Client Details */}
            <section className="mt-8">
                <h3 className="font-semibold text-gray-600 mb-2">BILL TO:</h3>
                <div className="text-sm">
                    {clientDetails.companyName && <p className="font-bold">{clientDetails.companyName}</p>}
                    {clientDetails.contactPerson && <p>{clientDetails.contactPerson}</p>}
                    <p className="whitespace-pre-line">{clientDetails.address}</p>
                    <p>{clientDetails.email}</p>
                    <p>{clientDetails.phone}</p>
                    {clientDetails.vat && <p>VAT #: {clientDetails.vat}</p>}
                </div>
            </section>

            {/* Line Items Table */}
            <section className="mt-8">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-100 text-gray-600">
                            <th className="p-2 w-[50%]">Description</th>
                            <th className="p-2 text-center">Qty</th>
                            <th className="p-2 text-right">Unit Price</th>
                            <th className="p-2 text-right">Discount</th>
                            <th className="p-2 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lineItems.map(item => {
                            const qty = parseFloat(item.qty) || 0;
                            const price = parseFloat(item.price) || 0;
                            const discount = parseFloat(item.discount) || 0;
                            const lineTotal = qty * price * (1 - discount / 100);

                            return (
                                <tr key={item.id} className="border-b border-gray-200">
                                    <td className="p-2">{item.description}</td>
                                    <td className="p-2 text-center">{qty}</td>
                                    <td className="p-2 text-right">{price.toFixed(2)}</td>
                                    <td className="p-2 text-right">{discount > 0 ? `${discount}%` : '-'}</td>
                                    <td className="p-2 text-right font-medium">{lineTotal.toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </section>

            {/* Totals */}
            <section className="flex justify-end mt-8">
                <div className="w-full max-w-xs space-y-2 text-sm">
                    <div className="flex justify-between"><span>Subtotal</span><span>{settings.currencySymbol || 'R'}{subtotal.toFixed(2)}</span></div>
                    {hasVat && <div className="flex justify-between"><span>VAT ({vatRate}%)</span><span>{settings.currencySymbol || 'R'}{vatAmount.toFixed(2)}</span></div>}
                    <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-300"><span>Total</span><span>{settings.currencySymbol || 'R'}{total.toFixed(2)}</span></div>
                </div>
            </section>

            {/* Footer */}
            <footer className="mt-16 pt-6 border-t border-gray-300 text-xs text-gray-600 space-y-4">
                <div>
                    <h4 className="font-bold mb-1">Payment Details:</h4>
                    <p><strong>Bank:</strong> {settings.bankName}</p>
                    <p><strong>Account Holder:</strong> {settings.accountHolder}</p>
                    <p><strong>Account Number:</strong> {settings.accountNumber}</p>
                    <p><strong>Reference:</strong> {settings.paymentReference}</p>
                </div>
                <div className="text-center">
                    <p>Thank you for your business!</p>
                    <p>{settings.companyName} - {settings.companySlogan}</p>
                </div>
            </footer>
        </div>
    );
});
PrintableInvoice.displayName = "PrintableInvoice";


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
  const printRef = React.useRef<HTMLDivElement>(null);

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
    const invoiceElement = printRef.current;
    if (!invoiceElement) return;

    setIsGeneratingPdf(true);

    try {
        const canvas = await html2canvas(invoiceElement, {
            scale: 2, // Higher scale for better quality
            useCORS: true, 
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
            
            {/* Form for editing */}
            <div className="flex-grow overflow-y-auto pr-4 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <Select value={documentType} onValueChange={(value: "Invoice" | "Quote") => setDocumentType(value)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Invoice">Invoice</SelectItem>
                            <SelectItem value="Quote">Quote</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Client Details Form */}
                <div className="border p-4 rounded-md">
                     <h3 className="font-semibold text-primary mb-2">Bill To:</h3>
                    <div className="text-sm text-foreground space-y-2">
                        <Input name="contactPerson" placeholder="Contact Person" value={clientDetails.contactPerson} onChange={handleClientChange} />
                        <Input name="companyName" placeholder="Company Name (Optional)" value={clientDetails.companyName} onChange={handleClientChange} />
                        <Textarea name="address" placeholder="Client Address" value={clientDetails.address} onChange={handleClientChange} rows={2}/>
                        <Input type="email" name="email" placeholder="Email Address" value={clientDetails.email} onChange={handleClientChange} />
                        <Input type="tel" name="phone" placeholder="Phone Number" value={clientDetails.phone} onChange={handleClientChange} />
                        <Input name="vat" placeholder="VAT # (Optional)" value={clientDetails.vat} onChange={handleClientChange} />
                    </div>
                </div>

                {/* Line Items Form */}
                <div className="border p-4 rounded-md">
                    <h3 className="font-semibold text-primary mb-2">Line Items:</h3>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50%]">Description</TableHead>
                                <TableHead>QTY</TableHead>
                                <TableHead>Price (R)</TableHead>
                                <TableHead>Disc %</TableHead>
                                <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {lineItems.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell><Input name="description" placeholder="Item or service" value={item.description} onChange={(e) => handleItemChange(item.id, e)} /></TableCell>
                                    <TableCell><Input type="number" name="qty" placeholder="1" value={item.qty} onChange={(e) => handleItemChange(item.id, e)} className="w-16"/></TableCell>
                                    <TableCell><Input type="number" name="price" placeholder="0.00" value={item.price} onChange={(e) => handleItemChange(item.id, e)} className="w-24"/></TableCell>
                                    <TableCell><Input type="number" name="discount" placeholder="0" value={item.discount} onChange={(e) => handleItemChange(item.id, e)} className="w-20"/></TableCell>
                                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <Button onClick={addItem} variant="outline" size="sm" className="mt-4"><PlusCircle className="mr-2" /> Add Item</Button>
                </div>
            </div>

             <DialogFooter className="mt-4">
                 <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf} className="w-full">
                    {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2" />}
                    {isGeneratingPdf ? 'Generating...' : `Download ${documentType} as PDF`}
                </Button>
            </DialogFooter>
            
            {/* Hidden printable component */}
            <div style={{ position: 'fixed', left: '-9999px', top: 'auto', zIndex: -100 }}>
                 <PrintableInvoice
                    ref={printRef}
                    documentType={documentType}
                    currentDate={currentDate}
                    clientDetails={clientDetails}
                    settings={settings}
                    lineItems={lineItems}
                    subtotal={subtotal}
                    vatAmount={vatAmount}
                    vatRate={vatRate}
                    total={total}
                    hasVat={hasVat}
                 />
            </div>
        </DialogContent>
    </Dialog>
  );
}
