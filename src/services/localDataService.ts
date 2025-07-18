

'use server';

import { getFirebaseServices } from '@/lib/firebase/config';
import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, where, writeBatch, getDoc, runTransaction, setDoc, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { Broadcast, Mission, Player, Rank, RequiredGearItem, RegisteredPlayer, InventoryItem, RentalRecord, GeneratedAsset, Supplier, Team, Sponsor, Voucher } from "@/lib/types";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import type { LocationType } from "@/app/admin/admin-client-page";
import type { MissionLogEvent } from "@/components/admin/mission/mission-log";
import { ranks as mockRanks, inventory as mockInventory, sponsors as mockSponsors } from "@/lib/mock-data";


// --- Helper Functions ---
const getNextRank = (currentRankName: string): Rank | null => {
    const currentRankIndex = mockRanks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= mockRanks.length) {
        return null;
    }
    return mockRanks[currentRankIndex + 1];
};

const checkAndPromotePlayer = async (player: Player): Promise<Player> => {
    const { db } = await getFirebaseServices();
    let nextRank = getNextRank(player.rank);
    let promotedPlayer = { ...player };

    while (nextRank && promotedPlayer.xp >= nextRank.xp) {
        promotedPlayer.rank = nextRank.name;
        nextRank = getNextRank(promotedPlayer.rank);
    }
    
    // If the rank changed, update it in Firestore
    if (promotedPlayer.rank !== player.rank) {
        const playerRef = doc(db, 'players', player.id);
        await updateDoc(playerRef, { rank: promotedPlayer.rank });
    }

    return promotedPlayer;
};


// --- Service Functions ---

export const getMissions = async (): Promise<Mission[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(query(collection(db, 'missions'), orderBy('date', 'desc')));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission));
};

export const getMissionById = async (id: string): Promise<Mission | null> => {
    const { db } = await getFirebaseServices();
    const docRef = doc(db, 'missions', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Mission : null;
};

export const getPlayers = async (): Promise<Player[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'players'));
    const players = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player));
    // Sort players by XP descending
    return players.sort((a, b) => b.xp - a.xp);
};

export const getPlayerById = async (id: string): Promise<Player | null> => {
    const { db } = await getFirebaseServices();
    const docRef = doc(db, 'players', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Player : null;
};

export const getMissionTypes = async (): Promise<MissionType[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'missionTypes'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionType));
};

export const getMissionThemes = async (): Promise<Theme[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'missionThemes'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Theme));
};

export const getLocations = async (): Promise<LocationType[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'locations'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LocationType));
};

export const getRequiredGearItems = async (): Promise<RequiredGearItem[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'requiredGearItems'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RequiredGearItem));
};

export const getMissionLog = async (missionId: string): Promise<MissionLogEvent[]> => {
    const { db } = await getFirebaseServices();
    const logQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId));
    const snapshot = await getDocs(logQuery);
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionLogEvent));
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getMissionLogForPlayer = async (playerId: string): Promise<MissionLogEvent[]> => {
    const { db } = await getFirebaseServices();
    const logQuery = query(collection(db, 'missionLogs'), where('playerId', '==', playerId));
    const snapshot = await getDocs(logQuery);
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionLogEvent));
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getInventory = async (): Promise<InventoryItem[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'inventory'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as InventoryItem));
};

export const getBroadcasts = async (): Promise<Broadcast[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'broadcasts'));
    const broadcasts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Broadcast));
    return broadcasts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getGeneratedAssets = async (): Promise<GeneratedAsset[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'generatedAssets'));
    const assets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GeneratedAsset));
    return assets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export const getSuppliers = async (): Promise<Supplier[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'suppliers'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier));
};

export const getSponsors = async (): Promise<Sponsor[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(collection(db, 'sponsors'));
    if (snapshot.empty) {
        const batch = writeBatch(db);
        mockSponsors.forEach((sponsor) => {
            const sponsorRef = doc(collection(db, 'sponsors'));
            batch.set(sponsorRef, sponsor);
        });
        await batch.commit();
        return mockSponsors.map((s, i) => ({ ...s, id: `sponsor_${i}` }));
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sponsor));
};

