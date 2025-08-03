import { Scene } from '../core/Scene.js';
import { BattleSystem } from '../systems/BattleSystem.js';
import { UIManager, MenuWindow, MessageWindow } from '../ui/UIManager.js';
import { Spell } from '../systems/SpellSystem.js';

export class BattleScene extends Scene {
    constructor(game) {
        super();
        this.game = game;
        this.battleSystem = null;
        this.uiManager = null;
        this.commandWindow = null;
        this.targetWindow = null;
        this.messageWindow = null;
        this.animationTime = 0;
    }
    
    startBattle(party, enemies) {
        this.battleSystem = new BattleSystem(party, enemies);
    }
    
    onEnter() {
        this.uiManager = new UIManager(this.engine.ctx, this.engine.canvas);
        
        // Create battle UI windows
        this.messageWindow = new MessageWindow(50, 320, 540, 140);
        this.uiManager.addWindow(this.messageWindow);
        
        this.animationTime = 0;
        this.commandWindow = null;
        this.targetWindow = null;
        
        // Initialize battle if pending
        if (this.pendingBattle) {
            this.startBattle(this.pendingBattle.party, this.pendingBattle.enemies);
            this.pendingBattle = null;
            // Show initial battle messages
            this.updateMessages();
        }
    }
    
    update(deltaTime) {
        this.animationTime += deltaTime;
        
        if (!this.battleSystem) {
            console.error('No battle system initialized');
            return;
        }
        
        // Log state only when it changes
        if (this.lastLoggedState !== this.battleSystem.state) {
            console.log('BattleScene state changed:', this.battleSystem.state);
            this.lastLoggedState = this.battleSystem.state;
        }
        
        
        
        // Handle battle flow
        switch(this.battleSystem.state) {
            case 'START':
                // Initialize battle and check first turn
                this.checkTurn();
                break;
                
            case 'PLAYER_TURN':
                // Player input is handled through UIManager
                // If it's not player's turn, switch to enemy turn
                if (!this.battleSystem.isPlayerTurn()) {
                    this.battleSystem.state = 'ENEMY_TURN';
                }
                break;
                
            case 'ENEMY_TURN':
                // Process enemy turn
                const currentActor = this.battleSystem.getCurrentActor();
                console.log('ENEMY_TURN state, current actor:', currentActor?.name);
                if (currentActor && this.battleSystem.enemies.includes(currentActor)) {
                    // Enemy turn - let BattleSystem handle it
                    console.log('Executing enemy turn');
                    this.battleSystem.executeEnemyTurn(currentActor);
                    // After enemy turn, check next turn
                    setTimeout(() => {
                        console.log('After enemy turn, advancing turn');
                        this.battleSystem.nextTurn();
                        this.checkTurn();
                    }, 1000);
                    // Set state to waiting to prevent multiple executions
                    this.battleSystem.state = 'WAITING';
                } else {
                    // Something went wrong, move to next turn
                    console.log('Enemy turn error, moving to next turn');
                    this.battleSystem.nextTurn();
                    this.checkTurn();
                }
                break;
                
            case 'VICTORY':
                this.handleVictory();
                break;
                
            case 'DEFEAT':
                this.handleDefeat();
                break;
                
            case 'ESCAPE':
                this.handleEscape();
                break;
                
            case 'WAITING':
                // Do nothing while waiting for animations
                break;
        }
        
        // Update UI
        this.uiManager.handleInput(this.engine);
        this.uiManager.update(deltaTime);
        
        // Update battle messages
        this.updateMessages();
    }
    
    checkTurn() {
        console.log('checkTurn called');
        const actor = this.battleSystem.getCurrentActor();
        console.log('Current actor:', actor ? actor.name : 'null');
        console.log('Is player turn:', this.battleSystem.isPlayerTurn());
        console.log('Command window exists:', !!this.commandWindow);
        console.log('Battle state:', this.battleSystem.state);
        
        if (!actor || !actor.isAlive()) {
            console.log('Actor is null or dead, moving to next turn');
            this.battleSystem.nextTurn();
            setTimeout(() => this.checkTurn(), 100); // Add delay to prevent stack overflow
        } else if (this.battleSystem.isPlayerTurn()) {
            console.log('Setting state to PLAYER_TURN');
            this.battleSystem.state = 'PLAYER_TURN';
            // Only show command menu if not already showing
            if (!this.commandWindow) {
                console.log('Creating command menu');
                this.showCommandMenu();
            } else {
                console.log('Command window already exists');
            }
        } else {
            console.log('Enemy turn detected');
            // If it's enemy turn, change state
            this.battleSystem.state = 'ENEMY_TURN';
        }
    }
    
