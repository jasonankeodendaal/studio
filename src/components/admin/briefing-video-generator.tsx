
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, Clapperboard, Play, Download, Wand2, Mic } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import type { MissionType } from "./manage-mission-types";
import { generateTts } from "@/ai/flows/generate-tts-flow";
import { generateMarketingImage } from "@/ai/flows/generate-marketing-image-flow";
import { addGeneratedAsset } from "@/services/localDataService";

type BriefingVideoGeneratorProps = {
  missionTypes: MissionType[];
  onAssetGenerated: () => void;
};

const AnimatedText = ({ text, isPlaying }: { text: string; isPlaying: boolean }) => {
  const words = text.split(" ");
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-1">
      {words.map((word, i) => (
        <span
          key={i}
          className="transition-colors duration-300"
          style={{
            animation: isPlaying ? `fadeInWord 0.5s ease-out forwards` : 'none',
            animationDelay: `${i * 0.25}s`,
            opacity: 0,
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

export function BriefingVideoGenerator({ missionTypes, onAssetGenerated }: BriefingVideoGeneratorProps) {
  const [selectedMissionTypeId, setSelectedMissionTypeId] = React.useState<string | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedAudio, setGeneratedAudio] = React.useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  const selectedMissionType = missionTypes.find(m => m.id === selectedMissionTypeId);
  
  React.useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    audioElement.addEventListener('play', handlePlay);
    audioElement.addEventListener('pause', handlePause);
    audioElement.addEventListener('ended', handleEnded);

    return () => {
        audioElement.removeEventListener('play', handlePlay);
        audioElement.removeEventListener('pause', handlePause);
        audioElement.removeEventListener('ended', handleEnded);
    };
  }, [generatedAudio]);

  const handleGenerate = async () => {
    if (!selectedMissionType) {
      toast({ variant: "destructive", title: "Please select a mission type." });
      return;
    }

    setIsGenerating(true);
    setGeneratedAudio(null);
    setGeneratedImage(null);

    try {
      toast({ title: "Generating assets...", description: "AI is creating the audio and image. This may take a moment." });
      
      const briefingText = `Mission Type: ${selectedMissionType.name}. Objective: ${selectedMissionType.description}. Rules: ${selectedMissionType.rules.join('. ')}.`;
      const imagePrompt = `Dramatic, cinematic background image for a military mission briefing video about a game mode called '${selectedMissionType.name}'. Objective: ${selectedMissionType.description}. Mood: serious, tactical.`;

      const ttsPromise = generateTts({ text: briefingText, voice: 'Hadar' });
      const imagePromise = generateMarketingImage({
        prompt: imagePrompt,
        width: 1280,
        height: 720,
      });

      const [ttsResult, imageResult] = await Promise.all([ttsPromise, imagePromise]);

      if (ttsResult.audioDataUri) {
        setGeneratedAudio(ttsResult.audioDataUri);
        await addGeneratedAsset({
            type: 'audio',
            url: ttsResult.audioDataUri,
            prompt: briefingText,
            timestamp: new Date().toISOString()
        });
      } else {
        throw new Error("AI did not return an audio file.");
      }

      if (imageResult.imageUrl) {
        setGeneratedImage(imageResult.imageUrl);
        await addGeneratedAsset({
            type: 'image',
            url: imageResult.imageUrl,
            prompt: imagePrompt,
            timestamp: new Date().toISOString()
        });
      } else {
        setGeneratedImage("https://iili.io/FVlDXn9.png");
      }

      toast({ title: "Assets generated successfully!" });
      onAssetGenerated(); // Refresh the asset library

    } catch (error) {
      console.error("Asset generation failed:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "The AI could not generate assets. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handlePlayPreview = () => {
    if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
    }
  };
  
  const briefingText = selectedMissionType 
    ? `Objective: ${selectedMissionType.description}. Rules: ${selectedMissionType.rules.join('. ')}`
    : "";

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
          <div className="space-y-6">
            <div>
              <label className="text-sm font-medium">1. Select Mission Type</label>
              <Select onValueChange={setSelectedMissionTypeId} disabled={isGenerating}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a mission type..." />
                </SelectTrigger>
                <SelectContent>
                  {missionTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id!}>{type.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={handleGenerate} disabled={isGenerating || !selectedMissionTypeId} className="w-full">
              {isGenerating ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Assets...</>
              ) : (
                <><Wand2 /> Generate Briefing Assets</>
              )}
            </Button>
            
            {generatedAudio && (
                <audio ref={audioRef} src={generatedAudio} className="hidden" />
            )}
          </div>
        </div>

        {/* Right Side: Preview */}
        <div className="bg-card p-6 flex flex-col">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
              <Play />
              Preview
            </CardTitle>
            <CardDescription>
              Your generated video will appear here. Click play to preview.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex items-center justify-center bg-muted/30 rounded-lg p-4 aspect-video relative overflow-hidden">
            {isGenerating && (
              <div className="text-center text-muted-foreground">
                <Loader2 className="h-10 w-10 animate-spin mb-4 mx-auto" />
                <p>Generating...</p>
              </div>
            )}
            {!isGenerating && generatedImage && selectedMissionType && (
              <>
                <Image src={generatedImage} alt="AI generated briefing background" layout="fill" className="object-cover" />
                <div className="absolute inset-0 bg-black/60" />
                <div className="relative z-10 text-white p-8">
                  <h2 className="font-headline text-4xl mb-4 text-primary">{selectedMissionType.name}</h2>
                  <div className="max-h-60 overflow-y-auto pr-4 text-lg leading-relaxed">
                     <AnimatedText text={briefingText} isPlaying={isPlaying} />
                  </div>
                </div>
              </>
            )}
             {!isGenerating && !generatedImage && (
                <div className="text-center text-muted-foreground">
                    <Mic className="h-10 w-10 mx-auto mb-2" />
                    <p>Your preview will appear here</p>
                </div>
            )}
          </CardContent>
          {generatedAudio && !isGenerating && (
            <CardFooter className="p-0 pt-4 flex gap-2">
              <Button onClick={handlePlayPreview} className="w-full">
                <Play /> Play Preview
              </Button>
               <Button asChild className="w-full" variant="outline">
                    <a href={generatedAudio} download={`briefing-audio-${selectedMissionType?.name.replace(/\s/g, '_')}.wav`}>
                        <Download /> Audio
                    </a>
                </Button>
                <Button asChild className="w-full" variant="outline">
                    <a href={generatedImage!} download={`briefing-image-${selectedMissionType?.name.replace(/\s/g, '_')}.png`}>
                        <Download /> Image
                    </a>
                </Button>
            </CardFooter>
          )}
        </div>
      </div>
    </Card>
  );
}
