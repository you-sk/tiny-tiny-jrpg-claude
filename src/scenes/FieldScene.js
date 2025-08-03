import { Scene } from '../core/Scene.js';
import { MapSystem } from '../systems/MapSystem.js';
import { UIManager, MessageWindow, MenuWindow } from '../ui/UIManager.js';

export class FieldScene extends Scene {
    constructor(game) {
        super();
        this.game = game;
        this.mapSystem = new MapSystem();
        this.uiManager = null;
        this.camera = { x: 0, y: 0, width: 640, height: 480 };
        this.messageWindow = null;
        this.menuOpen = false;
    }
    
    onEnter() {
        this.uiManager = new UIManager(this.engine.ctx, this.engine.canvas);
        
        // Create message window
        this.messageWindow = new MessageWindow(50, 350, 540, 100);
        this.uiManager.addWindow(this.messageWindow);
        this.messageWindow.visible = false;
        
        // Load initial map
        if (!this.mapSystem.currentMap) {
            this.loadInitialMaps();
            this.mapSystem.changeMap('world', 10, 10);
        }
        
        // Position camera on player
        this.updateCamera();
    }
    
    loadInitialMaps() {
        // World map
        this.mapSystem.loadMap({
            id: 'world',
            name: 'ワールドマップ',
            width: 50,
            height: 50,
            data: this.generateWorldMap(50, 50),
            encounters: true,
            encounterRate: 0.05,
            enemyGroups: [
                ['slime'],
                ['slime', 'slime'],
                ['bat'],
                ['wolf']
            ]
        });
        
        // Town map
        this.mapSystem.loadMap({
            id: 'town1',
            name: '始まりの町',
            width: 20,
            height: 20,
            data: this.generateTownMap(),
            encounters: false
        });
    }
    
    generateWorldMap(width, height) {
        const map = [];
        for (let y = 0; y < height; y++) {
            let row = '';
            for (let x = 0; x < width; x++) {
                if (x === 0 || x === width - 1 || y === 0 || y === height - 1) {
                    row += '#'; // Wall
                } else if (x === 10 && y === 10) {
                    row += 'T'; // Town
                } else if (x === 30 && y === 30) {
                    row += 'C'; // Castle
                } else if (Math.random() < 0.1) {
                    row += '~'; // Water
                } else {
                    row += '.'; // Grass
                }
            }
            map.push(row);
        }
        return map;
    }
    
    generateTownMap() {
        return [
            '####################',
            '#..................#',
            '#...SSSS....IIII...#',
            '#...S..S....I..I...#',
            '#...S..S....I..I...#',
            '#...SSSS....IIII...#',
            '#..................#',
            '#..................#',
            '#....N.......N.....#',
            '#..................#',
            '#..................#',
            '#...SSSS....SSSS...#',
            '#...S..S....S..S...#',
            '#...S..S....S..S...#',
            '#...SSSS....SSSS...#',
            '#..................#',
            '#..................#',
            '#..................#',
            '#########+##########'
        ];
    }
    
    update(deltaTime) {
        if (this.menuOpen) {
            this.uiManager.handleInput(this.engine);
            this.uiManager.update(deltaTime);
            return;
        }
        
        const player = this.game.party[0];
        if (!player) {
            console.error('No player character found');
            return;
        }
        
        const moveSpeed = 0.2;
        let moved = false;
        let dx = 0, dy = 0;
        
        // Handle movement
        if (this.engine.isKeyDown('ArrowUp')) {
            dy = -1;
            player.facing = 'up';
            moved = true;
        } else if (this.engine.isKeyDown('ArrowDown')) {
            dy = 1;
            player.facing = 'down';
            moved = true;
        } else if (this.engine.isKeyDown('ArrowLeft')) {
            dx = -1;
            player.facing = 'left';
            moved = true;
        } else if (this.engine.isKeyDown('ArrowRight')) {
            dx = 1;
            player.facing = 'right';
            moved = true;
        }
        
        // Move player
        if (moved) {
            const newX = Math.floor(player.x + dx * moveSpeed);
            const newY = Math.floor(player.y + dy * moveSpeed);
            
            if (!this.mapSystem.checkCollision(newX, newY)) {
                player.x += dx * moveSpeed;
                player.y += dy * moveSpeed;
                
                // Check for random encounter
                if (Math.floor(player.x) !== Math.floor(player.x - dx * moveSpeed) ||
                    Math.floor(player.y) !== Math.floor(player.y - dy * moveSpeed)) {
                    const encounter = this.mapSystem.currentMap.getRandomEncounter();
                    if (encounter) {
                        this.game.startBattle(encounter);
                        return;
                    }
                }
            }
        }
        
        // Handle interaction
        if (this.engine.isKeyPressed(' ') || this.engine.isKeyPressed('Enter')) {
            this.interact();
        }
        
        // Open menu
        if (this.engine.isKeyPressed('Escape') || this.engine.isKeyPressed('m')) {
            this.openMenu();
        }
        
        // Update camera
        this.updateCamera();
        
        // Update UI
        this.uiManager.update(deltaTime);
    }
    
