export class MapLoader {
    constructor() {
        this.mapData = new Map();
        this.initializeMaps();
    }
    
    initializeMaps() {
        // World Map
        this.mapData.set('world', {
            id: 'world',
            name: 'ワールドマップ',
            width: 50,
            height: 50,
            bgm: 'overworld',
            encounters: true,
            encounterRate: 0.05,
            enemyGroups: [
                ['slime'],
                ['slime', 'slime'],
                ['bat'],
                ['bat', 'bat'],
                ['wolf'],
                ['goblin']
            ],
            events: [
                { x: 10, y: 10, type: 'teleport', targetMap: 'town1', targetX: 10, targetY: 18 },
                { x: 30, y: 30, type: 'teleport', targetMap: 'castle1', targetX: 15, targetY: 28 }
            ]
        });
        
        // Starting Town
        this.mapData.set('town1', {
            id: 'town1',
            name: '始まりの町',
            width: 20,
            height: 20,
            bgm: 'town',
            encounters: false,
            events: [
                { x: 10, y: 19, type: 'teleport', targetMap: 'world', targetX: 10, targetY: 11 }
            ]
        });
        
        // First Dungeon
        this.mapData.set('dungeon1', {
            id: 'dungeon1',
            name: '試練の洞窟',
            width: 30,
            height: 30,
            bgm: 'dungeon',
            encounters: true,
            encounterRate: 0.1,
            enemyGroups: [
                ['skeleton'],
                ['skeleton', 'bat'],
                ['mage'],
                ['orc']
            ],
            events: [
                { x: 15, y: 29, type: 'teleport', targetMap: 'world', targetX: 20, targetY: 20 }
            ]
        });
        
        // Castle
        this.mapData.set('castle1', {
            id: 'castle1',
            name: '王の城',
            width: 30,
            height: 30,
            bgm: 'castle',
            encounters: false,
            events: [
                { x: 15, y: 29, type: 'teleport', targetMap: 'world', targetX: 30, targetY: 31 }
            ]
        });
        
        // Final Dungeon
        this.mapData.set('maou_castle', {
            id: 'maou_castle',
            name: '魔王城',
            width: 40,
            height: 40,
            bgm: 'final_dungeon',
            encounters: true,
            encounterRate: 0.15,
            enemyGroups: [
                ['demon'],
                ['demon', 'skeleton'],
                ['orc', 'orc'],
                ['dragon']
            ],
            events: [
                { x: 20, y: 39, type: 'teleport', targetMap: 'world', targetX: 40, targetY: 40 },
                { x: 20, y: 5, type: 'battle', enemies: ['maou'] }
            ]
        });
    }
    
    getMapData(mapId) {
        return this.mapData.get(mapId);
    }
    
    getAllMaps() {
        return Array.from(this.mapData.values());
    }
}