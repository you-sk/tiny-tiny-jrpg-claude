import { Scene } from '../core/Scene.js';

export class MenuScene extends Scene {
    constructor(game) {
        super();
        this.game = game;
    }
    
    update(deltaTime) {
        if (this.engine.isKeyPressed('Escape')) {
            this.engine.changeScene('field');
        }
    }
    
    render(ctx) {
        ctx.fillStyle = '#000033';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('メニュー画面', ctx.canvas.width / 2, ctx.canvas.height / 2);
    }
}