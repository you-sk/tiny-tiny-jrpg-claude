import { Scene } from '../core/Scene.js';

export class GameOverScene extends Scene {
    constructor(game) {
        super();
        this.game = game;
        this.selectedOption = 0;
        this.options = ['最後のセーブから再開', 'タイトルに戻る'];
    }
    
    onEnter() {
        this.selectedOption = 0;
    }
    
    update(deltaTime) {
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
            case 0: // Continue from last save
                const saveData = this.game.saveSystem.load(1);
                if (saveData) {
                    this.game.loadGame(saveData);
                } else {
                    // No save data, return to title
                    this.game.returnToTitle();
                }
                break;
            case 1: // Return to title
                this.game.returnToTitle();
                break;
        }
    }
    
    render(ctx) {
        // Dark background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        // Game Over text
        ctx.font = 'bold 48px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Red gradient for game over text
        const gradient = ctx.createLinearGradient(0, 100, 0, 180);
        gradient.addColorStop(0, '#ff0000');
        gradient.addColorStop(1, '#800000');
        ctx.fillStyle = gradient;
        ctx.fillText('GAME OVER', ctx.canvas.width / 2, 140);
        
        // Options
        ctx.font = '20px monospace';
        this.options.forEach((option, index) => {
            const y = 280 + index * 40;
            
            if (index === this.selectedOption) {
                ctx.fillStyle = '#ffff00';
                ctx.fillText('▶ ' + option + ' ◀', ctx.canvas.width / 2, y);
            } else {
                ctx.fillStyle = '#888888';
                ctx.fillText(option, ctx.canvas.width / 2, y);
            }
        });
        
        // Hint text
        ctx.font = '14px monospace';
        ctx.fillStyle = '#666666';
        ctx.fillText('レベルを上げて装備を整えてから再挑戦しましょう', ctx.canvas.width / 2, 400);
    }
}