
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Megaphone } from "lucide-react";

type BroadcastFormProps = {
    onSend: (message: string) => Promise<void>;
};

export function BroadcastForm({ onSend }: BroadcastFormProps) {
    const [message, setMessage] = React.useState("");
    const [isSending, setIsSending] = React.useState(false);

    const handleSend = async () => {
        if (!message.trim()) return;
        setIsSending(true);
        await onSend(message);
        setMessage("");
        setIsSending(false);
    };

    return (
        <Card className="bg-card/50 border-primary/20">
            <CardHeader className="p-2">
                <CardTitle className="text-sm font-headline text-primary flex items-center gap-2">
                    <Megaphone className="h-4 w-4" />
                    Send Broadcast
                </CardTitle>
            </CardHeader>
            <CardContent className="p-2">
                <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Send a message to all players..."
                    className="text-xs h-16 resize-none"
                    disabled={isSending}
                />
            </CardContent>
            <CardFooter className="p-2">
                <Button size="sm" className="w-full" onClick={handleSend} disabled={isSending || !message.trim()}>
                    <Send />
                    {isSending ? "Sending..." : "Send to All Players"}
                </Button>
            </CardFooter>
        </Card>
    );
}
