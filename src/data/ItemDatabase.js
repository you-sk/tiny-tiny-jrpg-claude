import { Item } from '../systems/Item.js';

export class ItemDatabase {
    constructor() {
        this.items = new Map();
        this.initializeItems();
    }
    
    initializeItems() {
        // Consumables
        this.addItem({
            id: 'herb',
            name: 'やくそう',
            description: 'HPを30回復する',
            type: 'consumable',
            price: 10,
            effect: 'heal',
            effectValue: 30,
            targetType: 'single'
        });
        
        this.addItem({
            id: 'potion',
            name: 'ポーション',
            description: 'HPを100回復する',
            type: 'consumable',
            price: 50,
            effect: 'heal',
            effectValue: 100,
            targetType: 'single',
            rarity: 'uncommon'
        });
        
        this.addItem({
            id: 'elixir',
            name: 'エリクサー',
            description: 'HPとMPを全回復する',
            type: 'consumable',
            price: 1000,
            effect: 'fullRestore',
            targetType: 'single',
            rarity: 'rare'
        });
        
        this.addItem({
            id: 'ether',
            name: 'エーテル',
            description: 'MPを20回復する',
            type: 'consumable',
            price: 30,
            effect: 'restoreMp',
            effectValue: 20,
            targetType: 'single'
        });
        
        this.addItem({
            id: 'phoenix_down',
            name: '不死鳥の尾',
            description: '戦闘不能を回復する',
            type: 'consumable',
            price: 300,
            effect: 'revive',
            effectValue: 0.5,
            targetType: 'single',
            rarity: 'uncommon'
        });
        
        this.addItem({
            id: 'antidote',
            name: '毒消し',
            description: '毒を治療する',
            type: 'consumable',
            price: 20,
            effect: 'cureStatus',
            effectValue: 'poison',
            targetType: 'single'
        });
        
        this.addItem({
            id: 'smoke_bomb',
            name: '煙玉',
            description: '戦闘から確実に逃げる',
            type: 'consumable',
            price: 50,
            effect: 'escape',
            targetType: 'special'
        });
        
        // Weapons
        this.addItem({
            id: 'wooden_sword',
            name: '木の剣',
            description: '初心者用の木製の剣',
            type: 'weapon',
            slot: 'weapon',
            price: 50,
            power: 3,
            requirements: {}
        });
        
        this.addItem({
            id: 'iron_sword',
            name: '鉄の剣',
            description: '標準的な鉄製の剣',
            type: 'weapon',
            slot: 'weapon',
            price: 200,
            power: 8,
            requirements: { level: 3 }
        });
        
        this.addItem({
            id: 'steel_sword',
            name: '鋼の剣',
            description: '上質な鋼で作られた剣',
            type: 'weapon',
            slot: 'weapon',
            price: 800,
            power: 15,
            requirements: { level: 8 },
            rarity: 'uncommon'
        });
        
        this.addItem({
            id: 'flame_sword',
            name: '炎の剣',
            description: '炎を纏った魔法の剣',
            type: 'weapon',
            slot: 'weapon',
            price: 3000,
            power: 25,
            bonuses: { magicPower: 5 },
            requirements: { level: 15 },
            rarity: 'rare'
        });
        
        this.addItem({
            id: 'staff',
            name: '杖',
            description: '魔法使い用の基本的な杖',
            type: 'weapon',
            slot: 'weapon',
            price: 100,
            power: 2,
            bonuses: { magicPower: 3 },
            requirements: { class: ['mage', 'priest'] }
        });
        
        this.addItem({
            id: 'magic_staff',
            name: '魔法の杖',
            description: '魔力を高める杖',
            type: 'weapon',
            slot: 'weapon',
            price: 1000,
            power: 5,
            bonuses: { magicPower: 10, mp: 20 },
            requirements: { class: ['mage', 'priest'], level: 10 },
            rarity: 'uncommon'
        });
        
        // Armor
        this.addItem({
            id: 'cloth_armor',
            name: '布の服',
            description: '基本的な布製の服',
            type: 'armor',
            slot: 'armor',
            price: 30,
            defense: 2
        });
        
        this.addItem({
            id: 'leather_armor',
            name: '革の鎧',
            description: '軽い革製の鎧',
            type: 'armor',
            slot: 'armor',
            price: 150,
            defense: 5,
            requirements: { level: 3 }
        });
        
        this.addItem({
            id: 'iron_armor',
            name: '鉄の鎧',
            description: '頑丈な鉄製の鎧',
            type: 'armor',
            slot: 'armor',
            price: 500,
            defense: 10,
            requirements: { level: 7, class: ['warrior'] },
            rarity: 'uncommon'
        });
        
        this.addItem({
            id: 'magic_robe',
            name: '魔法のローブ',
            description: '魔力を高めるローブ',
            type: 'armor',
            slot: 'armor',
            price: 800,
            defense: 4,
            bonuses: { magicPower: 5, mp: 30 },
            requirements: { class: ['mage', 'priest'], level: 8 },
            rarity: 'uncommon'
        });
        
        // Shields
        this.addItem({
            id: 'wooden_shield',
            name: '木の盾',
            description: '簡素な木製の盾',
            type: 'shield',
            slot: 'shield',
            price: 40,
            defense: 2,
            requirements: { class: ['warrior', 'priest'] }
        });
        
        this.addItem({
            id: 'iron_shield',
            name: '鉄の盾',
            description: '頑丈な鉄製の盾',
            type: 'shield',
            slot: 'shield',
            price: 250,
            defense: 5,
            requirements: { class: ['warrior', 'priest'], level: 5 }
        });
        
        // Accessories
        this.addItem({
            id: 'power_ring',
            name: '力の指輪',
            description: '攻撃力を上げる指輪',
            type: 'accessory',
            slot: 'accessory',
            price: 500,
            bonuses: { attack: 5 },
            rarity: 'uncommon'
        });
        
        this.addItem({
            id: 'speed_boots',
            name: '疾風のブーツ',
            description: '素早さを上げるブーツ',
            type: 'accessory',
            slot: 'accessory',
            price: 600,
            bonuses: { speed: 10 },
            rarity: 'uncommon'
        });
        
        this.addItem({
            id: 'lucky_charm',
            name: '幸運のお守り',
            description: 'クリティカル率を上げる',
            type: 'accessory',
            slot: 'accessory',
            price: 800,
            bonuses: { critical: 0.1 },
            rarity: 'rare'
        });
        
        // Key Items
        this.addItem({
            id: 'castle_key',
            name: '城の鍵',
            description: '魔王城への扉を開ける鍵',
            type: 'key',
            price: 0,
            rarity: 'rare'
        });
        
        this.addItem({
            id: 'crystal',
            name: 'クリスタル',
            description: '不思議な力を秘めた水晶',
            type: 'key',
            price: 0,
            rarity: 'epic'
        });
    }
    
