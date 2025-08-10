
"use client";

import * as React from "react";
import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Image as ImageIcon, Loader2, Sparkles, UploadCloud, Text, ClipboardList, Wand2, Move, Type, Pilcrow, Trash2 } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { generateMarketingImage } from "@/ai/flows/generate-marketing-image-flow";
import { addGeneratedAsset } from "@/services/localDataService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TextControls, textBlockSchema } from "./marketing/text-controls";

const formSchema = z.object({
  missionId: z.string().optional(),
  imageType: z.string().min(1, "Please select an image type."),
  prompt: z.string().min(10, "Please provide a detailed prompt (min 10 characters)."),
  referenceImage: z.instanceof(File).optional(),
  textBlocks: z.array(textBlockSchema),
});

const imageTypes = {
  "social-post-square": { label: "Social Post - Square (1080x1080)", width: 1080, height: 1080 },
  "social-post-portrait": { label: "Social Post - Portrait (1080x1350)", width: 1080, height: 1350 },
  "social-post-landscape": { label: "Social Post - Landscape (1200x630)", width: 1200, height: 630 },
  "social-story-reel": { label: "Instagram/Facebook Story or Reel (1080x1920)", width: 1080, height: 1920 },
  "facebook-event-cover": { label: "Facebook Event Cover (1920x1005)", width: 1920, height: 1005 },
  "youtube-thumbnail": { label: "YouTube Thumbnail (1280x720)", width: 1280, height: 720 },
};

const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
};

type FilterType = 'grayscale' | 'sepia' | 'invert' | 'contrast' | 'vignette';

