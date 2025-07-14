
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
import { Download, Image as ImageIcon, Loader2, Sparkles, UploadCloud } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { generateMarketingImage } from "@/ai/flows/generate-marketing-image-flow";

const formSchema = z.object({
  imageType: z.string().min(1, "Please select an image type."),
  prompt: z.string().min(10, "Please provide a detailed prompt (min 10 characters)."),
  referenceImage: z.instanceof(File).optional(),
});

const imageTypes = {
  "mission-promo": { label: "Mission Promo Image (16:9)", width: 1280, height: 720 },
  "social-square": { label: "Social Media Post (1:1)", width: 1080, height: 1080 },
  "social-story": { label: "Social Media Story (9:16)", width: 1080, height: 1920 },
  "website-banner": { label: "Website Banner (3:1)", width: 1500, height: 500 },
};

const examplePrompts: Record<string, string> = {
    "mission-promo": "A dynamic, photorealistic action shot of an airsoft player in full tactical gear sliding into cover. Jungle environment, cinematic lighting, intense mood.",
    "social-square": "Close-up shot of a player's tactical helmet and goggles, reflecting a fiery explosion. Gritty, textured, high-detail, dramatic lighting. Square aspect ratio.",
    "social-story": "Vertical shot of a sniper in a ghillie suit looking through their scope. The background is a blurred-out industrial wasteland. Tense, focused, and immersive.",
    "website-banner": "Wide, panoramic banner of a diverse squad of airsoft players standing heroically on a ridge overlooking a foggy valley at sunrise. Epic, cinematic, team-focused.",
};

export function MarketingImageGenerator() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);
  const [referencePreview, setReferencePreview] = React.useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: examplePrompts["mission-promo"],
      imageType: "mission-promo",
    },
  });

  const selectedImageType = form.watch("imageType");

  React.useEffect(() => {
    if (selectedImageType && examplePrompts[selectedImageType]) {
        form.setValue("prompt", examplePrompts[selectedImageType]);
    }
  }, [selectedImageType, form]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue("referenceImage", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferencePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      let referenceImageDataUri: string | undefined = undefined;
      if (values.referenceImage) {
        referenceImageDataUri = await fileToDataUri(values.referenceImage);
      }

      const selectedType = imageTypes[values.imageType as keyof typeof imageTypes];
      
      const result = await generateMarketingImage({
        prompt: values.prompt,
        width: selectedType.width,
        height: selectedType.height,
        referencePhotoDataUri: referenceImageDataUri,
      });

      if (result.imageUrl) {
        setGeneratedImage(result.imageUrl);
        toast({ title: "Image Generated Successfully!" });
      } else {
        throw new Error("AI did not return an image.");
      }

    } catch (error) {
      console.error("Image generation failed:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "The AI could not generate an image. Please try a different prompt.",
      });
    } finally {
      setIsGenerating(false);
    }
  }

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
                Use AI to generate unique promotional images for missions, social media, and more.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="imageType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>1. Select Image Dimensions</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isGenerating}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an image size..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(imageTypes).map(([key, { label }]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                     <FormDescription>Choose the format that best fits your needs. An example prompt will be provided.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>2. Describe Your Image</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., A dramatic photo of two airsoft squads clashing in a desert..."
                        rows={5}
                        {...field}
                        disabled={isGenerating}
                      />
                    </FormControl>
                    <FormDescription>
                        Be specific for best results. Mention subject, style (e.g., photorealistic, cinematic), and mood.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="referenceImage"
                render={() => (
                  <FormItem>
                    <FormLabel>3. Add a Reference Image (Optional)</FormLabel>
                    <FormControl>
                      <Input type="file" accept="image/*" onChange={handleFileChange} disabled={isGenerating} />
                    </FormControl>
                     <FormDescription>
                        Upload an image to strongly influence the style, subject, or composition of the output.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" disabled={isGenerating} className="w-full">
                {isGenerating ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles /> Generate Image</>
                )}
              </Button>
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
                {!isGenerating && generatedImage && (
                    <div className="relative w-full h-full">
                        <Image src={generatedImage} alt="AI generated marketing image" fill className="object-contain" />
                    </div>
                )}
                {!isGenerating && !generatedImage && referencePreview && (
                     <div className="relative w-full h-full">
                        <p className="text-xs text-center absolute -top-4 left-1/2 -translate-x-1/2 bg-muted px-2 py-1 rounded-full">Reference Image Preview</p>
                        <Image src={referencePreview} alt="Reference image preview" fill className="object-contain opacity-50" />
                    </div>
                )}
                {!isGenerating && !generatedImage && !referencePreview && (
                    <div className="text-center text-muted-foreground">
                        <UploadCloud className="h-10 w-10 mx-auto mb-2" />
                        <p>Your preview will appear here</p>
                    </div>
                )}
            </CardContent>
            {generatedImage && !isGenerating && (
                 <CardFooter className="p-0 pt-4">
                    <Button asChild className="w-full">
                        <a href={generatedImage} download={`bosjol-marketing-image-${Date.now()}.png`}>
                            <Download />
                            Download Image
                        </a>
                    </Button>
                </CardFooter>
            )}
        </div>
      </div>
    </Card>
  );
}
