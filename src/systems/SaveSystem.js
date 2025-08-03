export class SaveSystem {
    constructor() {
        this.storageKey = 'dragonquest_save';
    }
    
    save(slot, data) {
        try {
            const saves = this.getAllSaves();
            saves[slot] = {
                ...data,
                slot: slot,
                timestamp: Date.now()
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(saves));
            return true;
        } catch (e) {
            console.error('Failed to save game:', e);
            return false;
        }
    }
    
    load(slot) {
        try {
            const saves = this.getAllSaves();
            return saves[slot] || null;
        } catch (e) {
            console.error('Failed to load game:', e);
            return null;
        }
    }
    
    delete(slot) {
        try {
            const saves = this.getAllSaves();
            delete saves[slot];
            localStorage.setItem(this.storageKey, JSON.stringify(saves));
            return true;
        } catch (e) {
            console.error('Failed to delete save:', e);
            return false;
        }
    }
    
    getAllSaves() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : {};
        } catch (e) {
            return {};
        }
    }
    
    getSaveInfo(slot) {
        const save = this.load(slot);
        if (!save) return null;
        
        return {
            exists: true,
            timestamp: save.timestamp,
            playtime: save.playtime || 0,
            level: save.party?.[0]?.level || 1,
            location: save.mapData?.currentMap || 'unknown'
        };
    }
    
    hasSaveData() {
        const saves = this.getAllSaves();
        return Object.keys(saves).length > 0;
    }
}