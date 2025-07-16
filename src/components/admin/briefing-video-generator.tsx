
"use client";

import * as React from "react";
import { useForm, FormProvider } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, Clapperboard, Play, Download, Wand2, Mic, Film, Text, Move } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import type { MissionType } from "./manage-mission-types";
import { generateTts } from "@/ai/flows/generate-tts-flow";
import { addGeneratedAsset } from "@/services/localDataService";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextControls, textBlockSchema } from "./marketing/text-controls";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
};

const formSchema = z.object({
  briefingText: z.string().min(10, "Briefing script must be at least 10 characters."),
  voice: z.enum(['Algenib', 'Achernar', 'Enif', 'Hadar', 'Mimosa', 'Regulus']).default('Hadar'),
  backgroundFile: z.instanceof(File).optional(),
  headline: textBlockSchema,
  subtitle: textBlockSchema,
});

type FilterType = 'grayscale' | 'sepia' | 'invert' | 'contrast' | 'vignette';

export function BriefingVideoGenerator({ missionTypes, onAssetGenerated }: { missionTypes: MissionType[], onAssetGenerated: () => void; }) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedAudio, setGeneratedAudio] = React.useState<string | null>(null);
  const [backgroundAsset, setBackgroundAsset] = React.useState<{type: 'image' | 'video', url: string} | null>(null);
  
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const animationFrameRef = React.useRef<number>();

  const { toast } = useToast();

  const [activeFilters, setActiveFilters] = React.useState<Set<FilterType>>(new Set());
  const [dragging, setDragging] = React.useState<"headline" | "subtitle" | null>(null);
  const [dragOffset, setDragOffset] = React.useState({x: 0, y: 0});

  const formMethods = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      briefingText: "",
      voice: "Hadar",
      headline: { text: "Mission Briefing", x: 0.5, y: 0.2, size: 72, color: "#FFFFFF", font: "Exo 2", weight: "bold", align: "center", transform: "uppercase" },
      subtitle: { text: "Your objective is...", x: 0.5, y: 0.8, size: 36, color: "#FFFFFF", font: "Inter", weight: "normal", align: "center", transform: "none" }
    },
  });

  const { control, getValues, setValue } = formMethods;
  const formValues = formMethods.watch();

  const handleMissionSelect = (missionTypeId: string) => {
    const selectedMissionType = missionTypes.find(m => m.id === missionTypeId);
    if (selectedMissionType) {
        const script = `Mission Type: ${selectedMissionType.name}. Objective: ${selectedMissionType.description}. Rules: ${selectedMissionType.rules.join('. ')}. Good luck, Operator.`;
        setValue("briefingText", script);
        setValue("headline.text", selectedMissionType.name);
        setValue("subtitle.text", selectedMissionType.description);
    }
  };
  
  const handleGenerateAudio = async () => {
    const { briefingText, voice } = getValues();
    if (!briefingText) {
      toast({ variant: "destructive", title: "Please enter a briefing script." });
      return;
    }

    setIsGenerating(true);
    setGeneratedAudio(null);

    try {
      toast({ title: "Generating audio...", description: "AI is creating the voiceover. This may take a moment." });
      
      const ttsResult = await generateTts({ text: briefingText, voice });

      if (ttsResult.audioDataUri) {
        setGeneratedAudio(ttsResult.audioDataUri);
        await addGeneratedAsset({
            type: 'audio',
            url: ttsResult.audioDataUri,
            prompt: briefingText,
            timestamp: new Date().toISOString()
        });
        toast({ title: "Audio generated successfully!" });
        onAssetGenerated();
      } else {
        throw new Error("AI did not return an audio file.");
      }

    } catch (error) {
      console.error("Audio generation failed:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "The AI could not generate the audio. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const dataUri = await fileToDataUri(file);
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setBackgroundAsset({ type, url: dataUri });
        toast({ title: "Background asset loaded." });
    }
  };
  
  const drawFrame = React.useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const video = videoRef.current;
    if (!canvas || !ctx || !backgroundAsset) return;

    canvas.width = 1280;
    canvas.height = 720;
    
    let sourceElement: HTMLImageElement | HTMLVideoElement;
    if (backgroundAsset.type === 'video' && video) {
        sourceElement = video;
    } else {
        const img = new window.Image();
        img.src = backgroundAsset.url;
        sourceElement = img;
    }
    
    const draw = () => {
        let filterString = '';
        if (activeFilters.has('grayscale')) filterString += 'grayscale(1) ';
        if (activeFilters.has('sepia')) filterString += 'sepia(1) ';
        if (activeFilters.has('invert')) filterString += 'invert(1) ';
        if (activeFilters.has('contrast')) filterString += 'contrast(1.5) ';
        ctx.filter = filterString.trim();

        ctx.drawImage(sourceElement, 0, 0, canvas.width, canvas.height);
        
        ctx.filter = 'none';

        if (activeFilters.has('vignette')) {
            const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width * 0.7);
            gradient.addColorStop(0, 'rgba(0,0,0,0)');
            gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.textBaseline = 'middle';
        const drawText = (block: z.infer<typeof textBlockSchema>) => {
             if (!block.text) return;
            let textToDraw = block.text;
            if(block.transform === 'uppercase') textToDraw = textToDraw.toUpperCase();
            if(block.transform === 'lowercase') textToDraw = textToDraw.toLowerCase();

            ctx.font = `${block.weight} ${block.size}px '${block.font}', sans-serif`;
            ctx.fillStyle = block.color;
            ctx.textAlign = block.align;
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 10;
            ctx.fillText(textToDraw, block.x * canvas.width, block.y * canvas.height);
        };
        
        drawText(formValues.headline);
        drawText(formValues.subtitle);
    };

    if (backgroundAsset.type === 'video' && video) {
        if (!video.paused) {
            animationFrameRef.current = requestAnimationFrame(drawFrame);
        }
        draw();
    } else if (sourceElement instanceof HTMLImageElement) {
        if (sourceElement.complete) {
            draw();
        } else {
            sourceElement.onload = draw;
        }
    }

  }, [backgroundAsset, formValues, activeFilters]);

  React.useEffect(() => {
    drawFrame();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
  }, [drawFrame]);
  
  const handlePlayPreview = () => {
    if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
    }
     if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play();
        animationFrameRef.current = requestAnimationFrame(drawFrame);
    }
  };
  
  const toggleFilter = (filter: FilterType) => {
    setActiveFilters(prev => {
        const newFilters = new Set(prev);
        if (newFilters.has(filter)) newFilters.delete(filter);
        else newFilters.add(filter);
        return newFilters;
    });
  }
  
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const checkHit = (block: z.infer<typeof textBlockSchema>) => {
        const textWidth = canvas.getContext('2d')!.measureText(block.text).width / canvas.width;
        const textHeight = block.size / canvas.height;
        return x > block.x - textWidth / 2 && x < block.x + textWidth / 2 &&
               y > block.y - textHeight / 2 && y < block.y + textHeight / 2;
    }
    
    if (checkHit(formValues.headline)) {
        setDragging('headline');
        setDragOffset({x: x - formValues.headline.x, y: y - formValues.headline.y})
    } else if (checkHit(formValues.subtitle)) {
        setDragging('subtitle');
         setDragOffset({x: x - formValues.subtitle.x, y: y - formValues.subtitle.y})
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!dragging) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      setValue(`${dragging}.x`, x - dragOffset.x);
      setValue(`${dragging}.y`, y - dragOffset.y);
  };

  const handleMouseUp = () => setDragging(null);
  
  return (
    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
        {/* Left Side: Form */}
        <div className="bg-card p-6">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
              <Clapperboard />
              Briefing Video Studio
            </CardTitle>
            <CardDescription>
              Generate a shareable video with AI voiceover for any mission type.
            </CardDescription>
          </CardHeader>
          <FormProvider {...formMethods}>
            <form className="space-y-6">
                 <div>
                    <Label>1. Select Mission Type (Optional)</Label>
                    <Select onValueChange={handleMissionSelect} disabled={isGenerating}>
                        <SelectTrigger><SelectValue placeholder="Choose a mission to auto-fill script..." /></SelectTrigger>
                        <SelectContent>{missionTypes.map((type) => (<SelectItem key={type.id} value={type.id!}>{type.name}</SelectItem>))}</SelectContent>
                    </Select>
                 </div>
                 <FormField control={control} name="briefingText" render={({ field }) => (
                     <FormItem>
                        <FormLabel>2. Edit Briefing Script</FormLabel>
                        <FormControl><Textarea {...field} rows={6} placeholder="Enter the mission briefing script here..." disabled={isGenerating}/></FormControl>
                        <FormMessage />
                     </FormItem>
                 )} />
                 <FormField control={control} name="voice" render={({ field }) => (
                     <FormItem>
                         <FormLabel>3. Select AI Voice</FormLabel>
                         <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isGenerating}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="Hadar">Commander (Male, Deep)</SelectItem>
                                <SelectItem value="Algenib">Analyst (Female, Clear)</SelectItem>
                                <SelectItem value="Enif">Operator (Male, Calm)</SelectItem>
                                <SelectItem value="Achernar">Dispatch (Female, Neutral)</SelectItem>
                            </SelectContent>
                         </Select>
                     </FormItem>
                 )} />
                <Button type="button" onClick={handleGenerateAudio} disabled={isGenerating || !formValues.briefingText} className="w-full">
                  {isGenerating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Audio...</> : <><Mic /> Generate Briefing Audio</>}
                </Button>
                
                 <FormItem>
                    <FormLabel>4. Upload Background (Video/Image)</FormLabel>
                    <FormControl><Input type="file" accept="video/*,image/*" onChange={handleFileChange} disabled={isGenerating}/></FormControl>
                 </FormItem>

                <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold flex items-center gap-2"><Wand2 /> Effects &amp; Filters</h3>
                     <div className="grid grid-cols-3 gap-2">
                        <Button type="button" variant={activeFilters.has('grayscale') ? 'default' : 'outline'} onClick={() => toggleFilter('grayscale')}>Grayscale</Button>
                        <Button type="button" variant={activeFilters.has('sepia') ? 'default' : 'outline'} onClick={() => toggleFilter('sepia')}>Sepia</Button>
                        <Button type="button" variant={activeFilters.has('invert') ? 'default' : 'outline'} onClick={() => toggleFilter('invert')}>Invert</Button>
                        <Button type="button" variant={activeFilters.has('contrast') ? 'default' : 'outline'} onClick={() => toggleFilter('contrast')}>Contrast</Button>
                        <Button type="button" variant={activeFilters.has('vignette') ? 'default' : 'outline'} onClick={() => toggleFilter('vignette')}>Vignette</Button>
                    </div>
                </div>

                 <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold flex items-center gap-2"><Text /> Text Overlay Controls</h3>
                    <Tabs defaultValue="headline">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="headline">Headline</TabsTrigger>
                            <TabsTrigger value="subtitle">Subtitle</TabsTrigger>
                        </TabsList>
                        <TabsContent value="headline" className="pt-4"><TextControls name="headline" label="Headline Text"/></TabsContent>
                        <TabsContent value="subtitle" className="pt-4"><TextControls name="subtitle" label="Subtitle Text"/></TabsContent>
                    </Tabs>
                 </div>
            </form>
          </FormProvider>
        </div>

        {/* Right Side: Preview */}
        <div className="bg-card p-6 flex flex-col">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
              <Play /> Preview
            </CardTitle>
             <CardDescription className="flex items-center gap-2">
                <Move className="h-4 w-4" /> Click and drag text on the canvas to reposition it.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex items-center justify-center bg-muted/30 rounded-lg p-0 aspect-video relative overflow-hidden">
             {backgroundAsset?.type === 'video' && (
                <video ref={videoRef} src={backgroundAsset.url} muted loop className="hidden" onPlay={drawFrame} />
             )}
             {generatedAudio && (
                <audio ref={audioRef} src={generatedAudio} className="hidden" />
             )}
            <canvas 
                ref={canvasRef} 
                className={cn(
                    "max-w-full max-h-full object-contain", 
                    { 'hidden': !backgroundAsset },
                    { 'cursor-grabbing': !!dragging },
                    { 'cursor-grab': !dragging && backgroundAsset }
                )}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            />
            {!backgroundAsset && (
                <div className="text-center text-muted-foreground">
                    <Film className="h-10 w-10 mx-auto mb-2" />
                    <p>Upload a background to see your preview</p>
                </div>
            )}
          </CardContent>
          {generatedAudio && backgroundAsset && !isGenerating && (
            <CardFooter className="p-0 pt-4 flex gap-2">
              <Button onClick={handlePlayPreview} className="w-full">
                <Play /> Play Preview
              </Button>
               <Button asChild className="w-full" variant="outline">
                    <a href={generatedAudio} download={`briefing-audio.wav`}>
                        <Download /> Audio
                    </a>
                </Button>
                <Button asChild className="w-full" variant="outline">
                    <a href={backgroundAsset.url} download={`briefing-background`}>
                        <Download /> Background
                    </a>
                </Button>
            </CardFooter>
          )}
        </div>
      </div>
    </Card>
  );
}
