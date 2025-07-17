
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Rank } from "@/lib/types";
import { RankIcon } from "@/components/rank-icon";
import { Award, Check } from "lucide-react";

type RankDetailsDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  rank: Rank;
};

export function RankDetailsDialog({ isOpen, onOpenChange, rank }: RankDetailsDialogProps) {

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <RankIcon rankName={rank.name} className="w-20 h-20" />
            <div>
              <DialogTitle className="text-2xl font-headline">{rank.name}</DialogTitle>
              <DialogDescription>Tier: {rank.tier}</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div className="flex justify-between items-center bg-muted p-3 rounded-md">
                <div className="flex items-center gap-2 font-bold">
                    <Award className="h-4 w-4" />
                    XP Required:
                </div>
                <div className="text-lg font-headline text-primary">{rank.xp.toLocaleString()} XP</div>
            </div>

            <div>
                <h4 className="font-semibold mb-2">Perks Unlocked:</h4>
                 {rank.perks && rank.perks.length > 0 ? (
                    <ul className="space-y-2">
                        {rank.perks.map((perk, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                                <Check className="h-4 w-4 mt-1 text-primary flex-shrink-0" />
                                <span>{perk}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center p-4 border border-dashed rounded-md">No specific perks are unlocked at this rank.</p>
                )}
            </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
