
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, Clapperboard, Film, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { MissionType } from "./manage-mission-types";
import { addGeneratedAsset, uploadImage } from "@/services/localDataService";
import { Input } from "../ui/input";

const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
};

const formSchema = z.object({
  missionTypeId: z.string().min(1, "Please select a mission type to associate with the video."),
  videoFile: z.instanceof(File, { message: "A video file is required." }),
});


export function BriefingVideoGenerator({ missionTypes, onAssetGenerated }: { missionTypes: MissionType[], onAssetGenerated: () => void; }) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [videoPreviewUrl, setVideoPreviewUrl] = React.useState<string | null>(null);
  const { toast } = useToast();

  const formMethods = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const { control, handleSubmit, watch, setValue } = formMethods;
  
  const videoFile = watch("videoFile");

  React.useEffect(() => {
    if (videoFile) {
        const url = URL.createObjectURL(videoFile);
        setVideoPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }
    setVideoPreviewUrl(null);
  }, [videoFile]);


  const handleSaveAsset = async (values: z.infer<typeof formSchema>) => {
    setIsUploading(true);
    toast({ title: "Uploading video...", description: "This may take a moment depending on the file size." });

    try {
      const videoUrl = await uploadImage(values.videoFile, `briefing-videos/${values.videoFile.name}-${Date.now()}`);
      
      const selectedMissionType = missionTypes.find(mt => mt.id === values.missionTypeId);

      await addGeneratedAsset({
        type: 'video', // This should be 'video', not 'audio'
        url: videoUrl,
        prompt: `Briefing video for mission type: ${selectedMissionType?.name || 'Unknown'}`,
        timestamp: new Date().toISOString()
      });

      toast({ title: "Video asset saved successfully!" });
      onAssetGenerated();
      formMethods.reset();
      
    } catch (error) {
      console.error("Video upload failed:", error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "Could not save the video asset. Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
        {/* Left Side: Form */}
        <div className="bg-card p-6">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
              <Clapperboard />
              Briefing Video Uploader
            </CardTitle>
            <CardDescription>
              Upload a pre-made briefing video and associate it with a mission type.
            </CardDescription>
          </CardHeader>
          <Form {...formMethods}>
            <form onSubmit={handleSubmit(handleSaveAsset)} className="space-y-6">
                 <FormField control={control} name="missionTypeId" render={({ field }) => (
                     <FormItem>
                        <FormLabel>1. Associate with Mission Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isUploading}>
                            <FormControl>
                                <SelectTrigger><SelectValue placeholder="Choose a mission type..." /></SelectTrigger>
                            </FormControl>
                            <SelectContent>{missionTypes.map((type) => (<SelectItem key={type.id} value={type.id!}>{type.name}</SelectItem>))}</SelectContent>
                        </Select>
                        <FormMessage />
                     </FormItem>
                 )} />
                 
                 <FormField control={control} name="videoFile" render={({ field: { onChange, ...fieldProps } }) => (
                     <FormItem>
                        <FormLabel>2. Upload Video File</FormLabel>
                        <FormControl>
                            <Input 
                                type="file" 
                                accept="video/*" 
                                onChange={(e) => onChange(e.target.files?.[0])}
                                disabled={isUploading}
                                {...fieldProps}
                            />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                 )} />

                <Button type="submit" disabled={isUploading} className="w-full">
                  {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading & Saving...</> : <><Upload /> Save Video Asset</>}
                </Button>
            </form>
          </Form>
        </div>

        {/* Right Side: Preview */}
        <div className="bg-card p-6 flex flex-col">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
              <Film /> Preview
            </CardTitle>
             <CardDescription>
                Your uploaded video will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex items-center justify-center bg-muted/30 rounded-lg p-0 aspect-video relative overflow-hidden">
             {videoPreviewUrl ? (
                <video src={videoPreviewUrl} controls className="w-full h-full object-contain" />
             ) : (
                <div className="text-center text-muted-foreground">
                    <Film className="h-10 w-10 mx-auto mb-2" />
                    <p>Upload a video to see your preview</p>
                </div>
             )}
          </CardContent>
        </div>
      </div>
    </Card>
  );
}
