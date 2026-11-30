// ============================================================================
// AUTO RUSH - In-Race HUD & Minimap
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.HUD = (() => {
    let container = null;
    let els = {};
    let bannerTimer = 0;
    let minimapCtx = null;

    function init() {
        container = document.getElementById('hud-container');
    }

    function show(onPauseClick) {
        if (!container) init();
        container.innerHTML = `
          <div class="hud-root">
            <div class="damage-flash" id="hud-damage"></div>
            <div class="hud-top">
              <div class="hud-group">
                <div class="hud-box">
                  <div class="hud-label">POS</div>
                  <div class="hud-value gold" id="hud-pos">1/4</div>
                </div>
                <div class="hud-box">
                  <div class="hud-label">LAP</div>
                  <div class="hud-value" id="hud-lap">1/3</div>
                </div>
                <div class="hud-box">
                  <div class="hud-label">TIME</div>
                  <div class="hud-value cyan" id="hud-time">00:00.0</div>
                </div>
              </div>
              <div class="hud-group">
                <div class="hud-box">
                  <div class="hud-label">COINS</div>
                  <div class="hud-value gold" id="hud-coins">🪙 0</div>
                </div>
                <button class="btn btn-secondary btn-sm" id="hud-fs-btn" aria-label="Fullscreen">⛶</button>
                <button class="btn btn-secondary btn-sm" id="hud-pause-btn">⏸ PAUSE</button>
              </div>
            </div>

            <div class="hud-center">
              <div id="hud-countdown"></div>
              <div id="hud-banner"></div>
            </div>

            <div class="hud-bottom">
              <div class="minimap-wrap">
                <canvas id="minimap-canvas" width="140" height="140"></canvas>
              </div>
              <div class="hud-cluster">
                <div class="speedo-box">
                  <span class="speed-num" id="hud-speed">0</span>
                  <span class="speed-unit">KM/H</span>
                </div>
                <div class="bar-row">
                  <div class="meter-wrap">
                    <div class="meter-head"><span>⚡ NITRO</span><span id="hud-nitro-txt">100%</span></div>
                    <div class="meter-track"><div class="meter-fill nitro" id="hud-nitro-bar" style="width:100%"></div></div>
                  </div>
                  <div class="meter-wrap">
                    <div class="meter-head"><span>🛡️ BODY</span><span id="hud-hp-txt">100%</span></div>
                    <div class="meter-track"><div class="meter-fill hp" id="hud-hp-bar" style="width:100%"></div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        els = {
            pos: document.getElementById('hud-pos'),
            lap: document.getElementById('hud-lap'),
            time: document.getElementById('hud-time'),
            coins: document.getElementById('hud-coins'),
            speed: document.getElementById('hud-speed'),
            nitroBar: document.getElementById('hud-nitro-bar'),
            nitroTxt: document.getElementById('hud-nitro-txt'),
            hpBar: document.getElementById('hud-hp-bar'),
            hpTxt: document.getElementById('hud-hp-txt'),
            countdown: document.getElementById('hud-countdown'),
            banner: document.getElementById('hud-banner'),
            damage: document.getElementById('hud-damage'),
            minimap: document.getElementById('minimap-canvas'),
        };

        minimapCtx = els.minimap ? els.minimap.getContext('2d') : null;
        const fsBtn = document.getElementById('hud-fs-btn');
        if (fsBtn) {
            fsBtn.addEventListener('click', () => {
                if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                    AutoRush.Controls.requestFullscreen();
                } else if (document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                }
            });
        }
        const pauseBtn = document.getElementById('hud-pause-btn');
        if (pauseBtn && onPauseClick) {
            pauseBtn.addEventListener('click', onPauseClick);
        }
        container.style.display = 'block';
    }

    function hide() {
        if (container) {
            container.innerHTML = '';
            container.style.display = 'none';
        }
    }

    function formatTime(sec) {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        const d = Math.floor((sec % 1) * 10);
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
    }

    function showCountdown(text) {
        if (!els.countdown) return;
        els.countdown.innerHTML = text ? `<div class="countdown-text">${text}</div>` : '';
    }

    function showBanner(text, duration = 2.0) {
        if (!els.banner) return;
        els.banner.innerHTML = text ? `<div class="hud-banner">${text}</div>` : '';
        bannerTimer = duration;
    }

    function flashDamage() {
        if (!els.damage) return;
        els.damage.style.opacity = '1';
        setTimeout(() => {
            if (els.damage) els.damage.style.opacity = '0';
        }, 180);
    }

    function update(dt, state, track, racers) {
        if (!els.speed) return;
        const p = state.player;
        els.pos.textContent = `${state.position}/${racers.length}`;
        els.lap.textContent = `${Math.min(p.lap, state.totalLaps)}/${state.totalLaps}`;
        els.time.textContent = formatTime(state.elapsed);
        els.coins.textContent = `🪙 ${p.coinsCollected}`;
        els.speed.textContent = Math.round(Math.abs(p.speed));

        const nitroPct = Math.round(p.nitro);
        els.nitroBar.style.width = `${nitroPct}%`;
        els.nitroTxt.textContent = `${nitroPct}%`;

        const hpPct = Math.round((p.hp / p.maxHp) * 100);
        els.hpBar.style.width = `${hpPct}%`;
        els.hpTxt.textContent = `${hpPct}%`;

        if (p.isDrifting && p.driftDistance > 8 && els.banner && bannerTimer <= 0) {
            els.banner.innerHTML = `<div class="hud-banner">💨 DRIFT ${Math.round(p.driftDistance)}m</div>`;
        } else if (bannerTimer > 0) {
            bannerTimer -= dt;
            if (bannerTimer <= 0 && els.banner) {
                els.banner.innerHTML = '';
            }
        } else if (els.banner && !p.isDrifting) {
            els.banner.innerHTML = '';
        }

        drawMinimap(track, racers);
    }

    function drawMinimap(track, racers) {
        if (!minimapCtx || !track || !track.waypoints || track.waypoints.length === 0) return;
        const w = 140;
        const h = 140;
        const ctx = minimapCtx;
        ctx.clearRect(0, 0, w, h);

        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (const pt of track.waypoints) {
            if (pt.x < minX) minX = pt.x;
            if (pt.x > maxX) maxX = pt.x;
            if (pt.z < minZ) minZ = pt.z;
            if (pt.z > maxZ) maxZ = pt.z;
        }
        const span = Math.max(maxX - minX, maxZ - minZ, 1);
        const pad = 16;
        const scale = (w - pad * 2) / span;
        const cx = (minX + maxX) / 2;
        const cz = (minZ + maxZ) / 2;

        const mapPt = (pt) => ({
            x: w / 2 + (pt.x - cx) * scale,
            y: h / 2 + (pt.z - cz) * scale,
        });

        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        track.waypoints.forEach((pt, idx) => {
            const m = mapPt(pt);
            if (idx === 0) ctx.moveTo(m.x, m.y);
            else ctx.lineTo(m.x, m.y);
        });
        ctx.closePath();
        ctx.stroke();

        // Start/Finish marker
        const startPt = mapPt(track.waypoints[0]);
        ctx.fillStyle = '#FF6B00';
        ctx.fillRect(startPt.x - 3, startPt.y - 3, 6, 6);

        // Racers
        racers.forEach((r) => {
            const m = mapPt(r.position);
            ctx.fillStyle = r.isPlayer ? '#FFD700' : '#00E5FF';
            ctx.beginPath();
            ctx.arc(m.x, m.y, r.isPlayer ? 4.8 : 3.2, 0, Math.PI * 2);
            ctx.fill();
            if (r.isPlayer) {
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
        });
    }

    return {
        init,
        show,
        hide,
        showCountdown,
        showBanner,
        flashDamage,
        update,
        formatTime,
    };
})();
