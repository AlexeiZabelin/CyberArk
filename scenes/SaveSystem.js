class SaveSystem {
    static SAVE_KEY = 'cyberark_saves';
    static MAX_SLOTS = 3;

    static createSave(charConfig) {
        return {
            slot: Date.now(),
            name: charConfig.name || 'RUNNER',
            colors: { ...charConfig.colors },
            level: 1,
            score: 0,
            health: 100,
            x: 100,
            y: 500,
            timestamp: new Date().toISOString(),
        };
    }

    static saveGame(save) {
        const saves = this.getAllSaves();
        const existingIndex = saves.findIndex(s => s.slot === save.slot);
        save.timestamp = new Date().toISOString();

        if (existingIndex >= 0) {
            saves[existingIndex] = save;
        } else {
            saves.push(save);
            if (saves.length > this.MAX_SLOTS) {
                saves.shift();
            }
        }

        try {
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(saves));
        } catch (e) {
            console.error('Save failed:', e);
        }
    }

    static getAllSaves() {
        try {
            const data = localStorage.getItem(this.SAVE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    static loadLatest() {
        const saves = this.getAllSaves();
        if (saves.length === 0) return null;
        return saves.reduce((latest, s) =>
            new Date(s.timestamp) > new Date(latest.timestamp) ? s : latest
        );
    }

    static loadBySlot(slot) {
        const saves = this.getAllSaves();
        return saves.find(s => s.slot === slot) || null;
    }

    static deleteSave(slot) {
        const saves = this.getAllSaves().filter(s => s.slot !== slot);
        localStorage.setItem(this.SAVE_KEY, JSON.stringify(saves));
    }

    static hasAnySave() {
        return this.getAllSaves().length > 0;
    }
}
