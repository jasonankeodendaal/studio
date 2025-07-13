
"use client";

import * as React from "react";
import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, MapPin, Link } from "lucide-react";
import type { LocationType } from "@/app/admin/page";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type ManageLocationsProps = {
  locations: LocationType[];
  setLocations: React.Dispatch<React.SetStateAction<LocationType[]>>;
};

export function ManageLocations({ locations, setLocations }: ManageLocationsProps) {
  const [newLocationName, setNewLocationName] = React.useState("");
  const [newLocationAddress, setNewLocationAddress] = React.useState("");
  const [newLocationMapUrl, setNewLocationMapUrl] = React.useState("");

  const handleAddLocation = () => {
    if (newLocationName.trim() && newLocationAddress.trim()) {
      const newLocation: LocationType = {
        id: `loc-${Date.now()}`,
        name: newLocationName.trim(),
        address: newLocationAddress.trim(),
        mapUrl: newLocationMapUrl.trim() || undefined,
      };
      setLocations(prev => [...prev, newLocation]);
      setNewLocationName("");
      setNewLocationAddress("");
      setNewLocationMapUrl("");
    }
  };
  
  const handleRemoveLocation = (id: string) => {
    setLocations(prev => prev.filter(l => l.id !== id));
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
              />
            </div>
            <div>
              <Label htmlFor="new-location-address">Address / Coordinates</Label>
              <Input
                id="new-location-address"
                placeholder="123 Industrial Way, City"
                value={newLocationAddress}
                onChange={(e) => setNewLocationAddress(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="new-location-map-url">Map URL (Optional)</Label>
              <Input
                id="new-location-map-url"
                placeholder="https://maps.app.goo.gl/..."
                value={newLocationMapUrl}
                onChange={(e) => setNewLocationMapUrl(e.target.value)}
              />
            </div>
            <Button onClick={handleAddLocation} className="w-full">
                <PlusCircle />
                Add Location
            </Button>
        </div>
        <Separator className="my-4" />
        <div className="space-y-3">
            <h3 className="font-bold text-lg">Saved Locations</h3>
            {locations.length > 0 ? (
                 <ul className="space-y-2">
                    {locations.map((location) => (
                        <li key={location.id} className="flex items-start justify-between p-2 rounded-md bg-muted/50">
                            <div className="flex items-start gap-2">
                                <MapPin className="h-5 w-5 text-muted-foreground mt-1"/>
                                <div className="flex-grow">
                                    <p className="font-semibold">{location.name}</p>
                                    <p className="text-xs text-muted-foreground">{location.address}</p>
                                    {location.mapUrl && (
                                      <a
                                        href={location.mapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-primary hover:underline flex items-center gap-1"
                                      >
                                        <Link size={12} />
                                        View on Map
                                      </a>
                                    )}
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => handleRemoveLocation(location.id)}>
                                <Trash2 size={16} />
                            </Button>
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
