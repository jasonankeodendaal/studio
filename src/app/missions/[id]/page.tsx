

"use client";

import * as React from "react";
import Image from "next/image";
import { useParams, useRouter } from 'next/navigation';
import type { Mission, Player, RegisteredPlayer, Voucher } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Calendar, MapPin, User, Tag, Shield, Gem, MinusCircle, UserPlus, CheckCircle, Axe, Calculator, Ticket, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getMissions, getPlayers, registerPlayer as registerPlayerService, validateVoucher, getYocoKeys } from "@/services/localDataService";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: React.ReactNode }) => (
    <div className="flex items-start gap-4">
        <Icon className="h-5 w-5 text-primary mt-1" />
        <div>
            <p className="font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">{value}</p>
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


export default function MissionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const missionId = params.id as string;
    const { toast } = useToast();

    const [missions, setMissions] = React.useState<Mission[]>([]);
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [dataLoaded, setDataLoaded] = React.useState(false);
    const [loggedInPlayerId, setLoggedInPlayerId] = React.useState<string | null>(null);
    const [selectedRentals, setSelectedRentals] = React.useState<Set<string>>(new Set());
    const [isRegistering, setIsRegistering] = React.useState(false);
    const [isPaying, setIsPaying] = React.useState(false);
    const [voucherCode, setVoucherCode] = React.useState("");
    const [appliedVoucher, setAppliedVoucher] = React.useState<Voucher | null>(null);
    const [voucherError, setVoucherError] = React.useState<string | null>(null);
    const [yocoConfig, setYocoConfig] = React.useState<{ mode?: 'test' | 'live' }>({});
    
    const mission = React.useMemo(() => missions.find(m => m.id === missionId), [missions, missionId]);
    
    const baseFee = React.useMemo(() => {
        if (!mission) return 0;
        let fee = mission.gameFee;
        selectedRentals.forEach(itemId => {
            const rental = mission.availableRentals.find(r => r.itemId === itemId);
            if (rental) fee += rental.price;
        });
        return fee;
    }, [mission, selectedRentals]);

    const discountAmount = React.useMemo(() => {
        if (!appliedVoucher || baseFee === 0) return 0;
        if (appliedVoucher.discountType === 'fixed') {
            return Math.min(appliedVoucher.discountValue, baseFee);
        }
        if (appliedVoucher.discountType === 'percentage') {
             // For loyalty vouchers, only discount the game fee
            if (appliedVoucher.code.includes('-LOYALTY')) {
                return (mission?.gameFee || 0) * (appliedVoucher.discountValue / 100);
            }
            return baseFee * (appliedVoucher.discountValue / 100);
        }
        return 0;
    }, [appliedVoucher, baseFee, mission?.gameFee]);

    const totalFee = React.useMemo(() => baseFee - discountAmount, [baseFee, discountAmount]);


    React.useEffect(() => {
        const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
        if (storedPlayerId) {
            setLoggedInPlayerId(storedPlayerId);
        } else {
            router.push('/');
        }
    }, [router]);
    
    React.useEffect(() => {
        if (loggedInPlayerId) {
            Promise.all([getMissions(), getPlayers(), getYocoKeys()]).then(([missionData, playerData, yocoData]) => {
                setMissions(missionData);
                setPlayers(playerData);
                setYocoConfig(yocoData);
                setDataLoaded(true);
            });
        }
    }, [loggedInPlayerId]);


    React.useEffect(() => {
        if (dataLoaded && !mission) {
            toast({ variant: "destructive", title: "Mission not found" });
            router.push('/missions');
        }
    }, [mission, dataLoaded, router, toast]);

    const handleRentalToggle = (itemId: string) => {
        setSelectedRentals(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            } else {
                newSet.add(itemId);
            }
            return newSet;
        });
    };

    const handleApplyVoucher = async () => {
        if (!voucherCode.trim()) return;
        setVoucherError(null);
        setAppliedVoucher(null);

        const result = await validateVoucher(voucherCode.trim(), loggedInPlayerId ?? undefined);
        if (result.isValid && result.voucher) {
            setAppliedVoucher(result.voucher);
            toast({ title: "Voucher Applied!", description: `You've received a discount.` });
        } else {
            setVoucherError(result.error || "Invalid voucher code.");
        }
    };

    const performRegistration = async (paymentMethod: 'Unspecified' | 'Card', paymentStatus: 'Unpaid' | 'Paid') => {
        if (!loggedInPlayerId || !mission) return;

        try {
            const rentals = mission.availableRentals
                .filter(r => selectedRentals.has(r.itemId))
                .map(r => ({ itemId: r.itemId, name: r.name, price: r.price }));

            const newRegistration: RegisteredPlayer = { 
                id: loggedInPlayerId, 
                rentals,
                paymentStatus,
                paymentMethod,
                totalFee: totalFee,
                team: "Unassigned"
            };

            await registerPlayerService(missionId, newRegistration, appliedVoucher?.code);
            
            toast({
                title: "Registration Successful!",
                description: `You are now registered for ${mission.name}. Payment status: ${paymentStatus}.`,
            });
            // Manually update state to show immediate feedback
            setMissions(prevMissions => prevMissions.map(m => 
                m.id === missionId 
                ? { ...m, registeredPlayers: [...m.registeredPlayers, newRegistration] }
                : m
            ));
        } catch (error) {
            toast({ variant: "destructive", title: "Registration Failed", description: "This might be due to low stock on a rental item." });
        }
    }


    const handleRegister = async () => {
        if (isPlayerRegistered) return;
        setIsRegistering(true);
        await performRegistration('Unspecified', 'Unpaid');
        setIsRegistering(false);
    }
    
    const handlePayWithYoco = async () => {
        if (isPlayerRegistered) return;
        setIsPaying(true);

        if (yocoConfig.mode === 'test') {
            // Simulate test payment
            toast({ title: "Connecting to Yoco Test...", description: "Simulating payment flow." });
            await new Promise(resolve => setTimeout(resolve, 3000));
            await performRegistration('Card', 'Paid');
        } else {
            // Placeholder for live payment logic
            toast({ title: "Live payments coming soon!", description: "Yoco integration is not yet live." });
        }
        
        setIsPaying(false);
    }


    if (!dataLoaded || !mission || !loggedInPlayerId) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading mission data...</p>
            </div>
        );
    }

    const isPlayerRegistered = mission.registeredPlayers.some(p => p.id === loggedInPlayerId);
    const hasRentals = mission.availableRentals && mission.availableRentals.length > 0;
    const registeredPlayerDetails = mission.registeredPlayers.map(rp => players.find(p => p.id === rp.id)).filter((p): p is Player => !!p);


    return (
        <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
            <Button variant="outline" size="sm" onClick={() => router.push('/missions')} className="mb-6">
                <ArrowLeft />
                Back to Missions
            </Button>
            
            {mission.imageUrl && (
                <div className="relative w-full h-64 md:h-96 rounded-lg overflow-hidden mb-8 shadow-lg">
                    <Image
                        src={mission.imageUrl}
                        alt={mission.name}
                        fill
                        className="object-cover"
                        data-ai-hint="airsoft battle"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                </div>
            )}
            
            <header className="mb-8 text-center">
                 <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-wider">
                    {mission.name}
                </h1>
                <p className="text-muted-foreground text-lg mt-2">Mission Dossier</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-destructive">Mission Briefing</CardTitle>
                        </CardHeader>
                        <CardContent className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
                            {mission.details}
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-destructive">Registered Players ({registeredPlayerDetails.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                           {registeredPlayerDetails.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {registeredPlayerDetails.map(player => player && (
                                    <div key={player.id} className="flex flex-col items-center gap-2">
                                        <Avatar>
                                            <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
                                            <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span className="text-sm font-medium">{player.codename}</span>
                                    </div>
                                ))}
                            </div>
                           ) : (
                            <p className="text-muted-foreground text-center py-4">No players registered yet. Be the first!</p>
                           )}
                        </CardContent>
                    </Card>
                </div>
                {/* Right Column: Info & Actions */}
                <div className="lg:col-span-1 space-y-8">
                     <Card className="sticky top-8">
                        <CardHeader>
                            <CardTitle>Operation Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <InfoItem icon={MapPin} label="Location" value={mission.location} />
                            <InfoItem icon={Calendar} label="Date" value={new Date(mission.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })} />
                            <InfoItem icon={User} label="Event Host" value={mission.commander} />
                            <InfoItem icon={Tag} label="Mission Type" value={mission.missionType} />
                            <InfoItem icon={Shield} label="Mission Theme" value={mission.theme} />
                            <InfoItem icon={Gem} label="Game Fee" value={`R${mission.gameFee}`} />
                            <InfoItem icon={MinusCircle} label="Death Penalty" value={`${mission.deathPenalty} XP`} />
                        </CardContent>

                         {mission.gear && mission.gear.length > 0 && (
                            <>
                                <Separator />
                                <CardContent>
                                    <InfoItem
                                        icon={Axe}
                                        label="Required Gear"
                                        value={
                                            <ul className="list-disc pl-5">
                                                {mission.gear.map((item, index) => <li key={index}>{item}</li>)}
                                            </ul>
                                        }
                                    />
                                </CardContent>
                            </>
                        )}
                    </Card>

                    <Card>
                        <CardHeader>
                             <CardTitle>Register & Pay</CardTitle>
                             <CardDescription>Select rentals and complete your registration.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             {hasRentals && !isPlayerRegistered && (
                                <div className="space-y-2">
                                    <h4 className="font-semibold mb-2">Gear Rentals</h4>
                                    {mission.availableRentals.map(item => (
                                        <div key={item.itemId} className="flex items-center justify-between p-2 rounded-md border">
                                            <Label htmlFor={item.itemId} className="flex-grow">{item.name} (+R{item.price})</Label>
                                            <Checkbox id={item.itemId} onCheckedChange={() => handleRentalToggle(item.itemId)} />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!isPlayerRegistered && (
                                 <div className="space-y-2 pt-2 border-t">
                                    <Label htmlFor="voucher-code" className="font-semibold">Have a voucher?</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="voucher-code"
                                            placeholder="Enter code"
                                            value={voucherCode}
                                            onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                            disabled={!!appliedVoucher}
                                        />
                                        <Button onClick={handleApplyVoucher} disabled={!voucherCode || !!appliedVoucher}>Apply</Button>
                                    </div>
                                    {voucherError && <p className="text-sm text-destructive">{voucherError}</p>}
                                    {appliedVoucher && (
                                         <Alert variant="default" className="bg-primary/10 border-primary/30">
                                            <Ticket className="h-4 w-4" />
                                            <AlertTitle>Voucher Applied!</AlertTitle>
                                            <AlertDescription>
                                                Code <span className="font-bold">{appliedVoucher.code}</span> applied for a {appliedVoucher.discountType === 'fixed' ? `R${appliedVoucher.discountValue}` : `${appliedVoucher.discountValue}%`} discount.
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                </div>
                            )}

                             <div className="flex justify-between items-center bg-muted p-3 rounded-md">
                                <div className="flex items-center gap-2 font-bold">
                                    <Calculator className="h-4 w-4" />
                                    Total Fee:
                                </div>
                                <div className="text-xl font-headline text-primary">R{totalFee.toFixed(2)}</div>
                            </div>
                            {discountAmount > 0 && (
                                 <p className="text-xs text-muted-foreground text-right -mt-2">
                                    (Base: R{baseFee.toFixed(2)}, Discount: -R{discountAmount.toFixed(2)})
                                </p>
                            )}
                        
                            {isPlayerRegistered ? (
                                <Button className="w-full" disabled>
                                    <CheckCircle />
                                    You are Registered
                                </Button>
                            ) : (
                                <div className="space-y-2">
                                    <Button className="w-full" onClick={handleRegister} disabled={isRegistering || isPaying}>
                                        {isRegistering ? <Loader2 className="animate-spin" /> : <UserPlus />}
                                        {isRegistering ? 'Registering...' : 'Confirm & Pay on Arrival'}
                                    </Button>
                                    <Button variant="secondary" className="w-full" onClick={handlePayWithYoco} disabled={isPaying || isRegistering}>
                                        {isPaying ? <Loader2 className="animate-spin" /> : <CreditCard />}
                                        Pay Now with Yoco
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
