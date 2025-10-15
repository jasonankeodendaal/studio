
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Mission } from "@/lib/types";
import { Calendar, MapPin, User, Tag, Shield, Gem, MinusCircle, Axe } from "lucide-react";

type MissionInfoCardProps = {
    mission: Mission;
};

const InfoItem = ({ icon: Icon, label, value, children }: { icon: React.ElementType, label: string, value?: React.ReactNode, children?: React.ReactNode }) => (
    <div className="flex items-start gap-4">
        <Icon className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
        <div>
            <div className="font-semibold text-foreground">{label}</div>
            {value && <div className="text-sm text-muted-foreground">{value}</div>}
            {children && <div className="text-sm text-muted-foreground">{children}</div>}
        </div>
    </div>
);

const RentalItem = ({ name, price }: { name: string, price: number }) => {
    return (
        <div className="flex items-center justify-between text-sm">
            <p className="text-muted-foreground">{name}</p>
            <p className="font-mono text-foreground">R{price || '0'}</p>
        </div>
    )
};

export function MissionInfoCard({ mission }: MissionInfoCardProps) {
  const hasRentals = mission.availableRentals && mission.availableRentals.length > 0;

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

            {mission.gear && mission.gear.length > 0 && (
                <>
                    <Separator />
                    <CardContent className="p-0">
                        <InfoItem icon={Axe} label="Required Gear">
                             <ul className="list-disc pl-5 mt-1">
                                {mission.gear.map((item, index) => <li key={index}>{item}</li>)}
                            </ul>
                        </InfoItem>
                    </CardContent>
                </>
            )}

            {hasRentals && (
                 <div>
                    <Separator />
                    <h4 className="font-semibold mb-2 pt-6">Gear Rentals</h4>
                    <div className="space-y-2">
                        {mission.availableRentals.map(item => (
                            <RentalItem key={item.itemId} name={item.name} price={item.price} />
                        ))}
                    </div>
                </div>
            )}
        </CardContent>
    </Card>
  );
}

    