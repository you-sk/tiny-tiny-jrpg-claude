import { Spell } from './SpellSystem.js';

export class BattleSystem {
    constructor(party, enemies) {
        this.party = party;
        this.enemies = enemies;
        this.turnOrder = [];
        this.currentTurn = 0;
        this.state = 'START'; // START, PLAYER_TURN, ENEMY_TURN, VICTORY, DEFEAT, ESCAPE
        this.selectedAction = null;
        this.selectedTarget = null;
        this.battleLog = [];
        this.rewards = { exp: 0, gold: 0, items: [] };
        
        this.initializeBattle();
    }
    
    initializeBattle() {
        // Calculate turn order based on speed
        this.turnOrder = [...this.party, ...this.enemies].sort((a, b) => {
            const speedA = a.getSpeed ? a.getSpeed() : a.speed;
            const speedB = b.getSpeed ? b.getSpeed() : b.speed;
            return speedB - speedA;
        });
        
        console.log('Battle initialized');
        console.log('Turn order:', this.turnOrder.map(a => a.name));
        console.log('Current turn:', this.currentTurn);
        console.log('First actor:', this.getCurrentActor() ? this.getCurrentActor().name : 'null');
        
        this.addLog('戦闘開始！');
        this.enemies.forEach(enemy => {
            this.addLog(`${enemy.name}が現れた！`);
        });
    }
    
    addLog(message) {
        this.battleLog.push(message);
        if (this.battleLog.length > 50) {
            this.battleLog.shift();
        }
    }
    
    getCurrentActor() {
        return this.turnOrder[this.currentTurn % this.turnOrder.length];
    }
    
    isPlayerTurn() {
        const actor = this.getCurrentActor();
        return this.party.includes(actor);
    }
    
    getValidTargets(action, actor) {
        const isPlayer = this.party.includes(actor);
        
        // Default targetType for attack if not specified
        const targetType = action.targetType || (action.type === 'attack' ? 'enemy' : 'self');
        
        let targets = [];
        switch(targetType) {
            case 'enemy':
                targets = isPlayer ? 
                    this.enemies.filter(e => e.isAlive()) : 
                    this.party.filter(p => p.isAlive());
                break;
                    
            case 'ally':
                targets = isPlayer ? 
                    this.party.filter(p => p.isAlive()) : 
                    this.enemies.filter(e => e.isAlive());
                break;
                    
            case 'all-enemies':
                targets = isPlayer ? this.enemies : this.party;
                break;
                
            case 'all-allies':
                targets = isPlayer ? this.party : this.enemies;
                break;
                
            case 'self':
                targets = [actor];
                break;
                
            case 'any':
                targets = [...this.party, ...this.enemies].filter(t => t.isAlive());
                break;
                
            case 'dead-ally':
                targets = isPlayer ? 
                    this.party.filter(p => !p.isAlive()) : 
                    this.enemies.filter(e => !e.isAlive());
                break;
                    
            default:
                targets = [];
        }
        
        return targets;
    }
    
    executeAction(actor, action, targets) {
        
        if (!Array.isArray(targets)) {
            targets = [targets];
        }
        
        switch(action.type) {
            case 'attack':
                this.executeAttack(actor, targets[0]);
                break;
                
            case 'skill':
                this.executeSkill(actor, action.skill, targets);
                break;
                
            case 'spell':
                this.executeSpell(actor, action.spell, targets);
                break;
                
            case 'item':
                this.executeItem(actor, action.item, targets[0]);
                break;
                
            case 'defend':
                this.executeDefend(actor);
                break;
                
            case 'escape':
                this.executeEscape();
                break;
        }
        
        // Check for battle end
        if (this.checkBattleEnd()) {
            return;
        }
        
        // Next turn
        this.nextTurn();
    }
    