export const getVouchers = async (): Promise<Voucher[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(query(collection(db, 'vouchers'), orderBy('createdAt', 'desc')));
    if (snapshot.empty) {
        const mockVouchers: Omit<Voucher, 'id'>[] = [
            {
                code: 'NEWPLAYER20',
                discountType: 'percentage',
                discountValue: 20,
                isSingleUse: true,
                expiresAt: new Date('2025-12-31').toISOString(),
                createdAt: new Date().toISOString(),
                isUsed: false,
            },
            {
                code: 'GEARUP50',
                discountType: 'fixed',
                discountValue: 50,
                isSingleUse: false,
                expiresAt: new Date('2025-12-31').toISOString(),
                createdAt: new Date().toISOString(),
                isUsed: false,
            },
            {
                code: 'EXPIRED',
                discountType: 'percentage',
                discountValue: 10,
                isSingleUse: true,
                expiresAt: new Date('2020-01-01').toISOString(),
                createdAt: new Date('2019-12-01').toISOString(),
                isUsed: false,
            }
        ];
        const batch = writeBatch(db);
        mockVouchers.forEach((voucher) => {
            const voucherRef = doc(collection(db, 'vouchers'));
            batch.set(voucherRef, voucher);
        });
        await batch.commit();
        // Re-fetch after creating them to get the IDs
        const newSnapshot = await getDocs(query(collection(db, 'vouchers'), orderBy('createdAt', 'desc')));
        return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Voucher));
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Voucher));
}

export const getVouchersForPlayer = async (playerId: string): Promise<Voucher[]> => {
    const { db } = await getFirebaseServices();
    const q = query(
        collection(db, 'vouchers'), 
        where('playerId', '==', playerId),
        where('isUsed', '==', false)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Voucher));
}


export const uploadImage = async (file: File, path: string): Promise<string> => {
    const { storage } = await getFirebaseServices();
    const storageRef = ref(storage, path);
    const metadata = { contentType: file.type };
    try {
        const snapshot = await uploadBytes(storageRef, file, metadata);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error("Upload failed:", error);
        throw new Error("File upload failed. Please try again.");
    }
};

export const addMission = async (mission: Omit<Mission, 'id'>): Promise<string> => {
    const { db } = await getFirebaseServices();
    const docRef = await addDoc(collection(db, 'missions'), {
        ...mission,
        status: 'Upcoming',
        registeredPlayers: [],
    });
    return docRef.id;
};

export const updateMission = async (missionId: string, missionData: Partial<Omit<Mission, 'id' | 'registeredPlayers'>>) => {
    const { db } = await getFirebaseServices();
    const missionRef = doc(db, 'missions', missionId);
    await updateDoc(missionRef, missionData);
};


export const deleteMission = async (missionId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'missions', missionId));
    
    const logsQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId));
    const logsSnapshot = await getDocs(logsQuery);
    const batch = writeBatch(db);
    logsSnapshot.forEach(logDoc => {
        batch.delete(doc(db, 'missionLogs', logDoc.id));
    });
    await batch.commit();
};

export const cloneMissionService = async (missionData: Omit<Mission, 'id'>): Promise<string> => {
    return addMission(missionData);
};


export const updateMissionStatus = async (missionId: string, status: "Upcoming" | "Active" | "Completed", reconcile: boolean) => {
    const { db } = await getFirebaseServices();
    const missionRef = doc(db, 'missions', missionId);
    if (reconcile) {
        // This is now handled by the ReconcileInventoryDialog, so we just update the status.
        // The dialog will call reconcileMissionInventory separately before calling this.
    }
    await updateDoc(missionRef, { status });
};

