
"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import type { Rank } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Building, Save, Tag, Rss } from "lucide-react";
import { updateSettings, updateRank } from "@/services/localDataService";
import { RankIcon } from "@/components/rank-icon";

type SettingsClientPageProps = {
    settings: { [key: string]: any };
    ranks: Rank[];
};

export default function SettingsClientPage({ settings: initialSettings, ranks: initialRanks }: SettingsClientPageProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [settings, setSettings] = React.useState(initialSettings);
    const [ranks, setRanks] = React.useState(initialRanks);
    const [isSaving, setIsSaving] = React.useState(false);

    const Section = ({ title, description, children, actions }: { title: string, description: string, children: React.ReactNode, actions?: React.ReactNode }) => (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-destructive">{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                    {actions}
                </div>
            </CardHeader>
            <CardContent>
                {children}
            </CardContent>
        </Card>
    );

    const handleSettingsChange = (key: string, value: any) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const handleRankChange = (rankId: string, field: 'name' | 'xp', value: string | number) => {
        setRanks(prev => prev.map(r => r.id === rankId ? { ...r, [field]: value } : r));
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            await updateSettings(settings);
            
            for (const rank of ranks) {
                await updateRank(rank.id!, { name: rank.name, xp: rank.xp });
            }

            toast({ title: "Settings Saved", description: "Your changes have been successfully saved." });
            router.refresh();
        } catch (error) {
            console.error("Failed to save settings:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to save settings." });
        } finally {
            setIsSaving(false);
        }
    };


    return (
      <div className="relative flex min-h-screen flex-col bg-background text-foreground">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-30"
          style={{ backgroundImage: "url('https://iili.io/FVlDXn9.png')" }}
          data-ai-hint="camo background"
        />
        <div className="absolute inset-0 bg-black/70" />

        <main className="relative p-4 md:p-8 space-y-8 mb-16 md:mb-0">
            <header className="flex items-center justify-between">
                <div>
                    <Button variant="outline" size="sm" onClick={() => router.push('/admin')}>
                        <ArrowLeft />
                        Back to Dashboard
                    </Button>
                    <h1 className="font-headline text-3xl font-bold tracking-wider text-white mt-4">
                        Application Settings
                    </h1>
                    <p className="text-muted-foreground">Manage global branding, defaults, and game systems.</p>
                </div>
                <Button onClick={handleSaveChanges} disabled={isSaving}>
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? "Saving..." : "Save All Changes"}
                </Button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Company & Defaults */}
                <div className="lg:col-span-1 space-y-8">
                    <Section title="Company Details" description="Manage your organization's brand.">
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="companyName">Company Name</Label>
                                <Input id="companyName" value={settings.companyName || ''} onChange={(e) => handleSettingsChange('companyName', e.target.value)} />
                            </div>
                            <div>
                                <Label htmlFor="companySlogan">Slogan / Tagline</Label>
                                <Input id="companySlogan" value={settings.companySlogan || ''} onChange={(e) => handleSettingsChange('companySlogan', e.target.value)} />
                            </div>
                             <div>
                                <Label htmlFor="logoUpload">Company Logo</Label>
                                <Input id="logoUpload" type="file" disabled />
                                <p className="text-xs text-muted-foreground mt-1">Logo upload coming soon.</p>
                            </div>
                        </div>
                    </Section>

                     <Section title="Default Values" description="Set default values for new missions.">
                        <div className="space-y-4">
                             <div>
                                <Label htmlFor="defaultCommander">Default Event Host</Label>
                                <Input id="defaultCommander" value={settings.defaultCommander || ''} onChange={(e) => handleSettingsChange('defaultCommander', e.target.value)} />
                            </div>
                             <div>
                                <Label htmlFor="defaultGameFee">Default Game Fee (R)</Label>
                                <Input id="defaultGameFee" type="number" value={settings.defaultGameFee || 0} onChange={(e) => handleSettingsChange('defaultGameFee', Number(e.target.value))} />
                            </div>
                             <div>
                                <Label htmlFor="defaultDeathPenalty">Default Death Penalty (XP)</Label>
                                <Input id="defaultDeathPenalty" type="number" value={settings.defaultDeathPenalty || 0} onChange={(e) => handleSettingsChange('defaultDeathPenalty', Number(e.target.value))} />
                            </div>
                        </div>
                    </Section>
                </div>

                {/* Right Column: Rank System */}
                <div className="lg:col-span-2">
                     <Section title="Rank System" description="Edit rank names and the XP required to achieve them.">
                        <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-4">
                            {ranks.map(rank => (
                                <div key={rank.id} className="grid grid-cols-12 items-center gap-4 p-2 border rounded-md bg-muted/30">
                                    <div className="col-span-2">
                                        <RankIcon rankName={rank.name} className="w-16 h-16" />
                                    </div>
                                    <div className="col-span-6">
                                        <Input
                                            value={rank.name}
                                            onChange={(e) => handleRankChange(rank.id!, 'name', e.target.value)}
                                            className="font-bold"
                                        />
                                    </div>
                                    <div className="col-span-4">
                                         <Label className="text-xs">XP Required</Label>
                                         <Input
                                            type="number"
                                            value={rank.xp}
                                            onChange={(e) => handleRankChange(rank.id!, 'xp', Number(e.target.value))}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Section>
                </div>
            </div>
        </main>
      </div>
  );
}
