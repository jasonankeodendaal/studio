
"use client";

import * as React from "react";
import { useForm, useFormContext } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Image as ImageIcon, Loader2, Sparkles, UploadCloud, Text, ClipboardList, Wand2, Bold, Italic, Underline, CaseSensitive, AlignLeft, AlignCenter, AlignRight, Move } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { generateMarketingImage } from "@/ai/flows/generate-marketing-image-flow";
import { addGeneratedAsset } from "@/services/localDataService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const textBlockSchema = z.object({
    text: z.string(),
    x: z.number(),
    y: z.number(),
    size: z.number(),
    color: z.string(),
    font: z.enum(['Exo 2', 'Inter']),
    weight: z.enum(['normal', 'bold']),
    align: z.enum(['left', 'center', 'right']),
    transform: z.enum(['none', 'uppercase', 'lowercase']),
});

const formSchema = z.object({
  missionId: z.string().optional(),
  imageType: z.string().min(1, "Please select an image type."),
  prompt: z.string().min(10, "Please provide a detailed prompt (min 10 characters)."),
  referenceImage: z.instanceof(File).optional(),
  headline: textBlockSchema,
  body: textBlockSchema,
  price: textBlockSchema,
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

const TextControls = ({ name, label }: { name: "headline" | "body" | "price", label: string }) => {
    const { control } = useFormContext();

    return (
        <div className="space-y-4 p-3 border rounded-md">
            <h4 className="font-semibold">{label}</h4>
            <FormField control={control} name={`${name}.text`} render={({ field }) => (<FormItem><FormControl><Input {...field} /></FormControl></FormItem>)} />
            <div className="grid grid-cols-2 gap-4">
                 <FormField control={control} name={`${name}.size`} render={({ field }) => (<FormItem><FormLabel>Size</FormLabel><FormControl><Slider onValueChange={(v) => field.onChange(v[0])} value={[field.value]} max={150} step={1} /></FormControl></FormItem>)} />
                 <FormField control={control} name={`${name}.color`} render={({ field }) => (<FormItem><FormLabel>Color</FormLabel><FormControl><Input type="color" {...field} className="h-9" /></FormControl></FormItem>)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={control}
                    name={`${name}.font`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Font</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="Exo 2">Headline</SelectItem>
                                <SelectItem value="Inter">Body</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                />
                 <FormField
                    control={control}
                    name={`${name}.transform`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Case</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="none">Normal</SelectItem>
                                <SelectItem value="uppercase">Uppercase</SelectItem>
                                <SelectItem value="lowercase">Lowercase</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                />
            </div>
            <div className="flex items-center gap-2">
                 <FormField
                    control={control}
                    name={`${name}.weight`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Weight</FormLabel>
                        <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={field.onChange}>
                            <ToggleGroupItem value="normal">Normal</ToggleGroupItem>
                            <ToggleGroupItem value="bold"><Bold /></ToggleGroupItem>
                        </ToggleGroup>
                        </FormItem>
                    )}
                />
                 <FormField
                    control={control}
                    name={`${name}.align`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Align</FormLabel>
                        <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={field.onChange}>
                            <ToggleGroupItem value="left"><AlignLeft /></ToggleGroupItem>
                            <ToggleGroupItem value="center"><AlignCenter /></ToggleGroupItem>
                            <ToggleGroupItem value="right"><AlignRight /></ToggleGroupItem>
                        </ToggleGroup>
                        </FormItem>
                    )}
                />
            </div>
        </div>
    )
}

export function MarketingImageGenerator({ missions, onAssetGenerated }: { missions: Mission[], onAssetGenerated: () => void }) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [backgroundImage, setBackgroundImage] = React.useState<string | null>(null);
  const [activeFilters, setActiveFilters] = React.useState<Set<FilterType>>(new Set());
  const { toast } = useToast();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = React.useState<"headline" | "body" | "price" | null>(null);
  const [dragOffset, setDragOffset] = React.useState({x: 0, y: 0});

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      imageType: "social-post-square",
      prompt: "Photorealistic action shot of an airsoft player sliding into cover, with dramatic lighting.",
      headline: { text: "Operation Downfall", x: 0.5, y: 0.4, size: 72, color: "#FFFFFF", font: "Exo 2", weight: "bold", align: "center", transform: "uppercase" },
      body: { text: "This Saturday at The Scrap Yard", x: 0.5, y: 0.55, size: 36, color: "#FFFFFF", font: "Inter", weight: "normal", align: "center", transform: "none" },
      price: { text: "R250 Entry", x: 0.5, y: 0.7, size: 48, color: "#FBBF24", font: "Exo 2", weight: "bold", align: "center", transform: "none" }
    },
  });

  const formValues = form.watch();

  const handleMissionSelect = (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;

    form.setValue('headline.text', mission.name);
    form.setValue('body.text', `${new Date(mission.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${mission.location}`);
    form.setValue('price.text', `R${mission.gameFee} Entry`);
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
        }

        drawText(formValues.headline);
        drawText(formValues.body);
        drawText(formValues.price);
    };
     img.onerror = () => {
        toast({
            variant: "destructive",
            title: "Image Load Error",
            description: "Could not load background. CORS policy may be blocking it.",
        });
        setBackgroundImage(null);
     }

  }, [backgroundImage, formValues, activeFilters, toast]);

  React.useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);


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
    } else if (checkHit(formValues.body)) {
        setDragging('body');
         setDragOffset({x: x - formValues.body.x, y: y - formValues.body.y})
    } else if (checkHit(formValues.price)) {
        setDragging('price');
         setDragOffset({x: x - formValues.price.x, y: y - formValues.price.y})
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!dragging) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      form.setValue(`${dragging}.x`, x - dragOffset.x);
      form.setValue(`${dragging}.y`, y - dragOffset.y);
  };

  const handleMouseUp = () => {
      setDragging(null);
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
                    <Tabs defaultValue="headline">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="headline">Headline</TabsTrigger>
                            <TabsTrigger value="body">Body</TabsTrigger>
                            <TabsTrigger value="price">Price/CTA</TabsTrigger>
                        </TabsList>
                        <TabsContent value="headline" className="pt-4">
                            <TextControls name="headline" label="Headline Text"/>
                        </TabsContent>
                         <TabsContent value="body" className="pt-4">
                            <TextControls name="body" label="Body Text"/>
                        </TabsContent>
                         <TabsContent value="price" className="pt-4">
                            <TextControls name="price" label="Price/CTA Text"/>
                        </TabsContent>
                    </Tabs>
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
                <CardDescription className="flex items-center gap-2">
                    <Move className="h-4 w-4" /> Click and drag text on the canvas to reposition it.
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
                <canvas 
                    ref={canvasRef} 
                    className={cn(
                        "max-w-full max-h-full object-contain", 
                        { 'hidden': !backgroundImage || isGenerating },
                        { 'cursor-grabbing': !!dragging },
                        { 'cursor-grab': !dragging && backgroundImage }
                    )}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp} // Stop dragging if mouse leaves canvas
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
