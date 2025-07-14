
"use client";

import * as React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ranks } from "@/lib/mock-data";
import { Search } from "@/components/ui/search";
import { X } from "lucide-react";
import { Button } from "../ui/button";

type PlayerLogsFiltersProps = {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  rankFilter: string;
  onRankChange: (value: string) => void;
  statusFilter: "All" | "active" | "suspended";
  onStatusChange: (value: "All" | "active" | "suspended") => void;
  sortOrder: "newest" | "oldest";
  onSortChange: (value: "newest" | "oldest") => void;
};

export function PlayerLogsFilters({
  searchTerm,
  onSearchChange,
  rankFilter,
  onRankChange,
  statusFilter,
  onStatusChange,
  sortOrder,
  onSortChange,
}: PlayerLogsFiltersProps) {
  const uniqueRanks = ["All", ...Array.from(new Set(ranks.map(r => r.name)))];

  return (
    <div className="flex flex-col md:flex-row items-center gap-4">
      <div className="w-full md:w-auto md:flex-grow">
        <Search
          placeholder="Search by codename..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full md:w-auto">
        <Select value={rankFilter} onValueChange={onRankChange}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Rank" />
          </SelectTrigger>
          <SelectContent>
            {uniqueRanks.map(rank => (
              <SelectItem key={rank} value={rank}>
                {rank}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(value) => onStatusChange(value as "All" | "active" | "suspended")}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortOrder} onValueChange={(value) => onSortChange(value as "newest" | "oldest")}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by Date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>
       {(searchTerm || rankFilter !== "All" || statusFilter !== "All") && (
        <Button 
            variant="ghost" 
            onClick={() => {
                onSearchChange("");
                onRankChange("All");
                onStatusChange("All");
            }}
            className="w-full md:w-auto"
        >
          <X className="mr-2 h-4 w-4" /> Clear Filters
        </Button>
      )}
    </div>
  );
}
