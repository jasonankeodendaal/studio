
'use server';

import { loadFromLocalStorage, saveToLocalStorage } from "@/lib/storage";
import type { ChatMessage, Mission, Player, Rank, RequiredGearItem, RegisteredPlayer, InventoryItem, RentalRecord, GeneratedAsset, Supplier, Team, Sponsor, Voucher } from "@/lib/types";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import type { LocationType } from "@/app/admin/admin-client-page";
import type { MissionLogEvent } from "@/components/admin/mission/mission-log";
import { ranks as mockRanks, missions as mockMissions, players as mockPlayers, inventory as mockInventory, sponsors as mockSponsors, missionLog as mockMissionLog } from "@/lib/mock-data";

// --- Data Store Initialization ---
const initializeDataStore = () => {
    return {
        missions: loadFromLocalStorage<Mission[]>('missions', mockMissions),
        players: loadFromLocalStorage<Player[]>('players', mockPlayers),
        missionTypes: loadFromLocalStorage<MissionType[]>('missionTypes', [
            { id: 'mt1', name: 'VIP Escort', description: 'Protect a high-value target and get them to the extraction point.', rules: ['VIP has one life.', 'If VIP dies, attackers win.'], xpActions: [{action: 'VIP Reaches Exfil', value: 200}, {action: 'VIP Killed', value: 150}]},
            { id: 'mt2', name: 'Search & Destroy', description: 'Locate and destroy two enemy objectives.', rules: ['One life per round.'], xpActions: [{action: 'Planted Bomb', value: 50}, {action: 'Defused Bomb', value: 75}]}
        ]),
        missionThemes: loadFromLocalStorage<Theme[]>('missionThemes', [
            { id: 'th1', name: 'Jungle Infiltration', description: 'Dense jungle with limited visibility.', rules: ['Melee kills are silent.'], xpActions: [{action: 'Silent Takedown', value: 25}]},
            { id: 'th2', name: 'Urban Raid', description: 'Close-quarters combat in a city block.', rules: ['No full-auto indoors.'], xpActions: []}
        ]),
        locations: loadFromLocalStorage<LocationType[]>('locations', [
            { id: 'loc1', name: 'Blackwood Forest', address: '123 Forest Rd'},
            { id: 'loc2', name: 'Delta Industrial Park', address: '456 Factory Ln'}
        ]),
        requiredGearItems: loadFromLocalStorage<RequiredGearItem[]>('requiredGearItems', [
            { id: 'rg1', label: 'Red Armband'},
            { id: 'rg2', label: 'Eye Protection'}
        ]),
        missionLog: loadFromLocalStorage<MissionLogEvent[]>('missionLog', mockMissionLog),
        inventory: loadFromLocalStorage<InventoryItem[]>('inventory', mockInventory.map((item, index) => ({...item, id: `inv${index}`}))),
        chatMessages: loadFromLocalStorage<ChatMessage[]>('chatMessages', [ {id: 'chat1', senderId: 'superadmin_bosjol', senderCodename: 'Command', senderAvatar: 'https://iili.io/FXMqacX.png', type: 'text', content: 'Welcome to the Ops Center. All comms are live.', timestamp: new Date().toISOString()} ]),
        generatedAssets: loadFromLocalStorage<GeneratedAsset[]>('generatedAssets', []),
        suppliers: loadFromLocalStorage<Supplier[]>('suppliers', [{id: 'sup1', name: 'Tactical Gear Imports', location: 'Johannesburg'}]),
        settings: loadFromLocalStorage<{ [key: string]: any }>('settings', {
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
                admin: { missions: true, inventory: true, finance: true, players: true, ranks: true, config: true, library: true, marketing: true, settings: true, analytics: { financial: true, playerLeaderboard: true } },
                player: { stats: true, loyalty: true, missionHub: true, history: true, ranks: true, broadcasts: true, universalRules: true, vouchers: true }
            }
        }),
        ranks: loadFromLocalStorage<Rank[]>('ranks', mockRanks.map((rank, index) => ({...rank, id: `rank${index}`}))),
        sponsors: loadFromLocalStorage<Sponsor[]>('sponsors', mockSponsors.map((s, i) => ({ ...s, id: `sponsor_${i}` }))),
        vouchers: loadFromLocalStorage<Voucher[]>('vouchers', [
            { id: 'v1', code: 'NEWPLAYER20', discountType: 'percentage', discountValue: 20, isSingleUse: true, expiresAt: new Date('2025-12-31').toISOString(), createdAt: new Date().toISOString(), isUsed: false },
            { id: 'v2', code: 'GEARUP50', discountType: 'fixed', discountValue: 50, isSingleUse: false, expiresAt: new Date('2025-12-31').toISOString(), createdAt: new Date().toISOString(), isUsed: false },
            { id: 'v3', code: 'EXPIRED', discountType: 'percentage', discountValue: 10, isSingleUse: true, expiresAt: new Date('2020-01-01').toISOString(), createdAt: new Date('2019-12-01').toISOString(), isUsed: false }
        ])
    };
};

