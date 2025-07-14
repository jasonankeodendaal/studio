
import MissionClientPage from './mission-client-page';
import { missions as mockMissions } from "@/lib/mock-data";

export async function generateStaticParams() {
  return mockMissions.map((mission) => ({
    id: mission.id,
  }));
}

export default function MissionControlPage({ params: { id } }: { params: { id: string } }) {
    // This is now a Server Component.
    // We can pass the initial mission ID to the client component.
    return <MissionClientPage missionId={id} />;
}
