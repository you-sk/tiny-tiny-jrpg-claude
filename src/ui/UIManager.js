export class UIManager {
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.windows = [];
        this.activeWindow = null;
    }
    
    addWindow(window) {
        this.windows.push(window);
        window.uiManager = this;
        if (!this.activeWindow) {
            this.activeWindow = window;
        }
    }
    
    removeWindow(window) {
        const index = this.windows.indexOf(window);
        if (index !== -1) {
            this.windows.splice(index, 1);
            if (this.activeWindow === window) {
                this.activeWindow = this.windows[this.windows.length - 1] || null;
            }
        }
    }
    
    setActiveWindow(window) {
        if (this.windows.includes(window)) {
            this.activeWindow = window;
        }
    }
    
    handleInput(engine) {
        if (this.activeWindow) {
            this.activeWindow.handleInput(engine);
        }
    }
    
    update(deltaTime) {
        this.windows.forEach(window => {
            if (window.update) {
                window.update(deltaTime);
            }
        });
    }
    
    render() {
        // Remove per-frame logging
        this.windows.forEach((window, index) => {
            window.render(this.ctx);
        });
    }
    
    clear() {
        this.windows = [];
        this.activeWindow = null;
    }
}

export class UIWindow {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.visible = true;
        this.uiManager = null;
        
        // Style
        this.backgroundColor = 'rgba(0, 0, 32, 0.9)';
        this.borderColor = '#ffffff';
        this.borderWidth = 2;
        this.padding = 10;
        
        // Content
        this.title = '';
        this.items = [];
        this.selectedIndex = 0;
        this.scrollOffset = 0;
        this.itemsPerPage = 10;
    }
    
    handleInput(engine) {
        if (!this.visible) return;
        
        if (engine.isKeyPressed('ArrowUp')) {
            this.moveSelection(-1);
        } else if (engine.isKeyPressed('ArrowDown')) {
            this.moveSelection(1);
        } else if (engine.isKeyPressed('Enter') || engine.isKeyPressed(' ')) {
            this.onSelect(this.selectedIndex);
        } else if (engine.isKeyPressed('Escape')) {
            this.onCancel();
        }
    }
    
    moveSelection(delta) {
        this.selectedIndex = Math.max(0, Math.min(this.items.length - 1, this.selectedIndex + delta));
        
        // Adjust scroll
        if (this.selectedIndex < this.scrollOffset) {
            this.scrollOffset = this.selectedIndex;
        } else if (this.selectedIndex >= this.scrollOffset + this.itemsPerPage) {
            this.scrollOffset = this.selectedIndex - this.itemsPerPage + 1;
        }
    }
    
    onSelect(index) {
        // Override in subclasses
    }
    
    onCancel() {
        // Override in subclasses
    }
    
    render(ctx) {
        if (!this.visible) return;
        
        // Draw background
        ctx.fillStyle = this.backgroundColor;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Draw border
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = this.borderWidth;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Draw title
        if (this.title) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(this.title, this.x + this.width / 2, this.y + 20);
        }
        
        // Draw items
        this.renderItems(ctx);
    }
    
    renderItems(ctx) {
        const startY = this.y + (this.title ? 40 : 20);
        const itemHeight = 20;
        
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        
        const visibleItems = Math.min(this.itemsPerPage, this.items.length - this.scrollOffset);
        
        for (let i = 0; i < visibleItems; i++) {
            const index = this.scrollOffset + i;
            const item = this.items[index];
            const y = startY + i * itemHeight;
            
            // Highlight selected item
            if (index === this.selectedIndex) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.fillRect(this.x + this.padding, y - itemHeight / 2, this.width - this.padding * 2, itemHeight);
            }
            
            // Draw item text
            ctx.fillStyle = '#ffffff';
            this.renderItem(ctx, item, this.x + this.padding + 20, y, index);
            
            // Draw cursor
            if (index === this.selectedIndex) {
                ctx.fillText('▶', this.x + this.padding, y);
            }
        }
        
        // Draw scroll indicators
        if (this.scrollOffset > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText('▲', this.x + this.width / 2, startY - 10);
        }
        
        if (this.scrollOffset + this.itemsPerPage < this.items.length) {
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText('▼', this.x + this.width / 2, startY + visibleItems * itemHeight + 5);
        }
    }
    
    renderItem(ctx, item, x, y, index) {
        if (typeof item === 'string') {
            ctx.fillText(item, x, y);
        } else if (item.name) {
            ctx.fillText(item.name, x, y);
        }
    }
}

