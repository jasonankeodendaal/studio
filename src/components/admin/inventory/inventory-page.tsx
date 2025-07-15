
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { InventoryItem } from "@/lib/types";
import { PlusCircle } from "lucide-react";
import { InventoryTable } from "./inventory-table";
import { AddInventoryItemDialog } from "./add-inventory-item-dialog";
import { useToast } from "@/hooks/use-toast";

type InventoryPageProps = {
  inventoryItems: InventoryItem[];
  onAddItem: (item: Omit<InventoryItem, 'id'>) => Promise<string>;
  onUpdateItem: (itemId: string, itemData: Partial<InventoryItem>) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
};

export function InventoryPage({ inventoryItems, onAddItem, onUpdateItem, onDeleteItem }: InventoryPageProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
  const { toast } = useToast();

  const handleAddItem = async (newItem: Omit<InventoryItem, 'id'>) => {
    try {
      await onAddItem(newItem);
      toast({ title: "Item Added", description: `${newItem.name} has been added to the inventory.` });
      setIsAddDialogOpen(false);
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add item." });
    }
  };

  const handleUpdateItem = async (itemId: string, itemData: Partial<InventoryItem>) => {
     try {
      await onUpdateItem(itemId, itemData);
      toast({ title: "Item Updated", description: `The item has been successfully updated.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to update item." });
    }
  };
  
  const handleDeleteItem = async (itemId: string) => {
     try {
      await onDeleteItem(itemId);
      toast({ title: "Item Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete item." });
    }
  };

  return (
    <>
      <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-destructive">Inventory Dashboard</CardTitle>
            <CardDescription>Track and manage all organizational assets.</CardDescription>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <PlusCircle className="mr-2" />
            Add New Item
          </Button>
        </CardHeader>
        <CardContent>
          <InventoryTable 
            data={inventoryItems}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
           />
        </CardContent>
      </Card>
       <AddInventoryItemDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddItem={handleAddItem}
      />
    </>
  );
}
