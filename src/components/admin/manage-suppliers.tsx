

"use client";

import * as React from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, Link as LinkIcon, Loader2, Edit, X } from "lucide-react";
import type { Supplier } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { uploadImage } from "@/services/localDataService";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Textarea } from "../ui/textarea";

type ManageSuppliersProps = {
  suppliers: Supplier[];
  onAdd: (supplier: Omit<Supplier, 'id'>) => Promise<void>;
  onUpdate: (id: string, supplier: Partial<Omit<Supplier, 'id'>>) => Promise<void>;
  onDelete: (supplierId: string) => Promise<void>;
};

const AddEditSupplierForm = ({
    supplier,
    onSave,
}: {
    supplier?: Supplier | null;
    onSave: (data: Partial<Omit<Supplier, 'id'>>) => Promise<void>;
}) => {
    const [name, setName] = React.useState(supplier?.name || "");
    const [location, setLocation] = React.useState(supplier?.location || "");
    const [contact, setContact] = React.useState(supplier?.contact || "");
    const [email, setEmail] = React.useState(supplier?.email || "");
    const [vat, setVat] = React.useState(supplier?.vat || "");
    const [note, setNote] = React.useState(supplier?.note || "");
    const [websiteUrl, setWebsiteUrl] = React.useState(supplier?.websiteUrl || "");
    const [logoFile, setLogoFile] = React.useState<File | null>(null);
    const [logoUrl, setLogoUrl] = React.useState(supplier?.logoUrl || "");
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || isSubmitting) return;
        
        setIsSubmitting(true);
        let finalLogoUrl = logoUrl;

        try {
            if (logoFile) {
                finalLogoUrl = await uploadImage(logoFile, `suppliers/${name.replace(/\s+/g, '-')}-${Date.now()}`);
            }
            
            await onSave({
                name,
                location,
                contact,
                email,
                vat,
                note,
                websiteUrl,
                logoUrl: finalLogoUrl
            });
            
        } catch (error) {
            toast({ variant: "destructive", title: "Operation Failed", description: "Could not save supplier." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
             <div>
                <Label htmlFor="supplier-name">Company Name</Label>
                <Input id="supplier-name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Tactical Imports Inc." disabled={isSubmitting} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="supplier-contact">Admin Contact</Label>
                    <Input id="supplier-contact" value={contact} onChange={e => setContact(e.target.value)} placeholder="e.g., John Doe" disabled={isSubmitting} />
                </div>
                 <div>
                    <Label htmlFor="supplier-location">Location</Label>
                    <Input id="supplier-location" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Johannesburg, SA" disabled={isSubmitting} />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="supplier-email">Admin Email</Label>
                    <Input id="supplier-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="e.g., admin@tactical.co.za" disabled={isSubmitting} />
                </div>
                 <div>
                    <Label htmlFor="supplier-vat">VAT Number (Optional)</Label>
                    <Input id="supplier-vat" value={vat} onChange={e => setVat(e.target.value)} placeholder="e.g., 4123456789" disabled={isSubmitting} />
                </div>
            </div>
             <div>
                <Label htmlFor="supplier-website">Website URL (Optional)</Label>
                <Input id="supplier-website" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="https://example.com" disabled={isSubmitting} />
            </div>
             <div>
                <Label htmlFor="supplier-notes">Notes (Optional)</Label>
                <Textarea id="supplier-notes" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g., Main contact for rifle parts" disabled={isSubmitting} />
            </div>
            <div>
                <Label htmlFor="supplier-logo-upload">Company Logo</Label>
                <Input id="supplier-logo-upload" type="file" onChange={e => setLogoFile(e.target.files?.[0] || null)} accept="image/*" disabled={isSubmitting} />
                {logoUrl && !logoFile && <Image src={logoUrl} alt="logo" width={64} height={64} className="mt-2 rounded-md" />}
            </div>
            <DialogFooter>
                 <DialogClose asChild>
                    <Button type="button" variant="secondary" disabled={isSubmitting}>Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isSubmitting || !name}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : supplier ? <Edit/> : <PlusCircle />}
                    {isSubmitting ? "Saving..." : supplier ? "Save Changes" : "Add Company"}
                </Button>
            </DialogFooter>
        </form>
    );
};


export function ManageSuppliers({ suppliers, onAdd, onUpdate, onDelete }: ManageSuppliersProps) {
    const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
    const [selectedSupplier, setSelectedSupplier] = React.useState<Supplier | null>(null);

    const handleAdd = async (data: Partial<Omit<Supplier, 'id'>>) => {
        await onAdd(data as Omit<Supplier, 'id'>);
        setIsAddDialogOpen(false);
    };
    
    const handleUpdate = async (data: Partial<Omit<Supplier, 'id'>>) => {
        if (selectedSupplier) {
            await onUpdate(selectedSupplier.id, data);
        }
        setIsEditDialogOpen(false);
        setSelectedSupplier(null);
    };

    const openEditDialog = (supplier: Supplier) => {
        setSelectedSupplier(supplier);
        setIsEditDialogOpen(true);
    };


  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Event Hoster Companies</CardTitle>
        <CardDescription>
          Create and manage individual event hoster companies.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-end mb-4">
            <Button onClick={() => setIsAddDialogOpen(true)}>
                <PlusCircle/> Add Company
            </Button>
        </div>
        <Separator className="my-4" />
        <div className="space-y-3">
            <h3 className="font-bold text-lg">Your Companies</h3>
            {suppliers.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {suppliers.map((supplier) => (
                        <Card key={supplier.id} className="flex flex-col">
                            <CardHeader className="flex-row items-start gap-4">
                                {supplier.logoUrl && (
                                    <Image 
                                        src={supplier.logoUrl}
                                        alt={supplier.name}
                                        width={64}
                                        height={64}
                                        className="rounded-md object-contain"
                                        data-ai-hint="supplier logo"
                                    />
                                )}
                                <div className="flex-1">
                                    <CardTitle className="text-lg">{supplier.name}</CardTitle>
                                    <CardDescription>{supplier.location}</CardDescription>
                                     {supplier.websiteUrl && (
                                        <a href={supplier.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1 mt-1">
                                            <LinkIcon size={14} /> Visit Website
                                        </a>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow text-sm space-y-2">
                               {supplier.contact && <p><strong className="text-muted-foreground">Contact:</strong> {supplier.contact}</p>}
                               {supplier.email && <p><strong className="text-muted-foreground">Email:</strong> {supplier.email}</p>}
                               {supplier.vat && <p><strong className="text-muted-foreground">VAT#:</strong> {supplier.vat}</p>}
                               {supplier.note && <p className="text-xs italic text-muted-foreground pt-2 border-t mt-2">{supplier.note}</p>}
                            </CardContent>
                            <CardContent className="flex justify-end gap-2 pt-0">
                                <Button variant="outline" size="sm" onClick={() => openEditDialog(supplier)}><Edit/> Edit</Button>
                                <Button variant="destructive" size="sm" onClick={() => onDelete(supplier.id)}><Trash2/> Delete</Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                    No companies added yet.
                </p>
            )}
        </div>
      </CardContent>
      
       {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Add New Company</DialogTitle>
                </DialogHeader>
                <AddEditSupplierForm onSave={handleAdd} />
            </DialogContent>
      </Dialog>
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Edit Company</DialogTitle>
                </DialogHeader>
                <AddEditSupplierForm supplier={selectedSupplier} onSave={handleUpdate} />
            </DialogContent>
      </Dialog>
    </>
  );
}
