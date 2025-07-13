
"use client";

import * as React from "react";
import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { Theme, XPAction } from "./manage-mission-types";
import { useToast } from "@/hooks/use-toast";
import { addMissionTheme, deleteMissionTheme } from "@/services/configService";

type ManageMissionThemesProps = {
  missionThemes: Theme[];
};

export function ManageMissionThemes({
  missionThemes,
}: ManageMissionThemesProps) {
  const [newThemeName, setNewThemeName] = React.useState("");
  const [newThemeDescription, setNewThemeDescription] = React.useState("");
  const [newThemeRules, setNewThemeRules] = React.useState<string[]>([]);
  const [currentThemeRule, setCurrentThemeRule] = React.useState("");
  const [newThemeXPActions, setNewThemeXPActions] = React.useState<XPAction[]>([]);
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

  const handleAddTheme = async () => {
    if (newThemeName && newThemeDescription && !isSubmitting) {
      setIsSubmitting(true);
      
      const newTheme: Omit<Theme, 'id'> = {
        name: newThemeName,
        description: newThemeDescription,
        rules: newThemeRules,
        xpActions: newThemeXPActions,
      };

      try {
        await addMissionTheme(newTheme);
        toast({ title: "Mission Theme Added" });
        setNewThemeName("");
        setNewThemeDescription("");
        setNewThemeRules([]);
        setCurrentThemeRule("");
        setNewThemeXPActions([]);
      } catch (error) {
         toast({ variant: "destructive", title: "Failed to Add Theme" });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleRemoveTheme = async (themeName: string) => {
    try {
      await deleteMissionTheme(themeName);
      toast({ title: "Mission Theme Removed", variant: "destructive" });
    } catch(error) {
      toast({ variant: "destructive", title: "Failed to Remove Theme" });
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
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
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveThemeRule(index)} disabled={isSubmitting}>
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
                    disabled={isSubmitting}
                  />
                   <Button onClick={handleAddThemeRule} size="sm" disabled={isSubmitting}>Add Rule/Tip</Button>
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
                      disabled={isSubmitting}
                    />
                    <Input 
                      type="number" 
                      placeholder="XP Value" 
                      value={xp.value}
                      onChange={(e) => handleThemeXPActionChange(index, 'value', e.target.value)}
                      className="w-24"
                      disabled={isSubmitting}
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveThemeXPAction(index)} disabled={isSubmitting}>
                      <X className="h-4 w-4 text-muted-foreground"/>
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={handleAddThemeXPAction} className="mt-2" disabled={isSubmitting}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add XP Action
              </Button>
            </div>
            <Button onClick={handleAddTheme} className="w-full" disabled={isSubmitting}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {isSubmitting ? "Adding..." : "Add Mission Theme"}
            </Button>
          </div>
          <Separator className="my-4"/>
          <Accordion type="single" collapsible className="w-full">
            {missionThemes.map((theme) => (
              <AccordionItem value={theme.name} key={theme.name}>
                 <div className="flex items-center justify-between">
                    <AccordionTrigger className="flex-grow">{theme.name}</AccordionTrigger>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => handleRemoveTheme(theme.name)}>
                        <Trash2 size={16} />
                    </Button>
                 </div>
                <AccordionContent className="px-4 text-sm text-muted-foreground space-y-4">
                  <div>
                    <p className="font-medium text-foreground">Description:</p>
                    <p>{theme.description}</p>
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
            ))}
          </Accordion>
        </div>
      </CardContent>
    </>
  );
}
