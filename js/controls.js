// ============================================================================
// AUTO RUSH - Keyboard & Touch Controls
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Controls = (() => {
    const keys = {};
    const touchState = {
        left: false,
        right: false,
        throttle: false,
        brake: false,
        drift: false,
        nitro: false,
        fire: false,
    };

    let callbacks = {
        onPause: null,
        onCamera: null,
        onHorn: null,
    };

    let touchEnabled = false;
    let touchUIVisible = false;
    let initialized = false;

    function isTouchCapable() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches;
    }

    function updateRotatePrompt() {
        const promptEl = document.getElementById('rotate-prompt');
        if (!promptEl) return;
        const isPortrait = window.innerHeight > window.innerWidth;
        promptEl.style.display = (isTouchCapable() && isPortrait) ? 'flex' : 'none';
    }

    function requestFullscreen() {
        const el = document.documentElement;
        const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
        if (fn && !document.fullscreenElement && !document.webkitFullscreenElement) {
            try {
                const res = fn.call(el);
                if (res && typeof res.catch === 'function') res.catch(() => {});
            } catch (_) {}
        }
    }

    function init(opts = {}) {
        callbacks = { ...callbacks, ...opts };
        if (initialized) return;
        initialized = true;

        window.addEventListener('resize', updateRotatePrompt);
        window.addEventListener('orientationchange', updateRotatePrompt);
        updateRotatePrompt();

        window.addEventListener('keydown', (e) => {
            const code = e.code;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
                e.preventDefault();
            }
            if (!keys[code]) {
                keys[code] = true;
                if ((code === 'Escape' || code === 'KeyP') && callbacks.onPause) {
                    callbacks.onPause();
                }
                if (code === 'KeyC' && callbacks.onCamera) {
                    callbacks.onCamera();
                }
                if (code === 'KeyH' && callbacks.onHorn) {
                    callbacks.onHorn();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            keys[e.code] = false;
        });

        window.addEventListener('blur', () => {
            Object.keys(keys).forEach((k) => (keys[k] = false));
            Object.keys(touchState).forEach((k) => (touchState[k] = false));
        });

        if (isTouchCapable()) {
            setTouchEnabled(true);
        }

        // Fallback: if user touches screen on a hybrid/unknown device, enable touch controls
        window.addEventListener('touchstart', () => {
            if (!touchEnabled) {
                setTouchEnabled(true);
                showTouchUI(touchUIVisible);
            }
        }, { passive: true });
    }

    function setTouchEnabled(enabled) {
        touchEnabled = !!enabled;
        renderTouchUI();
        showTouchUI(touchUIVisible);
    }

    function isTouchEnabled() {
        return touchEnabled;
    }

    function showTouchUI(visible) {
        touchUIVisible = !!visible;
        const container = document.getElementById('touch-controls');
        if (!container) return;
        if (visible && touchEnabled && !container.innerHTML) {
            renderTouchUI();
        }
        container.style.display = visible && touchEnabled ? 'block' : 'none';
    }

    function renderTouchUI() {
        const container = document.getElementById('touch-controls');
        if (!container) return;
        if (!touchEnabled) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = `
          <div class="touch-overlay">
            <div class="touch-pad touch-left">
              <button class="touch-btn" data-act="left" aria-label="Steer Left">◀</button>
              <button class="touch-btn" data-act="right" aria-label="Steer Right">▶</button>
            </div>
            <div class="touch-right">
              <div class="touch-pad touch-sub">
                <button class="touch-btn touch-btn-sm" data-act="horn" aria-label="Horn">📣</button>
                <button class="touch-btn touch-btn-sm" data-act="fire" aria-label="Fire Turret">🔫</button>
                <button class="touch-btn touch-btn-sm" data-act="nitro" aria-label="Nitro">⚡</button>
                <button class="touch-btn touch-btn-sm" data-act="drift" aria-label="Drift">💨</button>
              </div>
              <div class="touch-pad touch-main">
                <button class="touch-btn" data-act="brake" aria-label="Brake">🛑</button>
                <button class="touch-btn touch-gas" data-act="throttle" aria-label="Gas">▲</button>
              </div>
            </div>
          </div>
        `;

        container.querySelectorAll('.touch-btn').forEach((btn) => {
            const act = btn.dataset.act;
            const setDown = (e) => {
                e.preventDefault();
                if (act === 'horn') {
                    if (callbacks.onHorn) callbacks.onHorn();
                    btn.classList.add('pressed');
                    return;
                }
                touchState[act] = true;
                btn.classList.add('pressed');
            };
            const setUp = (e) => {
                e.preventDefault();
                if (act !== 'horn') {
                    touchState[act] = false;
                }
                btn.classList.remove('pressed');
            };
            btn.addEventListener('touchstart', setDown, { passive: false });
            btn.addEventListener('touchend', setUp, { passive: false });
            btn.addEventListener('touchcancel', setUp, { passive: false });
            btn.addEventListener('mousedown', setDown);
            btn.addEventListener('mouseup', setUp);
            btn.addEventListener('mouseleave', setUp);
        });
    }

    function getInput() {
        return {
            throttle: !!(keys['KeyW'] || keys['ArrowUp'] || touchState.throttle),
            brake:    !!(keys['KeyS'] || keys['ArrowDown'] || touchState.brake),
            left:     !!(keys['KeyA'] || keys['ArrowLeft'] || touchState.left),
            right:    !!(keys['KeyD'] || keys['ArrowRight'] || touchState.right),
            drift:    !!(keys['Space'] || touchState.drift),
            nitro:    !!(keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyN'] || touchState.nitro),
            fire:     !!(keys['KeyF'] || keys['Enter'] || touchState.fire),
        };
    }

    return {
        init,
        getInput,
        setTouchEnabled,
        isTouchEnabled,
        showTouchUI,
        requestFullscreen,
        isTouchCapable,
    };
})();
