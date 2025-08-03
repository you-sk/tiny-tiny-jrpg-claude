export class Enemy {
    constructor(data) {
        this.id = data.id || Math.random().toString(36).substr(2, 9);
        this.name = data.name;
        this.type = data.type;
        this.level = data.level || 1;
        
        // Stats
        this.maxHp = data.hp;
        this.currentHp = this.maxHp;
        this.attack = data.attack;
        this.defense = data.defense;
        this.speed = data.speed || 10;
        this.magicResistance = data.magicResistance || 0;
        
        // Rewards
        this.exp = data.exp;
        this.gold = data.gold;
        this.dropRate = data.dropRate || 0.1;
        this.drops = data.drops || [];
        
        // AI behavior
        this.aiType = data.aiType || 'aggressive';
        this.skills = data.skills || [];
        this.spells = data.spells || [];
        
        // Visual
        this.sprite = data.sprite;
        this.color = data.color || '#ff0000';
        
        // Status immunities
        this.immunities = new Set(data.immunities || []);
        this.weaknesses = new Set(data.weaknesses || []);
        this.resistances = new Set(data.resistances || []);
        
        // Current status effects
        this.statusEffects = new Map();
    }
    
    takeDamage(amount, damageType = 'physical') {
        let finalDamage = amount;
        
        // Apply resistances and weaknesses
        if (this.weaknesses.has(damageType)) {
            finalDamage *= 1.5;
        } else if (this.resistances.has(damageType)) {
            finalDamage *= 0.5;
        }
        
        // Apply defense for physical damage
        if (damageType === 'physical') {
            finalDamage = Math.max(1, finalDamage - this.defense);
        } else if (damageType === 'magical') {
            finalDamage *= (1 - this.magicResistance);
        }
        
        this.currentHp = Math.max(0, this.currentHp - Math.floor(finalDamage));
        return this.currentHp <= 0;
    }
    
    heal(amount) {
        this.currentHp = Math.min(this.maxHp, this.currentHp + amount);
    }
    
    addStatusEffect(effect, duration) {
        if (!this.immunities.has(effect)) {
            this.statusEffects.set(effect, duration);
            return true;
        }
        return false;
    }
    
    updateStatusEffects() {
        for (const [effect, duration] of this.statusEffects.entries()) {
            if (duration <= 1) {
                this.statusEffects.delete(effect);
            } else {
                this.statusEffects.set(effect, duration - 1);
            }
        }
    }
    
    hasStatusEffect(effect) {
        return this.statusEffects.has(effect);
    }
    
    isAlive() {
        return this.currentHp > 0;
    }
    
    getAction(party, enemies) {
        // Skip turn if paralyzed or asleep
        if (this.hasStatusEffect('paralysis') || this.hasStatusEffect('sleep')) {
            return { type: 'skip' };
        }
        
        // Confused enemies attack randomly
        if (this.hasStatusEffect('confusion')) {
            const allTargets = [...party, ...enemies];
            const target = allTargets[Math.floor(Math.random() * allTargets.length)];
            return { type: 'attack', target };
        }
        
        // AI behavior based on type
        switch(this.aiType) {
            case 'aggressive':
                return this.aggressiveAI(party);
            case 'defensive':
                return this.defensiveAI(party, enemies);
            case 'support':
                return this.supportAI(party, enemies);
            case 'boss':
                return this.bossAI(party, enemies);
            default:
                return this.defaultAI(party);
        }
    }
    
    defaultAI(party) {
        const aliveParty = party.filter(member => member.isAlive());
        if (aliveParty.length === 0) return { type: 'skip' };
        
        const target = aliveParty[Math.floor(Math.random() * aliveParty.length)];
        return { type: 'attack', target };
    }
    
    aggressiveAI(party) {
        const aliveParty = party.filter(member => member.isAlive());
        if (aliveParty.length === 0) return { type: 'skip' };
        
        // 20% chance to use skill if available
        if (this.skills.length > 0 && Math.random() < 0.2) {
            const skill = this.skills[Math.floor(Math.random() * this.skills.length)];
            const target = this.selectTarget(aliveParty, skill.targetingAI);
            // Ensure target is an array for multi-target skills
            const targets = skill.targetAll ? aliveParty : [target];
            return { type: 'skill', skill, target: targets };
        }
        
        // Target lowest HP enemy
        const target = aliveParty.reduce((lowest, member) => 
            member.currentHp < lowest.currentHp ? member : lowest
        );
        
        return { type: 'attack', target };
    }
    
    defensiveAI(party, enemies) {
        const aliveParty = party.filter(member => member.isAlive());
        
        // Heal self if below 30% HP
        if (this.currentHp < this.maxHp * 0.3 && this.spells.includes('heal')) {
            return { type: 'spell', spell: 'heal', target: this };
        }
        
        // Otherwise attack
        if (aliveParty.length > 0) {
            const target = aliveParty[Math.floor(Math.random() * aliveParty.length)];
            return { type: 'attack', target };
        }
        
        return { type: 'skip' };
    }
    
    supportAI(party, enemies) {
        const aliveAllies = enemies.filter(e => e.isAlive() && e !== this);
        const aliveParty = party.filter(member => member.isAlive());
        
        // Heal wounded allies
        const woundedAlly = aliveAllies.find(ally => ally.currentHp < ally.maxHp * 0.5);
        if (woundedAlly && this.spells.includes('heal')) {
            return { type: 'spell', spell: 'heal', target: woundedAlly };
        }
        
        // Buff allies
        if (aliveAllies.length > 0 && this.spells.includes('protect') && Math.random() < 0.3) {
            const target = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
            return { type: 'spell', spell: 'protect', target };
        }
        
        // Attack if nothing else to do
        if (aliveParty.length > 0) {
            const target = aliveParty[Math.floor(Math.random() * aliveParty.length)];
            return { type: 'attack', target };
        }
        
        return { type: 'skip' };
    }
    
    bossAI(party, enemies) {
        const aliveParty = party.filter(member => member.isAlive());
        if (aliveParty.length === 0) return { type: 'skip' };
        
        // Phase-based AI
        const hpPercent = this.currentHp / this.maxHp;
        
        if (hpPercent > 0.75) {
            // Phase 1: Normal attacks with occasional skills
            if (Math.random() < 0.3 && this.skills.length > 0) {
                const skill = this.skills[0];
                const target = this.selectTarget(aliveParty, skill.targetingAI);
                return { type: 'skill', skill, target };
            }
        } else if (hpPercent > 0.5) {
            // Phase 2: More aggressive
            if (Math.random() < 0.5 && this.skills.length > 1) {
                const skill = this.skills[1] || this.skills[0];
                const target = this.selectTarget(aliveParty, skill.targetingAI);
                return { type: 'skill', skill, target };
            }
        } else if (hpPercent > 0.25) {
            // Phase 3: Desperate
            if (this.spells.includes('healAll') && Math.random() < 0.2) {
                return { type: 'spell', spell: 'healAll', target: enemies };
            }
            if (Math.random() < 0.6 && this.skills.length > 0) {
                const skill = this.skills[Math.floor(Math.random() * this.skills.length)];
                const target = skill.targetAll ? aliveParty : this.selectTarget(aliveParty, skill.targetingAI);
                return { type: 'skill', skill, target };
            }
        } else {
            // Phase 4: Enraged
            if (this.skills.find(s => s.name === 'ultimateAttack')) {
                const skill = this.skills.find(s => s.name === 'ultimateAttack');
                return { type: 'skill', skill, target: aliveParty };
            }
        }
        
        // Default attack
        const target = this.selectTarget(aliveParty, 'lowest-hp');
        return { type: 'attack', target };
    }
    
    selectTarget(possibleTargets, strategy = 'random') {
        if (possibleTargets.length === 0) return null;
        
        switch(strategy) {
            case 'lowest-hp':
                return possibleTargets.reduce((lowest, target) => 
                    target.currentHp < lowest.currentHp ? target : lowest
                );
            case 'highest-hp':
                return possibleTargets.reduce((highest, target) => 
                    target.currentHp > highest.currentHp ? target : highest
                );
            case 'healer':
                const healers = possibleTargets.filter(t => t.class === 'priest');
                return healers.length > 0 ? healers[0] : possibleTargets[0];
            case 'mage':
                const mages = possibleTargets.filter(t => t.class === 'mage');
                return mages.length > 0 ? mages[0] : possibleTargets[0];
            default:
                return possibleTargets[Math.floor(Math.random() * possibleTargets.length)];
        }
    }
    
    getDrop() {
        if (Math.random() < this.dropRate && this.drops.length > 0) {
            const drop = this.drops[Math.floor(Math.random() * this.drops.length)];
            return drop;
        }
        return null;
    }
}