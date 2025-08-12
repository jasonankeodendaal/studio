

import type { LucideIcon } from "lucide-react";
import type { FunctionComponent, SVGProps } from "react";
import type { MissionLogEvent as MissionLogEventType } from "@/components/admin/mission/mission-log";

export type MissionLogEvent = MissionLogEventType;

export type RentalRecord = {
    itemId: string;
    name: string;
    price: number;
}

export type Team = 'Unassigned' | 'Alpha' | 'Bravo' | 'Floater' | 'Sit Out';

export type RegisteredPlayer = {
    id: string;
    rentals: RentalRecord[];
    paymentStatus: 'Paid' | 'Unpaid';
    paymentMethod: 'Cash' | 'Card' | 'EFT' | 'Unspecified';
    totalFee: number;
    team: Team;
    popUrl?: string; // Proof of Payment URL
};

export type Mission = {
  id: string;
  name: string;
  theme: string;
  location: string;
  date: string;
  missionType: string;
  gear: string[]; 
  // This will now be a list of inventory item IDs available for rent
  availableRentals: { itemId: string; name: string; price: number }[];
  gameFee: number;
  deathPenalty: number;
  imageUrl?: string;
  details: string;
  commander: string;
  status: 'Upcoming' | 'Active' | 'Scoring' | 'Completed';
  registeredPlayers: RegisteredPlayer[];
  isDeleted?: boolean;
};

export type EmblemShape = 'rookie' | 'veteran' | 'elite' | 'pro' | 'master' | 'grandMaster' | 'legendary' | 'mythic' | 'apex' | 'stellar';

export type BadgeStyle = {
    emblem: EmblemShape;
    palette: {
        frame: [string, string];
        plate: [string, string];
        emblem: [string, string];
        accent: string;
    };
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
    team?: Team;
    missionsAttended?: number;
    role?: 'player' | 'admin';
};

export type Rank = {
  id?: string;
  name: string;
  xp: number;
  style?: BadgeStyle;
  division?: number;
  tier?: string;
  perks?: string[];
  imageUrl?: string;
};

export type Badge = {
    id: number;
    name: string;
    description: string;
    style: BadgeStyle;
    division: number;
}


export type RequiredGearItem = {
    id: string;
    label: string;
    imageUrl?: string;
};

export type ChatMessage = {
    id: string;
    senderId: string;
    senderCodename: string;
    senderAvatar: string;
    type: 'text' | 'image' | 'audio';
    content: string; // URL for image/audio, text for text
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
    costPrice?: number; // Cost to acquire the item
    rentalPrice?: number; // Default price to rent the item per event
    salePrice?: number; // Price to sell the item
    condition: ItemCondition;
    notes?: string;
    serial_number?: string;
    image_url?: string;
    supplierId?: string;
    supplierName?: string;
    // Calculated fields
    quantity_available: number;
    quantity_checked_out: number;
    quantity_damaged: number;
    status: 'Available' | 'In Use' | 'Maintenance' | 'Damaged';
    low_stock: boolean;
};

export type GeneratedAsset = {
    id: string;
    type: 'image' | 'audio' | 'video';
    url: string;
    prompt?: string;
    timestamp: string;
    missionId?: string; // Add missionId to associate assets
};

export type Supplier = {
  id: string;
  name: string;
  location?: string;
  contact?: string;
  email?: string;
  vat?: string;
  note?: string;
  websiteUrl?: string;
  logoUrl?: string;
};

export type Sponsor = {
  id: string;
  name: string;
  logoUrl: string;
  sponsorshipDetails: string;
  gratitudeMessage: string;
};

export type Voucher = {
    id: string;
    code: string;
    discountType: 'fixed' | 'percentage';
    discountValue: number;
    expiresAt?: string; // ISO string
    createdAt: string; // ISO string
    isSingleUse: boolean;
    isUsed: boolean;
    playerId?: string; // If this voucher is for a specific player
    price?: number; // For purchasable items like raffle tickets
};

export type Broadcast = {
    id: string;
    message: string;
    timestamp: string;
};