    executeAttack(attacker, target) {
        if (!target || !target.isAlive()) {
            this.addLog(`${attacker.name}の攻撃は空を切った！`);
            return;
        }
        
        const attackPower = attacker.getAttack ? attacker.getAttack() : attacker.attack;
        const defense = target.getDefense ? target.getDefense() : target.defense;
        
        // Calculate damage
        let damage = Math.max(1, attackPower - defense + this.randomVariance(5));
        
        // Critical hit check
        const critRate = attacker.getCriticalRate ? attacker.getCriticalRate() : 0.05;
        if (Math.random() < critRate) {
            damage *= 2;
            this.addLog('クリティカルヒット！');
        }
        
        // Apply damage
        const defeated = target.takeDamage(damage);
        this.addLog(`${attacker.name}の攻撃！${target.name}に${damage}のダメージ！`);
        
        if (defeated) {
            this.addLog(`${target.name}を倒した！`);
            this.onDefeat(target);
        }
    }
    
    executeSkill(actor, skill, targets) {
        // Check MP cost
        if (skill.mpCost > 0 && actor.currentMp < skill.mpCost) {
            this.addLog(`${actor.name}はMPが足りない！`);
            return;
        }
        
        // Use MP
        if (skill.mpCost > 0) {
            actor.useMp(skill.mpCost);
        }
        
        this.addLog(`${actor.name}の${skill.name}！`);
        
        // Execute skill effect
        switch(skill.effect) {
            case 'damage':
                targets.forEach(target => {
                    if (target.isAlive()) {
                        const damage = Math.floor(skill.power * (actor.getAttack ? actor.getAttack() : actor.attack));
                        const defeated = target.takeDamage(damage, 'physical');
                        this.addLog(`${target.name}に${damage}のダメージ！`);
                        if (defeated) {
                            this.addLog(`${target.name}を倒した！`);
                            this.onDefeat(target);
                        }
                    }
                });
                break;
                
            case 'multiHit':
                const target = targets[0];
                if (target && target.isAlive()) {
                    for (let i = 0; i < skill.hits; i++) {
                        if (target.isAlive()) {
                            const damage = Math.floor(skill.power * (actor.getAttack ? actor.getAttack() : actor.attack) * 0.7);
                            const defeated = target.takeDamage(damage, 'physical');
                            this.addLog(`${target.name}に${damage}のダメージ！`);
                            if (defeated) {
                                this.addLog(`${target.name}を倒した！`);
                                this.onDefeat(target);
                                break;
                            }
                        }
                    }
                }
                break;
                
            case 'buff':
                targets.forEach(target => {
                    if (target.isAlive()) {
                        target.addStatusEffect(skill.buffType, skill.duration);
                        this.addLog(`${target.name}の${skill.buffType}が上がった！`);
                    }
                });
                break;
        }
    }
    
    executeSpell(caster, spellId, targets) {
        const spell = Spell.getSpell(spellId);
        if (!spell) {
            this.addLog(`${caster.name}は呪文の詠唱に失敗した！`);
            return;
        }
        
        // Check MP cost
        if (caster.currentMp < spell.mpCost) {
            this.addLog(`${caster.name}はMPが足りない！`);
            return;
        }
        
        // Use MP
        caster.useMp(spell.mpCost);
        
        // Cast spell
        spell.cast(caster, targets, this);
    }
    
    executeItem(user, item, target) {
        if (item.use(target, user)) {
            this.addLog(`${user.name}は${item.name}を使った！`);
            
            // Special handling for escape items
            if (item.effect === 'escape') {
                this.executeEscape(true);
            }
        } else {
            this.addLog(`${item.name}は使えなかった！`);
        }
    }
    
    executeDefend(actor) {
        actor.addStatusEffect('defending', 1);
        this.addLog(`${actor.name}は身を守っている！`);
    }
    
    executeEscape(guaranteed = false) {
        // Can't escape from boss battles
        if (this.enemies.some(e => e.aiType === 'boss')) {
            this.addLog('逃げられない！');
            return;
        }
        
        if (guaranteed || Math.random() < 0.6) {
            this.state = 'ESCAPE';
            this.addLog('うまく逃げ切れた！');
        } else {
            this.addLog('逃げられなかった！');
        }
    }
    
