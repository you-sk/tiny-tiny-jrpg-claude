export class GameEngine {
    constructor(canvas) {
        console.log('GameEngine constructor called', canvas);
        
        if (!canvas) {
            throw new Error('Canvas element not provided to GameEngine');
        }
        
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        if (!this.ctx) {
            throw new Error('Could not get 2D context from canvas');
        }
        
        this.ctx.imageSmoothingEnabled = false;
        
        this.scenes = new Map();
        this.currentScene = null;
        this.lastTime = 0;
        this.deltaTime = 0;
        
        this.input = {
            keys: new Set(),
            lastKeys: new Set(),
            mouseX: 0,
            mouseY: 0,
            mouseButtons: new Set()
        };
        
        console.log('Setting up input handlers...');
        this.setupInputHandlers();
        console.log('GameEngine constructor completed');
    }
    
    setupInputHandlers() {
        document.addEventListener('keydown', (e) => {
            this.input.keys.add(e.key);
            e.preventDefault();
        });
        
        document.addEventListener('keyup', (e) => {
            this.input.keys.delete(e.key);
            e.preventDefault();
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.input.mouseX = e.clientX - rect.left;
            this.input.mouseY = e.clientY - rect.top;
        });
        
        this.canvas.addEventListener('mousedown', (e) => {
            this.input.mouseButtons.add(e.button);
        });
        
        this.canvas.addEventListener('mouseup', (e) => {
            this.input.mouseButtons.delete(e.button);
        });
    }
    
    addScene(name, scene) {
        this.scenes.set(name, scene);
        scene.engine = this;
    }
    
    changeScene(name) {
        if (this.currentScene) {
            this.currentScene.onExit();
        }
        
        this.currentScene = this.scenes.get(name);
        if (this.currentScene) {
            this.currentScene.onEnter();
        }
    }
    
    isKeyPressed(key) {
        return this.input.keys.has(key) && !this.input.lastKeys.has(key);
    }
    
    isKeyDown(key) {
        return this.input.keys.has(key);
    }
    
    update(currentTime) {
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (this.currentScene) {
            this.currentScene.update(this.deltaTime);
        }
        
        // Update last keys state
        this.input.lastKeys = new Set(this.input.keys);
    }
    
    render() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.currentScene) {
            this.currentScene.render(this.ctx);
        }
    }
    
    run() {
        const gameLoop = (currentTime) => {
            this.update(currentTime);
            this.render();
            requestAnimationFrame(gameLoop);
        };
        
        requestAnimationFrame(gameLoop);
    }
}