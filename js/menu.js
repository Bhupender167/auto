// ============================================================================
// AUTO RUSH - Menu, Garage, Track Select, Daily Challenges & Save System
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Menu = (() => {
    const SAVE_KEY = 'autorush_save_v1';
    let container = null;
    let save = null;

    function defaultSave() {
        const challenges = AutoRush.Config.DAILY_CHALLENGES.slice(0, 3).map((c) => ({
            ...c,
            progress: 0,
            claimed: false,
        }));
        return {
            coins: 1000,
            unlockedLiveries: ['dilli_classic'],
            selectedLivery: 'dilli_classic',
            unlockedTracks: ['gurugram'],
            selectedTrack: 'gurugram',
            upgrades: { speed: 0, accel: 0, grip: 0, gunPow: 0, armour: 0 },
            challenges,
            settings: {
                difficulty: 'Normal',
                timeOfDay: 'Morning',
                weather: 'Clear',
                laps: 3,
                camera: 'Normal',
                muted: false,
                touchControls: false,
            },
            stats: { wins: 0, races: 0, totalDistance: 0 },
        };
    }

    function loadSave() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return defaultSave();
            const parsed = JSON.parse(raw);
            return { ...defaultSave(), ...parsed };
        } catch (_) {
            return defaultSave();
        }
    }

    function persist() {
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(save));
        } catch (_) {}
    }

    function init() {
        container = document.getElementById('menu-container');
        save = loadSave();
        AutoRush.Audio.setMuted(save.settings.muted);
        if (save.settings.touchControls) {
            AutoRush.Controls.setTouchEnabled(true);
        }
    }

    function getSave() {
        if (!save) save = loadSave();
        return save;
    }

    function addCoins(amount) {
        save.coins += amount;
        persist();
    }

    function updateChallenge(type, value, isIncremental = true) {
        let newlyCompleted = [];
        save.challenges.forEach((ch) => {
            if (ch.type !== type || ch.claimed) return;
            if (isIncremental) {
                ch.progress = Math.min(ch.target, ch.progress + value);
            } else {
                ch.progress = Math.min(ch.target, Math.max(ch.progress, value));
            }
            if (ch.progress >= ch.target && !ch.claimed) {
                ch.claimed = true;
                save.coins += ch.reward;
                newlyCompleted.push(ch);
            }
        });
        persist();
        return newlyCompleted;
    }

    function hide() {
        if (container) {
            container.innerHTML = '';
            container.style.display = 'none';
        }
    }

    function showMain() {
        if (!container) init();
        container.style.display = 'block';
        AutoRush.Controls.showTouchUI(false);
        if (AutoRush.Game && AutoRush.Game.setMenuPreview) {
            AutoRush.Game.setMenuPreview(true, save.selectedLivery);
        }

        const currentTrack = AutoRush.Config.TRACKS.find((t) => t.id === save.selectedTrack) || AutoRush.Config.TRACKS[0];

        container.innerHTML = `
          <div class="menu-screen transparent-bg">
            <div class="menu-header">
              <div class="brand-title">
                <h1>AUTO RUSH</h1>
                <span>ऑटो रश</span>
              </div>
              <div class="top-stats">
                <div class="stat-pill">🪙 <span class="coin-val">${save.coins}</span></div>
                <div class="stat-pill">🏆 ${save.stats.wins} Wins</div>
                <button class="btn btn-secondary btn-sm" id="btn-mute">${save.settings.muted ? '🔇 Muted' : '🔊 Sound'}</button>
              </div>
            </div>

            <div class="main-menu-body">
              <div class="menu-nav-col">
                <button class="btn btn-primary btn-lg" id="btn-quick-race">🏁 QUICK RACE (${currentTrack.name.split(' - ')[0]})</button>
                <button class="btn btn-gold btn-lg" id="btn-championship">🏆 CHAMPIONSHIP CUP</button>
                <button class="btn btn-accent" id="btn-tracks">🗺️ TRACKS &amp; WEATHER</button>
                <button class="btn btn-secondary" id="btn-garage">🔧 GARAGE &amp; LIVERIES</button>
                <button class="btn btn-secondary" id="btn-settings">⚙️ SETTINGS</button>

                <div class="menu-card">
                  <h3>CONTROLS</h3>
                  <div class="controls-legend">
                    <div><kbd>W</kbd>/<kbd>↑</kbd> Gas</div>
                    <div><kbd>S</kbd>/<kbd>↓</kbd> Brake/Rev</div>
                    <div><kbd>A</kbd><kbd>D</kbd>/<kbd>←</kbd><kbd>→</kbd> Steer</div>
                    <div><kbd>Space</kbd> Drift</div>
                    <div><kbd>Shift</kbd>/<kbd>N</kbd> Nitro</div>
                    <div><kbd>F</kbd>/<kbd>Enter</kbd> Turret</div>
                    <div><kbd>H</kbd> Horn</div>
                    <div><kbd>C</kbd> Camera</div>
                  </div>
                </div>
              </div>

              <div class="menu-card" style="max-width:440px; justify-self:end;">
                <h3>DAILY CHALLENGES <span>दैनिक चुनौतियाँ</span></h3>
                <div class="challenge-list">
                  ${save.challenges.map((ch) => {
                      const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
                      return `
                        <div class="challenge-item ${ch.claimed ? 'completed' : ''}">
                          <div class="challenge-top">
                            <span>${ch.claimed ? '✅ ' : ''}${ch.text}</span>
                            <span class="challenge-reward">+${ch.reward} 🪙</span>
                          </div>
                          <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.3rem;">${ch.textHi} (${Math.round(ch.progress)}/${ch.target})</div>
                          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
                        </div>
                      `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('btn-quick-race').onclick = () => {
            AutoRush.Audio.playClick();
            AutoRush.Game.startRace({ isChampionship: false });
        };
        document.getElementById('btn-championship').onclick = () => {
            AutoRush.Audio.playClick();
            AutoRush.Game.startChampionship();
        };
        document.getElementById('btn-tracks').onclick = () => {
            AutoRush.Audio.playClick();
            showTracks();
        };
        document.getElementById('btn-garage').onclick = () => {
            AutoRush.Audio.playClick();
            showGarage();
        };
        document.getElementById('btn-settings').onclick = () => {
            AutoRush.Audio.playClick();
            showSettings();
        };
        document.getElementById('btn-mute').onclick = () => {
            save.settings.muted = !save.settings.muted;
            AutoRush.Audio.setMuted(save.settings.muted);
            persist();
            showMain();
        };
    }

    function showTracks() {
        container.style.display = 'block';
        const s = save.settings;
        container.innerHTML = `
          <div class="menu-screen">
            <div class="menu-header">
              <div class="brand-title"><h1>TRACKS</h1><span>ट्रैक चुनें</span></div>
              <div class="top-stats">
                <div class="stat-pill">🪙 <span class="coin-val">${save.coins}</span></div>
                <button class="btn btn-secondary" id="btn-back">← BACK</button>
              </div>
            </div>

            <div class="grid-cards">
              ${AutoRush.Config.TRACKS.map((t) => {
                  const unlocked = save.unlockedTracks.includes(t.id);
                  const selected = save.selectedTrack === t.id;
                  const hex = '#' + t.color.toString(16).padStart(6, '0');
                  return `
                    <div class="track-card ${selected ? 'selected' : ''}" data-track="${t.id}">
                      <div class="track-banner" style="background:${hex}"></div>
                      <div class="track-title">${t.name}</div>
                      <div class="track-sub">${t.nameHi}</div>
                      <div class="track-desc">${t.description}</div>
                      <div class="track-meta">
                        <span>${t.length}m Circuit</span>
                        <span>${unlocked ? (selected ? '✅ SELECTED' : 'UNLOCKED') : `🔒 ${t.cost} 🪙`}</span>
                      </div>
                    </div>
                  `;
              }).join('')}
            </div>

            <div class="race-options-bar">
              <div class="option-group">
                <label>Difficulty</label>
                <div class="chip-row" data-opt="difficulty">
                  ${Object.keys(AutoRush.Config.DIFFICULTY).map((d) => `<button class="chip ${s.difficulty === d ? 'active' : ''}" data-val="${d}">${d}</button>`).join('')}
                </div>
              </div>
              <div class="option-group">
                <label>Time of Day</label>
                <div class="chip-row" data-opt="timeOfDay">
                  ${Object.keys(AutoRush.Config.TIME_OF_DAY).map((t) => `<button class="chip ${s.timeOfDay === t ? 'active' : ''}" data-val="${t}">${t}</button>`).join('')}
                </div>
              </div>
              <div class="option-group">
                <label>Weather</label>
                <div class="chip-row" data-opt="weather">
                  ${Object.keys(AutoRush.Config.WEATHER).map((w) => `<button class="chip ${s.weather === w ? 'active' : ''}" data-val="${w}">${w}</button>`).join('')}
                </div>
              </div>
              <div class="option-group">
                <label>Laps</label>
                <div class="chip-row" data-opt="laps">
                  ${[1, 3, 5].map((l) => `<button class="chip ${s.laps === l ? 'active' : ''}" data-val="${l}">${l}</button>`).join('')}
                </div>
              </div>
              <button class="btn btn-primary btn-lg" id="btn-start-track" style="margin-left:auto;">🏁 RACE NOW</button>
            </div>
          </div>
        `;

        document.getElementById('btn-back').onclick = () => { AutoRush.Audio.playClick(); showMain(); };
        document.getElementById('btn-start-track').onclick = () => {
            AutoRush.Audio.playClick();
            AutoRush.Game.startRace({ isChampionship: false });
        };

        container.querySelectorAll('.track-card').forEach((card) => {
            card.onclick = () => {
                const id = card.dataset.track;
                const track = AutoRush.Config.TRACKS.find((t) => t.id === id);
                if (!track) return;
                if (save.unlockedTracks.includes(id)) {
                    save.selectedTrack = id;
                    AutoRush.Audio.playClick();
                    persist();
                    showTracks();
                } else if (save.coins >= track.cost) {
                    save.coins -= track.cost;
                    save.unlockedTracks.push(id);
                    save.selectedTrack = id;
                    AutoRush.Audio.playCoin();
                    persist();
                    showTracks();
                } else {
                    AutoRush.Audio.playHit();
                }
            };
        });

        container.querySelectorAll('.chip-row .chip').forEach((chip) => {
            chip.onclick = () => {
                const opt = chip.parentElement.dataset.opt;
                const val = opt === 'laps' ? Number(chip.dataset.val) : chip.dataset.val;
                save.settings[opt] = val;
                AutoRush.Audio.playClick();
                persist();
                showTracks();
            };
        });
    }

    function showGarage() {
        container.style.display = 'block';
        if (AutoRush.Game && AutoRush.Game.setMenuPreview) {
            AutoRush.Game.setMenuPreview(true, save.selectedLivery);
        }

        container.innerHTML = `
          <div class="menu-screen transparent-bg">
            <div class="menu-header">
              <div class="brand-title"><h1>GARAGE</h1><span>गैराज</span></div>
              <div class="top-stats">
                <div class="stat-pill">🪙 <span class="coin-val">${save.coins}</span></div>
                <button class="btn btn-secondary" id="btn-back">← BACK</button>
              </div>
            </div>

            <div class="garage-layout">
              <div class="menu-card">
                <h3>LIVERIES <span>रंग</span></h3>
                <div class="livery-grid">
                  ${AutoRush.Config.LIVERIES.map((liv) => {
                      const unlocked = save.unlockedLiveries.includes(liv.id);
                      const selected = save.selectedLivery === liv.id;
                      const c1 = '#' + liv.body.toString(16).padStart(6, '0');
                      const c2 = '#' + liv.roof.toString(16).padStart(6, '0');
                      const c3 = '#' + liv.trim.toString(16).padStart(6, '0');
                      return `
                        <div class="livery-card ${selected ? 'selected' : ''}" data-livery="${liv.id}">
                          <div class="swatch-row">
                            <span style="background:${c1}"></span>
                            <span style="background:${c2}"></span>
                            <span style="background:${c3}"></span>
                          </div>
                          <div style="font-weight:700;font-size:0.95rem;">${liv.name}</div>
                          <div style="font-size:0.8rem;color:var(--text-muted);">${liv.nameHi}</div>
                          <div style="font-size:0.8rem;color:var(--secondary);font-weight:700;">
                            ${unlocked ? (selected ? '✅ EQUIPPED' : 'OWNED') : `🔒 ${liv.cost} 🪙`}
                          </div>
                        </div>
                      `;
                  }).join('')}
                </div>
              </div>

              <div class="menu-card">
                <h3>UPGRADES <span>अपग्रेड</span></h3>
                <div class="upgrade-list">
                  ${Object.entries(AutoRush.Config.UPGRADES).map(([key, upg]) => {
                      const lvl = save.upgrades[key] || 0;
                      const isMax = lvl >= upg.maxLevel;
                      const cost = Math.round(upg.baseCost * Math.pow(upg.costMult, lvl));
                      return `
                        <div class="upgrade-row">
                          <div class="upgrade-info">
                            <div class="upgrade-name">${upg.icon} ${upg.name} <span style="color:var(--accent);font-size:0.85rem;">(${upg.nameHi})</span></div>
                            <div class="upgrade-pips">
                              ${Array.from({ length: upg.maxLevel }, (_, i) => `<span class="pip ${i < lvl ? 'filled' : ''}"></span>`).join('')}
                            </div>
                          </div>
                          <button class="btn btn-gold btn-sm" data-upg="${key}" ${isMax || save.coins < cost ? 'disabled' : ''}>
                            ${isMax ? 'MAX' : `${cost} 🪙`}
                          </button>
                        </div>
                      `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('btn-back').onclick = () => { AutoRush.Audio.playClick(); showMain(); };

        container.querySelectorAll('.livery-card').forEach((card) => {
            card.onclick = () => {
                const id = card.dataset.livery;
                const liv = AutoRush.Config.LIVERIES.find((l) => l.id === id);
                if (!liv) return;
                if (save.unlockedLiveries.includes(id)) {
                    save.selectedLivery = id;
                    AutoRush.Audio.playClick();
                    persist();
                    showGarage();
                } else if (save.coins >= liv.cost) {
                    save.coins -= liv.cost;
                    save.unlockedLiveries.push(id);
                    save.selectedLivery = id;
                    AutoRush.Audio.playCoin();
                    persist();
                    showGarage();
                } else {
                    AutoRush.Audio.playHit();
                }
            };
        });

        container.querySelectorAll('[data-upg]').forEach((btn) => {
            btn.onclick = () => {
                const key = btn.dataset.upg;
                const upg = AutoRush.Config.UPGRADES[key];
                const lvl = save.upgrades[key] || 0;
                const cost = Math.round(upg.baseCost * Math.pow(upg.costMult, lvl));
                if (lvl < upg.maxLevel && save.coins >= cost) {
                    save.coins -= cost;
                    save.upgrades[key] = lvl + 1;
                    AutoRush.Audio.playCoin();
                    persist();
                    showGarage();
                }
            };
        });
    }

    function showSettings() {
        container.style.display = 'block';
        const s = save.settings;
        container.innerHTML = `
          <div class="menu-screen">
            <div class="menu-header">
              <div class="brand-title"><h1>SETTINGS</h1><span>सेटिंग्स</span></div>
              <button class="btn btn-secondary" id="btn-back">← BACK</button>
            </div>
            <div class="menu-card" style="max-width:560px;">
              <div class="upgrade-list">
                <div class="upgrade-row">
                  <div class="upgrade-info"><div class="upgrade-name">Camera Angle</div></div>
                  <div class="chip-row" data-opt="camera">
                    ${Object.keys(AutoRush.Config.CAMERAS).map((c) => `<button class="chip ${s.camera === c ? 'active' : ''}" data-val="${c}">${c}</button>`).join('')}
                  </div>
                </div>
                <div class="upgrade-row">
                  <div class="upgrade-info"><div class="upgrade-name">Audio</div></div>
                  <button class="btn btn-secondary btn-sm" id="set-mute">${s.muted ? '🔇 Muted' : '🔊 Enabled'}</button>
                </div>
                <div class="upgrade-row">
                  <div class="upgrade-info"><div class="upgrade-name">On-Screen Touch Controls</div></div>
                  <button class="btn btn-secondary btn-sm" id="set-touch">${s.touchControls ? '✅ ON' : 'OFF'}</button>
                </div>
                <div class="upgrade-row">
                  <div class="upgrade-info"><div class="upgrade-name">Reset Progress</div></div>
                  <button class="btn btn-danger btn-sm" id="set-reset">Reset Save</button>
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('btn-back').onclick = () => { AutoRush.Audio.playClick(); showMain(); };
        document.getElementById('set-mute').onclick = () => {
            s.muted = !s.muted;
            AutoRush.Audio.setMuted(s.muted);
            persist();
            showSettings();
        };
        document.getElementById('set-touch').onclick = () => {
            s.touchControls = !s.touchControls;
            AutoRush.Controls.setTouchEnabled(s.touchControls);
            persist();
            showSettings();
        };
        document.getElementById('set-reset').onclick = () => {
            save = defaultSave();
            persist();
            AutoRush.Audio.playClick();
            showSettings();
        };
        container.querySelectorAll('.chip-row .chip').forEach((chip) => {
            chip.onclick = () => {
                s.camera = chip.dataset.val;
                AutoRush.Audio.playClick();
                persist();
                showSettings();
            };
        });
    }

    function showPause(callbacks) {
        container.style.display = 'block';
        container.innerHTML = `
          <div class="modal-backdrop">
            <div class="modal-box">
              <h2>PAUSED</h2>
              <div class="modal-actions" style="flex-direction:column;">
                <button class="btn btn-primary btn-lg" id="p-resume">▶ RESUME</button>
                <button class="btn btn-accent" id="p-restart">🔄 RESTART RACE</button>
                <button class="btn btn-secondary" id="p-cam">🎥 CYCLE CAMERA (${save.settings.camera})</button>
                <button class="btn btn-danger" id="p-exit">🏠 EXIT TO MENU</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('p-resume').onclick = callbacks.onResume;
        document.getElementById('p-restart').onclick = callbacks.onRestart;
        document.getElementById('p-cam').onclick = () => {
            callbacks.onCamera();
            showPause(callbacks);
        };
        document.getElementById('p-exit').onclick = callbacks.onExit;
    }

    function showResults(standings, rewardCoins, championshipState, callbacks) {
        container.style.display = 'block';
        const playerPos = standings.findIndex((r) => r.isPlayer) + 1;
        const headline = playerPos === 1 ? '🏆 1ST PLACE! WINNER!' : `🏁 FINISHED #${playerPos}`;

        container.innerHTML = `
          <div class="modal-backdrop">
            <div class="modal-box">
              <h2>${headline}</h2>
              <p style="color:var(--secondary);font-weight:700;font-size:1.2rem;">Earned +${rewardCoins} 🪙</p>
              <table class="results-table">
                <thead>
                  <tr><th>Pos</th><th>Driver</th><th>Time</th></tr>
                </thead>
                <tbody>
                  ${standings.map((r, i) => `
                    <tr class="${r.isPlayer ? 'is-player' : ''}">
                      <td>#${i + 1}</td>
                      <td>${r.name}</td>
                      <td>${r.finished ? AutoRush.HUD.formatTime(r.finishTime) : 'DNF'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              <div class="modal-actions">
                ${championshipState && championshipState.hasNext
                    ? `<button class="btn btn-gold btn-lg" id="r-next">NEXT CUP RACE →</button>`
                    : `<button class="btn btn-primary" id="r-again">🔄 RACE AGAIN</button>`}
                <button class="btn btn-secondary" id="r-menu">🏠 MAIN MENU</button>
              </div>
            </div>
          </div>
        `;
        const nextBtn = document.getElementById('r-next');
        if (nextBtn && callbacks.onNext) nextBtn.onclick = callbacks.onNext;
        const againBtn = document.getElementById('r-again');
        if (againBtn && callbacks.onRestart) againBtn.onclick = callbacks.onRestart;
        document.getElementById('r-menu').onclick = callbacks.onExit;
    }

    return {
        init,
        getSave,
        persist,
        addCoins,
        updateChallenge,
        hide,
        showMain,
        showTracks,
        showGarage,
        showSettings,
        showPause,
        showResults,
    };
})();
