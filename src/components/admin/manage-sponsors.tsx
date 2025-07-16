
"use client";

import * as React from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "@/services/localDataService";
import type { Sponsor } from "@/lib/types";
import { Textarea } from "../ui/textarea";

type ManageSponsorsProps = {
  sponsors: Sponsor[];
  onAdd: (sponsor: Omit<Sponsor, 'id'>) => Promise<void>;
  onDelete: (sponsorId: string) => Promise<void>;
};

export function ManageSponsors({ sponsors, onAdd, onDelete }: ManageSponsorsProps) {
  const [newSponsorName, setNewSponsorName] = React.useState("");
  const [newSponsorshipDetails, setNewSponsorshipDetails] = React.useState("");
  const [newGratitudeMessage, setNewGratitudeMessage] = React.useState("");
  const [newSponsorLogoFile, setNewSponsorLogoFile] = React.useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewSponsorLogoFile(file);
    }
  };

  const handleAddSponsor = async () => {
    if (!newSponsorName.trim() || !newSponsorLogoFile || isSubmitting) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please provide a sponsor name and logo.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const logoUrl = await uploadImage(newSponsorLogoFile, `sponsors/${newSponsorName.replace(/\s+/g, '-')}-${Date.now()}`);
      
      const newSponsor: Omit<Sponsor, 'id'> = {
        name: newSponsorName.trim(),
        sponsorshipDetails: newSponsorshipDetails.trim(),
        gratitudeMessage: newGratitudeMessage.trim(),
        logoUrl,
      };

      await onAdd(newSponsor);

      setNewSponsorName("");
      setNewSponsorshipDetails("");
      setNewGratitudeMessage("");
      setNewSponsorLogoFile(null);
      const fileInput = document.getElementById('sponsor-logo-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = "";

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Operation Failed",
        description: "Could not add sponsor. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 p-4 border rounded-md">
        <div>
          <Label htmlFor="new-sponsor-name">Sponsor Name (Company or Person)</Label>
          <Input id="new-sponsor-name" placeholder="e.g., Tactical Gear Inc." value={newSponsorName} onChange={(e) => setNewSponsorName(e.target.value)} disabled={isSubmitting} />
        </div>
        <div>
          <Label htmlFor="new-sponsor-details">What was sponsored?</Label>
          <Input id="new-sponsor-details" placeholder="e.g., Prize for top player" value={newSponsorshipDetails} onChange={(e) => setNewSponsorshipDetails(e.target.value)} disabled={isSubmitting} />
        </div>
        <div>
          <Label htmlFor="new-sponsor-gratitude">Gratitude Message</Label>
          <Textarea id="new-sponsor-gratitude" placeholder="e.g., A big thanks to our friends at..." value={newGratitudeMessage} onChange={(e) => setNewGratitudeMessage(e.target.value)} disabled={isSubmitting} rows={2} />
        </div>
        <div>
          <Label htmlFor="sponsor-logo-upload">Sponsor Logo / Image</Label>
          <Input id="sponsor-logo-upload" type="file" onChange={handleLogoChange} accept="image/*" disabled={isSubmitting} />
        </div>
        <Button onClick={handleAddSponsor} className="w-full" disabled={isSubmitting || !newSponsorName || !newSponsorLogoFile}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle />}
          {isSubmitting ? "Adding..." : "Add Sponsor"}
        </Button>
      </div>
      <Separator />
      <div className="space-y-3">
        <h3 className="font-bold text-lg">Current Sponsors</h3>
        {sponsors.length > 0 ? (
          <ul className="space-y-4">
            {sponsors.map((sponsor) => (
              <li key={sponsor.id} className="flex items-start justify-between gap-4 p-2 rounded-md bg-muted/50">
                <Image src={sponsor.logoUrl} alt={sponsor.name} width={64} height={64} className="rounded-md object-contain h-16 w-16" data-ai-hint="company logo"/>
                <div className="flex-grow">
                  <p className="font-semibold">{sponsor.name}</p>
                  <p className="text-sm text-muted-foreground">{sponsor.sponsorshipDetails}</p>
                  <p className="text-xs italic text-primary/80">"{sponsor.gratitudeMessage}"</p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => onDelete(sponsor.id)}>
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            No sponsors added yet.
          </p>
        )}
      </div>
    </div>
  );
}
