
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2, Printer } from "lucide-react";
import Image from "next/image";

interface LineItem {
  id: number;
  code: string;
  description: string;
  price: number;
  discount: number;
}

export function InvoiceGenerator({ settings }: { settings: { [key: string]: any } }) {
  const [documentType, setDocumentType] = React.useState<"Invoice" | "Quote">("Invoice");
  const [clientDetails, setClientDetails] = React.useState({ name: "", address: "", vat: "" });
  const [lineItems, setLineItems] = React.useState<LineItem[]>([
    { id: 1, code: "", description: "", price: 0, discount: 0 },
  ]);
  const [vatRate, setVatRate] = React.useState(15);
  const [currentDate, setCurrentDate] = React.useState("");

  React.useEffect(() => {
    // This ensures the date is only generated on the client-side, avoiding hydration mismatches.
    setCurrentDate(new Date().toLocaleDateString());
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <Select value={documentType} onValueChange={(value: "Invoice" | "Quote") => setDocumentType(value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Invoice">Invoice</SelectItem>
            <SelectItem value="Quote">Quote</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handlePrint}><Printer className="mr-2" /> Print Document</Button>
      </div>
      
      <div id="invoice-section" className="bg-background p-8 border rounded-lg shadow-lg">
        <header className="flex justify-between items-start pb-6 border-b">
          <div className="flex items-start gap-4">
            {settings.logoUrl && (
              <Image src={settings.logoUrl} alt="Company Logo" width={80} height={80} className="object-contain" />
            )}
            <div>
              <h1 className="text-xl font-bold text-foreground">{settings.companyName || "Your Company"}</h1>
              <p className="text-sm text-muted-foreground">{settings.address}</p>
              <p className="text-sm text-muted-foreground">{settings.phone}</p>
              <p className="text-sm text-muted-foreground">{settings.email}</p>
              {settings.vatNumber && <p className="text-sm text-muted-foreground">VAT #: {settings.vatNumber}</p>}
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
            <div className="space-y-2">
              <Input name="name" placeholder="Client Name" value={clientDetails.name} onChange={handleClientChange} className="print:border-none print:p-0" />
              <Textarea name="address" placeholder="Client Address" value={clientDetails.address} onChange={handleClientChange} className="print:border-none print:p-0" />
              <Input name="vat" placeholder="Client VAT #" value={clientDetails.vat} onChange={handleClientChange} className="print:border-none print:p-0" />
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
                <TableHead className="w-1/4">Item Code</TableHead>
                <TableHead className="w-2/4">Description</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Discount (%)</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="print:hidden"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lineItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell><Input name="code" value={item.code} onChange={(e) => handleItemChange(item.id, e)} className="print:border-none print:p-0" /></TableCell>
                  <TableCell><Input name="description" value={item.description} onChange={(e) => handleItemChange(item.id, e)} className="print:border-none print:p-0" /></TableCell>
                  <TableCell><Input type="number" name="price" value={item.price} onChange={(e) => handleItemChange(item.id, e)} className="print:border-none print:p-0" /></TableCell>
                  <TableCell><Input type="number" name="discount" value={item.discount} onChange={(e) => handleItemChange(item.id, e)} className="print:border-none print:p-0" /></TableCell>
                  <TableCell className="font-mono">{(item.price * (1 - item.discount / 100)).toFixed(2)}</TableCell>
                  <TableCell className="print:hidden"><Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}><Trash2 className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button onClick={addItem} variant="outline" size="sm" className="mt-2 print:hidden"><PlusCircle className="mr-2" /> Add Item</Button>
        </section>

        <section className="flex justify-end mt-8">
          <div className="w-full max-w-xs space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-mono">{settings.currencySymbol || 'R'}{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">VAT (%)</span>
              <Input type="number" value={vatRate} onChange={(e) => setVatRate(parseFloat(e.target.value) || 0)} className="w-20 print:border-none print:p-0 print:text-right" />
            </div>
             <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">VAT Amount</span>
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
    </div>
  );
}