let db = initializeDataStore();

const serializeMissions = (missions: Mission[]): Mission[] => {
    return missions.map(mission => ({
        ...mission,
        date: new Date(mission.date).toISOString(),
    }));
};

// --- Helper Functions ---
const getNextRankHelper = (currentRankName: string): Rank | null => {
    const ranks = db.ranks;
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
        const playerIndex = db.players.findIndex(p => p.id === player.id);
        if (playerIndex > -1) {
            db.players[playerIndex].rank = promotedPlayer.rank;
        }
    }
    return promotedPlayer;
};


// --- Service Functions ---

export const getMissions = async (): Promise<Mission[]> => {
    const activeMissions = db.missions.filter(m => !m.isDeleted);
    const sortedMissions = activeMissions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return Promise.resolve(serializeMissions(sortedMissions));
};

export const getAllMissions = async (): Promise<Mission[]> => {
    const sortedMissions = db.missions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return Promise.resolve(serializeMissions(sortedMissions));
};

export const getMissionById = async (id: string): Promise<Mission | null> => {
    const mission = db.missions.find(m => m.id === id);
    if (!mission) return null;
    return Promise.resolve({
        ...mission,
        date: new Date(mission.date).toISOString()
    });
};

export const getPlayers = async (): Promise<Player[]> => {
    return Promise.resolve(db.players.sort((a, b) => b.xp - a.xp));
};

export const getPlayerById = async (id: string): Promise<Player | null> => {
    return Promise.resolve(db.players.find(p => p.id === id) || null);
};

export const getMissionTypes = async (): Promise<MissionType[]> => {
    return Promise.resolve(db.missionTypes);
};

export const getMissionThemes = async (): Promise<Theme[]> => {
    return Promise.resolve(db.missionThemes);
};

export const getLocations = async (): Promise<LocationType[]> => {
    return Promise.resolve(db.locations);
};

export const getRequiredGearItems = async (): Promise<RequiredGearItem[]> => {
    return Promise.resolve(db.requiredGearItems);
};

