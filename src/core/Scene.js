export class Scene {
    constructor() {
        this.engine = null;
    }
    
    onEnter() {
        // Override in subclasses
    }
    
    onExit() {
        // Override in subclasses
    }
    
    update(deltaTime) {
        // Override in subclasses
    }
    
    render(ctx) {
        // Override in subclasses
    }
}