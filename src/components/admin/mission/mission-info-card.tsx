
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Mission } from "@/lib/mock-data";
import { Calendar, MapPin, User, Tag, Shield, Gem, MinusCircle } from "lucide-react";

type MissionInfoCardProps = {
    mission: Mission;
};

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: React.ReactNode }) => (
    <div className="flex items-start gap-4">
        <Icon className="h-5 w-5 text-primary mt-1" />
        <div>
            <p className="font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">{value}</p>
        </div>
    </div>
);

const RentalItem = ({ label, item }: { label: string, item: { available: boolean; price?: number } }) => {
    if (!item || !item.available) return null;
    return (
        <div className="flex items-center justify-between text-sm">
            <p className="text-muted-foreground">{label}</p>
            <p className="font-mono text-foreground">R{item.price || '0'}</p>
        </div>
    )
};

export function MissionInfoCard({ mission }: MissionInfoCardProps) {
  const hasRentals = mission.gearRentals && Object.values(mission.gearRentals).some(item => item && item.available);

  return (
    <Card className="sticky top-8">
        <CardHeader>
            <CardTitle>Operation Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            <InfoItem icon={MapPin} label="Location" value={mission.location} />
            <InfoItem icon={Calendar} label="Date" value={new Date(mission.date).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' })} />
            <InfoItem icon={User} label="Event Host" value={mission.commander} />
            <InfoItem icon={Tag} label="Mission Type" value={mission.missionType} />
            <InfoItem icon={Shield} label="Mission Theme" value={mission.theme} />
            <InfoItem icon={Gem} label="Game Fee" value={`R${mission.gameFee}`} />
            <InfoItem icon={MinusCircle} label="Death Penalty" value={`${mission.deathPenalty} XP`} />

            {hasRentals && mission.gearRentals && (
                 <div>
                    <Separator className="my-4" />
                    <h4 className="font-semibold mb-2">Gear Rentals</h4>
                    <div className="space-y-2">
                        <RentalItem label="Guns (AEGs/Pistols)" item={mission.gearRentals.guns} />
                        <RentalItem label="Vests / Plate Carriers" item={mission.gearRentals.vests} />
                        <RentalItem label="Gloves" item={mission.gearRentals.gloves} />
                        <RentalItem label="BBs / Ammunition" item={mission.gearRentals.bbBullets} />
                    </div>
                </div>
            )}
        </CardContent>
    </Card>
  );
}
