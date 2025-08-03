export class Character {
    constructor(data) {
        this.id = data.id || Math.random().toString(36).substr(2, 9);
        this.name = data.name;
        this.class = data.class || 'warrior';
        this.level = data.level || 1;
        
        // Base stats
        this.baseStats = {
            hp: data.baseHp || 30,
            mp: data.baseMp || 10,
            strength: data.strength || 10,
            intelligence: data.intelligence || 10,
            agility: data.agility || 10,
            vitality: data.vitality || 10,
            luck: data.luck || 10
        };
        
        // Equipment slots (must be initialized before calling getMaxHp/getMaxMp)
        this.equipment = {
            weapon: null,
            armor: null,
            shield: null,
            helmet: null,
            accessory: null
        };
        
        // Current stats (initialized after equipment)
        this.currentHp = this.getMaxHp();
        this.currentMp = this.getMaxMp();
        
        // Experience
        this.exp = data.exp || 0;
        this.gold = data.gold || 0;
        
        // Skills
        this.skills = new Map();
        this.learnedSpells = new Set();
        
        // Status effects
        this.statusEffects = new Map();
        
        // Position for map
        this.x = data.x || 0;
        this.y = data.y || 0;
        this.facing = data.facing || 'down';
        
        this.initializeClassSkills();
    }
    
    initializeClassSkills() {
        switch(this.class) {
            case 'warrior':
                this.baseStats.strength += 5;
                this.baseStats.vitality += 3;
                this.skills.set('powerStrike', { name: '強撃', mpCost: 0, damage: 1.5 });
                // Give warrior a basic spell for testing
                this.learnedSpells.add('fire');
                break;
            case 'mage':
                this.baseStats.intelligence += 8;
                this.baseStats.mp += 10;
                this.learnedSpells.add('fire');
                this.learnedSpells.add('ice');
                break;
            case 'priest':
                this.baseStats.intelligence += 4;
                this.baseStats.vitality += 4;
                this.learnedSpells.add('heal');
                this.learnedSpells.add('cure');
                break;
            case 'thief':
                this.baseStats.agility += 8;
                this.baseStats.luck += 5;
                this.skills.set('steal', { name: '盗む', mpCost: 0, successRate: 0.3 });
                break;
        }
    }
    
    getMaxHp() {
        const baseHp = this.baseStats.hp;
        const vitalityBonus = this.baseStats.vitality * 2;
        const levelBonus = (this.level - 1) * 10;
        return baseHp + vitalityBonus + levelBonus + this.getEquipmentBonus('hp');
    }
    
    getMaxMp() {
        const baseMp = this.baseStats.mp;
        const intelligenceBonus = Math.floor(this.baseStats.intelligence / 2);
        const levelBonus = (this.level - 1) * 3;
        return baseMp + intelligenceBonus + levelBonus + this.getEquipmentBonus('mp');
    }
    
    getAttack() {
        const baseAttack = this.baseStats.strength;
        const weaponPower = this.equipment.weapon ? this.equipment.weapon.power : 0;
        return baseAttack + weaponPower + this.getEquipmentBonus('attack');
    }
    
    getDefense() {
        const baseDefense = Math.floor(this.baseStats.vitality / 2);
        let armorDefense = 0;
        
        ['armor', 'shield', 'helmet'].forEach(slot => {
            if (this.equipment[slot]) {
                armorDefense += this.equipment[slot].defense || 0;
            }
        });
        
        return baseDefense + armorDefense + this.getEquipmentBonus('defense');
    }
    
    getMagicPower() {
        return this.baseStats.intelligence + this.getEquipmentBonus('magicPower');
    }
    
    getSpeed() {
        return this.baseStats.agility + this.getEquipmentBonus('speed');
    }
    
    getCriticalRate() {
        const baseCrit = this.baseStats.luck / 100;
        return Math.min(baseCrit + this.getEquipmentBonus('critical'), 0.5);
    }
    
    getEquipmentBonus(stat) {
        let bonus = 0;
        if (this.equipment) {
            Object.values(this.equipment).forEach(item => {
                if (item && item.bonuses && item.bonuses[stat]) {
                    bonus += item.bonuses[stat];
                }
            });
        }
        return bonus;
    }
    
    equip(item, slot) {
        if (this.canEquip(item)) {
            const oldItem = this.equipment[slot];
            this.equipment[slot] = item;
            return oldItem;
        }
        return null;
    }
    
    canEquip(item) {
        if (!item.requirements) return true;
        
        if (item.requirements.level && this.level < item.requirements.level) {
            return false;
        }
        
        if (item.requirements.class && !item.requirements.class.includes(this.class)) {
            return false;
        }
        
        return true;
    }
    
    gainExp(amount) {
        this.exp += amount;
        
        let leveled = false;
        while (this.exp >= this.getExpForNextLevel()) {
            this.levelUp();
            leveled = true;
        }
        
        return leveled;
    }
    
    getExpForNextLevel() {
        return this.level * this.level * 10;
    }
    
    levelUp() {
        this.level++;
        
        // Restore HP/MP on level up
        const oldMaxHp = this.currentHp;
        const oldMaxMp = this.currentMp;
        
        // Increase base stats based on class
        switch(this.class) {
            case 'warrior':
                this.baseStats.strength += 2;
                this.baseStats.vitality += 2;
                this.baseStats.hp += 5;
                break;
            case 'mage':
                this.baseStats.intelligence += 3;
                this.baseStats.mp += 5;
                this.baseStats.hp += 2;
                break;
            case 'priest':
                this.baseStats.intelligence += 2;
                this.baseStats.vitality += 2;
                this.baseStats.hp += 3;
                this.baseStats.mp += 3;
                break;
            case 'thief':
                this.baseStats.agility += 3;
                this.baseStats.luck += 2;
                this.baseStats.hp += 3;
                break;
        }
        
        this.currentHp = this.getMaxHp();
        this.currentMp = this.getMaxMp();
        
        // Learn new skills/spells based on level
        this.learnNewAbilities();
        
        return {
            level: this.level,
            hpGain: this.getMaxHp() - oldMaxHp,
            mpGain: this.getMaxMp() - oldMaxMp
        };
    }
    
    learnNewAbilities() {
        // Class-specific ability learning
        switch(this.class) {
            case 'warrior':
                if (this.level === 5) this.skills.set('doubleStrike', { name: '二段斬り', mpCost: 5, hits: 2 });
                if (this.level === 10) this.skills.set('berserk', { name: '狂戦士', mpCost: 10, duration: 3 });
                break;
            case 'mage':
                if (this.level === 3) this.learnedSpells.add('thunder');
                if (this.level === 7) this.learnedSpells.add('meteor');
                if (this.level === 12) this.learnedSpells.add('ultima');
                break;
            case 'priest':
                if (this.level === 3) this.learnedSpells.add('protect');
                if (this.level === 5) this.learnedSpells.add('healAll');
                if (this.level === 8) this.learnedSpells.add('revive');
                break;
            case 'thief':
                if (this.level === 4) this.skills.set('smokeScreen', { name: '煙幕', mpCost: 3 });
                if (this.level === 8) this.skills.set('assassinate', { name: '暗殺', mpCost: 10, critBonus: 0.5 });
                break;
        }
    }
    
    takeDamage(amount) {
        this.currentHp = Math.max(0, this.currentHp - amount);
        return this.currentHp <= 0;
    }
    
    heal(amount) {
        this.currentHp = Math.min(this.getMaxHp(), this.currentHp + amount);
    }
    
    useMp(amount) {
        if (this.currentMp >= amount) {
            this.currentMp -= amount;
            return true;
        }
        return false;
    }
    
    restoreMp(amount) {
        this.currentMp = Math.min(this.getMaxMp(), this.currentMp + amount);
    }
    
    addStatusEffect(effect, duration) {
        this.statusEffects.set(effect, duration);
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
    
    getClassDisplayName() {
        const classNames = {
            warrior: '戦士',
            mage: '魔法使い',
            priest: '僧侶',
            thief: '盗賊'
        };
        return classNames[this.class] || this.class;
    }
}