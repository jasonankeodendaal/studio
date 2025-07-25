
import type { InventoryItem } from './types';

export const inventory: Omit<InventoryItem, 'id'>[] = [
    {
        category: "Weapons",
        name: "CM16 Raider AEG",
        quantity_total: 10,
        quantity_available: 6,
        quantity_checked_out: 2,
        quantity_damaged: 2,
        rental: true,
        costPrice: 3500,
        rentalPrice: 200,
        salePrice: 4000,
        condition: "Good",
        status: "Available",
        notes: "Last serviced June 2025. Stock #2 has a wobbly handguard.",
        serial_number: "CM16-0102",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    },
    {
        category: "Protective Gear",
        name: "Valken MI-7 Goggles",
        quantity_total: 20,
        quantity_available: 15,
        quantity_checked_out: 5,
        quantity_damaged: 0,
        rental: true,
        costPrice: 450,
        rentalPrice: 80,
        salePrice: 550,
        condition: "New",
        status: "Available",
        notes: "New shipment received.",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    },
    {
        category: "Consumables",
        name: "0.25g Bio BBs (Bag)",
        quantity_total: 50,
        quantity_available: 30,
        quantity_checked_out: 0, // Consumables are not "checked out" in the same way
        quantity_damaged: 0,
        rental: false, // This is sold, not rented
        costPrice: 80,
        salePrice: 150, // Correctly use salePrice for items that are sold
        rentalPrice: 0, // Not for rent
        condition: "New",
        status: "Available",
        notes: "Reorder when stock hits 10 bags.",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    },
    {
        category: "Accessories",
        name: "Baofeng UV-5R Radio",
        quantity_total: 8,
        quantity_available: 7,
        quantity_checked_out: 0,
        quantity_damaged: 1,
        rental: true,
        costPrice: 600,
        rentalPrice: 100,
        salePrice: 750,
        condition: "Fair",
        status: "Maintenance",
        notes: "Radio #5 has a broken antenna, needs repair.",
        serial_number: "BF-UV5R-007",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: true
    },
    {
        category: "Protective Gear",
        name: "Tactical Vest",
        quantity_total: 15,
        quantity_available: 15,
        quantity_checked_out: 0,
        quantity_damaged: 0,
        rental: true,
        costPrice: 800,
        rentalPrice: 120,
        salePrice: 1000,
        condition: "New",
        status: "Available",
        notes: "Standard black tactical vests.",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    },
    {
        category: "Uniforms & Clothing",
        name: "Tactical Gloves (Pair)",
        quantity_total: 25,
        quantity_available: 25,
        quantity_checked_out: 0,
        quantity_damaged: 0,
        rental: true,
        costPrice: 250,
        rentalPrice: 50,
        salePrice: 300,
        condition: "New",
        status: "Available",
        notes: "Assorted sizes.",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    }
];
