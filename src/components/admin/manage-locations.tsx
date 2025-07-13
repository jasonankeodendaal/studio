
"use client";

import * as React from "react";
import Image from "next/image";
import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, MapPin, Link, UploadCloud } from "lucide-react";
import type { LocationType } from "@/app/admin/page";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { addLocation, deleteLocation } from "@/services/configService";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

type ManageLocationsProps = {
  locations: LocationType[];
};

export function ManageLocations({ locations }: ManageLocationsProps) {
  const [newLocationName, setNewLocationName] = React.useState("");
  const [newLocationAddress, setNewLocationAddress] = React.useState("");
  const [newLocationMapUrl, setNewLocationMapUrl] = React.useState("");
  const [newLocationImage, setNewLocationImage] = React.useState<File | null>(null);
  const [newLocationImagePreview, setNewLocationImagePreview] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewLocationImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewLocationImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddLocation = async () => {
    if (newLocationName.trim() && newLocationAddress.trim() && !isSubmitting) {
      setIsSubmitting(true);
      
      let imageUrl = "https://placehold.co/600x400.png/555/fff?text=New+Location";
      if (newLocationImage) {
        try {
            const storage = getStorage();
            const imageRef = ref(storage, `location_images/${Date.now()}_${newLocationImage.name}`);
            const snapshot = await uploadBytes(imageRef, newLocationImage);
            imageUrl = await getDownloadURL(snapshot.ref);
        } catch (error) {
            console.error("Error uploading location image: ", error);
            toast({ variant: "destructive", title: "Image Upload Failed" });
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
        await addLocation(newLocation);
        toast({ title: "Location Added" });
        setNewLocationName("");
        setNewLocationAddress("");
        setNewLocationMapUrl("");
        setNewLocationImage(null);
        setNewLocationImagePreview(null);
      } catch (error) {
        toast({ variant: "destructive", title: "Failed to Add Location" });
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  
  const handleRemoveLocation = async (id: string) => {
    try {
        await deleteLocation(id);
        toast({ title: "Location Removed", variant: "destructive" });
    } catch(error) {
        toast({ variant: "destructive", title: "Failed to Remove Location" });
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
                <div className="relative flex justify-center w-full h-32 px-6 pt-5 pb-6 mt-1 border-2 border-dashed rounded-md">
                    {newLocationImagePreview ? (
                        <Image src={newLocationImagePreview} alt="Location preview" fill className="object-cover rounded-md" data-ai-hint="field preview" />
                    ) : (
                        <div className="space-y-1 text-center">
                            <UploadCloud className="w-12 h-12 mx-auto text-muted-foreground" />
                            <div className="flex text-sm text-muted-foreground">
                                <label htmlFor="location-image-upload" className="relative font-medium bg-transparent rounded-md cursor-pointer text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-ring">
                                    <span>Upload a file</span>
                                    <Input id="location-image-upload" name="location-image-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" disabled={isSubmitting} />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
                        </div>
                    )}
                </div>
            </div>
            <Button onClick={handleAddLocation} className="w-full" disabled={isSubmitting}>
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
                                            <Link size={12} />
                                            View on Map
                                          </a>
                                        )}
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => handleRemoveLocation(location.id)}>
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
