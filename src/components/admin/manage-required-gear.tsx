
"use client";

import * as React from "react";
import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, Shirt, Video, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { RequiredGearItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "@/services/localDataService";

type ManageRequiredGearProps = {
  gearItems: RequiredGearItem[];
  onAdd: (item: Omit<RequiredGearItem, 'id'>) => Promise<void>;
  onDelete: (itemId: string) => Promise<void>;
};

export function ManageRequiredGear({ gearItems, onAdd, onDelete }: ManageRequiredGearProps) {
  const [newItemLabel, setNewItemLabel] = React.useState("");
  const [newItemVideoUrl, setNewItemVideoUrl] = React.useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      toast({ title: "Uploading video...", description: "Please wait while the video is being uploaded." });
      try {
        const videoUrl = await uploadImage(file, `gear-videos/${file.name}-${Date.now()}`);
        setNewItemVideoUrl(videoUrl);
        toast({ title: "Video Uploaded!", description: "You can now add the gear item." });
      } catch (error) {
        toast({
            variant: "destructive",
            title: "Video Upload Failed",
            description: "Could not upload briefing video. Please try again.",
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleAddItem = async () => {
    if (newItemLabel.trim() && !isSubmitting) {
      setIsSubmitting(true);
      
      const newItem: Omit<RequiredGearItem, 'id'> = {
        label: newItemLabel.trim(),
        videoUrl: newItemVideoUrl,
      };

      try {
        await onAdd(newItem);
        setNewItemLabel("");
        setNewItemVideoUrl(undefined);
        // Clear the file input visually
        const fileInput = document.getElementById('gear-video-upload') as HTMLInputElement;
        if(fileInput) fileInput.value = "";
        toast({ title: "Gear Item Added!" });
      } catch (error) {
        toast({ variant: "destructive", title: "Failed to add gear item." });
      }
      finally {
        setIsSubmitting(false);
      }
    }
  };
  
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Required Gear</CardTitle>
        <CardDescription>
          Manage items and briefing videos for the gear checklist.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 p-4 border rounded-md">
           <div>
              <Label htmlFor="new-gear-item-label">Gear Item Label</Label>
              <Input
                id="new-gear-item-label"
                placeholder="e.g., Red Armband"
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
                disabled={isSubmitting || isUploading}
              />
            </div>
            <div>
              <Label htmlFor="gear-video-upload">Briefing Video (Optional)</Label>
              <Input id="gear-video-upload" type="file" onChange={handleVideoChange} accept="video/mp4,video/webm" disabled={isSubmitting || isUploading} />
              <p className="text-xs text-muted-foreground mt-1">Upload a short video explaining the gear item.</p>
            </div>
            <Button onClick={handleAddItem} className="w-full" disabled={isSubmitting || isUploading || !newItemLabel}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle />}
                {isSubmitting ? "Adding..." : "Add Gear Item"}
            </Button>
        </div>
        <Separator className="my-4" />
        <div className="space-y-3">
            <h3 className="font-bold text-lg">Configured Items</h3>
            {gearItems && gearItems.length > 0 ? (
                 <ul className="space-y-2">
                    {gearItems.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50">
                            <div className="flex items-center gap-2">
                                <Shirt className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">{item.label}</span>
                                {item.videoUrl && (
                                   <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                    <Video className="h-4 w-4" />
                                   </a>
                                )}
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => onDelete(item.id)}>
                                <Trash2 size={16} />
                            </Button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                    No gear items added yet.
                </p>
            )}
        </div>
      </CardContent>
    </>
  );
}
