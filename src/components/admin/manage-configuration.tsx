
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
  atmosphere: string;
  rules: string;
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
  const [currentRule, setCurrentRule] = React.useState("");
  const [newTypeXPActions, setNewTypeXPActions] = React.useState<XPAction[]>([]);
  
  const [newThemeName, setNewThemeName] = React.useState("");
  const [newThemeAtmosphere, setNewThemeAtmosphere] = React.useState("");
  const [newThemeRules, setNewThemeRules] = React.useState("");
  const [newThemeXPActions, setNewThemeXPActions] = React.useState<XPAction[]>([]);

  const handleAddRule = () => {
    if (currentRule.trim()) {
      setNewTypeRules([...newTypeRules, currentRule.trim()]);
      setCurrentRule("");
    }
  };

  const handleRemoveRule = (index: number) => {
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
      setCurrentRule("");
      setNewTypeXPActions([]);
    }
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
    if (newThemeName && newThemeAtmosphere && newThemeRules && !missionThemes.some(t => t.name === newThemeName)) {
      setMissionThemes((prev) => [...prev, { name: newThemeName, atmosphere: newThemeAtmosphere, rules: newThemeRules, xpActions: newThemeXPActions }]);
      setNewThemeName("");
      setNewThemeAtmosphere("");
      setNewThemeRules("");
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
                <ul className="list-disc pl-5 space-y-1">
                  {newTypeRules.map((rule, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <span>{rule}</span>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveRule(index)}>
                        <X className="h-4 w-4 text-muted-foreground"/>
                      </Button>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-2">
                  <Input
                    id="new-type-rule"
                    placeholder="Enter a rule and click Add"
                    value={currentRule}
                    onChange={(e) => setCurrentRule(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddRule(); } }}
                  />
                   <Button onClick={handleAddRule} size="sm">Add</Button>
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
                <PlusCircle className="mr-2" />
                Add XP Action
              </Button>
            </div>
            <Button onClick={handleAddType} className="w-full">
              <PlusCircle />
              Add Type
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
                    <p className="whitespace-pre-wrap font-medium text-foreground">Description:</p>
                    <p className="whitespace-pre-wrap">{type.description}</p>
                  </div>
                  <div>
                    <p className="whitespace-pre-wrap font-medium text-foreground">Rules:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      {type.rules.map((rule, i) => <li key={i}>{rule}</li>)}
                    </ul>
                  </div>
                   {type.xpActions && type.xpActions.length > 0 && (
                      <div className="mt-2">
                        <h4 className="font-bold text-foreground mb-2">XP System</h4>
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
               <Label htmlFor="new-theme-atmosphere">Atmosphere</Label>
              <Textarea
                id="new-theme-atmosphere"
                placeholder="Describe the environment, props, and overall feel."
                value={newThemeAtmosphere}
                onChange={(e) => setNewThemeAtmosphere(e.target.value)}
              />
            </div>
            <div>
               <Label htmlFor="new-theme-rules">Rules & Setup Tips</Label>
              <Textarea
                id="new-theme-rules"
                placeholder="Enter theme-specific rules, win conditions, and setup advice."
                value={newThemeRules}
                onChange={(e) => setNewThemeRules(e.target.value)}
              />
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
                <PlusCircle className="mr-2" />
                Add XP Action
              </Button>
            </div>
            <Button onClick={handleAddTheme} className="w-full">
              <PlusCircle />
              Add Theme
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
                    <p className="whitespace-pre-wrap font-medium text-foreground">Atmosphere:</p>
                    <p className="whitespace-pre-wrap">{theme.atmosphere}</p>
                  </div>
                  <div>
                    <p className="whitespace-pre-wrap font-medium text-foreground">Rules & Setup Tips:</p>
                    <p className="whitespace-pre-wrap">{theme.rules}</p>
                  </div>
                  {theme.xpActions && theme.xpActions.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-bold text-foreground mb-2">XP System</h4>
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

    