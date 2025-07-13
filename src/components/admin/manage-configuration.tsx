
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export type MissionType = {
  name: string;
  rules: string;
};

type ManageConfigurationProps = {
  missionTypes: MissionType[];
  setMissionTypes: React.Dispatch<React.SetStateAction<MissionType[]>>;
  missionThemes: string[];
  setMissionThemes: React.Dispatch<React.SetStateAction<string[]>>;
};

export function ManageConfiguration({
  missionTypes,
  setMissionTypes,
  missionThemes,
  setMissionThemes,
}: ManageConfigurationProps) {
  const [newTypeName, setNewTypeName] = React.useState("");
  const [newTypeRules, setNewTypeRules] = React.useState("");
  const [newTheme, setNewTheme] = React.useState("");

  const handleAddType = () => {
    if (newTypeName && newTypeRules && !missionTypes.some(t => t.name === newTypeName)) {
      setMissionTypes((prev) => [...prev, { name: newTypeName, rules: newTypeRules }]);
      setNewTypeName("");
      setNewTypeRules("");
    }
  };

  const handleAddTheme = () => {
    if (newTheme && !missionThemes.includes(newTheme)) {
      setMissionThemes((prev) => [...prev, newTheme]);
      setNewTheme("");
    }
  };

  const handleRemoveType = (typeToRemove: string) => {
    setMissionTypes(prev => prev.filter(t => t.name !== typeToRemove));
  };

  const handleRemoveTheme = (themeToRemove: string) => {
    setMissionThemes(prev => prev.filter(t => t !== themeToRemove));
  };

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="font-headline text-destructive">Mission Configuration</CardTitle>
        <CardDescription>
          Manage reusable mission types and themes for quick event setup.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div>
          <h3 className="font-bold mb-4">Manage Mission Types</h3>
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
               <Label htmlFor="new-type-rules">Rules</Label>
              <Textarea
                id="new-type-rules"
                placeholder="Describe the objectives, spawn rules, etc."
                value={newTypeRules}
                onChange={(e) => setNewTypeRules(e.target.value)}
              />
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
                <AccordionContent className="px-4 text-sm text-muted-foreground">
                  {type.rules}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <div>
          <h3 className="font-bold mb-4">Manage Mission Themes</h3>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="New Mission Theme..."
              value={newTheme}
              onChange={(e) => setNewTheme(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTheme()}
            />
            <Button onClick={handleAddTheme}>
              <PlusCircle />
              Add Theme
            </Button>
          </div>
          <Separator />
          <ul className="mt-4 space-y-2">
            {missionThemes.map((theme) => (
              <li key={theme} className="flex items-center justify-between p-2 bg-card/50 rounded-md">
                <span>{theme}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => handleRemoveTheme(theme)}>
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
