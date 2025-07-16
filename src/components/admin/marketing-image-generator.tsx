"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Image as ImageIcon, Loader2, Sparkles, UploadCloud, Text, ClipboardList, Wand2 } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { generateMarketingImage } from "@/ai/flows/generate-marketing-image-flow";
import { addGeneratedAsset } from "@/services/localDataService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  missionId: z.string().optional(),
  imageType: z.string().min(1, "Please select an image type."),
  prompt: z.string().min(10, "Please provide a detailed prompt (min 10 characters)."),
  referenceImage: z.instanceof(File).optional(),
  headlineText: z.string().optional(),
  headlineSize: z.number().optional().default(72),
  headlineColor: z.string().optional().default("#FFFFFF"),
  bodyText: z.string().optional(),
  bodySize: z.number().optional().default(36),
  bodyColor: z.string().optional().default("#FFFFFF"),
  priceText: z.string().optional(),
  priceSize: z.number().optional().default(48),
  priceColor: z.string().optional().default("#FBBF24"), // A gold-like color
});

const imageTypes = {
  // Social Media: General
  "social-post-square": { label: "Social Post - Square (1080x1080)", width: 1080, height: 1080 },
  "social-post-portrait": { label: "Social Post - Portrait (1080x1350)", width: 1080, height: 1350 },
  "social-post-landscape": { label: "Social Post - Landscape (1200x630)", width: 1200, height: 630 },
  // Social Media: Stories & Reels
  "social-story-reel": { label: "Instagram/Facebook Story or Reel (1080x1920)", width: 1080, height: 1920 },
  // Social Media: Banners
  "facebook-event-cover": { label: "Facebook Event Cover (1920x1005)", width: 1920, height: 1005 },
  "youtube-thumbnail": { label: "YouTube Thumbnail (1280x720)", width: 1280, height: 720 },
  "twitter-header": { label: "X/Twitter Header (1500x500)", width: 1500, height: 500 },
  "linkedin-banner": { label: "LinkedIn Banner (1584x396)", width: 1584, height: 396 },
  // Other formats
  "pinterest-pin": { label: "Pinterest Pin (1000x1500)", width: 1000, height: 1500 },
  "website-banner-16-9": { label: "Website Banner (16:9)", width: 1920, height: 1080 },
  "website-banner-4-1": { label: "Website Banner (4:1)", width: 1200, height: 300 },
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      imageType: "social-post-square",
      prompt: "Photorealistic action shot of an airsoft player sliding into cover, with dramatic lighting.",
      headlineText: "Operation Downfall",
      headlineSize: 72,
      headlineColor: "#FFFFFF",
      bodyText: "This Saturday at The Scrap Yard",
      bodySize: 36,
      bodyColor: "#FFFFFF",
      priceText: "R250 Entry",
      priceSize: 48,
      priceColor: "#FBBF24"
    },
  });

  const formValues = form.watch();

  const handleMissionSelect = (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;

    form.setValue('headlineText', mission.name);
    form.setValue('bodyText', `${new Date(mission.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${mission.location}`);
    form.setValue('priceText', `R${mission.gameFee} Entry`);
    form.setValue('prompt', `A dramatic, epic, cinematic, photorealistic action shot for an airsoft event called "${mission.name}". The theme is ${mission.theme}. The setting is ${mission.location}. The objective is ${mission.missionType}.`);
    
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
    
    const values = form.getValues();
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
    img.crossOrigin = "anonymous"; // Important for external images
    img.src = backgroundImage;
    img.onload = () => {
        let filterString = '';
        if (activeFilters.has('grayscale')) filterString += 'grayscale(1) ';
        if (activeFilters.has('sepia')) filterString += 'sepia(1) ';
        if (activeFilters.has('invert')) filterString += 'invert(1) ';
        if (activeFilters.has('contrast')) filterString += 'contrast(1.5) ';

        ctx.filter = filterString.trim();
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.filter = 'none'; // Reset filter for text and other overlays

        if (activeFilters.has('vignette')) {
            const gradient = ctx.createRadialGradient(
                canvas.width / 2, canvas.height / 2, 0,
                canvas.width / 2, canvas.height / 2, canvas.width * 0.65
            );
            gradient.addColorStop(0, 'rgba(0,0,0,0)');
            gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        const textGradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height / 2);
        textGradient.addColorStop(0, 'rgba(0,0,0,0.7)');
        textGradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = textGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        if(formValues.headlineText) {
            ctx.font = `bold ${formValues.headlineSize}px 'Exo 2', sans-serif`;
            ctx.fillStyle = formValues.headlineColor || '#FFFFFF';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 10;
            ctx.fillText(formValues.headlineText, canvas.width / 2, canvas.height * 0.4);
        }
        
        if(formValues.bodyText) {
            ctx.font = `${formValues.bodySize}px 'Inter', sans-serif`;
            ctx.fillStyle = formValues.bodyColor || '#FFFFFF';
            ctx.shadowBlur = 8;
            ctx.fillText(formValues.bodyText, canvas.width / 2, canvas.height * 0.55);
        }
        
        if(formValues.priceText) {
            ctx.font = `bold ${formValues.priceSize}px 'Exo 2', sans-serif`;
            ctx.fillStyle = formValues.priceColor || '#FBBF24';
            ctx.shadowBlur = 8;
            ctx.fillText(formValues.priceText, canvas.width / 2, canvas.height * 0.7);
        }
    };
     img.onerror = () => {
        toast({
            variant: "destructive",
            title: "Image Load Error",
            description: "Could not load the background image. It might be due to cross-origin restrictions.",
        });
        setBackgroundImage(null);
     }

  }, [backgroundImage, formValues, activeFilters, toast]);

  React.useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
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
          <Form {...form}>
            <form className="space-y-6">
                <FormField
                    control={form.control}
                    name="missionId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="flex items-center gap-2"><ClipboardList /> 1. Select Mission to Promote (Optional)</FormLabel>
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
                    control={form.control}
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
                        <TabsTrigger value="generate">Generate Background</TabsTrigger>
                        <TabsTrigger value="upload">Upload Background</TabsTrigger>
                    </TabsList>
                    <TabsContent value="generate" className="pt-4">
                        <FormField
                            control={form.control}
                            name="prompt"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>3. Describe Your Image</FormLabel>
                                <FormControl><Textarea {...field} rows={3} /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button onClick={handleGenerate} disabled={isGenerating} className="w-full mt-2">
                           {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles />} Generate AI Background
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
                    <h3 className="text-lg font-semibold flex items-center gap-2"><Wand2 /> Effects &amp; Filters</h3>
                     <div className="grid grid-cols-3 gap-2">
                        <Button variant={activeFilters.has('grayscale') ? 'default' : 'outline'} onClick={() => toggleFilter('grayscale')}>Grayscale</Button>
                        <Button variant={activeFilters.has('sepia') ? 'default' : 'outline'} onClick={() => toggleFilter('sepia')}>Sepia</Button>
                        <Button variant={activeFilters.has('invert') ? 'default' : 'outline'} onClick={() => toggleFilter('invert')}>Invert</Button>
                        <Button variant={activeFilters.has('contrast') ? 'default' : 'outline'} onClick={() => toggleFilter('contrast')}>Contrast</Button>
                        <Button variant={activeFilters.has('vignette') ? 'default' : 'outline'} onClick={() => toggleFilter('vignette')}>Vignette</Button>
                    </div>
                </div>
                
                 <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold flex items-center gap-2"><Text /> Text Overlay Controls</h3>
                     {/* Headline */}
                    <FormField control={form.control} name="headlineText" render={({ field }) => (<FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="headlineSize" render={({ field }) => (<FormItem><FormLabel>Headline Size</FormLabel><FormControl><Slider onValueChange={(v) => field.onChange(v[0])} value={[field.value!]} max={150} step={1} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="headlineColor" render={({ field }) => (<FormItem><FormLabel>Headline Color</FormLabel><FormControl><Input type="color" {...field} /></FormControl></FormItem>)} />
                    
                     {/* Body */}
                    <FormField control={form.control} name="bodyText" render={({ field }) => (<FormItem><FormLabel>Body Text</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="bodySize" render={({ field }) => (<FormItem><FormLabel>Body Size</FormLabel><FormControl><Slider onValueChange={(v) => field.onChange(v[0])} value={[field.value!]} max={80} step={1} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="bodyColor" render={({ field }) => (<FormItem><FormLabel>Body Color</FormLabel><FormControl><Input type="color" {...field} /></FormControl></FormItem>)} />

                    {/* Price */}
                    <FormField control={form.control} name="priceText" render={({ field }) => (<FormItem><FormLabel>Price/CTA</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="priceSize" render={({ field }) => (<FormItem><FormLabel>Price Size</FormLabel><FormControl><Slider onValueChange={(v) => field.onChange(v[0])} value={[field.value!]} max={100} step={1} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="priceColor" render={({ field }) => (<FormItem><FormLabel>Price Color</FormLabel><FormControl><Input type="color" {...field} /></FormControl></FormItem>)} />
                 </div>
            </form>
          </Form>
        </div>

        {/* Right Side: Preview */}
        <div className="bg-card p-6 flex flex-col">
            <CardHeader className="p-0 mb-6">
                 <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <ImageIcon />
                    Output Preview
                 </CardTitle>
                <CardDescription>
                    Your generated image will appear here once complete.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex items-center justify-center bg-muted/30 rounded-lg p-4 min-h-[300px] md:min-h-0">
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
                <canvas ref={canvasRef} className={cn("max-w-full max-h-full object-contain", { 'hidden': !backgroundImage || isGenerating })} />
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
