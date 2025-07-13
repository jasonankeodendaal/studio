"use client";

import React, { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input';
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area';
import { Skeleton } from "@/components/ui/skeleton";
import { generateSquadAction } from '@/app/dashboard/actions';
import { missions, availableMembers } from '@/lib/mock-data';
import type { SuggestSquadInput, SuggestSquadOutput } from '@/ai/flows/suggest-squad';
import { useToast } from '@/hooks/use-toast';
import { Bot, UserCheck, ShieldQuestion } from 'lucide-react';

type Member = SuggestSquadInput['availableMembers'][0];

export function SquadFormation() {
  const [mission, setMission] = useState<typeof missions[0] | undefined>(undefined);
  const [selectedMembers, setSelectedMembers] = useState<Member[]>([]);
  const [squadSize, setSquadSize] = useState(4);
  const [result, setResult] = useState<SuggestSquadOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleMemberToggle = (member: Member) => {
    setSelectedMembers(prev =>
      prev.some(m => m.name === member.name)
        ? prev.filter(m => m.name !== member.name)
        : [...prev, member]
    );
  };

  const handleSubmit = () => {
    if (!mission) {
      toast({ variant: "destructive", title: "Error", description: "Please select a mission." });
      return;
    }
    if (selectedMembers.length < squadSize) {
      toast({ variant: "destructive", title: "Error", description: `Please select at least ${squadSize} members.` });
      return;
    }

    setResult(null);
    startTransition(async () => {
      const input: SuggestSquadInput = {
        missionDetails: mission.details,
        availableMembers: selectedMembers,
        squadSize: squadSize,
      };
      const response = await generateSquadAction(input);
      if (response.success && response.data) {
        setResult(response.data);
      } else {
        toast({ variant: "destructive", title: "AI Error", description: response.error });
      }
    });
  };

  return (
    <Card className="h-full border-destructive/20 bg-card/80 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-destructive">AI Squad Builder</CardTitle>
        <CardDescription>Configure parameters and generate an optimal squad.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>1. Select Mission</Label>
          <Select onValueChange={(val) => setMission(missions.find(m => m.name === val))}>
            <SelectTrigger><SelectValue placeholder="Choose a mission..." /></SelectTrigger>
            <SelectContent>
              {missions.map(m => <SelectItem key={m.name} value={m.name}>{m.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>2. Select Members ({selectedMembers.length})</Label>
              <ScrollArea className="h-40 rounded-md border p-2">
                <div className="space-y-2">
                  {availableMembers.map(member => (
                    <div key={member.name} className="flex items-center space-x-2">
                      <Checkbox
                        id={member.name}
                        checked={selectedMembers.some(m => m.name === member.name)}
                        onCheckedChange={() => handleMemberToggle(member)}
                      />
                      <label htmlFor={member.name} className="text-sm font-medium leading-none">
                        {member.name}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
            <div className="space-y-2">
                <Label>3. Squad Size</Label>
                <Input
                    type="number"
                    value={squadSize}
                    onChange={(e) => setSquadSize(Math.max(1, parseInt(e.target.value) || 1))}
                    min="1"
                    max={availableMembers.length}
                />
            </div>
        </div>

        <Button onClick={handleSubmit} disabled={isPending} className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground">
          <Bot className="mr-2 h-5 w-5" />
          {isPending ? 'Analyzing...' : 'Generate Squad'}
        </Button>

        {isPending && (
          <div className="space-y-4 pt-4">
            <Skeleton className="h-8 w-1/2" />
            <div className="space-y-2">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-4/5" />
            </div>
            <Skeleton className="h-8 w-1/3 mt-4" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
            </div>
          </div>
        )}

        {result && (
          <div className="pt-4 space-y-4 animate-in fade-in-50">
            <div>
              <h4 className="font-headline text-lg flex items-center gap-2"><UserCheck />Suggested Squad</h4>
              <ul className="mt-2 space-y-2">
                {result.suggestedSquad.map(member => (
                  <li key={member.name} className="text-sm p-2 bg-secondary/50 rounded-md">
                    <p className="font-bold">{member.name}</p>
                    <p className="text-muted-foreground italic">"{member.justification}"</p>
                  </li>
                ))}
              </ul>
            </div>
             <div>
              <h4 className="font-headline text-lg flex items-center gap-2"><ShieldQuestion />Balance Analysis</h4>
              <p className="text-sm mt-2 text-muted-foreground">{result.squadBalanceAnalysis}</p>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  );
}
