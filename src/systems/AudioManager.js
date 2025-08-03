export class AudioManager {
    constructor() {
        this.bgm = null;
        this.bgmVolume = 0.5;
        this.sfxVolume = 0.7;
        this.sounds = new Map();
        this.currentBGM = null;
    }
    
    loadSound(id, url) {
        const audio = new Audio(url);
        audio.volume = this.sfxVolume;
        this.sounds.set(id, audio);
    }
    
    playBGM(id, loop = true) {
        if (this.currentBGM === id && this.bgm && !this.bgm.paused) {
            return; // Already playing
        }
        
        this.stopBGM();
        
        const audio = this.sounds.get(id);
        if (audio) {
            this.bgm = audio.cloneNode();
            this.bgm.volume = this.bgmVolume;
            this.bgm.loop = loop;
            this.bgm.play().catch(e => {
                console.log('BGM playback failed:', e);
            });
            this.currentBGM = id;
        }
    }
    
    stopBGM() {
        if (this.bgm) {
            this.bgm.pause();
            this.bgm.currentTime = 0;
            this.bgm = null;
            this.currentBGM = null;
        }
    }
    
    playSFX(id) {
        const audio = this.sounds.get(id);
        if (audio) {
            const sfx = audio.cloneNode();
            sfx.volume = this.sfxVolume;
            sfx.play().catch(e => {
                console.log('SFX playback failed:', e);
            });
        }
    }
    
    setBGMVolume(volume) {
        this.bgmVolume = Math.max(0, Math.min(1, volume));
        if (this.bgm) {
            this.bgm.volume = this.bgmVolume;
        }
    }
    
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }
    
    mute() {
        this.setBGMVolume(0);
        this.setSFXVolume(0);
    }
    
    unmute() {
        this.setBGMVolume(0.5);
        this.setSFXVolume(0.7);
    }
}