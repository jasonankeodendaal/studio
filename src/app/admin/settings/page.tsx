
import * as React from "react";
import SettingsClientPage from "./client-page";
import { getSettings, getRanks } from "@/services/localDataService";

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
    const settings = await getSettings();
    const ranks = await getRanks();
    
    return (
        <SettingsClientPage settings={settings} ranks={ranks} />
    );
}
