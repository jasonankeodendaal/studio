

import * as React from "react";
import AdminClientPage from "./admin-client-page";
import { getMissions, getPlayers, getMissionTypes, getMissionThemes, getLocations, getRequiredGearItems, getInventory, getBroadcasts, getGeneratedAssets, getSettings, getRanks, getSuppliers, getSponsors, getVouchers } from "@/services/localDataService";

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
        broadcasts,
        generatedAssets,
        settings,
        ranks,
        suppliers,
        sponsors,
        vouchers,
    ] = await Promise.all([
        getMissions(),
        getPlayers(),
        getMissionTypes(),
        getMissionThemes(),
        getLocations(),
        getRequiredGearItems(),
        getInventory(),
        getBroadcasts(),
        getGeneratedAssets(),
        getSettings(),
        getRanks(),
        getSuppliers(),
        getSponsors(),
        getVouchers(),
    ]);
    
    // Filter out deleted missions from being passed to the client initially.
    // The Recycle Bin will fetch them separately if needed, though for this app structure,
    // we'll pass all and filter on the client.
    const allMissions = missions; // The getMissions() now only returns active missions, so we need to get all of them.

    return (
        // Pass the fetched data as props to the client component.
        <AdminClientPage 
            initialTab={tab}
            missions={allMissions}
            players={players}
            missionTypes={missionTypes}
            missionThemes={missionThemes}
            locations={locations}
            requiredGearItems={requiredGearItems}
            inventory={inventory}
            broadcasts={broadcasts}
            generatedAssets={generatedAssets}
            settings={settings}
            ranks={ranks}
            suppliers={suppliers}
            sponsors={sponsors}
            vouchers={vouchers}
        />
    );
}

    