export const reconcileMissionInventory = async (missionId: string, reconciliationData: { [itemId: string]: { returned: number; damaged: number; lost: number } }) => {
    const { db } = await getFirebaseServices();
    await runTransaction(db, async (transaction) => {
        const missionRef = doc(db, 'missions', missionId);
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) throw new Error("Mission not found");
        const mission = missionDoc.data() as Mission;

        // Aggregate all rented items for the mission
        const rentedItemsCount = new Map<string, {name: string, count: number}>();
        mission.registeredPlayers.forEach(player => {
            (player.rentals || []).forEach(rental => {
                const current = rentedItemsCount.get(rental.itemId) || { name: rental.name, count: 0 };
                rentedItemsCount.set(rental.itemId, { ...current, count: current.count + 1 });
            });
        });
        
        for (const [itemId, data] of rentedItemsCount.entries()) {
            const recon = reconciliationData[itemId] || { returned: data.count, damaged: 0, lost: 0 };
            const itemRef = doc(db, 'inventory', itemId);
            const itemDoc = await transaction.get(itemRef);
            if (!itemDoc.exists()) {
                console.warn(`Inventory item with ID ${itemId} not found during reconciliation.`);
                continue;
            }
            const currentItem = itemDoc.data() as InventoryItem;

            const newCheckedOut = Math.max(0, currentItem.quantity_checked_out - data.count);
            const newDamaged = currentItem.quantity_damaged + recon.damaged;
            const newTotal = currentItem.quantity_total - recon.lost;
            const newAvailable = currentItem.quantity_available + recon.returned;

            transaction.update(itemRef, {
                quantity_checked_out: newCheckedOut,
                quantity_damaged: newDamaged,
                quantity_total: newTotal,
                quantity_available: newAvailable,
                status: newAvailable > 0 ? 'Available' : 'In Use',
                low_stock: newAvailable <= 2,
            });
        }
    });
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer, voucherCode?: string) => {
    const { db } = await getFirebaseServices();
    await runTransaction(db, async (transaction) => {
        const missionRef = doc(db, 'missions', missionId);
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) throw new Error("Mission not found");
        
        const mission = missionDoc.data() as Mission;
        const existingPlayers = mission.registeredPlayers || [];
        
        if (existingPlayers.some(p => p.id === registration.id)) {
            // Player already registered, no need to do anything.
            return;
        }

        // Handle voucher usage
        if (voucherCode) {
            const voucherQuery = query(collection(db, 'vouchers'), where('code', '==', voucherCode));
            const voucherSnapshot = await getDocs(voucherQuery);
            if (!voucherSnapshot.empty) {
                const voucherDoc = voucherSnapshot.docs[0];
                const voucher = voucherDoc.data() as Voucher;
                if (voucher.isSingleUse) {
                    transaction.update(voucherDoc.ref, { isUsed: true });
                }
            }
        }

        // Update inventory quantities
        for (const rental of registration.rentals) {
            const itemRef = doc(db, 'inventory', rental.itemId);
            const itemDoc = await transaction.get(itemRef);
            if (!itemDoc.exists()) throw new Error(`Rented item ${rental.name} not found in inventory.`);
            
            const currentItem = itemDoc.data() as InventoryItem;
            if (currentItem.quantity_available < 1) {
                throw new Error(`Not enough stock for ${rental.name}.`);
            }
            
            const newAvailable = currentItem.quantity_available - 1;
            const newCheckedOut = currentItem.quantity_checked_out + 1;
            transaction.update(itemRef, {
                quantity_available: newAvailable,
                quantity_checked_out: newCheckedOut,
                status: newAvailable > 0 ? 'Available' : 'In Use',
                low_stock: newAvailable <= 2,
            });
        }
        
        // Add player to mission
        transaction.update(missionRef, { registeredPlayers: [...existingPlayers, registration] });
    });
};

export const updateTeamAssignments = async (missionId: string, assignments: { [playerId: string]: Team }) => {
    const { db } = await getFirebaseServices();
    const missionRef = doc(db, 'missions', missionId);
    await runTransaction(db, async (transaction) => {
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) {
            throw new Error("Mission not found!");
        }

        const missionData = missionDoc.data() as Mission;
        const updatedPlayers = missionData.registeredPlayers.map(player => {
            if (assignments[player.id]) {
                return { ...player, team: assignments[player.id] };
            }
            return player;
        });

        transaction.update(missionRef, { registeredPlayers: updatedPlayers });
    });
};

