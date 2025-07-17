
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
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "@/services/localDataService";

export type XPAction = {
  action: string;
  value: number;
};

export type MissionType = {
  id?: string;
  name: string;
  description: string;
  rules: string[];
  xpActions: XPAction[];
  imageUrl?: string;
  isDeleted?: boolean;
};

export type Theme = {
  id?: string;
  name: string;
  description: string;
  rules: string[];
  xpActions: XPAction[];
  imageUrl?: string;
  isDeleted?: boolean;
};

type ManageMissionTypesProps = {
  missionTypes: MissionType[];
  onAdd: (type: Omit<MissionType, 'id'>) => Promise<void>;
  onDelete: (typeId: string) => Promise<void>;
};

export function ManageMissionTypes({
  missionTypes,
  onAdd,
  onDelete
}: ManageMissionTypesProps) {
  const [newTypeName, setNewTypeName] = React.useState("");
  const [newTypeDescription, setNewTypeDescription] = React.useState("");
  const [newTypeRules, setNewTypeRules] = React.useState<string[]>([]);
  const [currentTypeRule, setCurrentTypeRule] = React.useState("");
  const [newTypeXPActions, setNewTypeXPActions] = React.useState<XPAction[]>([]);
  const [newTypeImageUrl, setNewTypeImageUrl] = React.useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  
  const handleAddTypeRule = () => {
    if (currentTypeRule.trim()) {
      setNewTypeRules([...newTypeRules, currentTypeRule.trim()]);
      setCurrentTypeRule("");
    }
  };

  const handleRemoveTypeRule = (index: number) => {
    setNewTypeRules(newTypeRules.filter((_, i) => i !== index));
  };

  const handleAddTypeXPAction = () => {
    setNewTypeXPActions([...newTypeXPActions, { action: "", value: 0 }]);
  };

  const handleTypeXPActionChange = (index: number, field: keyof XPAction, value: string | number) => {
    const updatedActions = [...newTypeXPActions];
    if (field === "value" && typeof value === 'string') {
        updatedActions[index][field] = parseInt(value, 10) || 0;
    } else if(field === "action" && typeof value === 'string') {
        updatedActions[index][field] = value;
    }
    setNewTypeXPActions(updatedActions);
  };

  const handleRemoveTypeXPAction = (index: number) => {
    setNewTypeXPActions(newTypeXPActions.filter((_, i) => i !== index));
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      toast({ title: "Uploading image...", description: "Please wait while the image is being uploaded." });
      try {
        const imageUrl = await uploadImage(file, `mission-type-images/${file.name}-${Date.now()}`);
        setNewTypeImageUrl(imageUrl);
        toast({ title: "Image Uploaded!", description: "You can now add the mission type." });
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

  const handleAddType = async () => {
    if (newTypeName && newTypeDescription && !isSubmitting) {
      setIsSubmitting(true);
      try {
        const newType: Omit<MissionType, 'id'> = {
            name: newTypeName,
            description: newTypeDescription,
            rules: newTypeRules,
            xpActions: newTypeXPActions.map(action => ({ ...action })), // Ensure plain objects
            imageUrl: newTypeImageUrl,
        };
        
        await onAdd(newType);

        // Reset form state only on success
        setNewTypeName("");
        setNewTypeDescription("");
        setNewTypeRules([]);
        setCurrentTypeRule("");
        setNewTypeXPActions([]);
        setNewTypeImageUrl(undefined);
        const fileInput = document.getElementById('type-image-upload') as HTMLInputElement;
        if (fileInput) fileInput.value = "";
        toast({ title: "Mission Type Added!" });

      } catch (error) {
        toast({ variant: "destructive", title: "Failed to add Mission Type." });
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Mission Types</CardTitle>
        <CardDescription>
          Manage reusable objectives.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div>
          <div className="space-y-4 p-4 border rounded-md">
            <div>
              <Label htmlFor="new-type-name">New Mission Type Name</Label>
              <Input
                id="new-type-name"
                placeholder="e.g., King of the Hill"
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
                disabled={isSubmitting || isUploading}
              />
            </div>
            <div>
               <Label htmlFor="new-type-description">Description</Label>
              <Textarea
                id="new-type-description"
                placeholder="A brief, one-sentence summary of the mission."
                value={newTypeDescription}
                onChange={(e) => setNewTypeDescription(e.target.value)}
                rows={2}
                disabled={isSubmitting || isUploading}
              />
            </div>
            <div>
              <Label htmlFor="new-type-rule">Rules</Label>
              <div className="space-y-2">
                {newTypeRules.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                    {newTypeRules.map((rule, index) => (
                      <li key={index} className="flex items-center justify-between">
                        <span>{rule}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveTypeRule(index)} disabled={isSubmitting || isUploading}>
                          <X className="h-4 w-4"/>
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex items-center gap-2">
                  <Input
                    id="new-type-rule"
                    placeholder="Enter a rule and click Add"
                    value={currentTypeRule}
                    onChange={(e) => setCurrentTypeRule(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTypeRule(); } }}
                    disabled={isSubmitting || isUploading}
                  />
                   <Button onClick={handleAddTypeRule} size="sm" disabled={isSubmitting || isUploading}>Add Rule</Button>
                </div>
              </div>
            </div>
            <div>
              <Label>XP System</Label>
              <div className="space-y-2">
                {newTypeXPActions.map((xp, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input 
                      placeholder="Action (e.g., Kill)" 
                      value={xp.action}
                      onChange={(e) => handleTypeXPActionChange(index, 'action', e.target.value)}
                      disabled={isSubmitting || isUploading}
                    />
                    <Input 
                      type="number" 
                      placeholder="XP Value" 
                      value={xp.value}
                      onChange={(e) => handleTypeXPActionChange(index, 'value', e.target.value)}
                      className="w-24"
                      disabled={isSubmitting || isUploading}
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveTypeXPAction(index)} disabled={isSubmitting || isUploading}>
                      <X className="h-4 w-4 text-muted-foreground"/>
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={handleAddTypeXPAction} className="mt-2" disabled={isSubmitting || isUploading}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add XP Action
              </Button>
            </div>
             <div>
                <Label htmlFor="type-image-upload">Reference Image (Optional)</Label>
                <Input id="type-image-upload" type="file" onChange={handleImageChange} accept="image/*" disabled={isSubmitting || isUploading} />
                <p className="text-xs text-muted-foreground mt-1">Upload an image explaining this mission type.</p>
            </div>
            <Button onClick={handleAddType} className="w-full" disabled={isSubmitting || isUploading || !newTypeName || !newTypeDescription}>
               {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
              {isSubmitting ? "Adding..." : "Add Mission Type"}
            </Button>
          </div>
          <Separator className="my-4"/>
          <h3 className="font-bold text-lg mb-2">Saved Types</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {missionTypes.map((type) => (
                <Accordion type="single" collapsible className="w-full" key={type.id}>
                    <AccordionItem value={type.id || type.name} className="border rounded-md mb-2">
                        <div className="flex items-center justify-between px-4">
                           <AccordionTrigger className="flex-grow text-left text-base py-4 hover:no-underline">
                              {type.name}
                            </AccordionTrigger>
                           <div className="flex items-center gap-2">
                                {type.imageUrl && (
                                    <a href={type.imageUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                        <ImageIcon className="h-5 w-5" />
                                    </a>
                                )}
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => onDelete(type.id!)}>
                                    <Trash2 size={16} />
                                </Button>
                              </div>
                        </div>
                        <AccordionContent className="px-4 text-sm text-muted-foreground space-y-4">
                        <div className="flex gap-4 pt-4">
                            {type.imageUrl && <Image src={type.imageUrl} alt={type.name} width={150} height={100} className="rounded-md object-cover" />}
                            <div className="flex-1">
                            <p className="font-medium text-foreground">Description:</p>
                            <p>{type.description}</p>
                            </div>
                        </div>
                        {type.rules && type.rules.length > 0 && (
                            <div>
                            <p className="font-medium text-foreground">Rules:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                {type.rules.map((rule, i) => <li key={i}>{rule}</li>)}
                            </ul>
                            </div>
                        )}
                        {type.xpActions && type.xpActions.length > 0 && (
                            <div>
                                <h4 className="font-medium text-foreground">XP System</h4>
                                <ul className="list-disc pl-5 space-y-1">
                                {type.xpActions.map((action, i) => (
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
