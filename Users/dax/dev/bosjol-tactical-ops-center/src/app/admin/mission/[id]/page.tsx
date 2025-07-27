
import MissionClientPage from './mission-client-page';
import { getMissionById, getPlayers, getMissionTypes, getMissionThemes, getLocations, getMissionLog, getInventory, getRequiredGearItems } from '@/services/localDataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function MissionControlPage({ params: { id } }: { params: { id: string } }) {
    const [
      mission,
      players,
      missionTypes,
      missionThemes,
      locations,
      missionLog,
      inventory,
      requiredGearItems
    ] = await Promise.all([
      getMissionById(id),
      getPlayers(),
      getMissionTypes(),
      getMissionThemes(),
      getLocations(),
      getMissionLog(id),
      getInventory(),
      getRequiredGearItems()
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
            requiredGearItems={requiredGearItems}
        />
    );
}
