
"use client";

import * as React from "react";
import Image from "next/image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { fileToDataUri } from "@/lib/utils";
import type { Mission, GeneratedAsset } from "@/lib/types";
import { Loader2, Upload, Folder, ImageIcon, Library, Download } from "lucide-react";
import { addGeneratedAsset, getGeneratedAssets } from "@/services/localDataService";

type MissionLibraryProps = {
    missions: Mission[];
};

export function MissionLibrary({ missions }: MissionLibraryProps) {
    const [selectedMissionId, setSelectedMissionId] = React.useState<string>("");
    const [imageFiles, setImageFiles] = React.useState<FileList | null>(null);
    const [isUploading, setIsUploading] = React.useState(false);
    const [assets, setAssets] = React.useState<GeneratedAsset[]>([]);
    const { toast } = useToast();

    const fetchAssets = React.useCallback(async () => {
        const fetchedAssets = await getGeneratedAssets();
        setAssets(fetchedAssets.filter(asset => asset.missionId && asset.type === 'image'));
    }, []);

    React.useEffect(() => {
        fetchAssets();
    }, [fetchAssets]);

    const handleUpload = async () => {
        if (!selectedMissionId || !imageFiles || imageFiles.length === 0) {
            toast({ variant: "destructive", title: "Missing fields", description: "Please select a mission and at least one image file." });
            return;
        }
        setIsUploading(true);
        const mission = missions.find(m => m.id === selectedMissionId);
        
        try {
            const uploadPromises = Array.from(imageFiles).map(async (file) => {
                const dataUri = await fileToDataUri(file);
                return addGeneratedAsset({
                    type: 'image',
                    url: dataUri,
                    prompt: `Mission photo for ${mission?.name || 'Unknown Mission'}`,
                    timestamp: new Date().toISOString(),
                    missionId: selectedMissionId,
                });
            });

            await Promise.all(uploadPromises);

            await fetchAssets();
            toast({ title: "Upload Successful!", description: `${imageFiles.length} image(s) have been added to the library.` });
            
            // Reset form
            setSelectedMissionId("");
            setImageFiles(null);
            const fileInput = document.getElementById('library-image-upload') as HTMLInputElement;
            if (fileInput) fileInput.value = "";
        } catch (error) {
            toast({ variant: "destructive", title: "Upload Failed" });
        } finally {
            setIsUploading(false);
        }
    };

    const groupedAssets = React.useMemo(() => {
        const groups: Record<string, GeneratedAsset[]> = {};
        assets.forEach(asset => {
            if (asset.missionId) {
                if (!groups[asset.missionId]) {
                    groups[asset.missionId] = [];
                }
                groups[asset.missionId].push(asset);
            }
        });
        return Object.entries(groups).map(([missionId, missionAssets]) => {
            const mission = missions.find(m => m.id === missionId);
            return {
                missionId,
                missionName: mission?.name || "Unknown Mission",
                date: mission?.date,
                assets: missionAssets,
            };
        }).sort((a,b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    }, [assets, missions]);

    return (
        <Card className="bg-black/50 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <Library />
                    Mission Photo Library
                </CardTitle>
                <CardDescription>Upload and organize photos from past missions for players to view and download.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Uploader */}
                    <div className="p-4 border rounded-md space-y-4 self-start">
                        <h3 className="font-semibold text-lg">Upload New Photos</h3>
                         <div>
                            <Label htmlFor="mission-select">1. Select Mission</Label>
                            <Select value={selectedMissionId} onValueChange={setSelectedMissionId} disabled={isUploading}>
                                <SelectTrigger id="mission-select"><SelectValue placeholder="Choose mission..." /></SelectTrigger>
                                <SelectContent>
                                    {missions.filter(m => m.status === 'Completed').map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                         <div>
                            <Label htmlFor="library-image-upload">2. Choose Image(s)</Label>
                            <Input id="library-image-upload" type="file" accept="image/*" multiple onChange={(e) => setImageFiles(e.target.files)} disabled={isUploading} />
                        </div>
                        {imageFiles && imageFiles.length > 0 && (
                            <div className="p-2 border rounded-md">
                                <p className="text-sm font-medium mb-2">{imageFiles.length} file(s) selected:</p>
                                <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                                    {Array.from(imageFiles).map((file, i) => (
                                        <Image key={i} src={URL.createObjectURL(file)} alt={file.name} width={60} height={60} className="object-cover rounded-md aspect-square" />
                                    ))}
                                </div>
                            </div>
                        )}
                        <Button onClick={handleUpload} disabled={isUploading || !selectedMissionId || !imageFiles || imageFiles.length === 0}>
                            {isUploading ? <Loader2 className="mr-2 animate-spin" /> : <Upload />}
                            {isUploading ? "Uploading..." : `Upload ${imageFiles?.length || ''} Image(s)`}
                        </Button>
                    </div>
                     {/* Library */}
                    <div className="space-y-2">
                         <h3 className="font-semibold text-lg">Browse Library</h3>
                         <div className="max-h-[60vh] overflow-y-auto pr-2">
                           {groupedAssets.length > 0 ? (
                            <Accordion type="single" collapsible className="w-full">
                                {groupedAssets.map(({ missionId, missionName, assets }) => (
                                    <AccordionItem key={missionId} value={missionId}>
                                        <AccordionTrigger>
                                            <div className="flex items-center gap-2">
                                                <Folder className="h-4 w-4 text-primary"/>
                                                {missionName} ({assets.length})
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="grid grid-cols-3 gap-2 p-2">
                                                {assets.map(asset => (
                                                    <div key={asset.id} className="relative group aspect-square">
                                                         <Image src={asset.url} alt={`Photo from ${missionName}`} fill className="object-cover rounded-md" />
                                                         <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <Button asChild variant="outline" size="sm">
                                                                <a href={asset.url} download={`bosjol-${missionName}-${asset.id}.png`}>Download</a>
                                                            </Button>
                                                         </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                           ) : (
                             <div className="text-center text-muted-foreground py-16 border border-dashed rounded-lg">
                                <ImageIcon className="h-12 w-12 mb-4 mx-auto" />
                                <h3 className="font-semibold text-lg">Library is Empty</h3>
                                <p>Upload photos to get started.</p>
                            </div>
                           )}
                         </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

    