    onDefeat(target) {
        // If enemy defeated, add rewards
        if (this.enemies.includes(target)) {
            this.rewards.exp += target.exp;
            this.rewards.gold += target.gold;
            
            // Check for item drops
            const drop = target.getDrop();
            if (drop) {
                this.rewards.items.push(drop);
                this.addLog(`${drop.name}を手に入れた！`);
            }
        }
    }
    
    checkBattleEnd() {
        const aliveParty = this.party.filter(p => p.isAlive());
        const aliveEnemies = this.enemies.filter(e => e.isAlive());
        
        if (aliveParty.length === 0) {
            this.state = 'DEFEAT';
            this.addLog('全滅してしまった...');
            return true;
        }
        
        if (aliveEnemies.length === 0) {
            this.state = 'VICTORY';
            this.addLog('戦闘に勝利した！');
            this.distributeRewards();
            return true;
        }
        
        return false;
    }
    
    distributeRewards() {
        this.addLog(`${this.rewards.exp}の経験値を獲得！`);
        this.addLog(`${this.rewards.gold}ゴールドを手に入れた！`);
        
        // Distribute exp to alive party members
        const aliveMembers = this.party.filter(p => p.isAlive());
        const expPerMember = Math.floor(this.rewards.exp / aliveMembers.length);
        
        aliveMembers.forEach(member => {
            const leveled = member.gainExp(expPerMember);
            if (leveled) {
                this.addLog(`${member.name}はレベル${member.level}に上がった！`);
            }
        });
    }
    
    nextTurn() {
        // Update status effects for current actor
        const actor = this.getCurrentActor();
        if (actor.updateStatusEffects) {
            actor.updateStatusEffects();
        }
        
        // Move to next turn
        this.currentTurn++;
        
        // Check if new round
        if (this.currentTurn % this.turnOrder.length === 0) {
            this.onNewRound();
        }
        
        // Handle AI turns
        const nextActor = this.getCurrentActor();
        
        if (!nextActor.isAlive()) {
            this.nextTurn();
        } else if (this.enemies.includes(nextActor)) {
            this.state = 'ENEMY_TURN';
            this.executeEnemyTurn(nextActor);
        } else {
            this.state = 'PLAYER_TURN';
        }
    }
    
    executeEnemyTurn(enemy) {
        const action = enemy.getAction(this.party, this.enemies);
        
        switch(action.type) {
            case 'attack':
                this.executeAttack(enemy, action.target);
                break;
            case 'skill':
                this.executeSkill(enemy, action.skill, action.target);
                break;
            case 'spell':
                this.executeSpell(enemy, action.spell, action.target);
                break;
            case 'skip':
                this.addLog(`${enemy.name}は動けない！`);
                break;
        }
        
        // Auto advance after enemy turn
        setTimeout(() => {
            if (!this.checkBattleEnd()) {
                this.nextTurn();
            }
        }, 1000);
    }
    
    onNewRound() {
        // Process status effects like poison
        [...this.party, ...this.enemies].forEach(actor => {
            if (!actor.isAlive()) return;
            
            if (actor.hasStatusEffect && actor.hasStatusEffect('poison')) {
                const damage = Math.floor(actor.getMaxHp ? actor.getMaxHp() * 0.1 : actor.maxHp * 0.1);
                actor.takeDamage(damage);
                this.addLog(`${actor.name}は毒で${damage}のダメージを受けた！`);
            }
            
            if (actor.hasStatusEffect && actor.hasStatusEffect('regeneration')) {
                const heal = Math.floor(actor.getMaxHp ? actor.getMaxHp() * 0.1 : actor.maxHp * 0.1);
                actor.heal(heal);
                this.addLog(`${actor.name}は${heal}回復した！`);
            }
        });
    }
    
    randomVariance(max) {
        return Math.floor(Math.random() * max) - Math.floor(max / 2);
    }
    
    canEscape() {
        return !this.enemies.some(e => e.aiType === 'boss');
    }
    
    getRewards() {
        return this.rewards;
    }
}