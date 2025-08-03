export class Item {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.type = data.type; // 'consumable', 'weapon', 'armor', 'shield', 'helmet', 'accessory', 'key'
        this.price = data.price || 0;
        this.sellPrice = data.sellPrice || Math.floor(data.price / 2);
        
        // For equipment
        this.slot = data.slot;
        this.power = data.power || 0;
        this.defense = data.defense || 0;
        this.bonuses = data.bonuses || {};
        this.requirements = data.requirements || {};
        
        // For consumables
        this.effect = data.effect;
        this.effectValue = data.effectValue;
        this.targetType = data.targetType || 'single'; // 'single', 'party', 'all'
        
        // Visual
        this.icon = data.icon;
        this.rarity = data.rarity || 'common'; // 'common', 'uncommon', 'rare', 'epic', 'legendary'
    }
    
    use(target, user) {
        if (this.type !== 'consumable') return false;
        
        switch(this.effect) {
            case 'heal':
                if (this.targetType === 'single') {
                    target.heal(this.effectValue);
                } else if (this.targetType === 'party') {
                    target.forEach(member => member.heal(this.effectValue));
                }
                return true;
                
            case 'restoreMp':
                if (this.targetType === 'single') {
                    target.restoreMp(this.effectValue);
                } else if (this.targetType === 'party') {
                    target.forEach(member => member.restoreMp(this.effectValue));
                }
                return true;
                
            case 'revive':
                if (target.currentHp === 0) {
                    target.currentHp = Math.floor(target.getMaxHp() * this.effectValue);
                    return true;
                }
                return false;
                
            case 'cureStatus':
                target.statusEffects.delete(this.effectValue);
                return true;
                
            case 'buff':
                target.addStatusEffect(this.effectValue, 5);
                return true;
                
            case 'damage':
                if (target.takeDamage) {
                    target.takeDamage(this.effectValue, 'item');
                    return true;
                }
                return false;
                
            case 'escape':
                // Special effect handled by battle system
                return true;
                
            default:
                return false;
        }
    }
    
    getRarityColor() {
        const colors = {
            common: '#ffffff',
            uncommon: '#00ff00',
            rare: '#0080ff',
            epic: '#ff00ff',
            legendary: '#ffaa00'
        };
        return colors[this.rarity] || '#ffffff';
    }
    
    getTypeIcon() {
        const icons = {
            consumable: '🧪',
            weapon: '⚔️',
            armor: '🛡️',
            shield: '🛡️',
            helmet: '🎩',
            accessory: '💍',
            key: '🗝️'
        };
        return icons[this.type] || '📦';
    }
}