
'use server';

import type { Broadcast, Mission, Player, Rank, RequiredGearItem, RegisteredPlayer, InventoryItem, RentalRecord, GeneratedAsset, Supplier, Team, Sponsor, Voucher } from "@/lib/types";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import type { LocationType } from "@/app/admin/admin-client-page";
import type { MissionLogEvent } from "@/components/admin/mission/mission-log";
import { ranks as mockRanks, missions as mockMissions, players as mockPlayers, inventory as mockInventory, sponsors as mockSponsors, missionLog as mockMissionLog } from "@/lib/mock-data";

// This is a mock data store. In a real application, this would be a database.
let missions: Mission[] = [...mockMissions];
let players: Player[] = [...mockPlayers];
let missionTypes: MissionType[] = [
    { id: 'mt1', name: 'VIP Escort', description: 'Protect a high-value target and get them to the extraction point.', rules: ['VIP has one life.', 'If VIP dies, attackers win.'], xpActions: [{action: 'VIP Reaches Exfil', value: 200}, {action: 'VIP Killed', value: 150}]},
    { id: 'mt2', name: 'Search & Destroy', description: 'Locate and destroy two enemy objectives.', rules: ['One life per round.'], xpActions: [{action: 'Planted Bomb', value: 50}, {action: 'Defused Bomb', value: 75}]}
];
let missionThemes: Theme[] = [
    { id: 'th1', name: 'Jungle Infiltration', description: 'Dense jungle with limited visibility.', rules: ['Melee kills are silent.'], xpActions: [{action: 'Silent Takedown', value: 25}]},
    { id: 'th2', name: 'Urban Raid', description: 'Close-quarters combat in a city block.', rules: ['No full-auto indoors.'], xpActions: []}
];
let locations: LocationType[] = [
    { id: 'loc1', name: 'Blackwood Forest', address: '123 Forest Rd'},
    { id: 'loc2', name: 'Delta Industrial Park', address: '456 Factory Ln'}
];
let requiredGearItems: RequiredGearItem[] = [
    { id: 'rg1', label: 'Red Armband'},
    { id: 'rg2', label: 'Eye Protection'}
];
let missionLog: MissionLogEvent[] = [...mockMissionLog];
let inventory: InventoryItem[] = mockInventory.map((item, index) => ({...item, id: `inv${index}`}));
let broadcasts: Broadcast[] = [ {id: 'bc1', message: 'Welcome to the Bosjol Tactical Ops Center!', timestamp: new Date().toISOString()} ];
let generatedAssets: GeneratedAsset[] = [];
let suppliers: Supplier[] = [{id: 'sup1', name: 'Tactical Gear Imports', location: 'Johannesburg'}];
let settings: { [key: string]: any } = {
    companyName: "BOSJOL Tactical Ops",
    companySlogan: "Squad management and mission planning for airsoft enthusiasts.",
    logoUrl: "https://iili.io/FXGMdFt.png",
    defaultCommander: "Cmdr. van der Merwe",
    defaultGameFee: 250,
    defaultDeathPenalty: 10,
    universalRules: "1. Call your hits.\n2. Do not remove eye protection in designated game zones.\n3. Respect the minimum engagement distance.",
    loyaltyProgram: {
        enabled: true,
        missions: 5,
        discount: 30,
    },
    welcomeVoucher: {
        enabled: true,
        discountType: "percentage",
        discountValue: 15,
    },
    socialFacebook: '#',
    socialInstagram: '#',
    socialTikTok: '#',
    socialYouTube: '#',
    socialWhatsApp: '#',
    socialTwitter: '#',
    socialArena: '#',
    dashboardVisibility: {
        admin: {
            missions: true,
            inventory: true,
            finance: true,
            players: true,
            ranks: true,
            config: true,
            marketing: true,
            settings: true,
            analytics: {
                financial: true,
                playerLeaderboard: true,
            }
        },
        player: {
            stats: true,
            loyalty: true,
            missionHub: true,
            history: true,
            ranks: true,
            broadcasts: true,
            universalRules: true,
        }
    }
};
let ranks: Rank[] = mockRanks.map((rank, index) => ({...rank, id: `rank${index}`}));
let sponsors: Sponsor[] = mockSponsors.map((s, i) => ({ ...s, id: `sponsor_${i}` }));
let vouchers: Voucher[] = [
    {
        id: 'v1',
        code: 'NEWPLAYER20',
        discountType: 'percentage',
        discountValue: 20,
        isSingleUse: true,
        expiresAt: new Date('2025-12-31').toISOString(),
        createdAt: new Date().toISOString(),
        isUsed: false,
    },
    {
        id: 'v2',
        code: 'GEARUP50',
        discountType: 'fixed',
        discountValue: 50,
        isSingleUse: false,
        expiresAt: new Date('2025-12-31').toISOString(),
        createdAt: new Date().toISOString(),
        isUsed: false,
    },
     {
        id: 'v3',
        code: 'EXPIRED',
        discountType: 'percentage',
        discountValue: 10,
        isSingleUse: true,
        expiresAt: new Date('2020-01-01').toISOString(),
        createdAt: new Date('2019-12-01').toISOString(),
        isUsed: false,
    }
];

