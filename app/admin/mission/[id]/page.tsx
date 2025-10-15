import MissionClientPage from './mission-client-page';
// 1. ADD `getRequiredGearItems` to this import line.
import { getMissionById, getPlayers, getMissionTypes, getMissionThemes, getLocations, getMissionLog, getInventory, getRequiredGearItems } from '@/services/localDataService';

export default async function MissionControlPage({ params: { id } }: { params: { id: string } }) {
    // 2. Add `requiredGearItems` to this list of variables.
    const [
      mission,
      players,
      missionTypes,
      missionThemes,
      locations,
      missionLog,
      inventory,
      requiredGearItems // <<< ADD THIS LINE
    ] = await Promise.all([
      getMissionById(id),
      getPlayers(),
      getMissionTypes(),
      getMissionThemes(),
      getLocations(),
      getMissionLog(id),
      getInventory(),
      getRequiredGearItems() // <<< 3. ADD THIS FUNCTION CALL HERE
    ]);

    return (
        <MissionClientPage 
            mission={mission}
            players={players}
            missionTypes={missionTypes}
            missionThemes={missionThemes}
            locations={locations}
            missionLog={missionLog}
            inventory={inventory}
            // 4. Pass the new variable as a prop here.
            requiredGearItems={requiredGearItems} // <<< ADD THIS LINE
        />
    );
}