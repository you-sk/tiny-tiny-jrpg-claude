export class MapSystem {
    constructor() {
        this.maps = new Map();
        this.currentMap = null;
        this.tileSize = 32;
    }
    
    loadMap(mapData) {
        const map = new GameMap(mapData);
        this.maps.set(map.id, map);
        return map;
    }
    
    changeMap(mapId, x, y) {
        this.currentMap = this.maps.get(mapId);
        if (this.currentMap) {
            return { map: this.currentMap, x, y };
        }
        return null;
    }
    
    getCurrentMap() {
        return this.currentMap;
    }
    
    checkCollision(x, y) {
        if (!this.currentMap) return true;
        return this.currentMap.isCollision(x, y);
    }
    
    checkEvent(x, y) {
        if (!this.currentMap) return null;
        return this.currentMap.getEvent(x, y);
    }
    
    render(ctx, camera) {
        if (!this.currentMap) return;
        
        const startX = Math.floor(camera.x / this.tileSize);
        const startY = Math.floor(camera.y / this.tileSize);
        const endX = startX + Math.ceil(camera.width / this.tileSize) + 1;
        const endY = startY + Math.ceil(camera.height / this.tileSize) + 1;
        
        // Render base tiles
        for (let y = startY; y < endY && y < this.currentMap.height; y++) {
            for (let x = startX; x < endX && x < this.currentMap.width; x++) {
                if (x >= 0 && y >= 0) {
                    const tile = this.currentMap.getTile(x, y, 0);
                    if (tile) {
                        this.renderTile(ctx, tile, x, y, camera);
                    }
                }
            }
        }
        
        // Render overlay tiles
        for (let y = startY; y < endY && y < this.currentMap.height; y++) {
            for (let x = startX; x < endX && x < this.currentMap.width; x++) {
                if (x >= 0 && y >= 0) {
                    const tile = this.currentMap.getTile(x, y, 1);
                    if (tile) {
                        this.renderTile(ctx, tile, x, y, camera);
                    }
                }
            }
        }
    }
    
    renderTile(ctx, tile, x, y, camera) {
        const screenX = x * this.tileSize - camera.x;
        const screenY = y * this.tileSize - camera.y;
        
        // Simple tile rendering based on type
        switch(tile.type) {
            case 'wall':
                ctx.fillStyle = '#666';
                break;
            case 'floor':
                ctx.fillStyle = '#333';
                break;
            case 'grass':
                ctx.fillStyle = '#228822';
                break;
            case 'water':
                ctx.fillStyle = '#2244aa';
                break;
            case 'door':
                ctx.fillStyle = '#884422';
                break;
            case 'stairs':
                ctx.fillStyle = '#aa8844';
                break;
            case 'chest':
                ctx.fillStyle = '#ffaa00';
                break;
            default:
                ctx.fillStyle = '#000';
        }
        
        ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize);
        
        // Draw special markers
        if (tile.special) {
            ctx.font = '20px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fff';
            
            const centerX = screenX + this.tileSize / 2;
            const centerY = screenY + this.tileSize / 2;
            
            switch(tile.special) {
                case 'shop':
                    ctx.fillText('店', centerX, centerY);
                    break;
                case 'inn':
                    ctx.fillText('宿', centerX, centerY);
                    break;
                case 'save':
                    ctx.fillText('記', centerX, centerY);
                    break;
                case 'boss':
                    ctx.fillStyle = '#f00';
                    ctx.fillText('魔', centerX, centerY);
                    break;
            }
        }
    }
}

export class GameMap {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.width = data.width;
        this.height = data.height;
        this.layers = data.layers || [[], []]; // Base layer and overlay layer
        this.events = new Map();
        this.npcs = [];
        this.encounters = data.encounters || false;
        this.encounterRate = data.encounterRate || 0.05;
        this.enemyGroups = data.enemyGroups || [];
        this.bgm = data.bgm;
        
        // Initialize tiles
        this.initializeTiles(data);
        
