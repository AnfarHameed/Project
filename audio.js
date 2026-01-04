
class AudioManager {
    constructor() {
        this.ctx = null;
        this.wavesNode = null;
        this.wavesGain = null;
        this.isMuted = false;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.initialized = true;
            this.setupWaves();
            console.log("Audio initialized");
        } catch (e) {
            console.warn("Web Audio API not supported");
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playClick() {
        if (!this.ctx || this.isMuted) return;
        this.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        // Mechanical click synthesis
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);

        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.05);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime); // Low volume
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.05);
    }

    setupWaves() {
        if (!this.ctx) return;

        // Brown noise buffer for ocean sound
        const bufferSize = 2 * this.ctx.sampleRate;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);

        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; // Compensate for gain loss
        }

        this.wavesNode = this.ctx.createBufferSource();
        this.wavesNode.buffer = buffer;
        this.wavesNode.loop = true;

        // Lowpass filter for underwater/muffled sound
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;

        this.wavesGain = this.ctx.createGain();
        this.wavesGain.gain.value = 0;

        this.wavesNode.connect(filter);
        filter.connect(this.wavesGain);
        this.wavesGain.connect(this.ctx.destination);

        this.wavesNode.start(0);
    }

    setWavesVolume(vol) {
        if (!this.wavesGain || this.isMuted) return;
        this.resume();
        // Smooth transition
        this.wavesGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.5);
    }
}

const audioManager = new AudioManager();
