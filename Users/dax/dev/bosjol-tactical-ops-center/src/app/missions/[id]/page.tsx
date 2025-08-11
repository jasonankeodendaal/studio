
"use client";

import * as React from "react";
import Image from "next/image";
import { useParams, useRouter } from 'next/navigation';
import useSWR from 'swr';
import type { Mission, Player, RegisteredPlayer, Voucher } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Calendar, MapPin, User, Tag, Shield, Gem, MinusCircle, UserPlus, CheckCircle, Axe, Calculator, Ticket, CreditCard, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getMissionById, getPlayers, registerPlayer as registerPlayerService, validateVoucher, getYocoKeys } from "@/services/localDataService";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { EftPaymentDialog } from "@/components/missions/eft-payment-dialog";
import { MissionInfoCard } from "@/components/admin/mission/mission-info-card";


const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: React.ReactNode }) => (
    <div className="flex items-start gap-4">
        <Icon className="h-5 w-5 text-primary mt-1" />
        <div>
            <p className="font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">{value}</p>
        </div>
    </div>
);

const fetcher = async ([missionId, loggedInPlayerId]: [string, string]) => {
  if (!missionId || !loggedInPlayerId) return null;
  const [missionData, playersData, yocoData] = await Promise.all([
    getMissionById(missionId),
    getPlayers(),
    getYocoKeys()
  ]);
  return { mission: missionData, players: playersData, yocoConfig: yocoData };
};

export default function MissionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const missionId = params.id as string;
    const { toast } = useToast();
    const [loggedInPlayerId, setLoggedInPlayerId] = React.useState<string | null>(null);
    const [selectedRentals, setSelectedRentals] = React.useState<Set<string>>(new Set());
    const [isRegistering, setIsRegistering] = React.useState(false);
    const [isPaying, setIsPaying] = React.useState(false);
    const [voucherCode, setVoucherCode] = React.useState("");
    const [appliedVoucher, setAppliedVoucher] = React.useState<Voucher | null>(null);
    const [voucherError, setVoucherError] = React.useState<string | null>(null);
    const [isEftDialogOpen, setIsEftDialogOpen] = React.useState(false);
    const [eftPopFile, setEftPopFile] = React.useState<File | null>(null);
    
    React.useEffect(() => {
        const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
        if (storedPlayerId) {
            setLoggedInPlayerId(storedPlayerId);
        } else {
            router.push('/');
        }
    }, [router]);

    const { data, error, mutate } = useSWR(
        missionId && loggedInPlayerId ? [missionId, loggedInPlayerId] : null,
        fetcher,
        { refreshInterval: 5000 }
    );
    
    const mission = data?.mission;
    const players = data?.players || [];
    const yocoConfig = data?.yocoConfig || {};
    const settings = data?.settings || {};

    React.useEffect(() => {
        if (data && !mission) {
            toast({ variant: "destructive", title: "Mission not found" });
            router.push('/missions');
        }
    }, [mission, data, router, toast]);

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
             if (appliedVoucher.code.includes('-LOYALTY')) {
                return (mission?.gameFee || 0) * (appliedVoucher.discountValue / 100);
            }
            return baseFee * (appliedVoucher.discountValue / 100);
        }
        return 0;
    }, [appliedVoucher, baseFee, mission?.gameFee]);

    const totalFee = React.useMemo(() => baseFee - discountAmount, [baseFee, discountAmount]);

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

    const performRegistration = async (paymentMethod: 'Unspecified' | 'Card' | 'EFT', paymentStatus: 'Unpaid' | 'Paid', popUrl?: string) => {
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
                team: "Unassigned",
                popUrl
            };

            await registerPlayerService(missionId, newRegistration, appliedVoucher?.code);
            
            toast({
                title: "Registration Successful!",
                description: `You are now registered for ${mission.name}. Payment status: ${paymentStatus}.`,
            });
            mutate(); // Re-fetch data to update the UI
        } catch (error: any) {
            toast({ variant: "destructive", title: "Registration Failed", description: error.message || "This might be due to low stock on a rental item." });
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
            toast({ title: "Connecting to Yoco Test...", description: "Simulating payment flow." });
            await new Promise(resolve => setTimeout(resolve, 3000));
            await performRegistration('Card', 'Paid');
        } else {
            toast({ title: "Live payments coming soon!", description: "Yoco integration is not yet live." });
        }
        
        setIsPaying(false);
    }

    const handleEftSubmit = async (popFile: File) => {
        if (isPlayerRegistered) return;
        setIsPaying(true);
        try {
            const popUrl = await fileToDataUri(popFile);
            await performRegistration('EFT', 'Unpaid', popUrl); // Mark as unpaid until admin confirms
        } catch(error) {
            toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not upload proof of payment.' });
        } finally {
            setIsPaying(false);
        }
    };


    if (!data || !mission || !loggedInPlayerId) {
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
                {/* Main Content Column */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Operation Details (Visible on Mobile, Hidden on LG+) */}
                    <div className="lg:hidden">
                        <MissionInfoCard mission={mission} />
                    </div>
                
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
                                        <Button type="button" onClick={handleApplyVoucher} disabled={!voucherCode || !!appliedVoucher}>Apply</Button>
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
                                    <Button variant="outline" className="w-full" onClick={() => setIsEftDialogOpen(true)} disabled={isPaying || isRegistering}>
                                        <Upload className="mr-2 h-4 w-4" /> Pay via EFT & Upload POP
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                {/* Sidebar Column (Visible on LG+) */}
                <div className="hidden lg:block lg:col-span-1 space-y-8">
                     <div className="sticky top-8">
                        <MissionInfoCard mission={mission} />
                     </div>
                </div>
            </div>
             <EftPaymentDialog
                isOpen={isEftDialogOpen}
                onOpenChange={setIsEftDialogOpen}
                settings={settings}
                onSubmit={handleEftSubmit}
                isSubmitting={isPaying}
            />
        </div>
    )
}