export const removePlayer = async (missionId: string, playerId: string) => {
    const { db } = await getFirebaseServices();
     await runTransaction(db, async (transaction) => {
        const missionRef = doc(db, 'missions', missionId);
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) throw new Error("Mission not found");

        const mission = missionDoc.data() as Mission;
        const playerToRemove = mission.registeredPlayers.find(p => p.id === playerId);
        if (!playerToRemove) return;

        // Return their rented items to stock
        for (const rental of playerToRemove.rentals) {
            const itemRef = doc(db, 'inventory', rental.itemId);
            const itemDoc = await transaction.get(itemRef);
            if (itemDoc.exists()) {
                const currentItem = itemDoc.data() as InventoryItem;
                const newAvailable = currentItem.quantity_available + 1;
                const newCheckedOut = Math.max(0, currentItem.quantity_checked_out - 1);
                
                transaction.update(itemRef, {
                    quantity_available: newAvailable,
                    quantity_checked_out: newCheckedOut,
                    status: 'Available', // Should be available now
                    low_stock: newAvailable <= 2,
                });
            }
        }
        
        // Remove player from mission
        const updatedPlayers = mission.registeredPlayers.filter(p => p.id !== playerId);
        transaction.update(missionRef, { registeredPlayers: updatedPlayers });
    });
};

export const togglePlayerPaymentStatus = async (missionId: string, playerId: string) => {
    const { db } = await getFirebaseServices();
    const missionRef = doc(db, 'missions', missionId);
    const missionDoc = await getDoc(missionRef);
    if (!missionDoc.exists()) throw new Error("Mission not found");

    const missionData = missionDoc.data() as Mission;
    const updatedPlayers = missionData.registeredPlayers.map(p => {
        if (p.id === playerId) {
            const newStatus = p.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid';
            const newMethod = newStatus === 'Paid' ? (p.paymentMethod === 'Unspecified' ? 'Cash' : p.paymentMethod) : 'Unspecified';
            return { ...p, paymentStatus: newStatus, paymentMethod: newMethod };
        }
        return p;
    });
    await updateDoc(missionRef, { registeredPlayers: updatedPlayers });
};

export const addMissionLogEvent = async (log: Omit<MissionLogEvent, 'id'>) => {
    const { db } = await getFirebaseServices();
    await addDoc(collection(db, 'missionLogs'), log);
};

export const finalizeScores = async (missionId: string) => {
    const { db } = await getFirebaseServices();
    const settings = await getSettings();
    const missionDocRef = doc(db, 'missions', missionId);
    
    await runTransaction(db, async (transaction) => {
        const missionDoc = await transaction.get(missionDocRef);
        if(!missionDoc.exists()) throw new Error("Mission not found");
        const mission = missionDoc.data() as Mission;

        // Handle XP penalties
        const logsQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId), where('type', '==', 'elimination'));
        const logsSnapshot = await getDocs(logsQuery);
        const penaltyMap = new Map<string, number>();
        logsSnapshot.forEach(logDoc => {
            const log = logDoc.data() as MissionLogEvent;
            if(log.playerId) {
                penaltyMap.set(log.playerId, (penaltyMap.get(log.playerId) || 0) + mission.deathPenalty);
            }
        });

        for (const [playerId, penalty] of penaltyMap.entries()) {
            const playerRef = doc(db, 'players', playerId);
            const playerDoc = await transaction.get(playerRef);
            if (playerDoc.exists()) {
                const player = playerDoc.data() as Player;
                const newXp = player.xp - penalty;
                transaction.update(playerRef, { xp: newXp });
                await checkAndPromotePlayer({ ...player, id: playerId, xp: newXp });
            }
        }

        // Handle loyalty program
        if (settings.loyaltyEnabled) {
            for (const registeredPlayer of mission.registeredPlayers) {
                const playerRef = doc(db, 'players', registeredPlayer.id);
                const playerDoc = await transaction.get(playerRef);
                if (playerDoc.exists()) {
                    const player = playerDoc.data() as Player;
                    const newMissionsAttended = (player.missionsAttended || 0) + 1;
                    transaction.update(playerRef, { missionsAttended: newMissionsAttended });

                    if (newMissionsAttended % settings.loyaltyMissions === 0) {
                        const voucherCode = `${player.codename.toUpperCase()}-LOYALTY${newMissionsAttended}`;
                        const newVoucher: Omit<Voucher, 'id'> = {
                            code: voucherCode,
                            discountType: 'percentage',
                            discountValue: settings.loyaltyDiscount || 30,
                            createdAt: new Date().toISOString(),
                            isSingleUse: true,
                            isUsed: false,
                            playerId: player.id,
                        };
                        const voucherRef = doc(collection(db, 'vouchers'));
                        transaction.set(voucherRef, newVoucher);
                    }
                }
            }
        }
    });
};

