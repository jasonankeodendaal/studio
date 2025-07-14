
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { BookMarked, Save } from "lucide-react";

type CommandersLogProps = {
    initialNotes: string;
    onSave: (notes: string) => void;
};

export function CommandersLog({ initialNotes, onSave }: CommandersLogProps) {
    const [notes, setNotes] = React.useState(initialNotes);
    const [isSaving, setIsSaving] = React.useState(false);

    React.useEffect(() => {
        setNotes(initialNotes);
    }, [initialNotes]);

    const handleSave = async () => {
        setIsSaving(true);
        await onSave(notes);
        setIsSaving(false);
    };

    return (
        <Card className="bg-card/50 border-primary/20">
            <CardHeader className="p-2">
                <CardTitle className="text-sm font-headline text-primary flex items-center gap-2">
                    <BookMarked className="h-4 w-4" />
                    Commander's Log
                </CardTitle>
            </CardHeader>
            <CardContent className="p-2">
                <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Private notes for command staff..."
                    className="text-xs h-16 resize-none"
                />
            </CardContent>
            <CardFooter className="p-2">
                <Button size="sm" className="w-full" onClick={handleSave} disabled={isSaving}>
                    <Save />
                    {isSaving ? "Saving..." : "Save Log"}
                </Button>
            </CardFooter>
        </Card>
    );
}
