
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
  // Website & Banners
  "website-banner-wide": { label: "Website Banner - Wide (1920x600)", width: 1920, height: 600 },
  "website-hero-std": { label: "Website Hero Image (1920x1080)", width: 1920, height: 1080 },
  "website-card-landscape": { label: "Website Card - Landscape (600x400)", width: 600, height: 400 },
  "website-card-portrait": { label: "Website Card - Portrait (400x600)", width: 400, height: 600 },

  // Social Media: General
  "social-post-square": { label: "Social Post - Square (1080x1080)", width: 1080, height: 1080 },
  "social-post-landscape": { label: "Social Post - Landscape (1200x630)", width: 1200, height: 630 },
  "social-post-portrait": { label: "Social Post - Portrait (1080x1350)", width: 1080, height: 1350 },

  // Social Media: Stories & Reels
  "social-story-reel": { label: "Instagram/Facebook Story or Reel (1080x1920)", width: 1080, height: 1920 },
  "tiktok-video-bg": { label: "TikTok Video Background (1080x1920)", width: 1080, height: 1920 },
  
  // Social Media: Banners
  "facebook-cover": { label: "Facebook Page Cover (1640x624)", width: 1640, height: 624 },
  "facebook-event-cover": { label: "Facebook Event Cover (1920x1005)", width: 1920, height: 1005 },
  "youtube-channel-art": { label: "YouTube Channel Art (2560x1440)", width: 2560, height: 1440 },
  "youtube-thumbnail": { label: "YouTube Thumbnail (1280x720)", width: 1280, height: 720 },
  "linkedin-banner": { label: "LinkedIn Profile Banner (1584x396)", width: 1584, height: 396 },
  
  // Mission & Event Promotion
  "mission-promo-poster": { label: "Mission Promo Poster (1080x1350)", width: 1080, height: 1350 },
  "mission-briefing-slide": { label: "Mission Briefing Slide (1920x1080)", width: 1920, height: 1080 },
  "event-ticket-visual": { label: "Event Ticket Visual (800x320)", width: 800, height: 320 },
  
  // Player & Team Content
  "player-profile-avatar": { label: "Player Profile Avatar (500x500)", width: 500, height: 500 },
  "player-spotlight-portrait": { label: "Player Spotlight - Portrait (1080x1350)", width: 1080, height: 1350 },
  "squad-photo-landscape": { label: "Squad Photo - Landscape (1920x1080)", width: 1920, height: 1080 },
  "recruitment-ad-vertical": { label: "Player Recruitment Ad - Vertical (1080x1920)", width: 1080, height: 1920 },

  // Miscellaneous
  "sponsor-spotlight-logo-bg": { label: "Sponsor Spotlight (1080x1080)", width: 1080, height: 1080 },
  "desktop-wallpaper": { label: "Desktop Wallpaper (1920x1080)", width: 1920, height: 1080 },
};

const examplePrompts: Record<string, string> = {
    // Website & Banners
    "website-banner-wide": "An ultra-wide, panoramic banner showing a line of diverse airsoft players cresting a hill at sunrise, atmospheric fog in the valley below. Cinematic, epic team photo.",
    "website-hero-std": "A high-action, photorealistic shot of an airsoft player in full tactical gear, mid-slide into cover while firing their AEG. Debris is flying, creating a dynamic and intense scene. 16:9 aspect ratio.",
    "website-card-landscape": "A clean, well-lit shot of a player meticulously cleaning their airsoft rifle on a workbench, with their gear neatly laid out beside them. Focus on detail and professionalism.",
    "website-card-portrait": "A full-body portrait of a player in unique, customized gear, standing against a gritty industrial background. Shows personality and gear customization.",
    
    // Social Media: General
    "social-post-square": "A flat-lay of tactical gear on a weathered wooden surface: a pistol, magazines, tactical gloves, a map, and a compass. High-quality, detailed, and organized.",
    "social-post-landscape": "A squad of players moving tactically through a dense forest, sunlight filtering through the trees. Photorealistic, focus on teamwork and environment.",
    "social-post-portrait": "A close-up shot of a player's tactical helmet and goggles, reflecting a fiery explosion or a mission objective. Gritty, textured, and dramatic lighting.",

    // Social Media: Stories & Reels
    "social-story-reel": "A first-person perspective (POV) shot from behind an airsoft rifle, aiming down a corridor. Tense, immersive, with shallow depth of field. Vertical format.",
    "tiktok-video-bg": "A subtle, looping animation of digital camouflage patterns with faint glitch effects and floating particles. Dark, atmospheric, and not too distracting. Vertical format.",

    // Social Media: Banners
    "facebook-cover": "A wide banner image showing two squads facing off across a field, with the team's logo subtly integrated in the sky. Action-packed but with enough negative space for text.",
    "facebook-event-cover": "An exciting image for an event named 'Operation Downfall'. A helicopter is visible in the background over a city ruin, with players rappelling down. Title-safe area considered.",
    "youtube-channel-art": "A collage-style banner featuring multiple action shots of players, different terrains (urban, forest, desert), and a central spot for the channel name. Dynamic and varied.",
    "youtube-thumbnail": "A high-contrast, dramatic close-up of a player shouting, with bold text overlay saying 'EPIC CLUTCH!'. Bright, eye-catching colors.",
    "linkedin-banner": "A professional, clean banner showing the team during a briefing, pointing at a map. Conveys strategy, teamwork, and professionalism.",

    // Mission & Event Promotion
    "mission-promo-poster": "A movie-style poster for 'Operation Serpent Strike'. A lone operator is in a dense jungle, with the mission title in bold, tactical font. Vertical format.",
    "mission-briefing-slide": "A tactical map background with a blueprint-style overlay of a building. Data readouts and target icons are visible. For use in a presentation.",
    "event-ticket-visual": "A simple, clean design with a striking silhouette of a player against a colored background. Includes the event name and date in a clear font.",

    // Player & Team Content
    "player-profile-avatar": "A stylized, high-contrast portrait of a player in a helmet, with a single color accent light (e.g., red or blue). Square format, focuses on the face/mask.",
    "player-spotlight-portrait": "A heroic full-body shot of a player, with their codename and rank displayed in text. The background is atmospheric and relates to their playstyle (e.g., forest for a sniper).",
    "squad-photo-landscape": "A squad of 5 players posing for a team photo after a game. They look tired but triumphant, in front of a banner or interesting landmark at the field.",
    "recruitment-ad-vertical": "A 'Join Us' poster with a powerful image of a diverse group of players. Text overlay: 'Got What It Takes? Enlist Today!' Vertical format for stories.",
    
    // Miscellaneous
    "sponsor-spotlight-logo-bg": "An image of a high-end airsoft rifle placed on a tactical surface, with clear, clean space for a sponsor's logo to be placed on top. Professional and clean.",
    "desktop-wallpaper": "An epic, high-resolution landscape shot of an airsoft battlefield, like an abandoned quarry or a dense forest, with subtle hints of action in the distance. 16:9 aspect ratio.",
};

export function MarketingImageGenerator() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);
  const [referencePreview, setReferencePreview] = React.useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: examplePrompts["website-hero-std"],
      imageType: "website-hero-std",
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