// Yoco keys storage - in a real app this would be in a secure database
let yocoKeys: any = {};


// --- Helper Functions ---
const getNextRankHelper = (currentRankName: string): Rank | null => {
    const currentRankIndex = ranks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= ranks.length) {
        return null;
    }
    return ranks[currentRankIndex + 1];
};

const checkAndPromotePlayer = async (player: Player): Promise<Player> => {
    let nextRank = getNextRankHelper(player.rank);
    let promotedPlayer = { ...player };

    while (nextRank && promotedPlayer.xp >= nextRank.xp) {
        promotedPlayer.rank = nextRank.name;
        nextRank = getNextRankHelper(promotedPlayer.rank);
    }
    
    if (promotedPlayer.rank !== player.rank) {
        const playerIndex = players.findIndex(p => p.id === player.id);
        if (playerIndex > -1) {
            players[playerIndex].rank = promotedPlayer.rank;
        }
    }
    return promotedPlayer;
};


// --- Service Functions ---

export const getMissions = async (): Promise<Mission[]> => {
    const activeMissions = missions.filter(m => !m.isDeleted);
    return Promise.resolve(activeMissions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
};

export const getAllMissions = async (): Promise<Mission[]> => {
    return Promise.resolve(missions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
};

export const getMissionById = async (id: string): Promise<Mission | null> => {
    return Promise.resolve(missions.find(m => m.id === id) || null);
};

export const getPlayers = async (): Promise<Player[]> => {
    return Promise.resolve(players.sort((a, b) => b.xp - a.xp));
};

export const getPlayerById = async (id: string): Promise<Player | null> => {
    return Promise.resolve(players.find(p => p.id === id) || null);
};

export const getMissionTypes = async (): Promise<MissionType[]> => {
    return Promise.resolve(missionTypes);
};

export const getMissionThemes = async (): Promise<Theme[]> => {
    return Promise.resolve(missionThemes);
};

export const getLocations = async (): Promise<LocationType[]> => {
    return Promise.resolve(locations);
};

export const getRequiredGearItems = async (): Promise<RequiredGearItem[]> => {
    return Promise.resolve(requiredGearItems);
};

export const getMissionLog = async (missionId: string): Promise<MissionLogEvent[]> => {
    const logs = missionLog.filter(l => l.missionId === missionId);
    return Promise.resolve(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
};

export const getMissionLogForPlayer = async (playerId: string): Promise<MissionLogEvent[]> => {
    const logs = missionLog.filter(l => l.playerId === playerId);
    return Promise.resolve(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
};

export const getInventory = async (): Promise<InventoryItem[]> => {
    return Promise.resolve(inventory);
};

export const getBroadcasts = async (): Promise<Broadcast[]> => {
    return Promise.resolve(broadcasts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
};

export const getGeneratedAssets = async (): Promise<GeneratedAsset[]> => {
    return Promise.resolve(generatedAssets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
}

export const getSuppliers = async (): Promise<Supplier[]> => {
    return Promise.resolve(suppliers);
};

export const getSponsors = async (): Promise<Sponsor[]> => {
    return Promise.resolve(sponsors);
};

export const getVouchers = async (): Promise<Voucher[]> => {
    return Promise.resolve(vouchers);
};

export const getVouchersForPlayer = async (playerId: string): Promise<Voucher[]> => {
    return Promise.resolve(vouchers.filter(v => v.playerId === playerId && !v.isUsed));
};

export const addMission = async (mission: Omit<Mission, 'id'>): Promise<string> => {
    const newId = `op-${Date.now()}`;
    missions.unshift({ 
        ...mission, 
        id: newId,
        status: 'Upcoming',
        registeredPlayers: [],
    });
    return Promise.resolve(newId);
};

export const updateMission = async (missionId: string, missionData: Partial<Omit<Mission, 'id' | 'registeredPlayers'>>) => {
    const missionIndex = missions.findIndex(m => m.id === missionId);
    if (missionIndex > -1) {
        missions[missionIndex] = { ...missions[missionIndex], ...missionData };
    }
    return Promise.resolve();
};

export const deleteMission = async (missionId: string, permanent: boolean = false) => {
    if (permanent) {
        missions = missions.filter(m => m.id !== missionId);
    } else {
        const index = missions.findIndex(m => m.id === missionId);
        if (index > -1) {
            missions[index].isDeleted = true;
        }
    }
    // Note: This does not clear mission logs for the deleted mission.
    // In a real DB, you might use cascading deletes or a cleanup script.
    return Promise.resolve();
};

export const cloneMissionService = async (missionData: Omit<Mission, 'id'>): Promise<string> => {
    return addMission(missionData);
};

export const updateMissionStatus = async (missionId: string, status: "Upcoming" | "Active" | "Completed", reconcile: boolean) => {
    const missionIndex = missions.findIndex(m => m.id === missionId);
    if (missionIndex > -1) {
        missions[missionIndex].status = status;
        if(status === 'Upcoming') {
            missions[missionIndex].isDeleted = false;
        }
    }
    return Promise.resolve();
};

export const reconcileMissionInventory = async (missionId: string, reconciliationData: { [itemId: string]: { returned: number; damaged: number; lost: number } }) => {
    for (const [itemId, recon] of Object.entries(reconciliationData)) {
        const itemIndex = inventory.findIndex(i => i.id === itemId);
        if (itemIndex > -1) {
            const item = inventory[itemIndex];
            const totalRentedOutForThisItem = recon.returned + recon.damaged + recon.lost;
            
            item.quantity_checked_out = Math.max(0, item.quantity_checked_out - totalRentedOutForThisItem);
            item.quantity_damaged += recon.damaged;
            item.quantity_total -= recon.lost;
            item.quantity_available += recon.returned;

            item.status = item.quantity_available > 0 ? 'Available' : 'In Use';
            if (item.condition !== 'Damaged' && item.quantity_damaged > 0) item.status = 'Maintenance';
            item.low_stock = item.quantity_available <= 2;
        }
    }
    return Promise.resolve();
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer, voucherCode?: string) => {
    const missionIndex = missions.findIndex(m => m.id === missionId);
    if (missionIndex === -1) throw new Error("Mission not found");

    if (voucherCode) {
        const voucherIndex = vouchers.findIndex(v => v.code === voucherCode);
        if (voucherIndex > -1 && vouchers[voucherIndex].isSingleUse) {
            vouchers[voucherIndex].isUsed = true;
        }
    }
    
    for (const rental of registration.rentals) {
        const itemIndex = inventory.findIndex(i => i.id === rental.itemId);
        if (itemIndex === -1) throw new Error(`Rented item ${rental.name} not found.`);
        if (inventory[itemIndex].quantity_available < 1) throw new Error(`Not enough stock for ${rental.name}.`);
        
        inventory[itemIndex].quantity_available--;
        inventory[itemIndex].quantity_checked_out++;
        if(inventory[itemIndex].quantity_available === 0) inventory[itemIndex].status = 'In Use';
        inventory[itemIndex].low_stock = inventory[itemIndex].quantity_available <= 2;
    }
    
    missions[missionIndex].registeredPlayers.push(registration);
    return Promise.resolve();
};

export const updateTeamAssignments = async (missionId: string, assignments: { [playerId: string]: Team }) => {
    const missionIndex = missions.findIndex(m => m.id === missionId);
    if(missionIndex > -1) {
        missions[missionIndex].registeredPlayers = missions[missionIndex].registeredPlayers.map(p => ({
            ...p,
            team: assignments[p.id] || p.team
        }));
    }
    return Promise.resolve();
};

export const removePlayer = async (missionId: string, playerId: string) => {
    const missionIndex = missions.findIndex(m => m.id === missionId);
    if (missionIndex === -1) throw new Error("Mission not found");

    const playerReg = missions[missionIndex].registeredPlayers.find(p => p.id === playerId);
    if (playerReg) {
        for (const rental of playerReg.rentals) {
             const itemIndex = inventory.findIndex(i => i.id === rental.itemId);
             if(itemIndex > -1) {
                 inventory[itemIndex].quantity_available++;
                 inventory[itemIndex].quantity_checked_out--;
             }
        }
    }

    missions[missionIndex].registeredPlayers = missions[missionIndex].registeredPlayers.filter(p => p.id !== playerId);
    return Promise.resolve();
};

export const togglePlayerPaymentStatus = async (missionId: string, playerId: string) => {
    const missionIndex = missions.findIndex(m => m.id === missionId);
    if (missionIndex === -1) return;
    const playerIndex = missions[missionIndex].registeredPlayers.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return;

    const currentStatus = missions[missionIndex].registeredPlayers[playerIndex].paymentStatus;
    missions[missionIndex].registeredPlayers[playerIndex].paymentStatus = currentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    return Promise.resolve();
};

export const addMissionLogEvent = async (log: Omit<MissionLogEvent, 'id'>) => {
    missionLog.push({ ...log, id: `log-${Date.now()}` });
    return Promise.resolve();
};

export const finalizeScores = async (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;
    const deathPenalty = mission.deathPenalty;
    const penalties = new Map<string, number>();

    missionLog
        .filter(l => l.missionId === missionId && l.type === 'elimination' && l.playerId)
        .forEach(l => {
            penalties.set(l.playerId!, (penalties.get(l.playerId!) || 0) + deathPenalty);
        });

    for(const [playerId, totalPenalty] of penalties.entries()) {
        const playerIndex = players.findIndex(p => p.id === playerId);
        if (playerIndex > -1) {
            players[playerIndex].xp -= totalPenalty;
            checkAndPromotePlayer(players[playerIndex]);
        }
    }

    for (const p of mission.registeredPlayers) {
        const playerIndex = players.findIndex(pl => pl.id === p.id);
        if (playerIndex > -1) {
            players[playerIndex].missionsAttended = (players[playerIndex].missionsAttended || 0) + 1;
            if(settings.loyaltyProgram?.enabled && (players[playerIndex].missionsAttended || 0) % settings.loyaltyProgram.missions === 0) {
                 const voucherCode = `${players[playerIndex].codename.toUpperCase()}-LOYALTY${players[playerIndex].missionsAttended}`;
                 addVoucher({
                    code: voucherCode,
                    discountType: 'percentage',
                    discountValue: settings.loyaltyProgram.discount,
                    isSingleUse: true,
                    isUsed: false,
                    playerId: players[playerIndex].id,
                 }, 1)
            }
        }
    }

    return Promise.resolve();
};

export const updatePlayerXP = async (playerId: string, xpChange: number) => {
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        players[playerIndex].xp += xpChange;
        await checkAndPromotePlayer(players[playerIndex]);
    }
    return Promise.resolve();
};

export const addPlayer = async (player: Omit<Player, 'id'>): Promise<string> => {
    const newId = `player-${Date.now()}`;
    const newPlayer = { 
        ...player, 
        id: newId, 
        missionsAttended: 0, 
        role: 'player' as const, 
        avatar: player.avatar || 'https://placehold.co/100x100.png' 
    };
    players.push(newPlayer);

    // Check if welcome voucher is enabled
    if (settings.welcomeVoucher?.enabled) {
        await addVoucher({
            code: `WELCOME-${newPlayer.codename.toUpperCase()}`,
            discountType: settings.welcomeVoucher.discountType,
            discountValue: settings.welcomeVoucher.discountValue,
            isSingleUse: true,
            playerId: newId,
        }, 1);
    }

    return Promise.resolve(newId);
};

export const updatePlayer = async (playerId: string, playerData: Partial<Omit<Player, 'id'>>) => {
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        players[playerIndex] = { ...players[playerIndex], ...playerData };
    }
    return Promise.resolve();
};

export const resetPlayerPin = async (playerId: string, newPin: string) => {
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        players[playerIndex].pin = newPin;
    }
    return Promise.resolve();
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        players[playerIndex].rank = newRank;
    }
    return Promise.resolve();
};

export const suspendPlayer = async (playerId: string) => {
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        players[playerIndex].status = players[playerIndex].status === 'suspended' ? 'active' : 'suspended';
    }
    return Promise.resolve();
};

export const sendBroadcast = async (message: string) => {
    const newId = `bc-${Date.now()}`;
    broadcasts.unshift({ id: newId, message, timestamp: new Date().toISOString() });
    return Promise.resolve(newId);
};

export async function addLocation(location: Omit<LocationType, 'id'>) {
    const newId = `loc-${Date.now()}`;
    locations.push({ ...location, id: newId });
    return Promise.resolve(newId);
};

export const deleteLocation = async (locationId: string) => {
    locations = locations.filter(l => l.id !== locationId);
    return Promise.resolve();
};

export async function addMissionType(missionType: Omit<MissionType, 'id'>) {
    const newId = `mt-${Date.now()}`;
    missionTypes.push({ ...missionType, id: newId });
    return Promise.resolve(newId);
};

export const updateMissionType = async (typeId: string, data: Partial<MissionType>) => {
    const index = missionTypes.findIndex(t => t.id === typeId);
    if (index > -1) missionTypes[index] = { ...missionTypes[index], ...data };
    return Promise.resolve();
}

export const deleteMissionType = async (typeId: string, permanent: boolean = false) => {
    if (permanent) {
        missionTypes = missionTypes.filter(t => t.id !== typeId);
    } else {
        const index = missionTypes.findIndex(t => t.id === typeId);
        if (index > -1) missionTypes[index].isDeleted = true;
    }
    return Promise.resolve();
};

export async function addMissionTheme(missionTheme: Omit<Theme, 'id'>) {
    const newId = `th-${Date.now()}`;
    missionThemes.push({ ...missionTheme, id: newId });
    return Promise.resolve(newId);
};

export const updateMissionTheme = async (themeId: string, data: Partial<Theme>) => {
    const index = missionThemes.findIndex(t => t.id === themeId);
    if (index > -1) missionThemes[index] = { ...missionThemes[index], ...data };
    return Promise.resolve();
};

export const deleteMissionTheme = async (themeId: string, permanent: boolean = false) => {
    if (permanent) {
        missionThemes = missionThemes.filter(t => t.id !== themeId);
    } else {
        const index = missionThemes.findIndex(t => t.id === themeId);
        if (index > -1) missionThemes[index].isDeleted = true;
    }
    return Promise.resolve();
};

export async function addRequiredGearItem(item: Omit<RequiredGearItem, 'id'>) {
    const newId = `rg-${Date.now()}`;
    requiredGearItems.push({ ...item, id: newId });
    return Promise.resolve(newId);
};

export const deleteRequiredGearItem = async (itemId: string) => {
    requiredGearItems = requiredGearItems.filter(i => i.id !== itemId);
    return Promise.resolve();
};

export const addGeneratedAsset = async (asset: Omit<GeneratedAsset, 'id'>) => {
    generatedAssets.unshift({ ...asset, id: `asset-${Date.now()}` });
    return Promise.resolve();
};

export const addInventoryItem = async (item: Omit<InventoryItem, 'id'>): Promise<string> => {
    const newId = `inv-${Date.now()}`;
    const newItem = {
        ...item,
        id: newId,
        quantity_checked_out: 0,
        quantity_damaged: 0,
        quantity_available: item.quantity_total,
        status: item.condition === 'Damaged' || item.condition === 'Maintenance' ? item.condition : 'Available',
        low_stock: item.quantity_total <= 2,
    };
    inventory.push(newItem);
    return Promise.resolve(newId);
};

export const updateInventoryItem = async (itemId: string, itemData: Partial<InventoryItem>) => {
    let itemIndex = inventory.findIndex(i => i.id === itemId);
    if (itemIndex > -1) {
        const updatedItem = { ...inventory[itemIndex], ...itemData };
        
        const { quantity_total, quantity_checked_out, quantity_damaged } = updatedItem;
        updatedItem.quantity_available = quantity_total - quantity_checked_out - quantity_damaged;
        updatedItem.low_stock = updatedItem.quantity_available <= 2;
        updatedItem.status = updatedItem.condition === 'Damaged' || updatedItem.condition === 'Maintenance'
            ? updatedItem.condition
            : updatedItem.quantity_available > 0 ? 'Available' : 'In Use';

        inventory[itemIndex] = updatedItem;
    }
    return Promise.resolve();
};

export const deleteInventoryItem = async (itemId: string) => {
    inventory = inventory.filter(i => i.id !== itemId);
    return Promise.resolve();
};

export const addSupplier = async (supplier: Omit<Supplier, 'id'>) => {
    const newId = `sup-${Date.now()}`;
    suppliers.push({ ...supplier, id: newId });
    return Promise.resolve(newId);
};

export const updateSupplier = async (supplierId: string, supplierData: Partial<Omit<Supplier, 'id'>>) => {
    let index = suppliers.findIndex(s => s.id === supplierId);
    if (index > -1) {
        suppliers[index] = { ...suppliers[index], ...supplierData };
    }
    return Promise.resolve();
};

export const deleteSupplier = async (supplierId: string) => {
    suppliers = suppliers.filter(s => s.id !== supplierId);
    return Promise.resolve();
};

export const getSettings = async (): Promise<{ [key: string]: any }> => {
    return Promise.resolve(settings);
};

export const updateSettings = async (newSettings: { [key: string]: any }) => {
    settings = { ...settings, ...newSettings };
    return Promise.resolve();
};

export const getRanks = async (): Promise<Rank[]> => {
    return Promise.resolve(ranks);
};

export const addRank = async (rank: Omit<Rank, 'id'>): Promise<string> => {
    const newId = `rank-${Date.now()}`;
    ranks.push({ ...rank, id: newId });
    ranks.sort((a,b) => a.xp - b.xp);
    return Promise.resolve(newId);
};

export const updateRank = async (rankId: string, data: Partial<Omit<Rank, 'id'>>) => {
    let index = ranks.findIndex(r => r.id === rankId);
    if (index > -1) {
        ranks[index] = { ...ranks[index], ...data };
        ranks.sort((a,b) => a.xp - b.xp);
    }
    return Promise.resolve();
};

export const addSponsor = async (sponsor: Omit<Sponsor, 'id'>): Promise<string> => {
    const newId = `sponsor-${Date.now()}`;
    sponsors.push({ ...sponsor, id: newId });
    return Promise.resolve(newId);
};

export const deleteSponsor = async (sponsorId: string) => {
    sponsors = sponsors.filter(s => s.id !== sponsorId);
    return Promise.resolve();
};

export const addVoucher = async (voucher: Omit<Voucher, 'id' | 'createdAt' | 'isUsed'>, quantity: number = 1): Promise<void> => {
    if (quantity > 1) {
        for (let i = 1; i <= quantity; i++) {
            const code = `${voucher.code.toUpperCase()}-${String(i).padStart(3, '0')}`;
            const newId = `voucher-${Date.now()}-${i}`;
            vouchers.unshift({ ...voucher, id: newId, code, createdAt: new Date().toISOString(), isUsed: false });
        }
    } else {
        const finalCode = voucher.code.toUpperCase();
        if (vouchers.some(v => v.code === finalCode)) {
            throw new Error(`Voucher code "${finalCode}" already exists.`);
        }
        const newId = `voucher-${Date.now()}`;
        vouchers.unshift({ ...voucher, id: newId, code: finalCode, createdAt: new Date().toISOString(), isUsed: false });
    }
};

export const deleteVoucher = async (voucherId: string) => {
    vouchers = vouchers.filter(v => v.id !== voucherId);
    return Promise.resolve();
};

export const validateVoucher = async (code: string, playerId?: string): Promise<{ isValid: boolean; voucher?: Voucher; error?: string }> => {
    const voucher = vouchers.find(v => v.code === code.toUpperCase());

    if (!voucher) return { isValid: false, error: "Voucher not found." };
    if (voucher.isUsed) return { isValid: false, error: "This voucher has already been used." };
    if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) return { isValid: false, error: "This voucher has expired." };
    if (voucher.playerId && voucher.playerId !== playerId) return { isValid: false, error: "This voucher is not valid for your account." };

    return { isValid: true, voucher: voucher };
};

export const redeemVoucher = async (code: string): Promise<{ success: boolean; voucher?: Voucher; error?: string }> => {
    const voucherIndex = vouchers.findIndex(v => v.code === code.toUpperCase());

    if (voucherIndex === -1) return { success: false, error: "Voucher not found." };
    
    const voucher = vouchers[voucherIndex];
    if (voucher.isUsed) return { success: false, error: "This voucher has already been used." };
    if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) return { success: false, error: "This voucher has expired." };

    vouchers[voucherIndex].isUsed = true;
    return { success: true, voucher: vouchers[voucherIndex] };
};

export const getYocoKeys = async (): Promise<any> => {
    const storedSettings = await getSettings();
    return Promise.resolve(storedSettings.yoco || {});
}

export const saveYocoKeys = async (keys: any) => {
    const storedSettings = await getSettings();
    const newSettings = { ...storedSettings, yoco: keys };
    await updateSettings(newSettings);
    return Promise.resolve();
}