export const getMissionLog = async (missionId: string): Promise<MissionLogEvent[]> => {
    const logs = db.missionLog.filter(l => l.missionId === missionId);
    return Promise.resolve(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
};

export const getMissionLogForPlayer = async (playerId: string): Promise<MissionLogEvent[]> => {
    const logs = db.missionLog.filter(l => l.playerId === playerId);
    return Promise.resolve(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
};

export const getInventory = async (): Promise<InventoryItem[]> => {
    return Promise.resolve(db.inventory);
};

export const getChatMessages = async (): Promise<ChatMessage[]> => {
    return Promise.resolve(db.chatMessages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
};

export const getGeneratedAssets = async (): Promise<GeneratedAsset[]> => {
    return Promise.resolve(db.generatedAssets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
}

export const getSuppliers = async (): Promise<Supplier[]> => {
    return Promise.resolve(db.suppliers);
};

export const getSponsors = async (): Promise<Sponsor[]> => {
    return Promise.resolve(db.sponsors);
};

export const getVouchers = async (): Promise<Voucher[]> => {
    return Promise.resolve(db.vouchers);
};

export const getVouchersForPlayer = async (playerId: string): Promise<Voucher[]> => {
    return Promise.resolve(db.vouchers.filter(v => v.playerId === playerId && !v.isUsed));
};

export const addMission = async (mission: Omit<Mission, 'id'>): Promise<string> => {
    const newId = `op-${Date.now()}`;
    db.missions.unshift({ 
        ...mission, 
        id: newId,
        status: 'Upcoming',
        registeredPlayers: [],
    });
    saveToLocalStorage('missions', db.missions);
    return Promise.resolve(newId);
};

export const updateMission = async (missionId: string, missionData: Partial<Omit<Mission, 'id'>>) => {
    const missionIndex = db.missions.findIndex(m => m.id === missionId);
    if (missionIndex > -1) {
        db.missions[missionIndex] = { ...db.missions[missionIndex], ...missionData };
        saveToLocalStorage('missions', db.missions);
    }
    return Promise.resolve();
};

export const deleteMission = async (missionId: string, permanent: boolean = false) => {
    if (permanent) {
        db.missions = db.missions.filter(m => m.id !== missionId);
    } else {
        const index = db.missions.findIndex(m => m.id === missionId);
        if (index > -1) {
            db.missions[index].isDeleted = true;
        }
    }
    saveToLocalStorage('missions', db.missions);
    return Promise.resolve();
};

export const cloneMissionService = async (missionData: Omit<Mission, 'id'>): Promise<string> => {
    return addMission(missionData);
};

export const updateMissionStatus = async (missionId: string, status: Mission['status']) => {
    const missionIndex = db.missions.findIndex(m => m.id === missionId);
    if (missionIndex > -1) {
        db.missions[missionIndex].status = status;
        if(status === 'Upcoming') {
            db.missions[missionIndex].isDeleted = false;
        }
    }
    saveToLocalStorage('missions', db.missions);
    return Promise.resolve();
};

export const reconcileMissionInventory = async (missionId: string, reconciliationData: { [itemId: string]: { returned: number; damaged: number; lost: number } }) => {
    for (const [itemId, recon] of Object.entries(reconciliationData)) {
        const itemIndex = db.inventory.findIndex(i => i.id === itemId);
        if (itemIndex > -1) {
            const item = db.inventory[itemIndex];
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
    saveToLocalStorage('inventory', db.inventory);
    return Promise.resolve();
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer, voucherCode?: string) => {
    const missionIndex = db.missions.findIndex(m => m.id === missionId);
    if (missionIndex === -1) throw new Error("Mission not found");

    if (voucherCode) {
        const voucherIndex = db.vouchers.findIndex(v => v.code === voucherCode);
        if (voucherIndex > -1 && db.vouchers[voucherIndex].isSingleUse) {
            db.vouchers[voucherIndex].isUsed = true;
            saveToLocalStorage('vouchers', db.vouchers);
        }
    }
    
    for (const rental of registration.rentals) {
        const itemIndex = db.inventory.findIndex(i => i.id === rental.itemId);
        if (itemIndex === -1) throw new Error(`Rented item ${rental.name} not found.`);
        if (db.inventory[itemIndex].quantity_available < 1) throw new Error(`Not enough stock for ${rental.name}.`);
        
        db.inventory[itemIndex].quantity_available--;
        db.inventory[itemIndex].quantity_checked_out++;
        if(db.inventory[itemIndex].quantity_available === 0) db.inventory[itemIndex].status = 'In Use';
        db.inventory[itemIndex].low_stock = db.inventory[itemIndex].quantity_available <= 2;
    }
    saveToLocalStorage('inventory', db.inventory);
    
    db.missions[missionIndex].registeredPlayers.push(registration);
    saveToLocalStorage('missions', db.missions);
    return Promise.resolve();
};

export const updateTeamAssignments = async (missionId: string, assignments: { [playerId: string]: Team }) => {
    const missionIndex = db.missions.findIndex(m => m.id === missionId);
    if(missionIndex > -1) {
        db.missions[missionIndex].registeredPlayers = db.missions[missionIndex].registeredPlayers.map(p => ({
            ...p,
            team: assignments[p.id] || p.team
        }));
        saveToLocalStorage('missions', db.missions);
    }
    return Promise.resolve();
};

export const removePlayer = async (missionId: string, playerId: string) => {
    const missionIndex = db.missions.findIndex(m => m.id === missionId);
    if (missionIndex === -1) throw new Error("Mission not found");

    const playerReg = db.missions[missionIndex].registeredPlayers.find(p => p.id === playerId);
    if (playerReg) {
        for (const rental of playerReg.rentals) {
             const itemIndex = db.inventory.findIndex(i => i.id === rental.itemId);
             if(itemIndex > -1) {
                 db.inventory[itemIndex].quantity_available++;
                 db.inventory[itemIndex].quantity_checked_out--;
             }
        }
        saveToLocalStorage('inventory', db.inventory);
    }

    db.missions[missionIndex].registeredPlayers = db.missions[missionIndex].registeredPlayers.filter(p => p.id !== playerId);
    saveToLocalStorage('missions', db.missions);
    return Promise.resolve();
};

export const togglePlayerPaymentStatus = async (missionId: string, playerId: string) => {
    const missionIndex = db.missions.findIndex(m => m.id === missionId);
    if (missionIndex === -1) return;
    const playerIndex = db.missions[missionIndex].registeredPlayers.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return;

    const currentStatus = db.missions[missionIndex].registeredPlayers[playerIndex].paymentStatus;
    db.missions[missionIndex].registeredPlayers[playerIndex].paymentStatus = currentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    saveToLocalStorage('missions', db.missions);
    return Promise.resolve();
};

export const addMissionLogEvent = async (log: Omit<MissionLogEvent, 'id'>) => {
    db.missionLog.push({ ...log, id: `log-${Date.now()}` });
    saveToLocalStorage('missionLog', db.missionLog);
    return Promise.resolve();
};

export const finalizeScores = async (missionId: string) => {
    const mission = db.missions.find(m => m.id === missionId);
    if (!mission) return;
    const deathPenalty = mission.deathPenalty;
    const penalties = new Map<string, number>();

    db.missionLog
        .filter(l => l.missionId === missionId && l.type === 'elimination' && l.playerId)
        .forEach(l => {
            penalties.set(l.playerId!, (penalties.get(l.playerId!) || 0) + deathPenalty);
        });

    for(const [playerId, totalPenalty] of penalties.entries()) {
        const playerIndex = db.players.findIndex(p => p.id === playerId);
        if (playerIndex > -1) {
            db.players[playerIndex].xp -= totalPenalty;
            checkAndPromotePlayer(db.players[playerIndex]);
        }
    }

    for (const registeredPlayer of mission.registeredPlayers) {
        const playerIndex = db.players.findIndex(p => p.id === registeredPlayer.id);
        if (playerIndex > -1) {
            const player = db.players[playerIndex];
            player.missionsAttended = (player.missionsAttended || 0) + 1;
            
            if(db.settings.loyaltyProgram?.enabled && player.missionsAttended % db.settings.loyaltyProgram.missions === 0) {
                 await addVoucher({
                    code: `${player.codename.toUpperCase()}-LOYALTY${player.missionsAttended}`,
                    discountType: 'percentage',
                    discountValue: db.settings.loyaltyProgram.discount,
                    isSingleUse: true,
                    playerId: player.id,
                 }, 1)
            }
        }
    }
    saveToLocalStorage('players', db.players);
    return Promise.resolve();
};

export const updatePlayerXP = async (playerId: string, xpChange: number) => {
    const playerIndex = db.players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        db.players[playerIndex].xp += xpChange;
        await checkAndPromotePlayer(db.players[playerIndex]);
        saveToLocalStorage('players', db.players);
    }
    return Promise.resolve();
};

export const addPlayer = async (player: Omit<Player, 'id'>): Promise<{ newPlayer: Player, welcomeVoucher: Voucher | null }> => {
    const codenameExists = db.players.some(p => p.codename.toLowerCase() === player.codename.toLowerCase());
    if (codenameExists) {
        throw new Error("This codename is already taken.");
    }
    const emailExists = db.players.some(p => p.email.toLowerCase() === player.email.toLowerCase());
    if (emailExists) {
        throw new Error("This email is already registered.");
    }

    const newId = `player-${Date.now()}`;
    const newPlayer: Player = { 
        ...player, 
        id: newId, 
        missionsAttended: 0, 
        role: 'player' as const, 
        avatar: player.avatar || 'https://placehold.co/100x100.png' 
    };
    db.players.push(newPlayer);
    
    let welcomeVoucher: Voucher | null = null;
    if (db.settings.welcomeVoucher?.enabled) {
        const voucherData = {
            code: `WELCOME-${newPlayer.codename.toUpperCase()}`,
            discountType: db.settings.welcomeVoucher.discountType,
            discountValue: db.settings.welcomeVoucher.discountValue,
            isSingleUse: true,
            playerId: newId,
        };
        const newVouchers = await addVoucher(voucherData, 1);
        if (newVouchers.length > 0) {
            welcomeVoucher = newVouchers[0];
        }
    }

    saveToLocalStorage('players', db.players);
    return Promise.resolve({ newPlayer, welcomeVoucher });
};

export const updatePlayer = async (playerId: string, playerData: Partial<Omit<Player, 'id'>>) => {
    const playerIndex = db.players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        db.players[playerIndex] = { ...db.players[playerIndex], ...playerData };
        saveToLocalStorage('players', db.players);
    }
    return Promise.resolve();
};

export const resetPlayerPin = async (playerId: string, newPin: string) => {
    const playerIndex = db.players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        db.players[playerIndex].pin = newPin;
        saveToLocalStorage('players', db.players);
    }
    return Promise.resolve();
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    const playerIndex = db.players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        db.players[playerIndex].rank = newRank;
        saveToLocalStorage('players', db.players);
    }
    return Promise.resolve();
};

export const suspendPlayer = async (playerId: string) => {
    const playerIndex = db.players.findIndex(p => p.id === playerId);
    if (playerIndex > -1) {
        db.players[playerIndex].status = db.players[playerIndex].status === 'suspended' ? 'active' : 'suspended';
        saveToLocalStorage('players', db.players);
    }
    return Promise.resolve();
};

export const sendChatMessage = async (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newId = `chat-${Date.now()}`;
    db.chatMessages.unshift({ ...message, id: newId, timestamp: new Date().toISOString() });
    saveToLocalStorage('chatMessages', db.chatMessages);
    return Promise.resolve(newId);
};

export async function addLocation(location: Omit<LocationType, 'id'>) {
    const newId = `loc-${Date.now()}`;
    db.locations.push({ ...location, id: newId });
    saveToLocalStorage('locations', db.locations);
    return Promise.resolve(newId);
};

export const deleteLocation = async (locationId: string) => {
    db.locations = db.locations.filter(l => l.id !== locationId);
    saveToLocalStorage('locations', db.locations);
    return Promise.resolve();
};

export async function addMissionType(missionType: Omit<MissionType, 'id'>) {
    const newId = `mt-${Date.now()}`;
    db.missionTypes.push({ ...missionType, id: newId });
    saveToLocalStorage('missionTypes', db.missionTypes);
    return Promise.resolve(newId);
};

export const updateMissionType = async (typeId: string, data: Partial<MissionType>) => {
    const index = db.missionTypes.findIndex(t => t.id === typeId);
    if (index > -1) db.missionTypes[index] = { ...db.missionTypes[index], ...data };
    saveToLocalStorage('missionTypes', db.missionTypes);
    return Promise.resolve();
}

export const deleteMissionType = async (typeId: string, permanent: boolean = false) => {
    if (permanent) {
        db.missionTypes = db.missionTypes.filter(t => t.id !== typeId);
    } else {
        const index = db.missionTypes.findIndex(t => t.id === typeId);
        if (index > -1) db.missionTypes[index].isDeleted = true;
    }
    saveToLocalStorage('missionTypes', db.missionTypes);
    return Promise.resolve();
};

export async function addMissionTheme(missionTheme: Omit<Theme, 'id'>) {
    const newId = `th-${Date.now()}`;
    db.missionThemes.push({ ...missionTheme, id: newId });
    saveToLocalStorage('missionThemes', db.missionThemes);
    return Promise.resolve(newId);
};

export const updateMissionTheme = async (themeId: string, data: Partial<Theme>) => {
    const index = db.missionThemes.findIndex(t => t.id === themeId);
    if (index > -1) db.missionThemes[index] = { ...db.missionThemes[index], ...data };
    saveToLocalStorage('missionThemes', db.missionThemes);
    return Promise.resolve();
};

export const deleteMissionTheme = async (themeId: string, permanent: boolean = false) => {
    if (permanent) {
        db.missionThemes = db.missionThemes.filter(t => t.id !== themeId);
    } else {
        const index = db.missionThemes.findIndex(t => t.id === themeId);
        if (index > -1) db.missionThemes[index].isDeleted = true;
    }
    saveToLocalStorage('missionThemes', db.missionThemes);
    return Promise.resolve();
};

export async function addRequiredGearItem(item: Omit<RequiredGearItem, 'id'>) {
    const newId = `rg-${Date.now()}`;
    db.requiredGearItems.push({ ...item, id: newId });
    saveToLocalStorage('requiredGearItems', db.requiredGearItems);
    return Promise.resolve(newId);
};

export const deleteRequiredGearItem = async (itemId: string) => {
    db.requiredGearItems = db.requiredGearItems.filter(i => i.id !== itemId);
    saveToLocalStorage('requiredGearItems', db.requiredGearItems);
    return Promise.resolve();
};

export const addGeneratedAsset = async (asset: Omit<GeneratedAsset, 'id'>) => {
    db.generatedAssets.unshift({ ...asset, id: `asset-${Date.now()}` });
    saveToLocalStorage('generatedAssets', db.generatedAssets);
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
    db.inventory.push(newItem);
    saveToLocalStorage('inventory', db.inventory);
    return Promise.resolve(newId);
};

export const updateInventoryItem = async (itemId: string, itemData: Partial<InventoryItem>) => {
    let itemIndex = db.inventory.findIndex(i => i.id === itemId);
    if (itemIndex > -1) {
        const updatedItem = { ...db.inventory[itemIndex], ...itemData };
        
        const { quantity_total, quantity_checked_out, quantity_damaged } = updatedItem;
        updatedItem.quantity_available = quantity_total - quantity_checked_out - quantity_damaged;
        updatedItem.low_stock = updatedItem.quantity_available <= 2;
        updatedItem.status = updatedItem.condition === 'Damaged' || updatedItem.condition === 'Maintenance'
            ? updatedItem.condition
            : updatedItem.quantity_available > 0 ? 'Available' : 'In Use';

        db.inventory[itemIndex] = updatedItem;
        saveToLocalStorage('inventory', db.inventory);
    }
    return Promise.resolve();
};

export const deleteInventoryItem = async (itemId: string) => {
    db.inventory = db.inventory.filter(i => i.id !== itemId);
    saveToLocalStorage('inventory', db.inventory);
    return Promise.resolve();
};

export const addSupplier = async (supplier: Omit<Supplier, 'id'>) => {
    const newId = `sup-${Date.now()}`;
    db.suppliers.push({ ...supplier, id: newId });
    saveToLocalStorage('suppliers', db.suppliers);
    return Promise.resolve(newId);
};

export const updateSupplier = async (supplierId: string, supplierData: Partial<Omit<Supplier, 'id'>>) => {
    let index = db.suppliers.findIndex(s => s.id === supplierId);
    if (index > -1) {
        db.suppliers[index] = { ...db.suppliers[index], ...supplierData };
        saveToLocalStorage('suppliers', db.suppliers);
    }
    return Promise.resolve();
};

export const deleteSupplier = async (supplierId: string) => {
    db.suppliers = db.suppliers.filter(s => s.id !== supplierId);
    saveToLocalStorage('suppliers', db.suppliers);
    return Promise.resolve();
};

export const getSettings = async (): Promise<{ [key: string]: any }> => {
    return Promise.resolve(db.settings);
};

export const updateSettings = async (newSettings: { [key: string]: any }) => {
    db.settings = { ...db.settings, ...newSettings };
    saveToLocalStorage('settings', db.settings);
    return Promise.resolve();
};

export const getRanks = async (): Promise<Rank[]> => {
    return Promise.resolve(db.ranks);
};

export const addRank = async (rank: Omit<Rank, 'id'>): Promise<string> => {
    const newId = `rank-${Date.now()}`;
    db.ranks.push({ ...rank, id: newId });
    db.ranks.sort((a,b) => a.xp - b.xp);
    saveToLocalStorage('ranks', db.ranks);
    return Promise.resolve(newId);
};

export const updateRank = async (rankId: string, data: Partial<Omit<Rank, 'id'>>) => {
    let index = db.ranks.findIndex(r => r.id === rankId);
    if (index > -1) {
        db.ranks[index] = { ...db.ranks[index], ...data };
        db.ranks.sort((a,b) => a.xp - b.xp);
        saveToLocalStorage('ranks', db.ranks);
    }
    return Promise.resolve();
};

export const addSponsor = async (sponsor: Omit<Sponsor, 'id'>): Promise<string> => {
    const newId = `sponsor-${Date.now()}`;
    db.sponsors.push({ ...sponsor, id: newId });
    saveToLocalStorage('sponsors', db.sponsors);
    return Promise.resolve(newId);
};

export const deleteSponsor = async (sponsorId: string) => {
    db.sponsors = db.sponsors.filter(s => s.id !== sponsorId);
    saveToLocalStorage('sponsors', db.sponsors);
    return Promise.resolve();
};

export const addVoucher = async (voucher: Omit<Voucher, 'id' | 'createdAt' | 'isUsed'>, quantity: number = 1): Promise<Voucher[]> => {
    const newVouchers: Voucher[] = [];
    if (quantity > 1) {
        for (let i = 1; i <= quantity; i++) {
            const code = `${voucher.code.toUpperCase()}-${String(i).padStart(3, '0')}`;
            const newId = `voucher-${Date.now()}-${i}`;
            newVouchers.push({ ...voucher, id: newId, code, createdAt: new Date().toISOString(), isUsed: false });
        }
    } else {
        const finalCode = voucher.code.toUpperCase();
        if (db.vouchers.some(v => v.code === finalCode)) {
            throw new Error(`Voucher code "${finalCode}" already exists.`);
        }
        const newId = `voucher-${Date.now()}`;
        newVouchers.push({ ...voucher, id: newId, code: finalCode, createdAt: new Date().toISOString(), isUsed: false });
    }

    db.vouchers.unshift(...newVouchers);
    saveToLocalStorage('vouchers', db.vouchers);
    return Promise.resolve(newVouchers);
};

export const deleteVoucher = async (voucherId: string) => {
    db.vouchers = db.vouchers.filter(v => v.id !== voucherId);
    saveToLocalStorage('vouchers', db.vouchers);
    return Promise.resolve();
};

export const validateVoucher = async (code: string, playerId?: string): Promise<{ isValid: boolean; voucher?: Voucher; error?: string }> => {
    const voucher = db.vouchers.find(v => v.code === code.toUpperCase());

    if (!voucher) return { isValid: false, error: "Voucher not found." };
    if (voucher.isUsed) return { isValid: false, error: "This voucher has already been used." };
    if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) return { isValid: false, error: "This voucher has expired." };
    if (voucher.playerId && voucher.playerId !== playerId) return { isValid: false, error: "This voucher is not valid for your account." };

    return { isValid: true, voucher: voucher };
};

export const redeemVoucher = async (code: string): Promise<{ success: boolean; voucher?: Voucher; error?: string }> => {
    const voucherIndex = db.vouchers.findIndex(v => v.code === code.toUpperCase());

    if (voucherIndex === -1) return { success: false, error: "Voucher not found." };
    
    const voucher = db.vouchers[voucherIndex];
    if (voucher.isUsed) return { success: false, error: "This voucher has already been used." };
    if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) return { success: false, error: "This voucher has expired." };

    db.vouchers[voucherIndex].isUsed = true;
    saveToLocalStorage('vouchers', db.vouchers);
    return { success: true, voucher: db.vouchers[voucherIndex] };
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
