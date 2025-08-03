export class Spell {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.mpCost = data.mpCost;
        this.targetType = data.targetType; // 'enemy', 'ally', 'all-enemies', 'all-allies', 'self'
        this.element = data.element || 'none'; // 'fire', 'ice', 'thunder', 'holy', 'dark', 'none'
        this.effect = data.effect;
        this.power = data.power || 0;
        this.animation = data.animation;
    }
    
    cast(caster, targets, battleSystem) {
        if (!Array.isArray(targets)) {
            targets = [targets];
        }
        
        const magicPower = caster.getMagicPower ? caster.getMagicPower() : caster.intelligence || 10;
        battleSystem.addLog(`${caster.name}は${this.name}を唱えた！`);
        
        switch(this.effect) {
            case 'damage':
                this.castDamage(targets, magicPower, battleSystem);
                break;
                
            case 'heal':
                this.castHeal(targets, magicPower, battleSystem);
                break;
                
            case 'buff':
                this.castBuff(targets, battleSystem);
                break;
                
            case 'debuff':
                this.castDebuff(targets, battleSystem);
                break;
                
            case 'status':
                this.castStatus(targets, battleSystem);
                break;
                
            case 'revive':
                this.castRevive(targets, magicPower, battleSystem);
                break;
                
            case 'special':
                this.castSpecial(caster, targets, battleSystem);
                break;
        }
    }
    
    castDamage(targets, magicPower, battleSystem) {
        targets.forEach(target => {
            if (!target.isAlive()) return;
            
            let damage = this.power + (magicPower * 2);
            
            // Apply elemental weakness/resistance
            if (target.weaknesses && target.weaknesses.has(this.element)) {
                damage *= 1.5;
                battleSystem.addLog('効果は抜群だ！');
            } else if (target.resistances && target.resistances.has(this.element)) {
                damage *= 0.5;
                battleSystem.addLog('効果は今ひとつのようだ...');
            }
            
            damage = Math.floor(damage);
            const defeated = target.takeDamage(damage, 'magical');
            battleSystem.addLog(`${target.name}に${damage}のダメージ！`);
            
            if (defeated) {
                battleSystem.addLog(`${target.name}を倒した！`);
                battleSystem.onDefeat(target);
            }
        });
    }
    
    castHeal(targets, magicPower, battleSystem) {
        targets.forEach(target => {
            if (!target.isAlive()) return;
            
            const healAmount = this.power + (magicPower * 1.5);
            target.heal(Math.floor(healAmount));
            battleSystem.addLog(`${target.name}のHPが${Math.floor(healAmount)}回復した！`);
        });
    }
    
    castBuff(targets, battleSystem) {
        targets.forEach(target => {
            if (!target.isAlive()) return;
            
            target.addStatusEffect(this.power, 5); // 5 turns duration
            battleSystem.addLog(`${target.name}の${this.getBuffName()}が上がった！`);
        });
    }
    
    castDebuff(targets, battleSystem) {
        targets.forEach(target => {
            if (!target.isAlive()) return;
            
            if (target.addStatusEffect) {
                const success = target.addStatusEffect(this.power, 3);
                if (success) {
                    battleSystem.addLog(`${target.name}の${this.getDebuffName()}が下がった！`);
                } else {
                    battleSystem.addLog(`${target.name}には効かなかった！`);
                }
            }
        });
    }
    
    castStatus(targets, battleSystem) {
        targets.forEach(target => {
            if (!target.isAlive()) return;
            
            if (target.addStatusEffect) {
                const success = target.addStatusEffect(this.power, 3);
                if (success) {
                    battleSystem.addLog(`${target.name}は${this.getStatusName()}になった！`);
                } else {
                    battleSystem.addLog(`${target.name}には効かなかった！`);
                }
            }
        });
    }
    
    castRevive(targets, magicPower, battleSystem) {
        targets.forEach(target => {
            if (target.isAlive()) return;
            
            const reviveHp = Math.floor(target.getMaxHp() * (this.power / 100));
            target.currentHp = reviveHp;
            battleSystem.addLog(`${target.name}が蘇った！`);
        });
    }
    
    castSpecial(caster, targets, battleSystem) {
        // Special spell effects
        switch(this.id) {
            case 'ultima':
                // Ultimate spell - massive non-elemental damage to all
                targets.forEach(target => {
                    if (!target.isAlive()) return;
                    const damage = 200 + (caster.getMagicPower() * 3);
                    const defeated = target.takeDamage(damage, 'almighty');
                    battleSystem.addLog(`${target.name}に${damage}のダメージ！`);
                    if (defeated) {
                        battleSystem.addLog(`${target.name}を倒した！`);
                        battleSystem.onDefeat(target);
                    }
                });
                break;
        }
    }
    
    getBuffName() {
        const buffNames = {
            'attack-up': '攻撃力',
            'defense-up': '防御力',
            'speed-up': '素早さ',
            'magic-up': '魔法力'
        };
        return buffNames[this.power] || this.power;
    }
    
    getDebuffName() {
        const debuffNames = {
            'attack-down': '攻撃力',
            'defense-down': '防御力',
            'speed-down': '素早さ',
            'magic-down': '魔法力'
        };
        return debuffNames[this.power] || this.power;
    }
    
    getStatusName() {
        const statusNames = {
            'poison': '毒',
            'paralysis': '麻痺',
            'sleep': '眠り',
            'confusion': '混乱',
            'silence': '沈黙'
        };
        return statusNames[this.power] || this.power;
    }
    
    static spellDatabase = new Map();
    
    static initializeSpells() {
        // Attack spells
        this.addSpell({
            id: 'fire',
            name: 'ファイア',
            description: '敵単体に炎属性のダメージ',
            mpCost: 4,
            targetType: 'enemy',
            element: 'fire',
            effect: 'damage',
            power: 30
        });
        
        this.addSpell({
            id: 'ice',
            name: 'ブリザド',
            description: '敵単体に氷属性のダメージ',
            mpCost: 4,
            targetType: 'enemy',
            element: 'ice',
            effect: 'damage',
            power: 30
        });
        
        this.addSpell({
            id: 'thunder',
            name: 'サンダー',
            description: '敵単体に雷属性のダメージ',
            mpCost: 6,
            targetType: 'enemy',
            element: 'thunder',
            effect: 'damage',
            power: 40
        });
        
        this.addSpell({
            id: 'meteor',
            name: 'メテオ',
            description: '敵全体に無属性のダメージ',
            mpCost: 20,
            targetType: 'all-enemies',
            element: 'none',
            effect: 'damage',
            power: 60
        });
        
        this.addSpell({
            id: 'ultima',
            name: 'アルテマ',
            description: '敵全体に究極のダメージ',
            mpCost: 50,
            targetType: 'all-enemies',
            element: 'almighty',
            effect: 'special',
            power: 100
        });
        
        // Healing spells
        this.addSpell({
            id: 'heal',
            name: 'ヒール',
            description: '味方単体のHPを回復',
            mpCost: 3,
            targetType: 'ally',
            effect: 'heal',
            power: 40
        });
        
        this.addSpell({
            id: 'healAll',
            name: 'ヒールオール',
            description: '味方全体のHPを回復',
            mpCost: 10,
            targetType: 'all-allies',
            effect: 'heal',
            power: 30
        });
        
        this.addSpell({
            id: 'cure',
            name: 'キュア',
            description: '味方単体の状態異常を治療',
            mpCost: 4,
            targetType: 'ally',
            effect: 'cure',
            power: 0
        });
        
        this.addSpell({
            id: 'revive',
            name: 'リザレクション',
            description: '戦闘不能の味方を復活',
            mpCost: 15,
            targetType: 'dead-ally',
            effect: 'revive',
            power: 50
        });
        
        // Buff spells
        this.addSpell({
            id: 'protect',
            name: 'プロテクト',
            description: '味方単体の防御力を上げる',
            mpCost: 4,
            targetType: 'ally',
            effect: 'buff',
            power: 'defense-up'
        });
        
        this.addSpell({
            id: 'haste',
            name: 'ヘイスト',
            description: '味方単体の素早さを上げる',
            mpCost: 6,
            targetType: 'ally',
            effect: 'buff',
            power: 'speed-up'
        });
        
        // Debuff spells
        this.addSpell({
            id: 'slow',
            name: 'スロウ',
            description: '敵単体の素早さを下げる',
            mpCost: 4,
            targetType: 'enemy',
            effect: 'debuff',
            power: 'speed-down'
        });
        
        // Status spells
        this.addSpell({
            id: 'poison',
            name: 'ポイズン',
            description: '敵単体を毒状態にする',
            mpCost: 5,
            targetType: 'enemy',
            effect: 'status',
            power: 'poison'
        });
        
        this.addSpell({
            id: 'sleep',
            name: 'スリープ',
            description: '敵単体を眠らせる',
            mpCost: 6,
            targetType: 'enemy',
            effect: 'status',
            power: 'sleep'
        });
    }
    
    static addSpell(spellData) {
        const spell = new Spell(spellData);
        this.spellDatabase.set(spell.id, spell);
    }
    
    static getSpell(id) {
        return this.spellDatabase.get(id);
    }
    
    static getSpellsByElement(element) {
        return Array.from(this.spellDatabase.values()).filter(spell => spell.element === element);
    }
}

// Initialize spell database
Spell.initializeSpells();