    interact() {
        const player = this.game.party[0];
        let checkX = Math.floor(player.x);
        let checkY = Math.floor(player.y);
        
        // Check in front of player
        switch(player.facing) {
            case 'up': checkY--; break;
            case 'down': checkY++; break;
            case 'left': checkX--; break;
            case 'right': checkX++; break;
        }
        
        // Check for event
        const event = this.mapSystem.checkEvent(checkX, checkY);
        if (event) {
            this.handleEvent(event);
            return;
        }
        
        // Check tile
        const tile = this.mapSystem.currentMap.getTile(checkX, checkY);
        if (tile && tile.special) {
            switch(tile.special) {
                case 'shop':
                    this.openShop();
                    break;
                case 'inn':
                    this.openInn();
                    break;
                case 'npc':
                    this.talkToNPC(checkX, checkY);
                    break;
                case 'chest':
                    this.openChest(checkX, checkY);
                    break;
            }
        }
    }
    
    handleEvent(event) {
        switch(event.type) {
            case 'teleport':
                this.mapSystem.changeMap(event.targetMap, event.targetX, event.targetY);
                this.game.party[0].x = event.targetX;
                this.game.party[0].y = event.targetY;
                break;
            case 'message':
                this.showMessage(event.message);
                break;
            case 'battle':
                this.game.startBattle(event.enemies);
                break;
        }
    }
    
    openMenu() {
        this.menuOpen = true;
        const menuItems = ['ステータス', 'アイテム', 'そうび', 'セーブ', 'もどる'];
        
        const menu = new MenuWindow(200, 100, 240, 200, menuItems, (index, item) => {
            switch(index) {
                case 0: // Status
                    // TODO: Show status screen
                    break;
                case 1: // Items
                    // TODO: Show inventory
                    break;
                case 2: // Equipment
                    // TODO: Show equipment screen
                    break;
                case 3: // Save
                    if (this.game.saveGame(1)) {
                        this.showMessage('ゲームをセーブしました。');
                    }
                    break;
                case 4: // Back
                    this.closeMenu();
                    break;
            }
        });
        
        menu.onCancelCallback = () => this.closeMenu();
        this.uiManager.addWindow(menu);
    }
    
    closeMenu() {
        this.menuOpen = false;
        // Remove all windows except message window
        const windows = [...this.uiManager.windows];
        windows.forEach(window => {
            if (window !== this.messageWindow) {
                this.uiManager.removeWindow(window);
            }
        });
    }
    
    openShop() {
        this.showMessage('ようこそ！何をお求めですか？');
        // TODO: Implement shop system
    }
    
    openInn() {
        this.showMessage('一晩50ゴールドですが、お泊りになりますか？');
        // TODO: Implement inn system
    }
    
    talkToNPC(x, y) {
        const messages = [
            'こんにちは、勇者様！',
            '魔王は北の城にいるらしいですよ。',
            '武器屋で装備を整えてから冒険に出ましょう！',
            'この町は平和でいいところです。'
        ];
        const message = messages[Math.floor(Math.random() * messages.length)];
        this.showMessage(message);
    }
    