    handlePlayerTurn() {
        // Player turn is handled through UI
    }
    
    showCommandMenu() {
        console.log('showCommandMenu called');
        
        // Clear any existing command window
        if (this.commandWindow) {
            this.uiManager.removeWindow(this.commandWindow);
        }
        
        const commands = ['こうげき', 'まほう', 'アイテム', 'ぼうぎょ', 'にげる'];
        
        this.commandWindow = new MenuWindow(420, 50, 180, 150, commands, (index) => {
            console.log('Command selected:', index);
            switch(index) {
                case 0: // Attack
                    this.selectTarget('attack');
                    break;
                case 1: // Magic
                    this.showMagicMenu();
                    break;
                case 2: // Items
                    this.showItemMenu();
                    break;
                case 3: // Defend
                    this.executeAction({ type: 'defend' });
                    break;
                case 4: // Escape
                    if (this.battleSystem.canEscape()) {
                        this.executeAction({ type: 'escape' });
                    } else {
                        this.messageWindow.showMessage('にげられない！');
                    }
                    break;
            }
        });
        
        this.commandWindow.onCancelCallback = () => {
            // Can't cancel main command menu
        };
        
        this.uiManager.addWindow(this.commandWindow);
        this.uiManager.setActiveWindow(this.commandWindow);
        console.log('Command window added, total windows:', this.uiManager.windows.length);
        console.log('Command window visible:', this.commandWindow.visible);
    }
    
    showMagicMenu() {
        const actor = this.battleSystem.getCurrentActor();
        const spells = Array.from(actor.learnedSpells || []);
        
        if (spells.length === 0) {
            this.messageWindow.showMessage('まほうをおぼえていない！');
            return;
        }
        
        this.uiManager.removeWindow(this.commandWindow);
        
        const spellItems = spells.map(spellId => {
            const spell = Spell.getSpell(spellId);
            return `${spell.name} (MP:${spell.mpCost})`;
        });
        
        const magicWindow = new MenuWindow(380, 50, 220, 200, spellItems, (index) => {
            const spellId = spells[index];
            const spell = Spell.getSpell(spellId);
            
            if (actor.currentMp < spell.mpCost) {
                this.messageWindow.showMessage('MPがたりない！');
                return;
            }
            
            this.selectTarget('spell', { spell: spellId });
        });
        
        magicWindow.onCancelCallback = () => {
            this.uiManager.removeWindow(magicWindow);
            this.showCommandMenu();
        };
        
        this.uiManager.addWindow(magicWindow);
        this.uiManager.setActiveWindow(magicWindow);
    }
    
    showItemMenu() {
        const items = this.game.inventory.getConsumables();
        
        if (items.length === 0) {
            this.messageWindow.showMessage('つかえるアイテムがない！');
            return;
        }
        
        this.uiManager.removeWindow(this.commandWindow);
        
        const itemNames = items.map(data => `${data.item.name} x${data.quantity}`);
        
        const itemWindow = new MenuWindow(380, 50, 220, 200, itemNames, (index) => {
            const item = items[index].item;
            this.selectTarget('item', { item });
        });
        
        itemWindow.onCancelCallback = () => {
            this.uiManager.removeWindow(itemWindow);
            this.showCommandMenu();
        };
        
        this.uiManager.addWindow(itemWindow);
        this.uiManager.setActiveWindow(itemWindow);
    }
    
