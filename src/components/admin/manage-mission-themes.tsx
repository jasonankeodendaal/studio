
"use client";

import * as React from "react";
import Image from "next/image";
import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, X, ImageIcon, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { Theme, XPAction } from "./manage-mission-types";
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "@/services/localDataService";

type ManageMissionThemesProps = {
  missionThemes: Theme[];
  onAdd: (theme: Omit<Theme, 'id'>) => Promise<void>;
  onDelete: (themeId: string) => Promise<void>;
};

export function ManageMissionThemes({
  missionThemes,
  onAdd,
  onDelete
}: ManageMissionThemesProps) {
  const [newThemeName, setNewThemeName] = React.useState("");
  const [newThemeDescription, setNewThemeDescription] = React.useState("");
  const [newThemeRules, setNewThemeRules] = React.useState<string[]>([]);
  const [currentThemeRule, setCurrentThemeRule] = React.useState("");
  const [newThemeXPActions, setNewThemeXPActions] = React.useState<XPAction[]>([]);
  const [newThemeImageUrl, setNewThemeImageUrl] = React.useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const handleAddThemeRule = () => {
    if (currentThemeRule.trim()) {
      setNewThemeRules([...newThemeRules, currentThemeRule.trim()]);
      setCurrentThemeRule("");
    }
  };

  const handleRemoveThemeRule = (index: number) => {
    setNewThemeRules(newThemeRules.filter((_, i) => i !== index));
  };

  const handleAddThemeXPAction = () => {
    setNewThemeXPActions([...newThemeXPActions, { action: "", value: 0 }]);
  };

  const handleThemeXPActionChange = (index: number, field: keyof XPAction, value: string | number) => {
    const updatedActions = [...newThemeXPActions];
    if (field === "value" && typeof value === 'string') {
        updatedActions[index][field] = parseInt(value, 10) || 0;
    } else if(field === "action" && typeof value === 'string') {
        updatedActions[index][field] = value;
    }
    setNewThemeXPActions(updatedActions);
  };
  
  const handleRemoveThemeXPAction = (index: number) => {
    setNewThemeXPActions(newThemeXPActions.filter((_, i) => i !== index));
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      toast({ title: "Uploading image...", description: "Please wait while the image is being uploaded." });
      try {
        const imageUrl = await uploadImage(file, `mission-theme-images/${file.name}-${Date.now()}`);
        setNewThemeImageUrl(imageUrl);
        toast({ title: "Image Uploaded!", description: "You can now add the mission theme." });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Image Upload Failed",
          description: "Could not upload image. Please try again.",
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleAddTheme = async () => {
    if (newThemeName && newThemeDescription && !isSubmitting) {
      setIsSubmitting(true);
      try {
        const newTheme: Omit<Theme, 'id'> = {
          name: newThemeName,
          description: newThemeDescription,
          rules: newThemeRules,
          xpActions: newThemeXPActions.map(action => ({ ...action })), // Ensure plain objects
          imageUrl: newThemeImageUrl,
        };
        
        await onAdd(newTheme);

        // Reset form state only on success
        setNewThemeName("");
        setNewThemeDescription("");
        setNewThemeRules([]);
        setCurrentThemeRule("");
        setNewThemeXPActions([]);
        setNewThemeImageUrl(undefined);
        const fileInput = document.getElementById('theme-image-upload') as HTMLInputElement;
        if(fileInput) fileInput.value = "";
        toast({ title: "Mission Theme Added!" });
      } catch (error) {
        console.error("Failed to add mission theme:", error);
        toast({
          variant: "destructive",
          title: "Failed to add Mission Theme.",
          description: "An error occurred while saving the theme.",
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Mission Themes</CardTitle>
        <CardDescription>
          Manage atmosphere & style.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div>
           <div className="space-y-4 p-4 border rounded-md">
            <div>
              <Label htmlFor="new-theme-name">New Theme Name</Label>
              <Input
                id="new-theme-name"
                placeholder="e.g., Post-Apocalyptic"
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
                disabled={isSubmitting || isUploading}
              />
            </div>
            <div>
               <Label htmlFor="new-theme-description">Description (Atmosphere & Style)</Label>
              <Textarea
                id="new-theme-description"
                placeholder="Describe the environment, props, and overall feel."
                value={newThemeDescription}
                onChange={(e) => setNewThemeDescription(e.target.value)}
                rows={2}
                disabled={isSubmitting || isUploading}
              />
            </div>
            <div>
              <Label htmlFor="new-theme-rule">Rules & Setup Tips</Label>
               <div className="space-y-2">
                {newThemeRules.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                    {newThemeRules.map((rule, index) => (
                      <li key={index} className="flex items-center justify-between">
                        <span>{rule}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveThemeRule(index)} disabled={isSubmitting || isUploading}>
                          <X className="h-4 w-4"/>
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex items-center gap-2">
                  <Input
                    id="new-theme-rule"
                    placeholder="Enter a rule or tip and click Add"
                    value={currentThemeRule}
                    onChange={(e) => setCurrentThemeRule(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddThemeRule(); } }}
                    disabled={isSubmitting || isUploading}
                  />
                   <Button onClick={handleAddThemeRule} size="sm" disabled={isSubmitting || isUploading}>Add Rule/Tip</Button>
                </div>
              </div>
            </div>
            <div>
              <Label>Theme-Specific XP</Label>
              <div className="space-y-2">
                {newThemeXPActions.map((xp, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input 
                      placeholder="Action (e.g., Confirmed Kill)" 
                      value={xp.action}
                      onChange={(e) => handleThemeXPActionChange(index, 'action', e.target.value)}
                      disabled={isSubmitting || isUploading}
                    />
                    <Input 
                      type="number" 
                      placeholder="XP Value" 
                      value={xp.value}
                      onChange={(e) => handleThemeXPActionChange(index, 'value', e.target.value)}
                      className="w-24"
                      disabled={isSubmitting || isUploading}
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveThemeXPAction(index)} disabled={isSubmitting || isUploading}>
                      <X className="h-4 w-4 text-muted-foreground"/>
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={handleAddThemeXPAction} className="mt-2" disabled={isSubmitting || isUploading}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add XP Action
              </Button>
            </div>
             <div>
                <Label htmlFor="theme-image-upload">Reference Image (Optional)</Label>
                <Input id="theme-image-upload" type="file" onChange={handleImageChange} accept="image/*" disabled={isSubmitting || isUploading} />
                <p className="text-xs text-muted-foreground mt-1">Upload an image representing this mission theme.</p>
            </div>
            <Button onClick={handleAddTheme} className="w-full" disabled={isSubmitting || isUploading || !newThemeName || !newThemeDescription}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
              {isSubmitting ? "Adding..." : "Add Mission Theme"}
            </Button>
          </div>
          <Separator className="my-4"/>
           <h3 className="font-bold text-lg mb-2">Saved Themes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {missionThemes.map((theme) => (
                    <Accordion type="single" collapsible className="w-full" key={theme.id}>
                        <AccordionItem value={theme.id || theme.name} className="border rounded-md mb-2">
                            <div className="flex items-center justify-between px-4">
                               <AccordionTrigger className="flex-grow text-left text-base py-4 hover:no-underline">
                                  {theme.name}
                                </AccordionTrigger>
                               <div className="flex items-center gap-2">
                                    {theme.imageUrl && (
                                        <a href={theme.imageUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                            <ImageIcon className="h-5 w-5" />
                                        </a>
                                    )}
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => onDelete(theme.id!)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </div>
                            <AccordionContent className="px-4 text-sm text-muted-foreground space-y-4">
                                <div className="flex gap-4 pt-4">
                                {theme.imageUrl && <Image src={theme.imageUrl} alt={theme.name} width={150} height={100} className="rounded-md object-cover" />}
                                <div className="flex-1">
                                    <p className="font-medium text-foreground">Description:</p>
                                    <p>{theme.description}</p>
                                </div>
                                </div>
                                {theme.rules && theme.rules.length > 0 && (
                                <div>
                                    <p className="font-medium text-foreground">Rules & Setup Tips:</p>
                                    <ul className="list-disc pl-5 space-y-1">
                                    {theme.rules.map((rule, i) => <li key={i}>{rule}</li>)}
                                    </ul>
                                </div>
                                )}
                                {theme.xpActions && theme.xpActions.length > 0 && (
                                    <div>
                                    <h4 className="font-medium text-foreground">XP System</h4>
                                    <ul className="list-disc pl-5 space-y-1">
                                        {theme.xpActions.map((action, i) => (
                                        <li key={i}>
                                            {action.action}: <span className="font-bold text-primary">{action.value} XP</span>
                                        </li>
                                        ))}
                                    </ul>
                                    </div>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                ))}
            </div>
        </div>
      </CardContent>
    </>
  );
}