    openChest(x, y) {
        // Check if already opened
        const chestKey = `chest_${this.mapSystem.currentMap.id}_${x}_${y}`;
        if (this.game.getFlag(chestKey)) {
            this.showMessage('宝箱は空っぽだ。');
            return;
        }
        
        // Random treasure
        const treasures = [
            { type: 'gold', amount: 100 },
            { type: 'item', id: 'herb', amount: 3 },
            { type: 'item', id: 'potion', amount: 1 }
        ];
        
        const treasure = treasures[Math.floor(Math.random() * treasures.length)];
        
        if (treasure.type === 'gold') {
            this.game.inventory.addGold(treasure.amount);
            this.showMessage(`${treasure.amount}ゴールドを手に入れた！`);
        } else if (treasure.type === 'item') {
            const item = this.game.itemDatabase.getItem(treasure.id);
            this.game.inventory.addItem(item, treasure.amount);
            this.showMessage(`${item.name}を${treasure.amount}個手に入れた！`);
        }
        
        this.game.setFlag(chestKey, true);
    }
    
    showMessage(message) {
        this.messageWindow.showMessage(message);
    }
    
    updateCamera() {
        const player = this.game.party[0];
        this.camera.x = player.x * 32 - this.camera.width / 2;
        this.camera.y = player.y * 32 - this.camera.height / 2;
        
        // Clamp camera to map bounds
        const map = this.mapSystem.currentMap;
        if (map) {
            const maxX = map.width * 32 - this.camera.width;
            const maxY = map.height * 32 - this.camera.height;
            this.camera.x = Math.max(0, Math.min(this.camera.x, maxX));
            this.camera.y = Math.max(0, Math.min(this.camera.y, maxY));
        }
    }
    
    render(ctx) {
        // Clear screen
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        // Render map
        this.mapSystem.render(ctx, this.camera);
        
        // Render party
        this.renderParty(ctx);
        
        // Render UI
        this.uiManager.render();
        
        // Update status text
        this.updateStatusText();
        
        // Render debug info
        if (this.engine.input.keys.has('d')) {
            this.renderDebug(ctx);
        }
    }
    
    renderParty(ctx) {
        const player = this.game.party[0];
        const screenX = player.x * 32 - this.camera.x;
        const screenY = player.y * 32 - this.camera.y;
        
        // Simple character rendering
        ctx.fillStyle = '#ffff00';
        ctx.font = '24px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('勇', screenX + 16, screenY + 16);
        
        // Direction indicator
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        switch(player.facing) {
            case 'up':
                ctx.moveTo(screenX + 16, screenY + 8);
                ctx.lineTo(screenX + 12, screenY + 12);
                ctx.lineTo(screenX + 20, screenY + 12);
                break;
            case 'down':
                ctx.moveTo(screenX + 16, screenY + 24);
                ctx.lineTo(screenX + 12, screenY + 20);
                ctx.lineTo(screenX + 20, screenY + 20);
                break;
            case 'left':
                ctx.moveTo(screenX + 8, screenY + 16);
                ctx.lineTo(screenX + 12, screenY + 12);
                ctx.lineTo(screenX + 12, screenY + 20);
                break;
            case 'right':
                ctx.moveTo(screenX + 24, screenY + 16);
                ctx.lineTo(screenX + 20, screenY + 12);
                ctx.lineTo(screenX + 20, screenY + 20);
                break;
        }
        
        ctx.closePath();
        ctx.stroke();
    }
    
    renderDebug(ctx) {
        const player = this.game.party[0];
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, 200, 100);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Map: ${this.mapSystem.currentMap.id}`, 10, 20);
        ctx.fillText(`Pos: ${Math.floor(player.x)}, ${Math.floor(player.y)}`, 10, 35);
        ctx.fillText(`Facing: ${player.facing}`, 10, 50);
        ctx.fillText(`Camera: ${Math.floor(this.camera.x)}, ${Math.floor(this.camera.y)}`, 10, 65);
        ctx.fillText(`FPS: ${Math.floor(1000 / this.engine.deltaTime)}`, 10, 80);
    }
    
    updateStatusText() {
        const player = this.game.party[0];
        if (!player) return;
        
        const statusElement = document.getElementById('statusText');
        if (statusElement) {
            statusElement.textContent = `HP: ${player.currentHp}/${player.getMaxHp()} | MP: ${player.currentMp}/${player.getMaxMp()} | LV: ${player.level} | EXP: ${player.exp} | GOLD: ${this.game.inventory.gold}`;
        }
    }
}