export const updatePlayerXP = async (playerId: string, xpChange: number) => {
    const { db } = await getFirebaseServices();
    const playerRef = doc(db, 'players', playerId);
    await runTransaction(db, async (transaction) => {
        const playerDoc = await transaction.get(playerRef);
        if (playerDoc.exists()) {
            const player = playerDoc.data() as Player;
            const newXp = player.xp + xpChange;
            transaction.update(playerRef, { xp: newXp });
            await checkAndPromotePlayer({ ...player, id: playerId, xp: newXp });
        }
    });
};

export const addPlayer = async (player: Omit<Player, 'id'>): Promise<string> => {
    const { db } = await getFirebaseServices();
    const docRef = await addDoc(collection(db, 'players'), {
        ...player,
        missionsAttended: 0,
    });
    return docRef.id;
};

export const updatePlayer = async (playerId: string, playerData: Partial<Omit<Player, 'id'>>) => {
    const { db } = await getFirebaseServices();
    const playerRef = doc(db, 'players', playerId);
    await updateDoc(playerRef, playerData);
};

export const resetPlayerPin = async (playerId: string, newPin: string) => {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'players', playerId), { pin: newPin });
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'players', playerId), { rank: newRank });
};

export const suspendPlayer = async (playerId: string) => {
    const { db } = await getFirebaseServices();
    const playerRef = doc(db, 'players', playerId);
    const playerDoc = await getDoc(playerRef);
    if (playerDoc.exists()) {
        const currentStatus = playerDoc.data().status;
        await updateDoc(playerRef, { status: currentStatus === 'suspended' ? 'active' : 'suspended' });
    }
};

export const sendBroadcast = async (message: string) => {
    const { db } = await getFirebaseServices();
    await addDoc(collection(db, 'broadcasts'), {
        message,
        timestamp: new Date().toISOString(),
    });
};

export async function addLocation(location: Omit<LocationType, 'id'>) {
    const { db } = await getFirebaseServices();
    const locationData: Partial<LocationType> = { ...location };
    if (!locationData.mapUrl) delete locationData.mapUrl;
    if (!locationData.imageUrl) delete locationData.imageUrl;
    await addDoc(collection(db, 'locations'), locationData);
};

export const deleteLocation = async (locationId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'locations', locationId));
};

export async function addMissionType(missionType: Omit<MissionType, 'id'>) {
    const { db } = await getFirebaseServices();
    const typeData: Partial<MissionType> & { isDeleted: boolean, xpActions: {action: string, value: number}[] } = { 
        ...missionType,
        isDeleted: false, 
        xpActions: missionType.xpActions.map(a => ({action: a.action, value: a.value})) // Ensure plain object
    };
    if (!typeData.imageUrl) delete typeData.imageUrl;
    await addDoc(collection(db, 'missionTypes'), typeData);
};

export const updateMissionType = async (typeId: string, data: Partial<MissionType>) => {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'missionTypes', typeId), data);
}

export const deleteMissionType = async (typeId: string, permanent: boolean = false) => {
    const { db } = await getFirebaseServices();
    if (permanent) {
        await deleteDoc(doc(db, 'missionTypes', typeId));
    } else {
        await updateDoc(doc(db, 'missionTypes', typeId), { isDeleted: true });
    }
};

export async function addMissionTheme(missionTheme: Omit<Theme, 'id'>) {
    const { db } = await getFirebaseServices();
    const themeData: Partial<Theme> & { isDeleted: boolean, xpActions: {action: string, value: number}[] } = { 
        ...missionTheme,
        isDeleted: false, 
        xpActions: missionTheme.xpActions.map(a => ({action: a.action, value: a.value})) // Ensure plain object
    };
    if (!themeData.imageUrl) delete themeData.imageUrl;
    await addDoc(collection(db, 'missionThemes'), themeData);
};

export const updateMissionTheme = async (themeId: string, data: Partial<Theme>) => {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'missionThemes', themeId), data);
};

