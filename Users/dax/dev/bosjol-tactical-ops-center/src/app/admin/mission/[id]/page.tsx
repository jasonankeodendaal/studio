
import MissionClientPage from './mission-client-page';
import { getMissionById, getPlayers, getMissionTypes, getMissionThemes, getLocations, getMissionLog, getInventory, getRequiredGearItems } from '@/services/localDataService';

export default async function MissionControlPage({ params: { id } }: { params: { id: string } }) {
    const mission = await getMissionById(id);
    const players = await getPlayers();
    const missionTypes = await getMissionTypes();
    const missionThemes = await getMissionThemes();
    const locations = await getLocations();
    const missionLog = await getMissionLog(id);
    const inventory = await getInventory();
    const requiredGearItems = await getRequiredGearItems();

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

    