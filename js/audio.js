// ============================================================================
// AUTO RUSH - Procedural Web Audio Synthesizer
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Audio = (() => {
    let ctx = null;
    let masterGain = null;
    let engineOsc = null;
    let engineGain = null;
    let engineFilter = null;
    let muted = false;
    let volume = 0.6;
    let initialized = false;

    function init() {
        if (initialized) {
            if (ctx && ctx.state === 'suspended') ctx.resume();
            return;
        }
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            ctx = new AudioCtx();
            masterGain = ctx.createGain();
            masterGain.gain.value = muted ? 0 : volume;
            masterGain.connect(ctx.destination);
            initialized = true;
        } catch (e) {
            // Audio unavailable
        }
    }

    function ensureReady() {
        if (!initialized) init();
        if (ctx && ctx.state === 'suspended') ctx.resume();
        return !!ctx;
    }

    function setMuted(m) {
        muted = !!m;
        if (masterGain && ctx) {
            masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.03);
        }
    }

    function isMuted() {
        return muted;
    }

    function setVolume(v) {
        volume = Math.max(0, Math.min(1, v));
        if (masterGain && ctx && !muted) {
            masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.03);
        }
    }

    function startEngine() {
        if (!ensureReady() || engineOsc) return;
        engineOsc = ctx.createOscillator();
        engineOsc.type = 'sawtooth';
        engineOsc.frequency.value = 55;

        engineFilter = ctx.createBiquadFilter();
        engineFilter.type = 'lowpass';
        engineFilter.frequency.value = 260;

        engineGain = ctx.createGain();
        engineGain.gain.value = 0.08;

        engineOsc.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(masterGain);
        engineOsc.start();
    }

    function updateEngine(speedKmh, isNitro) {
        if (!engineOsc || !ctx) return;
        const ratio = Math.min(1.5, Math.abs(speedKmh) / 120);
        const freq = 48 + ratio * 95 + (isNitro ? 35 : 0);
        engineOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
        engineFilter.frequency.setTargetAtTime(220 + ratio * 550, ctx.currentTime, 0.05);
        engineGain.gain.setTargetAtTime(0.05 + ratio * 0.07, ctx.currentTime, 0.05);
    }

    function stopEngine() {
        if (engineOsc) {
            try { engineOsc.stop(); } catch (_) {}
            engineOsc.disconnect();
            engineOsc = null;
        }
        if (engineFilter) { engineFilter.disconnect(); engineFilter = null; }
        if (engineGain) { engineGain.disconnect(); engineGain = null; }
    }

    function playTone(freq, duration, type = 'sine', gainVal = 0.18, slideTo = null) {
        if (!ensureReady() || muted) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
        }
        g.gain.setValueAtTime(gainVal, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + duration);
    }

    function playHorn() {
        if (!ensureReady() || muted) return;
        // Classic Indian auto-rickshaw dual-beep
        playTone(440, 0.11, 'square', 0.15);
        setTimeout(() => playTone(554, 0.14, 'square', 0.15), 120);
    }

    function playNitro() {
        playTone(180, 0.45, 'sawtooth', 0.2, 620);
    }

    function playShoot() {
        playTone(520, 0.12, 'square', 0.14, 120);
    }

    function playHit() {
        playTone(130, 0.18, 'triangle', 0.28, 45);
    }

    function playExplosion() {
        if (!ensureReady() || muted) return;
        const now = ctx.currentTime;
        const bufferSize = ctx.sampleRate * 0.35;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(80, now + 0.35);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.35, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        noise.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        noise.start(now);
    }

    function playCountdown(isGo) {
        playTone(isGo ? 880 : 440, isGo ? 0.35 : 0.18, 'sine', 0.22);
    }

    function playCoin() {
        playTone(880, 0.08, 'sine', 0.16);
        setTimeout(() => playTone(1320, 0.14, 'sine', 0.16), 70);
    }

    function playLap() {
        playTone(523, 0.1, 'triangle', 0.2);
        setTimeout(() => playTone(659, 0.1, 'triangle', 0.2), 90);
        setTimeout(() => playTone(784, 0.2, 'triangle', 0.2), 180);
    }

    function playClick() {
        playTone(620, 0.05, 'sine', 0.1);
    }

    return {
        init,
        setMuted,
        isMuted,
        setVolume,
        startEngine,
        updateEngine,
        stopEngine,
        playHorn,
        playNitro,
        playShoot,
        playHit,
        playExplosion,
        playCountdown,
        playCoin,
        playLap,
        playClick,
    };
})();
