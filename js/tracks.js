// ============================================================================
// AUTO RUSH - 3D Indian City Track Generator (Big Circuits, Textures & Boosts)
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Tracks = (() => {
    let currentGroup = null;
    const textureCache = {};

    const TRACK_CONTROL_POINTS = {
        // Big Gurugram - Cyber City & NH-48 / IFFCO Chowk sweeping circuit
        gurugram: [
            [0, 0, 0], [0, 0, 220], [95, 0, 390], [270, 0, 440],
            [430, 0, 340], [470, 0, 140], [340, 0, 10], [220, 0, -40],
            [290, 0, -210], [210, 0, -370], [10, 0, -410], [-170, 0, -310],
            [-210, 0, -140], [-95, 0, -60],
        ],
        delhi: [
            [0, 0, 0], [0, 0, 170], [90, 0, 280], [230, 0, 260],
            [300, 0, 145], [240, 0, 20], [135, 0, -45], [150, 0, -180],
            [45, 0, -270], [-85, 0, -225], [-115, 0, -100], [-40, 0, -30],
        ],
        mumbai: [
            [0, 0, 0], [20, 0, 150], [125, 0, 245], [250, 0, 205],
            [285, 0, 80], [210, 0, -25], [120, 0, -85], [95, 0, -210],
            [-25, 0, -245], [-115, 0, -150], [-85, 0, -45],
        ],
        bengaluru: [
            [0, 0, 0], [0, 0, 130], [90, 0, 205], [200, 0, 175],
            [240, 0, 65], [170, 0, -30], [200, 0, -140], [115, 0, -220],
            [-20, 0, -195], [-75, 0, -95],
        ],
        manali: [
            [0, 0, 0], [0, 0, 165], [115, 0, 275], [260, 0, 275],
            [325, 0, 155], [245, 0, 35], [135, 0, -20], [165, 0, -165],
            [65, 0, -280], [-85, 0, -240], [-125, 0, -115], [-50, 0, -25],
        ],
    };

    function getBuildingTexture(style) {
        if (textureCache[style]) return textureCache[style];

        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        if (style === 'glass_blue' || style === 'glass_teal') {
            const base = style === 'glass_blue' ? '#13294b' : '#0f3842';
            const glow = style === 'glass_blue' ? '#5cd6ff' : '#ffd166';
            ctx.fillStyle = base;
            ctx.fillRect(0, 0, 256, 512);

            // Curtain wall window grid
            const cols = 8;
            const rows = 20;
            const padX = 6;
            const padY = 5;
            const w = (256 - padX * (cols + 1)) / cols;
            const h = (512 - padY * (rows + 1)) / rows;

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const x = padX + c * (w + padX);
                    const y = padY + r * (h + padY);
                    const lit = ((r * 7 + c * 13) % 5) !== 0;
                    ctx.fillStyle = lit
                        ? ((r + c) % 4 === 0 ? glow : '#2c6e91')
                        : '#0b1829';
                    ctx.fillRect(x, y, w, h);
                }
            }
            // Horizontal floor bands
            ctx.fillStyle = 'rgba(200, 230, 255, 0.22)';
            for (let r = 0; r < rows; r += 4) {
                ctx.fillRect(0, r * (h + padY), 256, 3);
            }
        } else {
            // Modern concrete/corporate facade
            ctx.fillStyle = '#393e46';
            ctx.fillRect(0, 0, 256, 512);
            for (let r = 0; r < 16; r++) {
                for (let c = 0; c < 6; c++) {
                    const x = 10 + c * 40;
                    const y = 10 + r * 31;
                    ctx.fillStyle = ((r + c) % 3 === 0) ? '#ffe082' : '#222831';
                    ctx.fillRect(x, y, 28, 18);
                }
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        textureCache[style] = tex;
        return tex;
    }

    function getBoostPadTexture() {
        if (textureCache.boostPad) return textureCache.boostPad;
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#071c2c';
        ctx.fillRect(0, 0, 128, 256);

        // Glowing border
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, 120, 248);

        // 3 bright chevrons pointing forward
        [185, 125, 65].forEach((cy, idx) => {
            ctx.strokeStyle = idx === 0 ? '#ffd700' : '#00e5ff';
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(24, cy + 28);
            ctx.lineTo(64, cy - 12);
            ctx.lineTo(104, cy + 28);
            ctx.stroke();
        });

        const tex = new THREE.CanvasTexture(canvas);
        textureCache.boostPad = tex;
        return tex;
    }

    function getSignboardTexture(title, subtitle) {
        const key = `sign_${title}`;
        if (textureCache[key]) return textureCache[key];

        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#0b5d34'; // Indian NH highway green
        ctx.fillRect(0, 0, 512, 128);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, 500, 116);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, 256, 56);

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(subtitle, 256, 98);

        const tex = new THREE.CanvasTexture(canvas);
        textureCache[key] = tex;
        return tex;
    }

    function build(scene, trackId = 'gurugram', weatherKey = 'Clear') {
        if (currentGroup) {
            scene.remove(currentGroup);
            currentGroup = null;
        }

        const trackCfg = AutoRush.Config.TRACKS.find((t) => t.id === trackId) || AutoRush.Config.TRACKS[0];
        const ptsRaw = TRACK_CONTROL_POINTS[trackId] || TRACK_CONTROL_POINTS.gurugram;
        const pts = ptsRaw.map(([x, y, z]) => new THREE.Vector3(x, y, z));
        const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);

        const group = new THREE.Group();
        const roadWidth = trackId === 'gurugram' ? 22 : 18;
        const segments = trackId === 'gurugram' ? 320 : 220;
        const waypoints = [];

        for (let i = 0; i < segments; i++) {
            waypoints.push(curve.getPointAt(i / segments));
        }

        // Ground plane (expanded to fit big circuits)
        const groundColor = trackId === 'manali' ? 0xdde8f0 : trackId === 'bengaluru' ? 0x264d2b : 0x222630;
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(2400, 2400),
            new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.95 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.08;
        ground.receiveShadow = true;
        group.add(ground);

        // Mumbai ocean strip
        if (trackId === 'mumbai') {
            const ocean = new THREE.Mesh(
                new THREE.PlaneGeometry(1800, 600),
                new THREE.MeshStandardMaterial({ color: 0x0e4d78, roughness: 0.2, metalness: 0.3 })
            );
            ocean.rotation.x = -Math.PI / 2;
            ocean.position.set(360, -0.04, 0);
            ocean.rotation.z = Math.PI / 2;
            group.add(ocean);
        }

        // Road ribbon geometry
        const roadVerts = [];
        const roadIndices = [];
        const kerbVerts = [];
        const kerbIndices = [];
        const isWet = weatherKey === 'Rain';

        for (let i = 0; i <= segments; i++) {
            const t = (i % segments) / segments;
            const p = curve.getPointAt(t);
            const tan = curve.getTangentAt(t).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();

            const halfW = roadWidth / 2;
            const kerbW = halfW + 1.2;

            const l = p.clone().addScaledVector(right, -halfW);
            const r = p.clone().addScaledVector(right, halfW);
            roadVerts.push(l.x, 0.02, l.z, r.x, 0.02, r.z);

            const kl = p.clone().addScaledVector(right, -kerbW);
            const kr = p.clone().addScaledVector(right, kerbW);
            kerbVerts.push(kl.x, 0.01, kl.z, kr.x, 0.01, kr.z);

            if (i < segments) {
                const idx = i * 2;
                roadIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
                kerbIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
            }
        }

        const roadGeo = new THREE.BufferGeometry();
        roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
        roadGeo.setIndex(roadIndices);
        roadGeo.computeVertexNormals();

        const roadMat = new THREE.MeshStandardMaterial({
            color: 0x262830,
            roughness: isWet ? 0.18 : 0.82,
            metalness: isWet ? 0.35 : 0.05,
            side: THREE.DoubleSide,
        });
        const roadMesh = new THREE.Mesh(roadGeo, roadMat);
        roadMesh.receiveShadow = true;
        group.add(roadMesh);

        const kerbGeo = new THREE.BufferGeometry();
        kerbGeo.setAttribute('position', new THREE.Float32BufferAttribute(kerbVerts, 3));
        kerbGeo.setIndex(kerbIndices);
        kerbGeo.computeVertexNormals();
        const kerbMesh = new THREE.Mesh(
            kerbGeo,
            new THREE.MeshStandardMaterial({ color: trackCfg.color, roughness: 0.7, side: THREE.DoubleSide })
        );
        group.add(kerbMesh);

        // Dashed center line
        const dashMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        for (let i = 0; i < segments; i += 3) {
            const p = waypoints[i];
            const next = waypoints[(i + 1) % segments];
            const angle = Math.atan2(next.x - p.x, next.z - p.z);
            const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 3.0), dashMat);
            dash.rotation.x = -Math.PI / 2;
            dash.rotation.z = -angle;
            dash.position.set(p.x, 0.04, p.z);
            group.add(dash);
        }

        // Start/Finish Archway
        const startPos = waypoints[0];
        const startTan = curve.getTangentAt(0).normalize();
        const startAngle = Math.atan2(startTan.x, startTan.z);
        const arch = new THREE.Group();
        arch.position.copy(startPos);
        arch.rotation.y = startAngle;

        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xff6b00, roughness: 0.4 });
        const bannerMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0x332200 });
        const pL = new THREE.Mesh(new THREE.BoxGeometry(1.3, 8.5, 1.3), pillarMat);
        pL.position.set(-roadWidth / 2 - 0.6, 4.25, 0);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(1.3, 8.5, 1.3), pillarMat);
        pR.position.set(roadWidth / 2 + 0.6, 4.25, 0);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 2.6, 1.8, 1.4), bannerMat);
        topBar.position.set(0, 8.5, 0);
        arch.add(pL, pR, topBar);
        group.add(arch);

        // Scenery & City Landmarks (textured buildings + Gurugram Rapid Metro & highway gantries)
        _buildScenery(group, trackId, waypoints, roadWidth);

        // Speed Boost Pads
        const boostPads = [];
        const boostMat = new THREE.MeshBasicMaterial({
            map: getBoostPadTexture(),
            transparent: true,
            opacity: 0.95,
        });
        const boostStep = Math.floor(segments / 7);
        for (let i = boostStep; i < segments - 12; i += boostStep) {
            const p = waypoints[i];
            const next = waypoints[(i + 1) % segments];
            const tan = next.clone().sub(p).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
            const angle = Math.atan2(tan.x, tan.z);

            const laneShift = ((i / boostStep) % 2 === 0 ? 1 : -1) * (roadWidth * 0.2);
            const padPos = p.clone().addScaledVector(right, laneShift);

            const padMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8.5), boostMat);
            padMesh.rotation.x = -Math.PI / 2;
            padMesh.rotation.z = -angle;
            padMesh.position.set(padPos.x, 0.055, padPos.z);
            group.add(padMesh);

            boostPads.push({
                mesh: padMesh,
                position: padPos,
            });
        }

        // Destructible Obstacles & Collectible Coins
        const obstacles = [];
        const pickups = [];
        const coneMat = new THREE.MeshStandardMaterial({ color: 0xff5500, roughness: 0.4 });
        const coinMat = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            emissive: 0xaa7700,
            metalness: 0.7,
            roughness: 0.2,
        });

        for (let i = 16; i < segments - 10; i += 14) {
            const p = waypoints[i];
            const next = waypoints[(i + 1) % segments];
            const tan = next.clone().sub(p).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();

            const sideOffset = ((i / 14) % 2 === 0 ? 1 : -1) * (3.0 + Math.random() * 4.0);
            const obsPos = p.clone().addScaledVector(right, sideOffset);
            const obsMesh = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.5, 8), coneMat);
            obsMesh.position.set(obsPos.x, 0.75, obsPos.z);
            obsMesh.castShadow = true;
            group.add(obsMesh);
            obstacles.push({
                mesh: obsMesh,
                position: obsPos,
                active: true,
                respawnTimer: 0,
            });

            const coinPos = p.clone().addScaledVector(right, -sideOffset * 0.8);
            const coinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 14), coinMat);
            coinMesh.rotation.x = Math.PI / 2;
            coinMesh.position.set(coinPos.x, 1.1, coinPos.z);
            group.add(coinMesh);
            pickups.push({
                mesh: coinMesh,
                position: coinPos,
                active: true,
                respawnTimer: 0,
            });
        }

        scene.add(group);
        currentGroup = group;

        function getClosestPoint(pos) {
            let bestIdx = 0;
            let bestDistSq = Infinity;
            for (let i = 0; i < waypoints.length; i++) {
                const dx = pos.x - waypoints[i].x;
                const dz = pos.z - waypoints[i].z;
                const d2 = dx * dx + dz * dz;
                if (d2 < bestDistSq) {
                    bestDistSq = d2;
                    bestIdx = i;
                }
            }
            return {
                index: bestIdx,
                point: waypoints[bestIdx],
                distSq: bestDistSq,
            };
        }

        function update(dt) {
            for (const c of pickups) {
                if (c.active) {
                    c.mesh.rotation.z += dt * 3;
                } else {
                    c.respawnTimer -= dt;
                    if (c.respawnTimer <= 0) {
                        c.active = true;
                        c.mesh.visible = true;
                    }
                }
            }
            for (const o of obstacles) {
                if (!o.active) {
                    o.respawnTimer -= dt;
                    if (o.respawnTimer <= 0) {
                        o.active = true;
                        o.mesh.visible = true;
                    }
                }
            }
        }

        return {
            id: trackId,
            config: trackCfg,
            curve,
            waypoints,
            roadWidth,
            boostPads,
            obstacles,
            pickups,
            group,
            getClosestPoint,
            update,
        };
    }

    function _buildScenery(group, trackId, waypoints, roadWidth) {
        const glassBlueMat = new THREE.MeshStandardMaterial({
            map: getBuildingTexture('glass_blue'),
            roughness: 0.25,
            metalness: 0.55,
        });
        const glassTealMat = new THREE.MeshStandardMaterial({
            map: getBuildingTexture('glass_teal'),
            roughness: 0.25,
            metalness: 0.55,
        });
        const concreteMat = new THREE.MeshStandardMaterial({
            map: getBuildingTexture('concrete'),
            roughness: 0.75,
        });
        const buildingMats = [glassBlueMat, glassTealMat, concreteMat];

        const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
        const treeLeafMat = new THREE.MeshStandardMaterial({ color: trackId === 'manali' ? 0xd8eef5 : 0x2d7a3a });
        const metroConcreteMat = new THREE.MeshStandardMaterial({ color: 0x7a828c, roughness: 0.85 });

        const step = trackId === 'gurugram' ? 5 : 6;

        for (let i = 0; i < waypoints.length; i += step) {
            const p = waypoints[i];
            const next = waypoints[(i + 1) % waypoints.length];
            const tan = next.clone().sub(p).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
            const roadAngle = Math.atan2(tan.x, tan.z);

            [-1, 1].forEach((side) => {
                const dist = roadWidth * 0.5 + 13 + (i % 3) * 6;
                const pos = p.clone().addScaledVector(right, side * dist);

                if (trackId === 'manali' && i > 60 && i < 120) {
                    if (side === 1) {
                        const tunnelArch = new THREE.Mesh(
                            new THREE.TorusGeometry(roadWidth * 0.72, 1.4, 8, 18, Math.PI),
                            new THREE.MeshStandardMaterial({ color: 0x555b66, roughness: 0.8 })
                        );
                        tunnelArch.position.set(p.x, 0, p.z);
                        tunnelArch.rotation.y = roadAngle;
                        group.add(tunnelArch);
                    }
                } else if (trackId === 'bengaluru' || (trackId === 'manali' && i % 12 === 0)) {
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 4, 6), treeTrunkMat);
                    trunk.position.set(pos.x, 2, pos.z);
                    const crown = new THREE.Mesh(new THREE.ConeGeometry(3.2, 6.5, 7), treeLeafMat);
                    crown.position.set(pos.x, 6.5, pos.z);
                    group.add(trunk, crown);
                } else {
                    const isGurugram = trackId === 'gurugram';
                    const h = isGurugram ? (22 + ((i * 11 + (side > 0 ? 9 : 3)) % 42)) : (12 + ((i * 7) % 24));
                    const w = isGurugram ? (10 + (i % 6)) : (6 + (i % 5));
                    const d = isGurugram ? (10 + ((i * 3) % 6)) : w;
                    const matIdx = isGurugram ? ((i + (side > 0 ? 1 : 0)) % 2) : ((i + (side > 0 ? 1 : 0)) % 3);

                    const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMats[matIdx]);
                    bldg.position.set(pos.x, h / 2, pos.z);
                    bldg.rotation.y = roadAngle;
                    bldg.castShadow = true;
                    group.add(bldg);
                }
            });

            // Gurugram-specific landmarks: Rapid Metro viaduct & NH-48 / IFFCO Chowk gantries
            if (trackId === 'gurugram') {
                // Rapid Metro elevated pillars along the first half of the circuit
                if (i >= 10 && i <= 150 && i % 10 === 0) {
                    const metroPos = p.clone().addScaledVector(right, -(roadWidth * 0.5 + 5));
                    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 10, 8), metroConcreteMat);
                    pillar.position.set(metroPos.x, 5, metroPos.z);
                    const cap = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.1, 2.2), metroConcreteMat);
                    cap.position.set(metroPos.x, 10, metroPos.z);
                    cap.rotation.y = roadAngle;
                    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.0, 26), metroConcreteMat);
                    deck.position.set(metroPos.x, 11, metroPos.z);
                    deck.rotation.y = roadAngle;
                    group.add(pillar, cap, deck);
                }

                // Overhead highway sign gantries at Cyber City & IFFCO Chowk
                if (i === 40 || i === 180) {
                    const title = i === 40 ? 'DLF CYBER CITY  ▲' : 'IFFCO CHOWK • NH-48';
                    const sub = i === 40 ? 'CYBERHUB  |  RAPID METRO' : 'DELHI 22 KM  •  JAIPUR 230 KM';
                    const gantry = new THREE.Group();
                    gantry.position.copy(p);
                    gantry.rotation.y = roadAngle;

                    const gL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 9, 8), metroConcreteMat);
                    gL.position.set(-roadWidth / 2 - 1, 4.5, 0);
                    const gR = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 9, 8), metroConcreteMat);
                    gR.position.set(roadWidth / 2 + 1, 4.5, 0);
                    const signBoard = new THREE.Mesh(
                        new THREE.BoxGeometry(roadWidth + 2, 3.2, 0.5),
                        new THREE.MeshBasicMaterial({ map: getSignboardTexture(title, sub) })
                    );
                    signBoard.position.set(0, 8.5, 0);
                    gantry.add(gL, gR, signBoard);
                    group.add(gantry);
                }
            }
        }

        // Iconic landmark for Delhi (India Gate style monument)
        if (trackId === 'delhi') {
            const gate = new THREE.Group();
            const sandstone = new THREE.MeshStandardMaterial({ color: 0xd49b6a, roughness: 0.7 });
            const legL = new THREE.Mesh(new THREE.BoxGeometry(3, 14, 4), sandstone);
            legL.position.set(-4.5, 7, 0);
            const legR = new THREE.Mesh(new THREE.BoxGeometry(3, 14, 4), sandstone);
            legR.position.set(4.5, 7, 0);
            const top = new THREE.Mesh(new THREE.BoxGeometry(13, 4, 4.5), sandstone);
            top.position.set(0, 15, 0);
            gate.add(legL, legR, top);
            gate.position.set(95, 0, 185);
            group.add(gate);
        }
    }

    return { build };
})();