export function MarketingImageGenerator({ missions, onAssetGenerated }: { missions: Mission[], onAssetGenerated: () => void }) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [backgroundImage, setBackgroundImage] = React.useState<string | null>(null);
  const [activeFilters, setActiveFilters] = React.useState<Set<FilterType>>(new Set());
  const { toast } = useToast();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const [dragOffset, setDragOffset] = React.useState({x: 0, y: 0});
  const [activeBlockIndex, setActiveBlockIndex] = React.useState<number | null>(null);


  const formMethods = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      imageType: "social-post-square",
      prompt: "Photorealistic action shot of an airsoft player sliding into cover, with dramatic lighting.",
      textBlocks: []
    },
  });
  
  const { control, getValues, setValue } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "textBlocks",
  });
  const formValues = formMethods.watch();

  const handleMissionSelect = (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;

    setValue('textBlocks', [
        { text: mission.name, x: 0.5, y: 0.4, size: 72, color: "#FFFFFF", font: "Exo 2", weight: "bold", align: "center", transform: "uppercase" },
        { text: `${new Date(mission.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${mission.location}`, x: 0.5, y: 0.55, size: 36, color: "#FFFFFF", font: "Inter", weight: "normal", align: "center", transform: "none" },
        { text: `R${mission.gameFee} Entry`, x: 0.5, y: 0.7, size: 48, color: "#FBBF24", font: "Exo 2", weight: "bold", align: "center", transform: "none" }
    ]);
    setActiveBlockIndex(0); // Select the first new block
    
    setValue('prompt', `A dramatic, epic, cinematic, photorealistic action shot for an airsoft event called "${mission.name}". The theme is ${mission.theme}. The setting is ${mission.location}. The objective is ${mission.missionType}.`);
    
    if (mission.imageUrl) {
        setBackgroundImage(mission.imageUrl);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const dataUri = await fileToDataUri(file);
      setBackgroundImage(dataUri);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setBackgroundImage(null);
    
    const values = getValues();
    const selectedType = imageTypes[values.imageType as keyof typeof imageTypes];
    
    try {
      const result = await generateMarketingImage({
        prompt: values.prompt,
        width: selectedType.width,
        height: selectedType.height,
      });

      if (result.imageUrl) {
        setBackgroundImage(result.imageUrl);
        await addGeneratedAsset({
            type: 'image',
            url: result.imageUrl,
            prompt: values.prompt,
            timestamp: new Date().toISOString()
        });
        toast({ title: "Background Image Generated!" });
        onAssetGenerated();
      } else {
        throw new Error("AI did not return an image.");
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Generation Failed" });
    } finally {
      setIsGenerating(false);
    }
  }

  const toggleFilter = (filter: FilterType) => {
    setActiveFilters(prev => {
        const newFilters = new Set(prev);
        if (newFilters.has(filter)) {
            newFilters.delete(filter);
        } else {
            newFilters.add(filter);
        }
        return newFilters;
    });
  }
  
  const drawCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !backgroundImage) return;

    const selectedType = imageTypes[formValues.imageType as keyof typeof imageTypes];
    canvas.width = selectedType.width;
    canvas.height = selectedType.height;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = backgroundImage;
    img.onload = () => {
        let filterString = '';
        if (activeFilters.has('grayscale')) filterString += 'grayscale(1) ';
        if (activeFilters.has('sepia')) filterString += 'sepia(1) ';
        if (activeFilters.has('invert')) filterString += 'invert(1) ';
        if (activeFilters.has('contrast')) filterString += 'contrast(1.5) ';

        ctx.filter = filterString.trim();
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.filter = 'none';

        if (activeFilters.has('vignette')) {
            const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width * 0.65);
            gradient.addColorStop(0, 'rgba(0,0,0,0)');
            gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.textBaseline = 'middle';
        
        formValues.textBlocks?.forEach((block, index) => {
            if (!block || !block.text) return;

            let textToDraw = block.text;
            if(block.transform === 'uppercase') textToDraw = textToDraw.toUpperCase();
            if(block.transform === 'lowercase') textToDraw = textToDraw.toLowerCase();

            ctx.font = `${block.weight} ${block.size}px '${block.font}', sans-serif`;
            ctx.fillStyle = block.color;
            ctx.textAlign = block.align;
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 10;
            ctx.fillText(textToDraw, block.x * canvas.width, block.y * canvas.height);

            if (index === activeBlockIndex) {
                const textMetrics = ctx.measureText(textToDraw);
                const width = textMetrics.width;
                const height = textMetrics.actualBoundingBoxAscent + textMetrics.actualBoundingBoxDescent;
                
                let textLeft;
                if (block.align === 'center') {
                    textLeft = block.x * canvas.width - width / 2;
                } else if (block.align === 'right') {
                    textLeft = block.x * canvas.width - width;
                } else {
                    textLeft = block.x * canvas.width;
                }
                const textTop = block.y * canvas.height - height / 2;
                
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 3]);
                ctx.strokeRect(textLeft, textTop, width, height);
                ctx.setLineDash([]);
            }
        });
    };
     img.onerror = () => {
        toast({
            variant: "destructive",
            title: "Image Load Error",
            description: "Could not load background. CORS policy may be blocking it.",
        });
        setBackgroundImage(null);
     }

  }, [backgroundImage, formValues, activeFilters, toast, activeBlockIndex]);

  React.useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);


  const handleInteractionStart = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = (clientX - rect.left) / rect.width;
    const mouseY = (clientY - rect.top) / rect.height;

    const checkHit = (block: z.infer<typeof textBlockSchema>) => {
        ctx.font = `${block.weight} ${block.size}px '${block.font}', sans-serif`;
        const metrics = ctx.measureText(block.text);
        
        const textWidth = metrics.width / canvas.width;
        const textHeight = (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent) / canvas.height;
        
        let textLeft;
        if (block.align === 'center') {
            textLeft = block.x - textWidth / 2;
        } else if (block.align === 'right') {
            textLeft = block.x - textWidth;
        } else {
            textLeft = block.x;
        }
        
        const textTop = block.y - (textHeight / 2);

        return mouseX >= textLeft && mouseX <= textLeft + textWidth &&
               mouseY >= textTop && mouseY <= textTop + textHeight;
    };

    let clickedIndex = -1;
    for (let i = fields.length - 1; i >= 0; i--) {
        if (checkHit(fields[i] as any)) {
            clickedIndex = i;
            break;
        }
    }
    
    if (clickedIndex !== -1) {
        const block = fields[clickedIndex] as any;
        setActiveBlockIndex(clickedIndex);
        setDraggingIndex(clickedIndex);
        setDragOffset({x: mouseX - block.x, y: mouseY - block.y});
    } else {
        setActiveBlockIndex(null);
    }
  };

  const handleInteractionMove = (clientX: number, clientY: number) => {
      if (draggingIndex === null) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;

      setValue(`textBlocks.${draggingIndex}.x`, x - dragOffset.x);
      setValue(`textBlocks.${draggingIndex}.y`, y - dragOffset.y);
  };

  const handleInteractionEnd = () => {
      setDraggingIndex(null);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `bosjol-advert-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  return (
     <Card className="bg-black/50 backdrop-blur-sm border-white/20">
      <div className="grid grid-cols-2 gap-px bg-border">
        {/* Left Side: Form */}
        <div className="bg-card p-6">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
                <Sparkles />
                AI Image Studio
            </CardTitle>
            <CardDescription>
                Build promotional ads by generating a background and adding text overlays.
            </CardDescription>
          </CardHeader>
          <FormProvider {...formMethods}>
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <FormField
                    control={formMethods.control}
                    name="missionId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="flex items-center gap-2"><ClipboardList /> 1. Select Mission (Optional)</FormLabel>
                        <Select onValueChange={(value) => {
                            field.onChange(value)
                            handleMissionSelect(value)
                        }}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Choose a mission..." /></SelectTrigger></FormControl>
                            <SelectContent>
                                {missions.map((mission) => (
                                <SelectItem key={mission.id} value={mission.id}>{mission.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormDescription>This will auto-fill the ad details below.</FormDescription>
                    </FormItem>
                    )}
                />

                <FormField
                    control={formMethods.control}
                    name="imageType"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>2. Select Image Dimensions</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                {Object.entries(imageTypes).map(([key, { label }]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormItem>
                    )}
                />
                
                <Tabs defaultValue="generate">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="generate">AI Background</TabsTrigger>
                        <TabsTrigger value="upload">Upload</TabsTrigger>
                    </TabsList>
                    <TabsContent value="generate" className="pt-4">
                        <FormField
                            control={formMethods.control}
                            name="prompt"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>3. Describe Your Image</FormLabel>
                                <FormControl><Textarea {...field} rows={3} /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="button" onClick={handleGenerate} disabled={isGenerating} className="w-full mt-2">
                           {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles />} 
                           <span className="text-center w-full">Generate AI Background</span>
                        </Button>
                    </TabsContent>
                    <TabsContent value="upload" className="pt-4">
                        <FormItem>
                            <FormLabel>3. Upload Custom Background</FormLabel>
                            <FormControl><Input type="file" accept="image/*" onChange={handleFileChange} /></FormControl>
                        </FormItem>
                    </TabsContent>
                </Tabs>

                <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold flex items-center gap-2"><Wand2 /> Effects & Filters</h3>
                     <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        <Button type="button" variant={activeFilters.has('grayscale') ? 'default' : 'outline'} onClick={() => toggleFilter('grayscale')}>Grayscale</Button>
                        <Button type="button" variant={activeFilters.has('sepia') ? 'default' : 'outline'} onClick={() => toggleFilter('sepia')}>Sepia</Button>
                        <Button type="button" variant={activeFilters.has('invert') ? 'default' : 'outline'} onClick={() => toggleFilter('invert')}>Invert</Button>
                        <Button type="button" variant={activeFilters.has('contrast') ? 'default' : 'outline'} onClick={() => toggleFilter('contrast')}>Contrast</Button>
                        <Button type="button" variant={activeFilters.has('vignette') ? 'default' : 'outline'} onClick={() => toggleFilter('vignette')}>Vignette</Button>
                    </div>
                </div>
                
                <div className="space-y-4 pt-4 border-t">
                     <h3 className="text-lg font-semibold flex items-center gap-2"><Text /> Add Text Layers</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <Button 
                            variant="outline" 
                            type="button" 
                            onClick={() => {
                                const newIndex = fields.length;
                                append({ text: "Headline", x: 0.5, y: 0.5, size: 72, color: "#FFFFFF", font: "Exo 2", weight: "bold", align: "center", transform: "uppercase" });
                                setActiveBlockIndex(newIndex);
                            }}>
                                <Type/> Add Headline
                        </Button>
                        <Button 
                            variant="outline" 
                            type="button" 
                            onClick={() => {
                                const newIndex = fields.length;
                                append({ text: "Body Text", x: 0.5, y: 0.6, size: 36, color: "#FFFFFF", font: "Inter", weight: "normal", align: "center", transform: "none" });
                                setActiveBlockIndex(newIndex);
                            }}>
                                <Pilcrow/> Add Body
                        </Button>
                         <Button 
                            variant="outline" 
                            type="button" 
                            onClick={() => {
                                const newIndex = fields.length;
                                append({ text: "Price", x: 0.5, y: 0.7, size: 48, color: "#FBBF24", font: "Exo 2", weight: "bold", align: "center", transform: "none" });
                                setActiveBlockIndex(newIndex);
                            }}>
                                <Type/> Add Price
                        </Button>
                    </div>

                    {activeBlockIndex !== null && formValues.textBlocks?.[activeBlockIndex] ? (
                        <div className="border-t pt-4">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-semibold">{`Editing Layer: "${formValues.textBlocks[activeBlockIndex]?.text}"`}</h4>
                                <Button type="button" size="sm" variant="destructive" onClick={() => { remove(activeBlockIndex); setActiveBlockIndex(null); }}><Trash2 className="h-4 w-4"/></Button>
                            </div>
                            <TextControls name={`textBlocks.${activeBlockIndex}`} />
                        </div>
                    ) : (
                        <div className="text-sm text-muted-foreground text-center p-4 border border-dashed rounded-md">
                            Click a text layer on the canvas to edit it.
                        </div>
                    )}
                </div>
            </form>
          </FormProvider>
        </div>

        <div className="bg-card p-6 flex flex-col">
            <CardHeader className="p-0 mb-6">
                 <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <ImageIcon />
                    Output Preview
                 </CardTitle>
                <CardDescription className="flex items-center gap-2">
                    <Move className="h-4 w-4" /> Click and drag text on the canvas to reposition it.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex items-center justify-center bg-muted/30 rounded-lg p-4 aspect-video">
                 {isGenerating && (
                    <div className="text-center text-muted-foreground">
                        <Loader2 className="h-10 w-10 animate-spin mb-4 mx-auto" />
                        <p className="font-semibold">AI is generating your image...</p>
                        <p className="text-sm">This may take up to 30 seconds.</p>
                    </div>
                )}
                {!isGenerating && !backgroundImage && (
                    <div className="text-center text-muted-foreground">
                        <UploadCloud className="h-10 w-10 mx-auto mb-2" />
                        <p>Generate or upload a background to begin</p>
                    </div>
                )}
                <canvas 
                    ref={canvasRef} 
                    className={cn(
                        "max-w-full max-h-full object-contain", 
                        { 'hidden': !backgroundImage || isGenerating },
                        { 'cursor-grabbing': draggingIndex !== null },
                        { 'cursor-grab': draggingIndex === null && backgroundImage }
                    )}
                    onMouseDown={(e) => handleInteractionStart(e.clientX, e.clientY)}
                    onMouseMove={(e) => handleInteractionMove(e.clientX, e.clientY)}
                    onMouseUp={handleInteractionEnd}
                    onMouseLeave={handleInteractionEnd}
                    onTouchStart={(e) => handleInteractionStart(e.touches[0].clientX, e.touches[0].clientY)}
                    onTouchMove={(e) => handleInteractionMove(e.touches[0].clientX, e.touches[0].clientY)}
                    onTouchEnd={handleInteractionEnd}
                />
            </CardContent>
            {backgroundImage && !isGenerating && (
                 <CardFooter className="p-0 pt-4">
                    <Button onClick={handleDownload} className="w-full">
                        <Download /> Download Final Image
                    </Button>
                </CardFooter>
            )}
        </div>
      </div>
    </Card>
  );
}