export class MessageWindow extends UIWindow {
    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.messages = [];
        this.currentMessage = 0;
        this.charIndex = 0;
        this.textSpeed = 30; // milliseconds per character
        this.lastCharTime = 0;
        this.waitingForInput = false;
        console.log('MessageWindow created at:', x, y, width, height);
    }
    
    showMessage(message) {
        if (typeof message === 'string') {
            this.messages = [message];
        } else {
            this.messages = Array.isArray(message) ? message : [message];
        }
        this.currentMessage = 0;
        this.charIndex = 0;
        this.lastCharTime = Date.now() - this.textSpeed; // Ensure immediate start
        this.waitingForInput = false;
        this.visible = true;
        // Speed up text display for battle messages
        this.textSpeed = 10;
        
        // Reset update flag
        this.updateLogged = false;
        
        console.log('showMessage called, messages:', this.messages, 'visible:', this.visible);
        console.log('First message:', this.messages[0], 'length:', this.messages[0] ? this.messages[0].length : 0);
    }
    
    handleInput(engine) {
        if (!this.visible) return;
        
        if (engine.isKeyPressed(' ') || engine.isKeyPressed('Enter')) {
            if (this.waitingForInput) {
                this.nextMessage();
            } else {
                // Skip to end of current message
                this.charIndex = this.messages[this.currentMessage].length;
            }
        }
    }
    
    nextMessage() {
        this.currentMessage++;
        if (this.currentMessage >= this.messages.length) {
            this.visible = false;
            if (this.onComplete) {
                this.onComplete();
            }
        } else {
            this.charIndex = 0;
            this.waitingForInput = false;
        }
    }
    
    update(deltaTime) {
        if (!this.updateLogged) {
            console.log('MessageWindow update called, visible:', this.visible, 'messages:', this.messages.length);
            this.updateLogged = true;
        }
        
        if (!this.visible || this.currentMessage >= this.messages.length) return;
        
        const currentTime = Date.now();
        if (currentTime - this.lastCharTime >= this.textSpeed) {
            if (this.charIndex < this.messages[this.currentMessage].length) {
                this.charIndex++;
                this.lastCharTime = currentTime;
                
                // Log first few updates
                if (this.charIndex <= 3) {
                    console.log('charIndex updated to:', this.charIndex);
                }
            } else {
                this.waitingForInput = true;
            }
        }
    }
    
    render(ctx) {
        if (!this.visible || this.currentMessage >= this.messages.length) {
            return;
        }
        
        // DEBUG: Draw red border to confirm window is rendering
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 4;
        ctx.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
        
        super.render(ctx);
        
        // Draw message text
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        
        const message = this.messages[this.currentMessage];
        const displayText = message.substring(0, this.charIndex);
        
        // DEBUG: Show charIndex
        ctx.fillStyle = '#00ff00';
        ctx.fillText(`charIndex: ${this.charIndex}`, this.x + 10, this.y - 10);
        
        // Japanese text wrapping - wrap by character not by word
        const lines = [];
        let currentLine = '';
        const maxWidth = this.width - this.padding * 2;
        
        for (let i = 0; i < displayText.length; i++) {
            const char = displayText[i];
            const testLine = currentLine + char;
            const metrics = ctx.measureText(testLine);
            
            if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = char;
            } else {
                currentLine = testLine;
            }
        }
        
        if (currentLine) {
            lines.push(currentLine);
        }
        
        // Draw lines
        const lineHeight = 20;
        const startY = this.y + this.padding + 20;
        
        // DEBUG: Show line info
        ctx.fillStyle = '#00ff00';
        ctx.fillText(`Lines: ${lines.length}, Text: "${displayText}"`, this.x + 100, this.y - 10);
        
        // Save context state
        ctx.save();
        
        // Draw message text with white color
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        lines.forEach((line, index) => {
            const textY = startY + index * lineHeight;
            ctx.fillText(line, this.x + this.padding, textY);
            
            // DEBUG: Draw background for text area
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x + this.padding, textY, 200, lineHeight);
        });
        
        // Restore context state
        ctx.restore();
        
        // Draw continue indicator
        if (this.waitingForInput) {
            ctx.fillStyle = '#ffffff';
            ctx.fillText('▼', this.x + this.width - 20, this.y + this.height - 10);
        }
    }
}

export class MenuWindow extends UIWindow {
    constructor(x, y, width, height, items, onSelect) {
        super(x, y, width, height);
        this.items = items;
        this.onSelectCallback = onSelect;
        this.itemHeight = 30;
    }
    
    onSelect(index) {
        if (this.onSelectCallback) {
            this.onSelectCallback(index, this.items[index]);
        }
    }
    
    onCancel() {
        if (this.onCancelCallback) {
            this.onCancelCallback();
        }
    }
    
    render(ctx) {
        if (!this.visible) return;
        
        // Draw background
        ctx.fillStyle = this.backgroundColor;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Draw border
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = this.borderWidth;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Draw items
        ctx.font = '16px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        
        const startY = this.y + this.padding;
        
        this.items.forEach((item, index) => {
            const y = startY + index * this.itemHeight + this.itemHeight / 2;
            
            // Highlight selected item
            if (index === this.selectedIndex) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.fillRect(this.x + this.padding, startY + index * this.itemHeight, 
                           this.width - this.padding * 2, this.itemHeight);
            }
            
            // Draw cursor
            if (index === this.selectedIndex) {
                ctx.fillStyle = '#ffffff';
                ctx.fillText('▶', this.x + this.padding, y);
            }
            
            // Draw item text
            ctx.fillStyle = '#ffffff';
            ctx.fillText(item, this.x + this.padding + 20, y);
        });
    }
}