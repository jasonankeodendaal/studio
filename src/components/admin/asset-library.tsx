
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GeneratedAsset } from "@/lib/types";
import Image from "next/image";
import { Download, Clapperboard, ImageIcon, FileQuestion } from "lucide-react";

type AssetLibraryProps = {
    assets: GeneratedAsset[];
};

const AssetCard = ({ asset }: { asset: GeneratedAsset }) => {
    return (
        <Card className="flex flex-col bg-card/80 backdrop-blur-sm hover:border-primary transition-all overflow-hidden group">
            <div className="relative h-40 w-full overflow-hidden bg-muted/30 flex items-center justify-center">
                {asset.type === 'image' && (
                    <Image
                        src={asset.url}
                        alt={asset.prompt || 'Generated Asset'}
                        fill
                        className="object-cover rounded-t-lg group-hover:scale-105 transition-transform duration-300"
                    />
                )}
                 {asset.type === 'audio' && (
                    <div className="text-center">
                        <Clapperboard className="h-12 w-12 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground mt-2">Audio Briefing</p>
                    </div>
                )}
            </div>
            <CardContent className="flex-grow p-4">
                <p className="text-xs text-muted-foreground line-clamp-3">
                    <strong>Prompt:</strong> {asset.prompt || 'N/A'}
                </p>
            </CardContent>
            <CardFooter>
                 <Button asChild className="w-full" variant="outline">
                    <a href={asset.url} download={`bosjol-asset-${asset.id}.${asset.type === 'image' ? 'png' : 'wav'}`}>
                        <Download className="mr-2" /> Download
                    </a>
                </Button>
            </CardFooter>
        </Card>
    );
};

export function AssetLibrary({ assets }: AssetLibraryProps) {
    if (assets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-16 border border-dashed rounded-lg">
                <FileQuestion className="h-12 w-12 mb-4" />
                <h3 className="font-semibold text-lg">No Assets Found</h3>
                <p>Your generated marketing images and audio briefings will appear here.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {assets.map(asset => (
                <AssetCard key={asset.id} asset={asset} />
            ))}
        </div>
    );
}
