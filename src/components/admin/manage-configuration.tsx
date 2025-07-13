
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

type ManageConfigurationProps = {
  missionTypes: string[];
  setMissionTypes: React.Dispatch<React.SetStateAction<string[]>>;
  missionThemes: string[];
  setMissionThemes: React.Dispatch<React.SetStateAction<string[]>>;
};

export function ManageConfiguration({
  missionTypes,
  setMissionTypes,
  missionThemes,
  setMissionThemes,
}: ManageConfigurationProps) {
  const [newType, setNewType] = React.useState("");
  const [newTheme, setNewTheme] = React.useState("");

  const handleAddType = () => {
    if (newType && !missionTypes.includes(newType)) {
      setMissionTypes((prev) => [...prev, newType]);
      setNewType("");
    }
  };

  const handleAddTheme = () => {
    if (newTheme && !missionThemes.includes(newTheme)) {
      setMissionThemes((prev) => [...prev, newTheme]);
      setNewTheme("");
    }
  };
  
  const handleRemoveType = (typeToRemove: string) => {
    setMissionTypes(prev => prev.filter(t => t !== typeToRemove));
  }
  
  const handleRemoveTheme = (themeToRemove: string) => {
    setMissionThemes(prev => prev.filter(t => t !== themeToRemove));
  }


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
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="New Mission Type..."
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
            />
            <Button onClick={handleAddType}>
              <PlusCircle />
              Add Type
            </Button>
          </div>
          <Separator />
          <ul className="mt-4 space-y-2">
            {missionTypes.map((type) => (
              <li key={type} className="flex items-center justify-between p-2 bg-card/50 rounded-md">
                <span>{type}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => handleRemoveType(type)}>
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ul>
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
