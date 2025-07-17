
import PlayerClientPage from './player-client-page';
import { getPlayerById, getMissions } from '@/services/localDataService';

export default async function PlayerManagementPage({ params: { id } }: { params: { id: string } }) {
    // This page is now dual-purpose: admin view and player's own profile view.
    const player = await getPlayerById(id);
    const missions = await getMissions();
    
    return <PlayerClientPage player={player} missions={missions} />;
}
