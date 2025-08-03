import { GameEngine } from './core/GameEngine.js';
import { TitleScene } from './scenes/TitleScene.js';
import { FieldScene } from './scenes/FieldScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { Character } from './entities/Character.js';
import { ItemDatabase } from './data/ItemDatabase.js';
import { EnemyDatabase } from './data/EnemyDatabase.js';
import { MapLoader } from './data/MapLoader.js';
import { SaveSystem } from './systems/SaveSystem.js';
import { AudioManager } from './systems/AudioManager.js';
import { Inventory } from './systems/Inventory.js';
import { Enemy } from './entities/Enemy.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        
        if (!this.canvas) {
            throw new Error('Canvas element with id "gameCanvas" not found');
        }
        
        this.engine = new GameEngine(this.canvas);
        
        // Game data
        this.party = [];
        this.inventory = null;
        this.gameFlags = new Map();
        this.playtime = 0;
        
        // Databases
        this.itemDatabase = new ItemDatabase();
        this.enemyDatabase = new EnemyDatabase();
        this.mapLoader = new MapLoader();
        
        // Systems
        this.saveSystem = new SaveSystem();
        this.audioManager = new AudioManager();
        
        this.initialize();
    }
    
    initialize() {
        // Initialize scenes
        this.engine.addScene('title', new TitleScene(this));
        this.engine.addScene('field', new FieldScene(this));
        this.engine.addScene('battle', new BattleScene(this));
        this.engine.addScene('menu', new MenuScene(this));
        this.engine.addScene('gameover', new GameOverScene(this));
        
        // Start with title scene
        this.engine.changeScene('title');
        
        // Start game loop
        this.engine.run();
    }
    
    newGame() {
        // Create initial party
        this.party = [
            new Character({
                name: 'アレックス',
                class: 'warrior',
                level: 1,
                x: 10,
                y: 10
            })
        ];
        
        // Initialize inventory
        this.inventory = new Inventory();
        this.inventory.addGold(100);
        this.inventory.addItem(this.itemDatabase.getItem('herb'), 3);
        this.inventory.addItem(this.itemDatabase.getItem('wooden_sword'), 1);
        
        // Equip starting gear
        this.party[0].equip(this.itemDatabase.getItem('wooden_sword'), 'weapon');
        
        // Reset game flags
        this.gameFlags.clear();
        this.playtime = 0;
        
        // Start game
        this.engine.changeScene('field');
    }
    
    loadGame(saveData) {
        // Load party
        this.party = saveData.party.map(charData => {
            const character = new Character(charData);
            // Re-equip items
            Object.entries(charData.equipment).forEach(([slot, itemId]) => {
                if (itemId) {
                    const item = this.itemDatabase.getItem(itemId);
                    if (item) {
                        character.equipment[slot] = item;
                    }
                }
            });
            return character;
        });
        
        // Load inventory
        this.inventory = Inventory.deserialize(saveData.inventory, this.itemDatabase);
        
        // Load game flags
        this.gameFlags = new Map(saveData.gameFlags);
        this.playtime = saveData.playtime || 0;
        
        // Start game
        this.engine.changeScene('field');
    }
    
    saveGame(slot = 1) {
        const saveData = {
            version: '1.0.0',
            timestamp: Date.now(),
            playtime: this.playtime,
            party: this.party.map(char => this.serializeCharacter(char)),
            inventory: this.inventory.serialize(),
            gameFlags: Array.from(this.gameFlags.entries()),
            mapData: {
                currentMap: this.engine.scenes.get('field').mapSystem.currentMap.id,
                playerX: this.party[0].x,
                playerY: this.party[0].y
            }
        };
        
        this.saveSystem.save(slot, saveData);
        return true;
    }
    
    serializeCharacter(character) {
        const data = {
            id: character.id,
            name: character.name,
            class: character.class,
            level: character.level,
            exp: character.exp,
            currentHp: character.currentHp,
            currentMp: character.currentMp,
            baseStats: character.baseStats,
            equipment: {}
        };
        
        // Save equipment IDs
        Object.entries(character.equipment).forEach(([slot, item]) => {
            data.equipment[slot] = item ? item.id : null;
        });
        
        return data;
    }
    
    getFlag(flag) {
        return this.gameFlags.get(flag) || false;
    }
    
    setFlag(flag, value = true) {
        this.gameFlags.set(flag, value);
    }
    
    addPartyMember(character) {
        if (this.party.length < 4) {
            this.party.push(character);
            return true;
        }
        return false;
    }
    
    removePartyMember(character) {
        const index = this.party.indexOf(character);
        if (index !== -1 && this.party.length > 1) {
            this.party.splice(index, 1);
            return true;
        }
        return false;
    }
    
    startBattle(enemyGroup) {
        const enemies = enemyGroup.map(enemyId => {
            const enemyData = this.enemyDatabase.getEnemy(enemyId);
            if (!enemyData) {
                return null;
            }
            return new Enemy(enemyData);
        }).filter(enemy => enemy !== null);
        
        if (enemies.length > 0) {
            const battleScene = this.engine.scenes.get('battle');
            battleScene.pendingBattle = { party: this.party, enemies };
            this.engine.changeScene('battle');
        }
    }
    
    gameOver() {
        this.engine.changeScene('gameover');
    }
    
    returnToTitle() {
        this.engine.changeScene('title');
    }
}

// Initialize game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.game = new Game();
    });
} else {
    // DOM is already loaded
    window.game = new Game();
}