import { Scene } from '../core/Scene.js';

export class TitleScene extends Scene {
    constructor(game) {
        super();
        this.game = game;
        this.selectedOption = 0;
        this.options = ['はじめから', 'つづきから', 'せってい'];
        this.titleAnimation = 0;
    }
    
    onEnter() {
        this.selectedOption = 0;
        this.titleAnimation = 0;
    }
    
    update(deltaTime) {
        this.titleAnimation += deltaTime * 0.001;
        
        // Handle input
        if (this.engine.isKeyPressed('ArrowUp')) {
            this.selectedOption = (this.selectedOption - 1 + this.options.length) % this.options.length;
        } else if (this.engine.isKeyPressed('ArrowDown')) {
            this.selectedOption = (this.selectedOption + 1) % this.options.length;
        } else if (this.engine.isKeyPressed('Enter') || this.engine.isKeyPressed(' ')) {
            this.selectOption();
        }
    }
    
    selectOption() {
        switch(this.selectedOption) {
            case 0: // New Game
                this.game.newGame();
                break;
            case 1: // Continue
                // TODO: Show save slot selection
                const saveData = this.game.saveSystem.load(1);
                if (saveData) {
                    this.game.loadGame(saveData);
                }
                break;
            case 2: // Settings
                // TODO: Show settings menu
                break;
        }
    }
    
    render(ctx) {
        console.log('TitleScene.render called');
        
        // Background
        ctx.fillStyle = '#000033';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        // Stars background
        for (let i = 0; i < 100; i++) {
            const x = (i * 137) % ctx.canvas.width;
            const y = (i * 89) % ctx.canvas.height;
            const brightness = Math.sin(this.titleAnimation + i) * 0.5 + 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
            ctx.fillRect(x, y, 2, 2);
        }
        
        // Title
        ctx.save();
        ctx.font = 'bold 48px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Title shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillText('勇者の冒険', ctx.canvas.width / 2 + 4, 120 + 4);
        
        // Title text with gradient
        const gradient = ctx.createLinearGradient(0, 80, 0, 160);
        gradient.addColorStop(0, '#ffff00');
        gradient.addColorStop(0.5, '#ffaa00');
        gradient.addColorStop(1, '#ff6600');
        ctx.fillStyle = gradient;
        ctx.fillText('勇者の冒険', ctx.canvas.width / 2, 120);
        
        // Subtitle
        ctx.font = '20px serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('～ 魔王を倒す物語 ～', ctx.canvas.width / 2, 170);
        ctx.restore();
        
        // Menu options
        ctx.font = '24px monospace';
        ctx.textAlign = 'center';
        
        this.options.forEach((option, index) => {
            const y = 280 + index * 50;
            
            if (index === this.selectedOption) {
                // Highlight selected option
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.fillRect(ctx.canvas.width / 2 - 100, y - 20, 200, 40);
                
                // Cursor
                ctx.fillStyle = '#ffff00';
                ctx.fillText('▶', ctx.canvas.width / 2 - 80, y);
                ctx.fillText('◀', ctx.canvas.width / 2 + 80, y);
            }
            
            ctx.fillStyle = index === this.selectedOption ? '#ffff00' : '#ffffff';
            ctx.fillText(option, ctx.canvas.width / 2, y);
        });
        
        // Copyright
        ctx.font = '12px monospace';
        ctx.fillStyle = '#888888';
        ctx.textAlign = 'center';
        ctx.fillText('© 2024 Dragon Quest Clone', ctx.canvas.width / 2, ctx.canvas.height - 20);
    }
}