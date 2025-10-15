

import * as React from "react";
import AdminClientPage from "./admin-client-page";
import { getAllMissions, getPlayers, getMissionTypes, getMissionThemes, getLocations, getRequiredGearItems, getInventory, getChatMessages, getGeneratedAssets, getSettings, getRanks, getSuppliers, getSponsors, getVouchers } from "@/services/localDataService";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Server Component: Reads searchParams and fetches all necessary data.
export default async function AdminDashboardPage({ searchParams }: { searchParams: { tab?: string } }) {
    const { tab = 'missions' } = searchParams;
    
    // Fetch all data required for the admin dashboard here on the server.
    const [
        missions,
        players,
        missionTypes,
        missionThemes,
        locations,
        requiredGearItems,
        inventory,
        chatMessages,
        generatedAssets,
        settings,
        ranks,
        suppliers,
        sponsors,
        vouchers,
    ] = await Promise.all([
        getAllMissions(), // Fetch all missions including deleted ones for the recycle bin
        getPlayers(),
        getMissionTypes(),
        getMissionThemes(),
        getLocations(),
        getRequiredGearItems(),
        getInventory(),
        getChatMessages(),
        getGeneratedAssets(),
        getSettings(),
        getRanks(),
        getSuppliers(),
        getSponsors(),
        getVouchers(),
    ]);
    
    return (
        // Pass the fetched data as props to the client component.
        <AdminClientPage 
            initialTab={tab}
            missions={missions}
            players={players}
            missionTypes={missionTypes}
            missionThemes={missionThemes}
            locations={locations}
            requiredGearItems={requiredGearItems}
            inventory={inventory}
            broadcasts={[]}
            chatMessages={chatMessages}
            generatedAssets={generatedAssets}
            settings={settings}
            ranks={ranks}
            suppliers={suppliers}
            sponsors={sponsors}
            vouchers={vouchers}
        />
    );
}

    
