
import type { LucideIcon } from "lucide-react";
import type { RegisteredPlayer } from "@/components/admin/mission/registered-players";

export type Mission = {
  id: string;
  name: string;
  theme: string;
  location: string;
  date: string;
  missionType: string;
  gear: string; 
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
    playerCode: string;
    rank: string;
    xp: number;
    missionsCompleted: string[];
    avatar: string;
    status?: 'active' | 'suspended';
};

export type Rank = {
  name: string;
  xp: number;
  icon: LucideIcon;
};

// We keep this here because it is imported by other components
// but the data now comes from mock-data.ts
export const ranks: Rank[] = [];
