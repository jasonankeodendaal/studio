
import PlayerClientPage from './player-client-page';

export default function PlayerManagementPage({ params: { id } }: { params: { id: string } }) {
    return <PlayerClientPage playerId={id} />;
}