export const deleteMissionTheme = async (themeId: string, permanent: boolean = false) => {
    const { db } = await getFirebaseServices();
    if (permanent) {
        await deleteDoc(doc(db, 'missionThemes', themeId));
    } else {
        await updateDoc(doc(db, 'missionThemes', themeId), { isDeleted: true });
    }
};

export async function addRequiredGearItem(item: Omit<RequiredGearItem, 'id'>) {
    const { db } = await getFirebaseServices();
    const itemData: Partial<RequiredGearItem> = { ...item };
    if (!itemData.imageUrl) delete itemData.imageUrl;
    await addDoc(collection(db, 'requiredGearItems'), itemData);
};

export const deleteRequiredGearItem = async (itemId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'requiredGearItems', itemId));
};

// Marketing / Generated Asset Functions
export const addGeneratedAsset = async (asset: Omit<GeneratedAsset, 'id'>) => {
    const { db } = await getFirebaseServices();
    await addDoc(collection(db, 'generatedAssets'), asset);
};

// INVENTORY SERVICE FUNCTIONS
export const addInventoryItem = async (item: Omit<InventoryItem, 'id'>): Promise<string> => {
    const { db } = await getFirebaseServices();
    const newItemData = {
        ...item,
        quantity_checked_out: 0,
        quantity_damaged: 0,
        quantity_available: item.quantity_total, // Initially, all are available
        status: item.condition === 'Damaged' || item.condition === 'Maintenance' 
            ? item.condition 
            : item.quantity_total > 0 ? 'Available' : 'In Use',
        low_stock: item.quantity_total <= 2,
    };
    if (newItemData.supplierId === 'none') {
        newItemData.supplierId = undefined;
    }
    const docRef = await addDoc(collection(db, 'inventory'), newItemData);
    return docRef.id;
};

export const updateInventoryItem = async (itemId: string, itemData: Partial<InventoryItem>) => {
    const { db } = await getFirebaseServices();
    const itemRef = doc(db, 'inventory', itemId);
    const updateData = { ...itemData };

    if (updateData.supplierId === 'none') {
        updateData.supplierId = undefined;
        updateData.supplierName = undefined;
    }

    // Recalculate derived fields if necessary
    const itemDoc = await getDoc(itemRef);
    if (itemDoc.exists()) {
        const currentItem = itemDoc.data() as InventoryItem;
        
        const quantity_total = updateData.quantity_total ?? currentItem.quantity_total;
        const quantity_checked_out = updateData.quantity_checked_out ?? currentItem.quantity_checked_out;
        const quantity_damaged = updateData.quantity_damaged ?? currentItem.quantity_damaged;
        
        const quantity_available = quantity_total - quantity_checked_out - quantity_damaged;
        updateData.quantity_available = quantity_available;
        
        const condition = updateData.condition ?? currentItem.condition;
        updateData.status = condition === 'Damaged' || condition === 'Maintenance' 
            ? condition
            : quantity_available > 0 ? 'Available' : 'In Use';

        updateData.low_stock = quantity_available <= 2;
    }
    
    await updateDoc(itemRef, updateData);
};

export const deleteInventoryItem = async (itemId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'inventory', itemId));
};


// SUPPLIER (COMPANY) SERVICE FUNCTIONS
export const addSupplier = async (supplier: Omit<Supplier, 'id'>) => {
    const { db } = await getFirebaseServices();
    const docRef = await addDoc(collection(db, 'suppliers'), supplier);
    return docRef.id;
};

export const updateSupplier = async (supplierId: string, supplierData: Partial<Omit<Supplier, 'id'>>) => {
    const { db } = await getFirebaseServices();
    const supplierRef = doc(db, 'suppliers', supplierId);
    await updateDoc(supplierRef, supplierData);
};

export const deleteSupplier = async (supplierId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'suppliers', supplierId));
};