    addItem(itemData) {
        const item = new Item(itemData);
        this.items.set(item.id, item);
    }
    
    getItem(id) {
        return this.items.get(id);
    }
    
    getItemsByType(type) {
        return Array.from(this.items.values()).filter(item => item.type === type);
    }
    
    getItemsByRarity(rarity) {
        return Array.from(this.items.values()).filter(item => item.rarity === rarity);
    }
    
    getShopItems(shopType, playerLevel) {
        const items = [];
        
        switch(shopType) {
            case 'general':
                // Basic consumables
                items.push(this.getItem('herb'));
                items.push(this.getItem('antidote'));
                if (playerLevel >= 5) {
                    items.push(this.getItem('potion'));
                    items.push(this.getItem('ether'));
                }
                break;
                
            case 'weapon':
                // Weapons based on level
                items.push(this.getItem('wooden_sword'));
                items.push(this.getItem('staff'));
                if (playerLevel >= 3) {
                    items.push(this.getItem('iron_sword'));
                }
                if (playerLevel >= 8) {
                    items.push(this.getItem('steel_sword'));
                }
                if (playerLevel >= 10) {
                    items.push(this.getItem('magic_staff'));
                }
                break;
                
            case 'armor':
                // Armor based on level
                items.push(this.getItem('cloth_armor'));
                items.push(this.getItem('wooden_shield'));
                if (playerLevel >= 3) {
                    items.push(this.getItem('leather_armor'));
                }
                if (playerLevel >= 5) {
                    items.push(this.getItem('iron_shield'));
                }
                if (playerLevel >= 7) {
                    items.push(this.getItem('iron_armor'));
                }
                if (playerLevel >= 8) {
                    items.push(this.getItem('magic_robe'));
                }
                break;
                
            case 'special':
                // Rare items
                if (playerLevel >= 5) {
                    items.push(this.getItem('smoke_bomb'));
                    items.push(this.getItem('phoenix_down'));
                }
                if (playerLevel >= 10) {
                    items.push(this.getItem('power_ring'));
                    items.push(this.getItem('speed_boots'));
                }
                if (playerLevel >= 15) {
                    items.push(this.getItem('lucky_charm'));
                }
                break;
        }
        
        return items.filter(item => item != null);
    }
}