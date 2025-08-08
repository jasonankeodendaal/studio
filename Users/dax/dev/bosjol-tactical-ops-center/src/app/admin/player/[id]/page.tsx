
import PlayerClientPage from './player-client-page';
import { getPlayerById } from '@/services/localDataService';

export default async function PlayerManagementPage({ params: { id } }: { params: { id: string } }) {
    // Fetch initial player data on the server for faster first load.
    // The client component will take over and re-fetch for live updates.
    const player = await getPlayerById(id);
    
    return <PlayerClientPage initialPlayer={player} />;
}
