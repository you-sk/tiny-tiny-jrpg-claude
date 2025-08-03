export class EnemyDatabase {
    constructor() {
        this.enemies = new Map();
        this.initializeEnemies();
    }
    
    initializeEnemies() {
        // Basic enemies
        this.addEnemy({
            id: 'slime',
            name: 'スライム',
            type: 'slime',
            level: 1,
            hp: 20,
            attack: 5,
            defense: 2,
            speed: 8,
            exp: 3,
            gold: 5,
            aiType: 'aggressive',
            color: '#00ff00',
            weaknesses: ['fire'],
            dropRate: 0.1,
            drops: ['herb']
        });
        
        this.addEnemy({
            id: 'bat',
            name: 'こうもり',
            type: 'beast',
            level: 2,
            hp: 25,
            attack: 8,
            defense: 3,
            speed: 15,
            exp: 5,
            gold: 8,
            aiType: 'aggressive',
            color: '#8844ff',
            weaknesses: ['thunder'],
            skills: [{
                name: 'きゅうけつ',
                effect: 'drain',
                power: 0.8,
                targetingAI: 'lowest-hp'
            }]
        });
        
        this.addEnemy({
            id: 'wolf',
            name: 'おおかみ',
            type: 'beast',
            level: 3,
            hp: 40,
            attack: 12,
            defense: 5,
            speed: 12,
            exp: 10,
            gold: 15,
            aiType: 'aggressive',
            color: '#888888',
            weaknesses: ['fire'],
            skills: [{
                name: 'かみつき',
                effect: 'damage',
                power: 1.5,
                targetingAI: 'random'
            }]
        });
        
        this.addEnemy({
            id: 'goblin',
            name: 'ゴブリン',
            type: 'humanoid',
            level: 4,
            hp: 50,
            attack: 15,
            defense: 8,
            speed: 10,
            exp: 15,
            gold: 25,
            aiType: 'aggressive',
            color: '#00aa00',
            dropRate: 0.2,
            drops: ['herb', 'wooden_sword']
        });
        
        this.addEnemy({
            id: 'skeleton',
            name: 'スケルトン',
            type: 'undead',
            level: 5,
            hp: 60,
            attack: 18,
            defense: 10,
            speed: 8,
            exp: 20,
            gold: 30,
            aiType: 'defensive',
            color: '#ffffff',
            resistances: ['poison', 'sleep'],
            weaknesses: ['holy', 'fire'],
            immunities: ['poison'],
            dropRate: 0.15,
            drops: ['iron_sword']
        });
        
        this.addEnemy({
            id: 'mage',
            name: 'まほうつかい',
            type: 'humanoid',
            level: 6,
            hp: 45,
            attack: 10,
            defense: 6,
            speed: 11,
            magicResistance: 0.3,
            exp: 25,
            gold: 40,
            aiType: 'support',
            color: '#ff00ff',
            spells: ['fire', 'ice', 'heal'],
            dropRate: 0.2,
            drops: ['ether', 'staff']
        });
        
        this.addEnemy({
            id: 'orc',
            name: 'オーク',
            type: 'humanoid',
            level: 8,
            hp: 100,
            attack: 25,
            defense: 15,
            speed: 6,
            exp: 40,
            gold: 60,
            aiType: 'aggressive',
            color: '#aa4400',
            skills: [{
                name: 'パワースマッシュ',
                effect: 'damage',
                power: 2.0,
                targetingAI: 'highest-hp'
            }],
            dropRate: 0.25,
            drops: ['steel_sword', 'iron_shield']
        });
        
        this.addEnemy({
            id: 'demon',
            name: 'あくま',
            type: 'demon',
            level: 10,
            hp: 150,
            attack: 30,
            defense: 20,
            speed: 14,
            magicResistance: 0.5,
            exp: 80,
            gold: 100,
            aiType: 'boss',
            color: '#ff0000',
            resistances: ['fire', 'dark'],
            weaknesses: ['holy'],
            skills: [
                {
                    name: 'ダークブレス',
                    effect: 'damage',
                    power: 1.8,
                    targetAll: true
                },
                {
                    name: 'のろい',
                    effect: 'debuff',
                    targetingAI: 'healer'
                }
            ],
            spells: ['fire', 'poison'],
            dropRate: 0.5,
            drops: ['elixir', 'flame_sword']
        });
        
        // Boss enemies
        this.addEnemy({
            id: 'dragon',
            name: 'ドラゴン',
            type: 'dragon',
            level: 15,
            hp: 300,
            attack: 40,
            defense: 30,
            speed: 10,
            magicResistance: 0.3,
            exp: 200,
            gold: 500,
            aiType: 'boss',
            color: '#ff8800',
            resistances: ['fire'],
            weaknesses: ['ice'],
            skills: [
                {
                    name: 'かえんのいき',
                    effect: 'damage',
                    power: 2.0,
                    targetAll: true
                },
                {
                    name: 'しっぽではたく',
                    effect: 'damage',
                    power: 1.5,
                    targetingAI: 'random'
                },
                {
                    name: 'りゅうのおたけび',
                    effect: 'debuff',
                    targetAll: true
                }
            ],
            dropRate: 1.0,
            drops: ['dragon_scale', 'elixir']
        });
        
        this.addEnemy({
            id: 'maou',
            name: '魔王',
            type: 'boss',
            level: 20,
            hp: 500,
            attack: 50,
            defense: 40,
            speed: 15,
            magicResistance: 0.5,
            exp: 1000,
            gold: 10000,
            aiType: 'boss',
            color: '#aa0000',
            resistances: ['fire', 'ice', 'thunder', 'dark'],
            skills: [
                {
                    name: 'めいかいは',
                    effect: 'damage',
                    power: 1.5,
                    targetAll: true
                },
                {
                    name: 'ぜつぼうのさけび',
                    effect: 'debuff',
                    targetAll: true
                },
                {
                    name: 'あんこくのちから',
                    effect: 'buff',
                    targetSelf: true
                },
                {
                    name: 'ultimateAttack',
                    effect: 'damage',
                    power: 3.0,
                    targetAll: true
                }
            ],
            spells: ['meteor', 'healAll'],
            immunities: ['poison', 'sleep', 'paralysis'],
            dropRate: 1.0,
            drops: ['legendary_sword', 'crystal']
        });
    }
    
    addEnemy(enemyData) {
        this.enemies.set(enemyData.id, enemyData);
    }
    
    getEnemy(id) {
        return this.enemies.get(id);
    }
    
    getEnemiesByLevel(minLevel, maxLevel) {
        return Array.from(this.enemies.values()).filter(
            enemy => enemy.level >= minLevel && enemy.level <= maxLevel
        );
    }
    
    getEnemiesByType(type) {
        return Array.from(this.enemies.values()).filter(enemy => enemy.type === type);
    }
    
    createEnemyInstance(id) {
        const data = this.getEnemy(id);
        if (!data) return null;
        // Enemy instance will be created in the game logic
        return data;
    }
}