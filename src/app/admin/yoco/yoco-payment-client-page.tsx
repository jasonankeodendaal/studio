
"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, CreditCard, Eye, EyeOff, Loader2, Save, Settings, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { saveYocoKeys } from "@/services/localDataService";
import { AdminBackground } from "@/components/background/AdminBackground";

const yocoKeysSchema = z.object({
    public_key_test: z.string().min(1, "Test Public Key is required."),
    secret_key_test: z.string().min(1, "Test Secret Key is required."),
    public_key_live: z.string().min(1, "Live Public Key is required."),
    secret_key_live: z.string().min(1, "Live Secret Key is required."),
    mode: z.enum(["test", "live"]),
});

type YocoKeysFormValues = z.infer<typeof yocoKeysSchema>;

export default function YocoPaymentClientPage({ initialKeys }: { initialKeys: Partial<YocoKeysFormValues> }) {
    const router = useRouter();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = React.useState(false);
    const [showTestSecret, setShowTestSecret] = React.useState(false);
    const [showLiveSecret, setShowLiveSecret] = React.useState(false);

    const form = useForm<YocoKeysFormValues>({
        resolver: zodResolver(yocoKeysSchema),
        defaultValues: {
            public_key_test: initialKeys.public_key_test || "",
            secret_key_test: initialKeys.secret_key_test ? "********" : "", // Mask secret key
            public_key_live: initialKeys.public_key_live || "",
            secret_key_live: initialKeys.secret_key_live ? "********" : "", // Mask secret key
            mode: initialKeys.mode || "test",
        },
    });

    const onSubmit = async (values: YocoKeysFormValues) => {
        setIsSaving(true);
        try {
            // Only update keys if they haven't been masked
            const keysToSave = { ...values };
            if (keysToSave.secret_key_test === "********") {
                delete (keysToSave as any).secret_key_test;
            }
            if (keysToSave.secret_key_live === "********") {
                delete (keysToSave as any).secret_key_live;
            }

            await saveYocoKeys(keysToSave);
            toast({
                title: "Settings Saved",
                description: "Your Yoco payment keys have been securely updated.",
            });
             // Re-mask the fields after saving
            if (keysToSave.secret_key_test) form.setValue("secret_key_test", "********");
            if (keysToSave.secret_key_live) form.setValue("secret_key_live", "********");

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error Saving Settings",
                description: "Could not save your Yoco keys. Please try again.",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="relative flex min-h-screen flex-col bg-black text-foreground">
            <AdminBackground />
            <main className="relative z-10 p-4 md:p-8">
                 <Button variant="outline" size="sm" onClick={() => router.push('/admin?tab=finance')} className="mb-6">
                    <ArrowLeft />
                    Back to Dashboard
                </Button>
                <div className="max-w-4xl mx-auto space-y-8">
                    <header>
                        <h1 className="font-headline text-3xl font-bold tracking-wider text-white flex items-center gap-2">
                           <CreditCard/> Yoco Payment Gateway Setup
                        </h1>
                        <p className="text-muted-foreground">Securely configure your Yoco API keys for payment processing.</p>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                        <Card className="bg-card/80 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-destructive"><Settings/> API Keys</CardTitle>
                                <CardDescription>Enter your keys exactly as provided by Yoco.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                        <div className="space-y-4 p-4 border rounded-md">
                                            <h3 className="font-semibold text-primary">Test Keys</h3>
                                            <FormField
                                                control={form.control}
                                                name="public_key_test"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Public Key (Test)</FormLabel>
                                                        <FormControl><Input {...field} /></FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="secret_key_test"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Secret Key (Test)</FormLabel>
                                                        <div className="relative">
                                                            <FormControl>
                                                                <Input type={showTestSecret ? "text" : "password"} {...field} onFocus={(e) => e.target.value === '********' && field.onChange('')}/>
                                                            </FormControl>
                                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setShowTestSecret(!showTestSecret)}>
                                                                {showTestSecret ? <EyeOff /> : <Eye />}
                                                            </Button>
                                                        </div>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-4 p-4 border rounded-md">
                                            <h3 className="font-semibold text-primary">Live Keys</h3>
                                            <FormField
                                                control={form.control}
                                                name="public_key_live"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Public Key (Live)</FormLabel>
                                                        <FormControl><Input {...field} /></FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                             <FormField
                                                control={form.control}
                                                name="secret_key_live"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Secret Key (Live)</FormLabel>
                                                        <div className="relative">
                                                        <FormControl>
                                                            <Input type={showLiveSecret ? "text" : "password"} {...field} onFocus={(e) => e.target.value === '********' && field.onChange('')}/>
                                                        </FormControl>
                                                        <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setShowLiveSecret(!showLiveSecret)}>
                                                            {showLiveSecret ? <EyeOff /> : <Eye />}
                                                        </Button>
                                                        </div>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                         <FormField
                                            control={form.control}
                                            name="mode"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Transaction Mode</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select a mode" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="test">Test Mode (for development)</SelectItem>
                                                            <SelectItem value="live">Live Mode (for real payments)</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                     <FormDescription>
                                                        "Test" mode uses test keys and does not process real money.
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <Button type="submit" className="w-full" disabled={isSaving}>
                                            {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
                                            {isSaving ? "Saving..." : "Save Settings"}
                                        </Button>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/80 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-destructive"><ShieldCheck/> Current Settings</CardTitle>
                                <CardDescription>These are your currently active settings. Secret keys are never displayed.</CardDescription>
                            </CardHeader>
                             <CardContent className="space-y-4 text-sm">
                                <div>
                                    <h4 className="font-semibold text-primary">Active Mode</h4>
                                    <p className="font-mono p-2 bg-muted rounded-md">{initialKeys.mode || 'Not set'}</p>
                                </div>
                                 <div>
                                    <h4 className="font-semibold text-primary">Test Public Key</h4>
                                    <p className="font-mono p-2 bg-muted rounded-md break-all">{initialKeys.public_key_test || 'Not set'}</p>
                                </div>
                                 <div>
                                    <h4 className="font-semibold text-primary">Live Public Key</h4>
                                    <p className="font-mono p-2 bg-muted rounded-md break-all">{initialKeys.public_key_live || 'Not set'}</p>
                                </div>
                             </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
