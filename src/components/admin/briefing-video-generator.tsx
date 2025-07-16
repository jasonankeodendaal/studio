
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, Clapperboard, Play, Download, Wand2, Mic, Upload, Film, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import type { MissionType } from "./manage-mission-types";
import { generateTts } from "@/ai/flows/generate-tts-flow";
import { generateMarketingImage } from "@/ai/flows/generate-marketing-image-flow";
import { addGeneratedAsset } from "@/services/localDataService";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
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

export function BriefingVideoGenerator({ missionTypes, onAssetGenerated }: { missionTypes: MissionType[], onAssetGenerated: () => void; }) {
  const [selectedMissionTypeId, setSelectedMissionTypeId] = React.useState<string | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedAudio, setGeneratedAudio] = React.useState<string | null>(null);
  const [backgroundAsset, setBackgroundAsset] = React.useState<{type: 'image' | 'video', url: string} | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [briefingText, setBriefingText] = React.useState("");
  const [selectedVoice, setSelectedVoice] = React.useState<any>("Hadar");
  
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const selectedMissionType = missionTypes.find(m => m.id === selectedMissionTypeId);

  React.useEffect(() => {
    if (selectedMissionType) {
        setBriefingText(`Mission Type: ${selectedMissionType.name}. Objective: ${selectedMissionType.description}. Rules: ${selectedMissionType.rules.join('. ')}. Good luck, Operator.`);
    } else {
        setBriefingText("");
    }
  }, [selectedMissionType]);
  
  React.useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const handlePlay = () => {
        setIsPlaying(true);
        if(videoRef.current) videoRef.current.play();
    };
    const handlePause = () => {
        setIsPlaying(false);
        if(videoRef.current) videoRef.current.pause();
    };
    const handleEnded = () => {
        setIsPlaying(false);
        if(videoRef.current) videoRef.current.pause();
    };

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
    if (!briefingText) {
      toast({ variant: "destructive", title: "Please enter a briefing script." });
      return;
    }

    setIsGenerating(true);
    setGeneratedAudio(null);

    try {
      toast({ title: "Generating audio...", description: "AI is creating the voiceover. This may take a moment." });
      
      const ttsResult = await generateTts({ text: briefingText, voice: selectedVoice });

      if (ttsResult.audioDataUri) {
        setGeneratedAudio(ttsResult.audioDataUri);
        await addGeneratedAsset({
            type: 'audio',
            url: ttsResult.audioDataUri,
            prompt: briefingText,
            timestamp: new Date().toISOString()
        });
        toast({ title: "Audio generated successfully!" });
        onAssetGenerated(); // Refresh the asset library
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
  
  const handlePlayPreview = () => {
    if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
    }
     if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play();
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
                <Label>1. Select Mission Type (Optional)</Label>
                <Select onValueChange={setSelectedMissionTypeId} disabled={isGenerating}>
                    <SelectTrigger>
                    <SelectValue placeholder="Choose a mission to auto-fill script..." />
                    </SelectTrigger>
                    <SelectContent>
                    {missionTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id!}>{type.name}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                 <p className="text-xs text-muted-foreground mt-1">This will populate the script below.</p>
            </div>
             <div>
                <Label>2. Edit Briefing Script</Label>
                <Textarea 
                    value={briefingText}
                    onChange={(e) => setBriefingText(e.target.value)}
                    rows={6}
                    placeholder="Enter the mission briefing script here..."
                    disabled={isGenerating}
                />
            </div>
            <div>
                 <Label>3. Select AI Voice</Label>
                 <Select onValueChange={setSelectedVoice} defaultValue={selectedVoice} disabled={isGenerating}>
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Hadar">Commander (Male, Deep)</SelectItem>
                        <SelectItem value="Algenib">Analyst (Female, Clear)</SelectItem>
                        <SelectItem value="Enif">Operator (Male, Calm)</SelectItem>
                        <SelectItem value="Achernar">Dispatch (Female, Neutral)</SelectItem>
                    </SelectContent>
                 </Select>
            </div>
            <Button onClick={handleGenerate} disabled={isGenerating || !briefingText} className="w-full">
              {isGenerating ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Audio...</>
              ) : (
                <><Wand2 /> Generate Briefing Audio</>
              )}
            </Button>
            
             <Tabs defaultValue="upload-bg">
                <TabsList className="grid w-full grid-cols-1">
                    <TabsTrigger value="upload-bg">4. Upload Background (Video/Image)</TabsTrigger>
                </TabsList>
                <TabsContent value="upload-bg" className="pt-4">
                     <Input 
                        type="file" 
                        accept="video/*,image/*" 
                        onChange={handleFileChange} 
                        disabled={isGenerating}
                    />
                     <p className="text-xs text-muted-foreground mt-1">Upload a video or image file.</p>
                </TabsContent>
            </Tabs>
            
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
          <CardContent className="flex-grow flex items-center justify-center bg-muted/30 rounded-lg p-0 aspect-video relative overflow-hidden">
            {isGenerating && (
              <div className="text-center text-muted-foreground z-10">
                <Loader2 className="h-10 w-10 animate-spin mb-4 mx-auto" />
                <p>Generating...</p>
              </div>
            )}
            {!isGenerating && backgroundAsset && (
                 <>
                    {backgroundAsset.type === 'image' && (
                        <Image src={backgroundAsset.url} alt="Briefing background" layout="fill" className="object-cover" />
                    )}
                    {backgroundAsset.type === 'video' && (
                        <video ref={videoRef} src={backgroundAsset.url} muted loop className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-black/60" />
                    <div className="relative z-10 text-white p-8">
                        {selectedMissionType && <h2 className="font-headline text-4xl mb-4 text-primary">{selectedMissionType.name}</h2>}
                        <div className="max-h-60 overflow-y-auto pr-4 text-lg leading-relaxed">
                            <AnimatedText text={briefingText} isPlaying={isPlaying} />
                        </div>
                    </div>
                </>
            )}
             {!isGenerating && !backgroundAsset && (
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
                    <a href={generatedAudio} download={`briefing-audio-${selectedMissionType?.name.replace(/\s/g, '_') || 'custom'}.wav`}>
                        <Download /> Audio
                    </a>
                </Button>
                <Button asChild className="w-full" variant="outline">
                    <a href={backgroundAsset.url} download={`briefing-background-${selectedMissionType?.name.replace(/\s/g, '_') || 'custom'}`}>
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