// -- SETTINGS --
export const getSettings = async (): Promise<{ [key: string]: any }> => {
    const { db } = await getFirebaseServices();
    const settingsRef = doc(db, 'app_settings', 'global');
    const docSnap = await getDoc(settingsRef);
    if (docSnap.exists()) {
        return docSnap.data();
    }
    // Return default settings if none are found
    return {
        companyName: "BOSJOL Tactical Ops",
        companySlogan: "Squad management and mission planning for airsoft enthusiasts.",
        logoUrl: "",
        defaultCommander: "Cmdr. van der Merwe",
        defaultGameFee: 250,
        defaultDeathPenalty: 10,
        universalRules: "1. Call your hits.\n2. Do not remove eye protection in designated game zones.\n3. Respect the minimum engagement distance.",
        loyaltyEnabled: true,
        loyaltyMissions: 5,
        loyaltyDiscount: 30,
        socialFacebook: '#',
        socialInstagram: '#',
        socialTikTok: '#',
        socialYouTube: '#',
        socialWhatsApp: '#',
        socialTwitter: '#',
    };
};

export const updateSettings = async (settings: { [key: string]: any }) => {
    const { db } = await getFirebaseServices();
    const settingsRef = doc(db, 'app_settings', 'global');
    await setDoc(settingsRef, settings, { merge: true });
};

export const getRanks = async (): Promise<Rank[]> => {
    const { db } = await getFirebaseServices();
    const snapshot = await getDocs(query(collection(db, 'ranks'), orderBy('xp')));
    if (snapshot.empty) {
        // If no ranks in DB, populate from mock data and return that
        const batch = writeBatch(db);
        mockRanks.forEach((rank) => {
            const rankRef = doc(collection(db, 'ranks'));
            batch.set(rankRef, rank);
        });
        await batch.commit();
        const newSnapshot = await getDocs(query(collection(db, 'ranks'), orderBy('xp')));
        const ranks = newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Rank));
        return ranks;
    }
    const ranks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Rank));
    return ranks;
};


export const addRank = async (rank: Omit<Rank, 'id'>): Promise<string> => {
    const { db } = await getFirebaseServices();
    const docRef = await addDoc(collection(db, 'ranks'), rank);
    return docRef.id;
};

export const updateRank = async (rankId: string, data: Partial<Omit<Rank, 'id'>>) => {
    const { db } = await getFirebaseServices();
    const rankRef = doc(db, 'ranks', rankId);
    await updateDoc(rankRef, data);
};

// -- SPONSORS --
export const addSponsor = async (sponsor: Omit<Sponsor, 'id'>): Promise<string> => {
    const { db } = await getFirebaseServices();
    const docRef = await addDoc(collection(db, 'sponsors'), sponsor);
    return docRef.id;
};

export const deleteSponsor = async (sponsorId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'sponsors', sponsorId));
};

// -- VOUCHERS --
export const addVoucher = async (voucher: Omit<Voucher, 'id'>): Promise<string> => {
    const { db } = await getFirebaseServices();
    const existingVoucherQuery = query(collection(db, 'vouchers'), where('code', '==', voucher.code.toUpperCase()));
    const snapshot = await getDocs(existingVoucherQuery);
    if (!snapshot.empty) {
        throw new Error(`Voucher code "${voucher.code}" already exists.`);
    }

    const docRef = await addDoc(collection(db, 'vouchers'), {
        ...voucher,
        code: voucher.code.toUpperCase(),
        createdAt: new Date().toISOString()
    });
    return docRef.id;
};

export const deleteVoucher = async (voucherId: string) => {
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'vouchers', voucherId));
};

export const validateVoucher = async (code: string, playerId?: string): Promise<{ isValid: boolean; voucher?: Voucher; error?: string }> => {
    const { db } = await getFirebaseServices();
    const voucherQuery = query(collection(db, 'vouchers'), where('code', '==', code.toUpperCase()));
    const snapshot = await getDocs(voucherQuery);

    if (snapshot.empty) {
        return { isValid: false, error: "Voucher not found." };
    }

    const voucherDoc = snapshot.docs[0];
    const voucher = { id: voucherDoc.id, ...voucherDoc.data() } as Voucher;

    if (voucher.isUsed) {
        return { isValid: false, error: "This voucher has already been used." };
    }

    if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) {
        return { isValid: false, error: "This voucher has expired." };
    }
    
    if (voucher.playerId && voucher.playerId !== playerId) {
        return { isValid: false, error: "This voucher is not valid for your account."}
    }

    return { isValid: true, voucher: voucher };
};
