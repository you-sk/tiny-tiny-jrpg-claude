export class Inventory {
    constructor(maxSize = 99) {
        this.items = new Map(); // itemId -> { item, quantity }
        this.maxSize = maxSize;
        this.gold = 0;
    }
    
    addItem(item, quantity = 1) {
        if (this.items.has(item.id)) {
            const current = this.items.get(item.id);
            current.quantity = Math.min(current.quantity + quantity, 99);
        } else {
            if (this.items.size >= this.maxSize) {
                return false; // Inventory full
            }
            this.items.set(item.id, { item, quantity });
        }
        return true;
    }
    
    removeItem(itemId, quantity = 1) {
        if (!this.items.has(itemId)) return false;
        
        const current = this.items.get(itemId);
        current.quantity -= quantity;
        
        if (current.quantity <= 0) {
            this.items.delete(itemId);
        }
        
        return true;
    }
    
    hasItem(itemId, quantity = 1) {
        const item = this.items.get(itemId);
        return item && item.quantity >= quantity;
    }
    
    getItem(itemId) {
        const data = this.items.get(itemId);
        return data ? data.item : null;
    }
    
    getItemQuantity(itemId) {
        const data = this.items.get(itemId);
        return data ? data.quantity : 0;
    }
    
    getItemsByType(type) {
        const result = [];
        for (const [id, data] of this.items) {
            if (data.item.type === type) {
                result.push(data);
            }
        }
        return result;
    }
    
    getEquipment() {
        const equipment = [];
        const equipmentTypes = ['weapon', 'armor', 'shield', 'helmet', 'accessory'];
        
        for (const [id, data] of this.items) {
            if (equipmentTypes.includes(data.item.type)) {
                equipment.push(data);
            }
        }
        
        return equipment;
    }
    
    getConsumables() {
        return this.getItemsByType('consumable');
    }
    
    addGold(amount) {
        this.gold = Math.max(0, this.gold + amount);
    }
    
    removeGold(amount) {
        if (this.gold >= amount) {
            this.gold -= amount;
            return true;
        }
        return false;
    }
    
    canAfford(price) {
        return this.gold >= price;
    }
    
    getTotalValue() {
        let value = this.gold;
        for (const [id, data] of this.items) {
            value += data.item.sellPrice * data.quantity;
        }
        return value;
    }
    
    sortItems() {
        // Sort items by type, then by name
        const sortedItems = Array.from(this.items.entries()).sort((a, b) => {
            const typeOrder = ['weapon', 'armor', 'shield', 'helmet', 'accessory', 'consumable', 'key'];
            const typeA = typeOrder.indexOf(a[1].item.type);
            const typeB = typeOrder.indexOf(b[1].item.type);
            
            if (typeA !== typeB) return typeA - typeB;
            return a[1].item.name.localeCompare(b[1].item.name);
        });
        
        this.items = new Map(sortedItems);
    }
    
    serialize() {
        const itemsArray = [];
        for (const [id, data] of this.items) {
            itemsArray.push({
                id: id,
                quantity: data.quantity
            });
        }
        
        return {
            items: itemsArray,
            gold: this.gold
        };
    }
    
    static deserialize(data, itemDatabase) {
        const inventory = new Inventory();
        inventory.gold = data.gold || 0;
        
        if (data.items) {
            data.items.forEach(itemData => {
                const item = itemDatabase.getItem(itemData.id);
                if (item) {
                    inventory.addItem(item, itemData.quantity);
                }
            });
        }
        
        return inventory;
    }
}