    selectTarget(actionType, actionData = {}) {
        const action = { type: actionType, ...actionData };
        
        // For attack action, we need to specify targetType
        if (actionType === 'attack') {
            action.targetType = 'enemy';
        } else if (actionType === 'spell' && actionData.spell) {
            // Get spell targetType from spell data
            const spell = Spell.getSpell(actionData.spell);
            if (spell) {
                action.targetType = spell.targetType;
            }
        }
        
        const validTargets = this.battleSystem.getValidTargets(action, this.battleSystem.getCurrentActor());
        
        if (validTargets.length === 0) {
            this.messageWindow.showMessage('たいしょうがいない！');
            return;
        }
        
        // Clear command window
        if (this.commandWindow) {
            this.uiManager.removeWindow(this.commandWindow);
            this.commandWindow = null;
        }
        
        // Auto-target for single target
        if (validTargets.length === 1) {
            this.executeAction({ ...action, target: validTargets[0] });
            return;
        }
        
        // Show target selection
        const targetNames = validTargets.map(target => target.name);
        
        this.targetWindow = new MenuWindow(50, 50, 200, 200, targetNames, (index) => {
            this.executeAction({ ...action, target: validTargets[index] });
        });
        
        this.targetWindow.onCancelCallback = () => {
            this.uiManager.removeWindow(this.targetWindow);
            this.showCommandMenu();
        };
        
        this.uiManager.addWindow(this.targetWindow);
        this.uiManager.setActiveWindow(this.targetWindow);
    }
    
    executeAction(action) {
        const actor = this.battleSystem.getCurrentActor();
        
        // Clear command and target windows
        if (this.commandWindow) {
            this.uiManager.removeWindow(this.commandWindow);
            this.commandWindow = null;
        }
        if (this.targetWindow) {
            this.uiManager.removeWindow(this.targetWindow);
            this.targetWindow = null;
        }
        
        // Execute action
        console.log('Player executing action:', action.type);
        this.battleSystem.executeAction(actor, action, action.target);
        
        // Check if battle ended
        if (this.battleSystem.state === 'VICTORY' || 
            this.battleSystem.state === 'DEFEAT' || 
            this.battleSystem.state === 'ESCAPE') {
            return;
        }
        
        // After executing, advance turn and check next
        setTimeout(() => {
            console.log('After player action, advancing turn');
            this.battleSystem.nextTurn();
            this.checkTurn();
        }, 1500);
    }
    
    updateMessages() {
        // Only update if battle log has changed
        const recentMessages = this.battleSystem.battleLog.slice(-3);
        const messagesChanged = !this.lastMessages || 
            this.lastMessages.length !== recentMessages.length ||
            this.lastMessages.some((msg, i) => msg !== recentMessages[i]);
            
        if (messagesChanged && recentMessages.length > 0) {
            this.messageWindow.showMessage(recentMessages);
            this.lastMessages = [...recentMessages];
            
            // One-time debug log
            if (!this.messageDebugLogged) {
                console.log('Battle log messages:', recentMessages);
                console.log('Message window visible:', this.messageWindow.visible);
                console.log('Message window charIndex:', this.messageWindow.charIndex);
                console.log('Message window currentMessage:', this.messageWindow.currentMessage);
                console.log('Message window position:', this.messageWindow.x, this.messageWindow.y, this.messageWindow.width, this.messageWindow.height);
                this.messageDebugLogged = true;
            }
        }
    }
    
    handleVictory() {
        setTimeout(() => {
            // Distribute rewards
            const rewards = this.battleSystem.getRewards();
            this.game.inventory.addGold(rewards.gold);
            
            rewards.items.forEach(itemId => {
                const item = this.game.itemDatabase.getItem(itemId);
                if (item) {
                    this.game.inventory.addItem(item, 1);
                }
            });
            
            // Return to field
            this.engine.changeScene('field');
        }, 2000);
    }
    
    handleDefeat() {
        setTimeout(() => {
            this.game.gameOver();
        }, 2000);
    }
    
    handleEscape() {
        setTimeout(() => {
            this.engine.changeScene('field');
        }, 1000);
    }
    
    render(ctx) {
        // Battle background
        const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
        gradient.addColorStop(0, '#000044');
        gradient.addColorStop(1, '#000022');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        // Render enemies
        this.renderEnemies(ctx);
        
        // Render party status
        this.renderPartyStatus(ctx);
        
        // Render UI
        this.uiManager.render();
        
        // Debug: Show window count
        ctx.fillStyle = '#00ff00';
        ctx.font = '12px monospace';
        ctx.fillText(`Windows: ${this.uiManager.windows.length}`, 10, 20);
        ctx.fillText(`Command: ${this.commandWindow ? 'YES' : 'NO'}`, 10, 35);
        ctx.fillText(`Message: ${this.messageWindow ? 'YES' : 'NO'}`, 10, 50);
    }
    
