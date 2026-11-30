// ============================================================================
// AUTO RUSH - Core Game Engine & Race Loop
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Game = (() => {
    let renderer = null;
    let scene = null;
    let camera = null;
    let lastTime = 0;
    let lastMenuRender = 0;

    let mode = 'menu'; // 'menu' | 'countdown' | 'racing' | 'paused' | 'results'
    let previewVehicle = null;
    let currentTrack = null;
    let player = null;
    let aiControllers = [];
    let allRacers = [];
    let projectiles = [];

    let raceState = {
        elapsed: 0,
        countdown: 3,
        lastCountdownInt: 4,
        totalLaps: 3,
        position: 1,
        isChampionship: false,
        champIndex: 0,
    };

    const cameraNames = Object.keys(AutoRush.Config.CAMERAS);

    function init(canvas) {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.5, 900);

        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        AutoRush.Menu.init();
        AutoRush.HUD.init();
        AutoRush.Controls.init({
            onPause: togglePause,
            onCamera: cycleCamera,
            onHorn: () => AutoRush.Audio.playHorn(),
        });

        AutoRush.Weather.apply(scene, 'Morning', 'Clear');
        AutoRush.Menu.showMain();

        lastTime = performance.now();
        requestAnimationFrame(loop);
    }

    function setMenuPreview(active, liveryId) {
        if (!active) {
            if (previewVehicle) {
                scene.remove(previewVehicle.mesh);
                previewVehicle = null;
            }
            return;
        }
        mode = 'menu';
        clearRaceEntities();
        if (!currentTrack) {
            currentTrack = AutoRush.Tracks.build(scene, 'gurugram', 'Clear');
        }
        const liv = AutoRush.Config.LIVERIES.find((l) => l.id === liveryId) || AutoRush.Config.LIVERIES[0];
        if (!previewVehicle) {
            previewVehicle = new AutoRush.Vehicle.Rickshaw({ id: 'preview', livery: liv });
            previewVehicle.position.set(0, 0, 0);
            previewVehicle.mesh.position.set(0, 0, 0);
            scene.add(previewVehicle.mesh);
        } else {
            previewVehicle.setLivery(liv);
        }
        camera.fov = 52;
        camera.updateProjectionMatrix();
    }

    function clearRaceEntities() {
        allRacers.forEach((r) => scene.remove(r.mesh));
        projectiles.forEach((p) => scene.remove(p.mesh));
        allRacers = [];
        aiControllers = [];
        projectiles = [];
        player = null;
        AutoRush.Particles.clear();
    }

    function startChampionship() {
        raceState.isChampionship = true;
        raceState.champIndex = 0;
        const firstTrack = AutoRush.Config.TRACKS[0].id;
        startRace({ isChampionship: true, trackId: firstTrack, champIndex: 0 });
    }

    function startRace(opts = {}) {
        const save = AutoRush.Menu.getSave();
        const trackId = opts.trackId || save.selectedTrack || 'gurugram';

        setMenuPreview(false);
        clearRaceEntities();

        AutoRush.Audio.init();
        AutoRush.Audio.startEngine();
        AutoRush.Menu.hide();
        if (AutoRush.Controls.isTouchCapable()) {
            AutoRush.Controls.setTouchEnabled(true);
            AutoRush.Controls.requestFullscreen();
        }
        AutoRush.Controls.showTouchUI(true);

        AutoRush.Weather.apply(scene, save.settings.timeOfDay, save.settings.weather);
        currentTrack = AutoRush.Tracks.build(scene, trackId, save.settings.weather);
        AutoRush.Particles.init(scene);

        const liv = AutoRush.Config.LIVERIES.find((l) => l.id === save.selectedLivery) || AutoRush.Config.LIVERIES[0];
        player = new AutoRush.Vehicle.Rickshaw({
            id: 'player',
            name: 'You (आप)',
            isPlayer: true,
            livery: liv,
            upgrades: save.upgrades,
        });

        aiControllers = AutoRush.AI.createOpponents(currentTrack, save.settings.difficulty);
        allRacers = [player, ...aiControllers.map((a) => a.vehicle)];

        // Place racers on starting grid
        const wps = currentTrack.waypoints;
        const startTangent = wps[1].clone().sub(wps[0]).normalize();
        const startHeading = Math.atan2(startTangent.x, startTangent.z);
        const right = new THREE.Vector3().crossVectors(startTangent, new THREE.Vector3(0, 1, 0)).normalize();

        allRacers.forEach((r, idx) => {
            const row = Math.floor(idx / 2);
            const col = idx % 2 === 0 ? -1 : 1;
            const pos = wps[0].clone()
                .addScaledVector(startTangent, -row * 5.5 - 2)
                .addScaledVector(right, col * 3.0);
            r.position.copy(pos);
            r.heading = startHeading;
            r.mesh.position.copy(pos);
            r.mesh.rotation.y = startHeading;
            scene.add(r.mesh);
        });

        raceState = {
            elapsed: 0,
            countdown: 3.2,
            lastCountdownInt: 4,
            totalLaps: save.settings.laps || 3,
            position: 1,
            isChampionship: !!opts.isChampionship,
            champIndex: opts.champIndex || 0,
            player,
            trackId,
        };

        mode = 'countdown';
        AutoRush.HUD.show(togglePause);
        AutoRush.HUD.showBanner(currentTrack.config.name, 2.2);
    }

    function togglePause() {
        if (mode === 'racing') {
            mode = 'paused';
            AutoRush.Audio.stopEngine();
            AutoRush.Controls.showTouchUI(false);
            AutoRush.Menu.showPause({
                onResume: () => {
                    mode = 'racing';
                    AutoRush.Audio.startEngine();
                    AutoRush.Menu.hide();
                    AutoRush.Controls.showTouchUI(true);
                },
                onRestart: () => startRace({ isChampionship: raceState.isChampionship, trackId: raceState.trackId, champIndex: raceState.champIndex }),
                onCamera: cycleCamera,
                onExit: exitToMenu,
            });
        } else if (mode === 'paused') {
            mode = 'racing';
            AutoRush.Audio.startEngine();
            AutoRush.Menu.hide();
            AutoRush.Controls.showTouchUI(true);
        }
    }

    function exitToMenu() {
        AutoRush.Audio.stopEngine();
        AutoRush.HUD.hide();
        clearRaceEntities();
        AutoRush.Menu.showMain();
    }

    function cycleCamera() {
        const save = AutoRush.Menu.getSave();
        const idx = cameraNames.indexOf(save.settings.camera);
        save.settings.camera = cameraNames[(idx + 1) % cameraNames.length];
        AutoRush.Menu.persist();
        if (mode === 'racing') {
            AutoRush.HUD.showBanner(`CAMERA: ${save.settings.camera.toUpperCase()}`, 1.2);
        }
    }

    function fireTurret(shooter) {
        if (shooter.turretCooldown > 0 || shooter.stunTimer > 0) return;
        shooter.turretCooldown = AutoRush.Config.PHYSICS.TURRET_COOLDOWN;

        const forward = shooter.getForwardVector();
        const origin = shooter.position.clone().add(new THREE.Vector3(0, 2.35, 0)).addScaledVector(forward, 1.0);
        const projMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 8, 8),
            new THREE.MeshBasicMaterial({ color: shooter.isPlayer ? 0x00e5ff : 0xff3355 })
        );
        projMesh.position.copy(origin);
        scene.add(projMesh);

        projectiles.push({
            mesh: projMesh,
            vel: forward.clone().multiplyScalar(95),
            owner: shooter,
            damage: shooter.turretDamage,
            life: AutoRush.Config.PHYSICS.TURRET_RANGE / 95,
        });

        if (shooter.isPlayer) AutoRush.Audio.playShoot();
    }

    function updateProjectiles(dt) {
        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i];
            p.life -= dt;
            p.mesh.position.addScaledVector(p.vel, dt);

            let hit = false;
            // Check hit against racers
            for (const r of allRacers) {
                if (r === p.owner) continue;
                const dist = r.position.distanceTo(p.mesh.position);
                if (dist < 2.2) {
                    r.takeDamage(p.damage);
                    if (r.isPlayer) AutoRush.HUD.flashDamage();
                    else AutoRush.Audio.playHit();
                    AutoRush.Particles.emitExplosion(p.mesh.position.clone(), 8);
                    hit = true;
                    break;
                }
            }

            // Check hit against destructible obstacles
            if (!hit && currentTrack) {
                for (const obs of currentTrack.obstacles) {
                    if (!obs.active) continue;
                    if (obs.position.distanceTo(p.mesh.position) < 1.8) {
                        obs.active = false;
                        obs.mesh.visible = false;
                        obs.respawnTimer = 8;
                        AutoRush.Particles.emitExplosion(obs.position.clone(), 10);
                        if (p.owner.isPlayer) onObstacleDestroyed();
                        hit = true;
                        break;
                    }
                }
            }

            if (hit || p.life <= 0) {
                scene.remove(p.mesh);
                p.mesh.geometry.dispose();
                p.mesh.material.dispose();
                projectiles.splice(i, 1);
            }
        }
    }

    function updateTrackInteractions(dt) {
        const wps = currentTrack.waypoints;
        const totalWps = wps.length;

        // Update progress & lap counting for every racer
        allRacers.forEach((r) => {
            const closest = currentTrack.getClosestPoint(r.position);
            const prevIdx = r.waypointIndex;
            r.waypointIndex = closest.index;

            // Detect lap crossing (wrapped from high index to low index)
            if (prevIdx > totalWps * 0.75 && closest.index < totalWps * 0.25) {
                r.lap += 1;
                if (r.isPlayer) {
                    if (r.lap <= raceState.totalLaps) {
                        AutoRush.Audio.playLap();
                        AutoRush.HUD.showBanner(`LAP ${r.lap}/${raceState.totalLaps}`, 1.8);
                    } else if (!r.finished) {
                        r.finished = true;
                        r.finishTime = raceState.elapsed;
                    }
                } else if (r.lap > raceState.totalLaps && !r.finished) {
                    r.finished = true;
                    r.finishTime = raceState.elapsed;
                }
            }

            r.totalProgress = (r.lap - 1) + (r.waypointIndex / totalWps);
        });

        // Speed Boost Pads
        if (currentTrack.boostPads) {
            for (const pad of currentTrack.boostPads) {
                for (const r of allRacers) {
                    if (r.boostCooldown > 0) continue;
                    if (pad.position.distanceTo(r.position) < 3.6) {
                        r.boostCooldown = 1.2;
                        r.nitroTimer = Math.max(r.nitroTimer, 1.8);
                        r.speed = Math.min(r.maxSpeed + AutoRush.Config.PHYSICS.NITRO_SPEED_BOOST, r.speed + 55);
                        r.nitro = Math.min(100, r.nitro + 25);
                        if (r.isPlayer) {
                            AutoRush.Audio.playNitro();
                            AutoRush.HUD.showBanner('⚡ SPEED BOOST!', 1.2);
                        }
                    }
                }
            }
        }
        allRacers.forEach((r) => {
            if (r.boostCooldown > 0) r.boostCooldown = Math.max(0, r.boostCooldown - dt);
        });

        // Player pickups & obstacle collisions
        for (const coin of currentTrack.pickups) {
            if (!coin.active) continue;
            if (coin.position.distanceTo(player.position) < 2.2) {
                coin.active = false;
                coin.mesh.visible = false;
                coin.respawnTimer = 10;
                player.coinsCollected += 25;
                AutoRush.Audio.playCoin();
            }
        }

        for (const obs of currentTrack.obstacles) {
            if (!obs.active) continue;
            if (obs.position.distanceTo(player.position) < 2.0) {
                obs.active = false;
                obs.mesh.visible = false;
                obs.respawnTimer = 8;
                player.speed *= 0.65;
                AutoRush.Particles.emitExplosion(obs.position.clone(), 8);
                AutoRush.Audio.playHit();
                onObstacleDestroyed();
            }
        }

        // Racer-to-racer bump
        for (let i = 0; i < allRacers.length; i++) {
            for (let j = i + 1; j < allRacers.length; j++) {
                const a = allRacers[i];
                const b = allRacers[j];
                const diff = b.position.clone().sub(a.position);
                const dist = diff.length();
                if (dist > 0.01 && dist < 2.2) {
                    const push = diff.normalize().multiplyScalar((2.2 - dist) * 0.5);
                    a.position.sub(push);
                    b.position.add(push);
                }
            }
        }

        // Compute standings
        const sorted = [...allRacers].sort((a, b) => {
            if (a.finished && b.finished) return a.finishTime - b.finishTime;
            if (a.finished) return -1;
            if (b.finished) return 1;
            return b.totalProgress - a.totalProgress;
        });
        raceState.position = sorted.indexOf(player) + 1;

        if (player.finished && mode === 'racing') {
            finishRace(sorted);
        }
    }

    function finishRace(standings) {
        mode = 'results';
        AutoRush.Audio.stopEngine();
        AutoRush.HUD.hide();
        AutoRush.Controls.showTouchUI(false);

        const pos = standings.indexOf(player) + 1;
        const posReward = pos === 1 ? 400 : pos === 2 ? 250 : pos === 3 ? 150 : 75;
        const totalReward = posReward + player.coinsCollected;

        const save = AutoRush.Menu.getSave();
        save.stats.races += 1;
        if (pos === 1) save.stats.wins += 1;
        AutoRush.Menu.addCoins(totalReward);

        if (pos === 1) AutoRush.Menu.updateChallenge('wins', 1, true);
        AutoRush.Menu.updateChallenge('distance', currentTrack.config.length * raceState.totalLaps, true);

        let champState = null;
        if (raceState.isChampionship) {
            const nextIdx = raceState.champIndex + 1;
            const hasNext = nextIdx < AutoRush.Config.TRACKS.length;
            if (!hasNext) {
                AutoRush.Menu.updateChallenge('cup', 1, true);
            }
            champState = { hasNext, nextIdx };
        }

        AutoRush.Menu.showResults(standings, totalReward, champState, {
            onNext: champState && champState.hasNext ? () => {
                const nextTrack = AutoRush.Config.TRACKS[champState.nextIdx].id;
                startRace({ isChampionship: true, trackId: nextTrack, champIndex: champState.nextIdx });
            } : null,
            onRestart: () => startRace({ isChampionship: raceState.isChampionship, trackId: raceState.trackId, champIndex: raceState.champIndex }),
            onExit: exitToMenu,
        });
    }

    function updateCamera(dt) {
        if (!player) return;
        const save = AutoRush.Menu.getSave();
        const preset = AutoRush.Config.CAMERAS[save.settings.camera] || AutoRush.Config.CAMERAS.Normal;

        const forward = player.getForwardVector();
        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

        const targetPos = player.position.clone()
            .addScaledVector(right, preset.offset[0])
            .add(new THREE.Vector3(0, preset.offset[1], 0))
            .addScaledVector(forward, preset.offset[2]);

        const lookPos = player.position.clone()
            .addScaledVector(right, preset.lookAt[0])
            .add(new THREE.Vector3(0, preset.lookAt[1], 0))
            .addScaledVector(forward, preset.lookAt[2]);

        camera.position.lerp(targetPos, Math.min(1, dt * 8));
        camera.lookAt(lookPos);

        const targetFov = 65 + (player.nitroTimer > 0 ? AutoRush.Config.PHYSICS.NITRO_FOV_BOOST : 0);
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
        camera.updateProjectionMatrix();
    }

    function loop(now) {
        requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (mode === 'menu') {
            if (now - lastMenuRender < 33) return;
            lastMenuRender = now;
            if (previewVehicle) {
                previewVehicle.mesh.rotation.y += 0.025;
                camera.position.set(3.5, 2.4, 4.8);
                camera.lookAt(0, 1.0, 0);
            }
            renderer.render(scene, camera);
            return;
        }

        if (mode === 'paused') {
            renderer.render(scene, camera);
            return;
        }

        if (mode === 'countdown') {
            raceState.countdown -= dt;
            const cInt = Math.ceil(raceState.countdown);
            if (cInt !== raceState.lastCountdownInt && cInt >= 1 && cInt <= 3) {
                raceState.lastCountdownInt = cInt;
                AutoRush.HUD.showCountdown(String(cInt));
                AutoRush.Audio.playCountdown(false);
            }
            if (raceState.countdown <= 0) {
                mode = 'racing';
                AutoRush.HUD.showCountdown('GO!');
                AutoRush.Audio.playCountdown(true);
                setTimeout(() => AutoRush.HUD.showCountdown(''), 700);
            }
            updateCamera(dt);
            AutoRush.Weather.update(dt, player ? player.position : null);
            renderer.render(scene, camera);
            return;
        }

        if (mode === 'racing') {
            raceState.elapsed += dt;
            const input = AutoRush.Controls.getInput();
            player.update(dt, input, currentTrack);
            if (input.fire) fireTurret(player);

            AutoRush.Audio.updateEngine(player.speed, player.nitroTimer > 0);
            aiControllers.forEach((ai) => ai.update(dt, currentTrack, player, fireTurret));

            updateProjectiles(dt);
            currentTrack.update(dt);
            updateTrackInteractions(dt);

            AutoRush.Particles.update(dt);
            AutoRush.Weather.update(dt, player.position);
            updateCamera(dt);
            AutoRush.HUD.update(dt, raceState, currentTrack, allRacers);
        }

        renderer.render(scene, camera);
    }

    // Challenge hooks
    function onDriftComplete(dist) {
        if (dist > 25) {
            AutoRush.HUD.showBanner(`DRIFT +${Math.round(dist)}m!`, 1.4);
        }
        AutoRush.Menu.updateChallenge('drift', dist, false);
    }

    function onNitroUsed() {
        AutoRush.Menu.updateChallenge('nitro', 1, true);
    }

    function onObstacleDestroyed() {
        AutoRush.Menu.updateChallenge('destroy', 1, true);
    }

    return {
        init,
        setMenuPreview,
        startRace,
        startChampionship,
        onDriftComplete,
        onNitroUsed,
        onObstacleDestroyed,
    };
})();
