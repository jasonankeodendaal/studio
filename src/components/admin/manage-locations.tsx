
"use client";

import * as React from "react";
import Image from "next/image";
import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, MapPin, Link as LinkIcon } from "lucide-react";
import type { LocationType } from "@/app/admin/page";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { uploadImage } from "@/services/localDataService";
import { useToast } from "@/hooks/use-toast";

type ManageLocationsProps = {
  locations: LocationType[];
  onAdd: (location: Omit<LocationType, 'id'>) => Promise<void>;
  onDelete: (locationId: string) => Promise<void>;
};

export function ManageLocations({ locations, onAdd, onDelete }: ManageLocationsProps) {
  const [newLocationName, setNewLocationName] = React.useState("");
  const [newLocationAddress, setNewLocationAddress] = React.useState("");
  const [newLocationMapUrl, setNewLocationMapUrl] = React.useState("");
  const [newLocationImageFile, setNewLocationImageFile] = React.useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewLocationImageFile(file);
    }
  };

  const handleAddLocation = async () => {
    if (newLocationName.trim() && newLocationAddress.trim() && !isSubmitting) {
      setIsSubmitting(true);
      
      let imageUrl = "https://placehold.co/600x400.png";

      if (newLocationImageFile) {
        try {
            imageUrl = await uploadImage(newLocationImageFile, `locations/${newLocationName.replace(/\s+/g, '-')}-${Date.now()}`);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Image Upload Failed",
                description: "Could not upload location image. Please try again.",
            });
            setIsSubmitting(false);
            return;
        }
      }

      const newLocation: Omit<LocationType, 'id'> = {
        name: newLocationName.trim(),
        address: newLocationAddress.trim(),
        mapUrl: newLocationMapUrl.trim(),
        imageUrl
      };

      try {
        await onAdd(newLocation);
        setNewLocationName("");
        setNewLocationAddress("");
        setNewLocationMapUrl("");
        setNewLocationImageFile(null);
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Locations</CardTitle>
        <CardDescription>
          Manage playable fields.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 p-4 border rounded-md">
           <div>
              <Label htmlFor="new-location-name">Location Name</Label>
              <Input
                id="new-location-name"
                placeholder="e.g., The Scrap Yard"
                value={newLocationName}
                onChange={(e) => setNewLocationName(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="new-location-address">Address / Coordinates</Label>
              <Input
                id="new-location-address"
                placeholder="123 Industrial Way, City"
                value={newLocationAddress}
                onChange={(e) => setNewLocationAddress(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="new-location-map-url">Map URL (Optional)</Label>
              <Input
                id="new-location-map-url"
                placeholder="https://maps.app.goo.gl/..."
                value={newLocationMapUrl}
                onChange={(e) => setNewLocationMapUrl(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div>
                <Label htmlFor="location-image-upload">Field Image</Label>
                <Input id="location-image-upload" type="file" onChange={handleImageChange} accept="image/*" disabled={isSubmitting} />
            </div>
            <Button onClick={handleAddLocation} className="w-full" disabled={isSubmitting || !newLocationName || !newLocationAddress}>
                <PlusCircle />
                {isSubmitting ? "Adding..." : "Add Location"}
            </Button>
        </div>
        <Separator className="my-4" />
        <div className="space-y-3">
            <h3 className="font-bold text-lg">Saved Locations</h3>
            {locations.length > 0 ? (
                 <ul className="space-y-4">
                    {locations.map((location) => (
                        <li key={location.id} className="flex items-start justify-between gap-4 p-2 rounded-md bg-muted/50">
                            {location.imageUrl && (
                                <Image 
                                    src={location.imageUrl}
                                    alt={location.name}
                                    width={150}
                                    height={100}
                                    className="rounded-md object-cover w-[150px] h-[100px]"
                                    data-ai-hint="airsoft field"
                                />
                            )}
                            <div className="flex-grow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold">{location.name}</p>
                                        <p className="text-xs text-muted-foreground">{location.address}</p>
                                        {location.mapUrl && (
                                          <a
                                            href={location.mapUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
                                          >
                                            <LinkIcon size={12} />
                                            View on Map
                                          </a>
                                        )}
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => onDelete(location.id)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                    No locations added yet.
                </p>
            )}
        </div>
      </CardContent>
    </>
  );
}

    