        // Initialize events
        if (data.events) {
            data.events.forEach(event => {
                const key = `${event.x},${event.y}`;
                this.events.set(key, event);
            });
        }
    }
    
    initializeTiles(data) {
        // If using string-based map data (legacy)
        if (data.data && Array.isArray(data.data) && data.data.length > 0 && typeof data.data[0] === 'string') {
            this.layers[0] = [];
            for (let y = 0; y < this.height; y++) {
                this.layers[0][y] = [];
                if (y < data.data.length) {
                    for (let x = 0; x < this.width; x++) {
                        if (x < data.data[y].length) {
                            const char = data.data[y][x];
                            this.layers[0][y][x] = this.charToTile(char);
                        } else {
                            this.layers[0][y][x] = { type: 'floor', solid: false };
                        }
                    }
                } else {
                    // Fill with default tiles if data is shorter than map height
                    for (let x = 0; x < this.width; x++) {
                        this.layers[0][y][x] = { type: 'floor', solid: false };
                    }
                }
            }
        } else {
            // Initialize with empty layers if no data
            this.layers[0] = [];
            for (let y = 0; y < this.height; y++) {
                this.layers[0][y] = [];
                for (let x = 0; x < this.width; x++) {
                    this.layers[0][y][x] = { type: 'floor', solid: false };
                }
            }
        }
    }
    
    charToTile(char) {
        const tileMap = {
            '#': { type: 'wall', solid: true },
            '.': { type: 'grass', solid: false },
            '~': { type: 'water', solid: true },
            '+': { type: 'door', solid: false },
            'T': { type: 'grass', solid: false, special: 'town' },
            'C': { type: 'grass', solid: false, special: 'castle' },
            'S': { type: 'floor', solid: false, special: 'shop' },
            'I': { type: 'floor', solid: false, special: 'inn' },
            'N': { type: 'grass', solid: false, special: 'npc' },
            'M': { type: 'floor', solid: false, special: 'boss' },
            '@': { type: 'stairs', solid: false },
            'X': { type: 'chest', solid: false, special: 'chest' }
        };
        
        return tileMap[char] || { type: 'floor', solid: false };
    }
    
    getTile(x, y, layer = 0) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return null;
        }
        return this.layers[layer] && this.layers[layer][y] ? this.layers[layer][y][x] : null;
    }
    
    setTile(x, y, tile, layer = 0) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            if (!this.layers[layer]) {
                this.layers[layer] = [];
            }
            if (!this.layers[layer][y]) {
                this.layers[layer][y] = [];
            }
            this.layers[layer][y][x] = tile;
        }
    }
    
    isCollision(x, y) {
        const tile = this.getTile(x, y, 0);
        if (!tile || tile.solid) return true;
        
        const overlay = this.getTile(x, y, 1);
        if (overlay && overlay.solid) return true;
        
        // Check NPC collisions
        for (const npc of this.npcs) {
            if (npc.x === x && npc.y === y) {
                return true;
            }
        }
        
        return false;
    }
    
    getEvent(x, y) {
        const key = `${x},${y}`;
        return this.events.get(key);
    }
    
    addEvent(x, y, event) {
        const key = `${x},${y}`;
        this.events.set(key, event);
    }
    
    removeEvent(x, y) {
        const key = `${x},${y}`;
        this.events.delete(key);
    }
    
    getRandomEncounter() {
        if (!this.encounters || Math.random() > this.encounterRate) {
            return null;
        }
        
        if (this.enemyGroups.length === 0) {
            return null;
        }
        
        const group = this.enemyGroups[Math.floor(Math.random() * this.enemyGroups.length)];
        return group;
    }
    
    addNPC(npc) {
        this.npcs.push(npc);
    }
    
    removeNPC(npc) {
        const index = this.npcs.indexOf(npc);
        if (index !== -1) {
            this.npcs.splice(index, 1);
        }
    }
    
    updateNPCs(deltaTime) {
        this.npcs.forEach(npc => {
            if (npc.update) {
                npc.update(deltaTime, this);
            }
        });
    }
}