    renderEnemies(ctx) {
        if (!this.battleSystem) return;
        
        const enemies = this.battleSystem.enemies;
        const spacing = ctx.canvas.width / (enemies.length + 1);
        
        enemies.forEach((enemy, index) => {
            const x = spacing * (index + 1);
            const y = 150;
            
            if (enemy.isAlive()) {
                // Enemy shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.beginPath();
                ctx.ellipse(x, y + 40, 30, 10, 0, 0, Math.PI * 2);
                ctx.fill();
                
                // Enemy sprite (simple text for now)
                ctx.font = '48px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Damage flash effect
                const flashTime = 200;
                const timeSinceHit = Date.now() - (enemy.lastHitTime || 0);
                if (timeSinceHit < flashTime) {
                    ctx.fillStyle = '#ffffff';
                } else {
                    ctx.fillStyle = enemy.color || '#ff0000';
                }
                
                // Bounce animation
                const bounce = Math.sin(this.animationTime * 0.002 + index) * 5;
                ctx.fillText(enemy.name[0], x, y + bounce);
                
                // Enemy name
                ctx.font = '14px monospace';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(enemy.name, x, y + 60);
                
                // HP bar
                const barWidth = 60;
                const barHeight = 4;
                const hpPercent = enemy.currentHp / enemy.maxHp;
                
                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.fillRect(x - barWidth/2, y + 70, barWidth, barHeight);
                
                ctx.fillStyle = hpPercent > 0.5 ? '#00ff00' : hpPercent > 0.25 ? '#ffff00' : '#ff0000';
                ctx.fillRect(x - barWidth/2, y + 70, barWidth * hpPercent, barHeight);
            }
        });
    }
    
    renderPartyStatus(ctx) {
        if (!this.battleSystem) return;
        
        const party = this.battleSystem.party;
        const boxWidth = 140;
        const boxHeight = 80;
        const spacing = 10;
        const startX = ctx.canvas.width - (boxWidth + spacing) * party.length;
        const startY = 50;
        
        party.forEach((member, index) => {
            const x = startX + (boxWidth + spacing) * index;
            const y = startY;
            
            // Status box
            ctx.fillStyle = member === this.battleSystem.getCurrentActor() ? 
                'rgba(255, 255, 0, 0.3)' : 'rgba(0, 0, 64, 0.8)';
            ctx.fillRect(x, y, boxWidth, boxHeight);
            
            ctx.strokeStyle = '#ffffff';
            ctx.strokeRect(x, y, boxWidth, boxHeight);
            
            // Character info
            ctx.font = '12px monospace';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            
            ctx.fillText(member.name, x + 5, y + 15);
            ctx.fillText(`Lv.${member.level} ${member.getClassDisplayName()}`, x + 5, y + 30);
            
            // HP
            const hpPercent = member.currentHp / member.getMaxHp();
            ctx.fillText(`HP: ${member.currentHp}/${member.getMaxHp()}`, x + 5, y + 45);
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(x + 5, y + 48, boxWidth - 10, 4);
            
            ctx.fillStyle = hpPercent > 0.5 ? '#00ff00' : hpPercent > 0.25 ? '#ffff00' : '#ff0000';
            ctx.fillRect(x + 5, y + 48, (boxWidth - 10) * hpPercent, 4);
            
            // MP
            const mpPercent = member.currentMp / member.getMaxMp();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(`MP: ${member.currentMp}/${member.getMaxMp()}`, x + 5, y + 65);
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(x + 5, y + 68, boxWidth - 10, 4);
            
            ctx.fillStyle = '#0088ff';
            ctx.fillRect(x + 5, y + 68, (boxWidth - 10) * mpPercent, 4);
            
            // Status effects
            if (member.statusEffects && member.statusEffects.size > 0) {
                const effects = Array.from(member.statusEffects.keys());
                ctx.font = '10px monospace';
                ctx.fillStyle = '#ffff00';
                ctx.fillText(effects.join(', '), x + 5, y + 78);
            }
        });
    }
}