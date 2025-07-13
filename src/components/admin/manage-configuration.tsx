
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export type XPAction = {
  action: string;
  value: number;
};

export type MissionType = {
  name: string;
  description: string;
  rules: string[];
  xpActions: XPAction[];
};

export type Theme = {
  name: string;
  description: string;
  rules: string[];
  xpActions: XPAction[];
};

type ManageConfigurationProps = {
  missionTypes: MissionType[];
  setMissionTypes: React.Dispatch<React.SetStateAction<MissionType[]>>;
  missionThemes: Theme[];
  setMissionThemes: React.Dispatch<React.SetStateAction<Theme[]>>;
};

export function ManageConfiguration({
  missionTypes,
  setMissionTypes,
  missionThemes,
  setMissionThemes,
}: ManageConfigurationProps) {
  const [newTypeName, setNewTypeName] = React.useState("");
  const [newTypeDescription, setNewTypeDescription] = React.useState("");
  const [newTypeRules, setNewTypeRules] = React.useState<string[]>([]);
  const [currentTypeRule, setCurrentTypeRule] = React.useState("");
  const [newTypeXPActions, setNewTypeXPActions] = React.useState<XPAction[]>([]);
  
  const [newThemeName, setNewThemeName] = React.useState("");
  const [newThemeDescription, setNewThemeDescription] = React.useState("");
  const [newThemeRules, setNewThemeRules] = React.useState<string[]>([]);
  const [currentThemeRule, setCurrentThemeRule] = React.useState("");
  const [newThemeXPActions, setNewThemeXPActions] = React.useState<XPAction[]>([]);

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

  const handleAddType = () => {
    if (newTypeName && newTypeDescription && !missionTypes.some(t => t.name === newTypeName)) {
      setMissionTypes((prev) => [...prev, { name: newTypeName, description: newTypeDescription, rules: newTypeRules, xpActions: newTypeXPActions }]);
      setNewTypeName("");
      setNewTypeDescription("");
      setNewTypeRules([]);
      setCurrentTypeRule("");
      setNewTypeXPActions([]);
    }
  };
  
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

  const handleAddTheme = () => {
    if (newThemeName && newThemeDescription && !missionThemes.some(t => t.name === newThemeName)) {
      setMissionThemes((prev) => [...prev, { name: newThemeName, description: newThemeDescription, rules: newThemeRules, xpActions: newThemeXPActions }]);
      setNewThemeName("");
      setNewThemeDescription("");
      setNewThemeRules([]);
      setCurrentThemeRule("");
      setNewThemeXPActions([]);
    }
  };

  const handleRemoveType = (typeToRemove: string) => {
    setMissionTypes(prev => prev.filter(t => t.name !== typeToRemove));
  };

  const handleRemoveTheme = (themeToRemove: string) => {
    setMissionThemes(prev => prev.filter(t => t.name !== themeToRemove));
  };

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Mission Configuration</CardTitle>
        <CardDescription>
          Manage reusable mission types and themes for quick event setup.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div>
          <h3 className="font-bold mb-4 text-lg">Manage Mission Types</h3>
          <div className="space-y-4 p-4 border rounded-md">
            <div>
              <Label htmlFor="new-type-name">New Mission Type Name</Label>
              <Input
                id="new-type-name"
                placeholder="e.g., King of the Hill"
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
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
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveTypeRule(index)}>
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
                  />
                   <Button onClick={handleAddTypeRule} size="sm">Add Rule</Button>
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
                    />
                    <Input 
                      type="number" 
                      placeholder="XP Value" 
                      value={xp.value}
                      onChange={(e) => handleTypeXPActionChange(index, 'value', e.target.value)}
                      className="w-24"
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveTypeXPAction(index)}>
                      <X className="h-4 w-4 text-muted-foreground"/>
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={handleAddTypeXPAction} className="mt-2">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add XP Action
              </Button>
            </div>
            <Button onClick={handleAddType} className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Mission Type
            </Button>
          </div>
          <Separator className="my-4"/>
          <Accordion type="single" collapsible className="w-full">
            {missionTypes.map((type) => (
              <AccordionItem value={type.name} key={type.name}>
                 <div className="flex items-center justify-between">
                    <AccordionTrigger className="flex-grow">{type.name}</AccordionTrigger>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => handleRemoveType(type.name)}>
                        <Trash2 size={16} />
                    </Button>
                 </div>
                <AccordionContent className="px-4 text-sm text-muted-foreground space-y-4">
                  <div>
                    <p className="font-medium text-foreground">Description:</p>
                    <p>{type.description}</p>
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
            ))}
          </Accordion>
        </div>
        
        <Separator />

        <div>
          <h3 className="font-bold mb-4 text-lg">Manage Mission Themes</h3>
           <div className="space-y-4 p-4 border rounded-md">
            <div>
              <Label htmlFor="new-theme-name">New Theme Name</Label>
              <Input
                id="new-theme-name"
                placeholder="e.g., Post-Apocalyptic"
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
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
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveThemeRule(index)}>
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
                  />
                   <Button onClick={handleAddThemeRule} size="sm">Add Rule/Tip</Button>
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
                    />
                    <Input 
                      type="number" 
                      placeholder="XP Value" 
                      value={xp.value}
                      onChange={(e) => handleThemeXPActionChange(index, 'value', e.target.value)}
                      className="w-24"
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveThemeXPAction(index)}>
                      <X className="h-4 w-4 text-muted-foreground"/>
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={handleAddThemeXPAction} className="mt-2">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add XP Action
              </Button>
            </div>
            <Button onClick={handleAddTheme} className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Mission Theme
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
    </Card>
  );
}
