"use client";

// ... other imports ...
import type { Mission, Player, RegisteredPlayer, MissionLogEvent as MissionLogEventType, MissionType, Theme, LocationType, RequiredGearItem, InventoryItem, Team } from "@/lib/types"; // <<< Make sure RequiredGearItem is here
// ... other imports ...

// 1. Add `requiredGearItems` to the list of props the component expects.
export default function MissionClientPage({ 
    mission,
    players,
    missionTypes,
    missionThemes,
    locations,
    missionLog,
    inventory,
    requiredGearItems, // <<< ADD THIS LINE
 }: { 
    mission: Mission | null;
    players: Player[];
    missionTypes: MissionType[];
    missionThemes: Theme[];
    locations: LocationType[];
    missionLog: MissionLogEventType[];
    inventory: InventoryItem[];
    requiredGearItems: RequiredGearItem[]; // <<< ADD THIS LINE WITH ITS TYPE
}) {
    // ... all the existing code inside the component stays the same ...


    // Now, find the part at the end where <AddMissionForm> is rendered.
    return (
        <>
            {/* ... a lot of other code ... */}

            {/* 2. Find this specific component instance */}
            {mission && (
                 <AddMissionForm
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    missionTypes={missionTypes}
                    missionThemes={missionThemes}
                    locations={locations}
                    onMissionSubmit={handleEditMission}
                    mission={mission}
                    inventory={inventory}
                    // 3. Pass the prop down one more time to the form.
                    requiredGearItems={requiredGearItems} // <<< ADD THIS LINE
                />
            )}
            
            {/* ... other dialogs ... */}
        </>
    );
}