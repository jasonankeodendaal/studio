

import type { LucideIcon } from "lucide-react";
import type { FunctionComponent, SVGProps } from "react";

export type RegisteredPlayer = {
    id: string;
    rentals: {
        guns: boolean;
        vests: boolean;
        gloves: boolean;
        bbBullets: boolean;
    };
    paymentStatus: 'Paid' | 'Unpaid';
    paymentMethod: 'Cash' | 'Card' | 'EFT' | 'Unspecified';
    totalFee: number;
};

export type Mission = {
  id: string;
  name: string;
  theme: string;
  location: string;
  date: string;
  missionType: string;
  gear: string[]; 
  gearRentals: {
    guns: { available: boolean, price?: number };
    vests: { available: boolean, price?: number };
    gloves: { available: boolean, price?: number };
    bbBullets: { available: boolean, price?: number };
  };
  gameFee: number;
  deathPenalty: number;
  imageUrl?: string;
  details: string;
  commander: string;
  status: 'Upcoming' | 'Active' | 'Completed';
  registeredPlayers: RegisteredPlayer[];
};

export type Player = {
    id: string;
    codename: string;
    fullName: string;
    email: string;
    phone: string;
    age: number;
    playerCode: string;
    rank: string;
    xp: number;
    missionsCompleted: string[];
    avatar: string;
    status: 'active' | 'suspended';
    location?: string;
    bio?: string;
    pin?: string;
};

export type Rank = {
  name: string;
  xp: number;
  icon: FunctionComponent<SVGProps<SVGSVGElement>>;
};

export type RequiredGearItem = {
    id: string;
    label: string;
    videoUrl?: string;
};

export type Broadcast = {
    id: string;
    message: string;
    timestamp: string;
};

export const InventoryCategories = [
    "Weapons", "Magazines", "Protective Gear", "Uniforms & Clothing",
    "Consumables", "Accessories", "Tools & Maintenance"
] as const;

export type InventoryCategory = typeof InventoryCategories[number];

export const ItemConditions = ["New", "Good", "Fair", "Poor", "Damaged", "Maintenance"] as const;
export type ItemCondition = typeof ItemConditions[number];

export type InventoryItem = {
    id: string;
    category: InventoryCategory;
    name: string;
    quantity_total: number;
    rental: boolean;
    condition: ItemCondition;
    notes?: string;
    serial_number?: string;
    image_url?: string;
    // Calculated fields
    quantity_available: number;
    quantity_checked_out: number;
    quantity_damaged: number;
    status: 'Available' | 'In Use' | 'Maintenance' | 'Damaged';
    low_stock: boolean;
};
