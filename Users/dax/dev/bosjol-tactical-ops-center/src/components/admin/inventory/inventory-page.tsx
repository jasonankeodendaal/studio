
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { InventoryItem, Supplier } from "@/lib/types";
import { PlusCircle, Edit, Trash2, Truck } from "lucide-react";
import { AddInventoryItemDialog } from "./add-inventory-item-dialog";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { addInventoryItem, updateInventoryItem } from "@/services/localDataService";

type InventoryPageProps = {
  inventoryItems: InventoryItem[];
  suppliers: Supplier[];
  onAddItem: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
  onUpdateItem: (itemId: string, itemData: Partial<InventoryItem>) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
};

const getStatusVariant = (status: InventoryItem['status']) => {
    switch (status) {
        case 'Available': return 'default';
        case 'In Use': return 'secondary';
        case 'Maintenance':
        case 'Damaged': return 'destructive';
        default: return 'outline';
    }
}

const InventoryCard = ({ item, onEdit, onDelete }: { item: InventoryItem, onEdit: (item: InventoryItem) => void, onDelete: (itemId: string) => void }) => {
    return (
        <Card className="flex flex-col bg-card/80 backdrop-blur-sm hover:border-primary transition-all overflow-hidden group">
            <CardHeader className="p-4 flex-row gap-4 items-start">
                 <div className="relative h-24 w-24 flex-shrink-0">
                    <Image
                        src={item.image_url || 'https://placehold.co/100x100.png'}
                        alt={item.name}
                        fill
                        className="rounded-md object-cover"
                        data-ai-hint="inventory item"
                    />
                </div>
                <div className="flex-grow">
                    <CardTitle className="text-base font-bold">{item.name}</CardTitle>
                    <CardDescription className="text-xs">{item.category}</CardDescription>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                        <Badge variant="outline">{item.condition}</Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 flex-grow text-sm space-y-2">
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Available:</span>
                    <span className="font-mono">{item.quantity_available} / {item.quantity_total}</span>
                 </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Cost Price:</span>
                    <span className="font-mono">R{item.costPrice}</span>
                 </div>
                 {(item.rental && item.rentalPrice) && (
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Rental Price:</span>
                        <span className="font-mono">R{item.rentalPrice}</span>
                    </div>
                 )}
                 {(item.salePrice && item.salePrice > 0) && (
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Sale Price:</span>
                        <span className="font-mono">R{item.salePrice}</span>
                    </div>
                 )}
                 {item.supplierName && (
                    <div className="flex justify-between items-center text-xs pt-2 border-t mt-2">
                        <span className="text-muted-foreground flex items-center gap-1"><Truck className="h-3 w-3" /> Supplier:</span>
                        <span className="font-medium">{item.supplierName}</span>
                    </div>
                 )}
            </CardContent>
            <CardFooter className="p-2 bg-muted/30">
                 <div className="flex w-full justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => onEdit(item)}><Edit className="mr-2" /> Edit</Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm"><Trash2 className="mr-2"/> Delete</Button>
                        </AlertDialogTrigger>
                         <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the item from your inventory.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => onDelete(item.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                 </div>
            </CardFooter>
        </Card>
    )
}

export function InventoryPage({ inventoryItems, suppliers, onAddItem: onAddItemProp, onUpdateItem: onUpdateItemProp, onDeleteItem }: InventoryPageProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<InventoryItem | null>(null);
  const [filter, setFilter] = React.useState("");
  const { toast } = useToast();

  const handleAddItem = async (newItem: Partial<Omit<InventoryItem, 'id'>>) => {
      await onAddItemProp(newItem as Omit<InventoryItem, 'id'>);
      setIsAddDialogOpen(false);
  };

  const handleEditClick = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsEditDialogOpen(true);
  };
  
  const handleUpdate = async (updatedItemData: Partial<Omit<InventoryItem, 'id'>>) => {
    if (selectedItem) {
        await onUpdateItemProp(selectedItem.id, updatedItemData);
    }
    setIsEditDialogOpen(false);
    setSelectedItem(null);
  };

  const filteredItems = React.useMemo(() => {
    return inventoryItems.filter(item => item.name.toLowerCase().includes(filter.toLowerCase()));
  }, [inventoryItems, filter]);

  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div>
            <h2 className="font-headline text-3xl font-bold tracking-wider text-white">Inventory Management</h2>
            <p className="text-muted-foreground">Track and manage all organizational assets.</p>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto mt-4 md:mt-0">
            <Input 
              placeholder="Filter by item name..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="max-w-sm"
            />
            <Button onClick={() => { setSelectedItem(null); setIsAddDialogOpen(true); }}>
              <PlusCircle className="mr-2" />
              Add Item
            </Button>
          </div>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map(item => (
            <InventoryCard 
              key={item.id} 
              item={item} 
              onEdit={handleEditClick}
              onDelete={onDeleteItem}
            />
          ))}
        </div>
        {filteredItems.length === 0 && (
          <p className="text-center text-muted-foreground py-16">No items match your filter.</p>
        )}
       </div>
       <AddInventoryItemDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddItem={handleAddItem}
        suppliers={suppliers}
      />
       {selectedItem && (
        <AddInventoryItemDialog
          isOpen={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onAddItem={handleUpdate}
          item={selectedItem}
          suppliers={suppliers}
        />
      )}
    </>
  );
}
