// ============================================================================
// AUTO RUSH - 3D Indian City Track Generator (Fine-Tuned Maps & Landmarks)
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Tracks = (() => {
    let currentGroup = null;
    const textureCache = {};

    const TRACK_CONTROL_POINTS = {
        // Gurugram - Cyber City & NH-48 / IFFCO Chowk sweeping circuit
        gurugram: [
            [0, 0, 0], [0, 0, 220], [95, 0, 390], [270, 0, 440],
            [430, 0, 340], [470, 0, 140], [340, 0, 10], [220, 0, -40],
            [290, 0, -210], [210, 0, -370], [10, 0, -410], [-170, 0, -310],
            [-210, 0, -140], [-95, 0, -60],
        ],
        // Delhi - Kartavya Path, India Gate & Red Fort
        delhi: [
            [0, 0, 0], [0, 0, 190], [95, 0, 310], [250, 0, 290],
            [325, 0, 160], [260, 0, 20], [145, 0, -50], [160, 0, -200],
            [50, 0, -300], [-95, 0, -245], [-125, 0, -110], [-45, 0, -35],
        ],
        // Mumbai - Marine Drive Coastal Promenade
        mumbai: [
            [0, 0, 0], [20, 0, 175], [135, 0, 285], [275, 0, 235],
            [315, 0, 95], [230, 0, -25], [130, 0, -95], [105, 0, -235],
            [-30, 0, -275], [-125, 0, -170], [-95, 0, -50],
        ],
        // Bengaluru - Indiranagar 100ft Road & Namma Metro
        bengaluru: [
            [0, 0, 0], [0, 0, 155], [100, 0, 235], [225, 0, 200],
            [265, 0, 75], [190, 0, -35], [220, 0, -160], [125, 0, -245],
            [-25, 0, -215], [-85, 0, -105],
        ],
        // Manali - Mountain Hairpins & Atal Tunnel
        manali: [
            [0, 0, 0], [0, 0, 185], [125, 0, 310], [290, 0, 310],
            [360, 0, 175], [270, 0, 40], [150, 0, -25], [185, 0, -185],
            [75, 0, -310], [-95, 0, -265], [-140, 0, -125], [-55, 0, -30],
        ],
    };

    function getRoadTexture() {
        if (textureCache.road) return textureCache.road;
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#252830';
        ctx.fillRect(0, 0, 256, 256);

        // Subtle asphalt grain
        for (let i = 0; i < 1800; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const shade = 30 + Math.floor(Math.random() * 26);
            ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
            ctx.fillRect(x, y, 2, 2);
        }

        // Crisp white edge lines
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(8, 0, 6, 256);
        ctx.fillRect(242, 0, 6, 256);

        // Subtle lane dashes
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(72, 20, 4, 96);
        ctx.fillRect(72, 148, 4, 96);
        ctx.fillRect(180, 20, 4, 96);
        ctx.fillRect(180, 148, 4, 96);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = 4;
        textureCache.road = tex;
        return tex;
    }

    function getKerbTexture(accentHex) {
        const key = `kerb_${accentHex}`;
        if (textureCache[key]) return textureCache[key];

        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        const hexStr = '#' + accentHex.toString(16).padStart(6, '0');
        ctx.fillStyle = hexStr;
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = '#f2f2f2';
        ctx.fillRect(0, 64, 64, 64);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        textureCache[key] = tex;
        return tex;
    }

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
            ctx.fillStyle = 'rgba(200, 230, 255, 0.22)';
            for (let r = 0; r < rows; r += 4) {
                ctx.fillRect(0, r * (h + padY), 256, 3);
            }
        } else if (style === 'sandstone') {
            ctx.fillStyle = '#a85a32';
            ctx.fillRect(0, 0, 256, 512);
            for (let r = 0; r < 14; r++) {
                for (let c = 0; c < 5; c++) {
                    ctx.fillStyle = ((r + c) % 3 === 0) ? '#d49b6a' : '#7a3d20';
                    ctx.fillRect(10 + c * 48, 12 + r * 35, 36, 22);
                }
            }
        } else if (style === 'art_deco') {
            ctx.fillStyle = '#d8cbb8';
            ctx.fillRect(0, 0, 256, 512);
            for (let r = 0; r < 16; r++) {
                for (let c = 0; c < 6; c++) {
                    ctx.fillStyle = ((r + c) % 4 === 0) ? '#ffe082' : '#4a5568';
                    ctx.fillRect(12 + c * 39, 10 + r * 31, 24, 18);
                }
            }
        } else {
            ctx.fillStyle = '#393e46';
            ctx.fillRect(0, 0, 256, 512);
            for (let r = 0; r < 16; r++) {
                for (let c = 0; c < 6; c++) {
                    ctx.fillStyle = ((r + c) % 3 === 0) ? '#ffe082' : '#222831';
                    ctx.fillRect(10 + c * 40, 10 + r * 31, 28, 18);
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

        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, 120, 248);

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

    function getSignboardTexture(title, subtitle, bgColor = '#0b5d34') {
        const key = `sign_${title}_${bgColor}`;
        if (textureCache[key]) return textureCache[key];

        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 512, 128);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, 500, 116);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, 256, 56);

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 22px sans-serif';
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
        const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);

        const group = new THREE.Group();
        const roadWidth = trackId === 'gurugram' ? 22 : 20;
        const segments = trackId === 'gurugram' ? 320 : 260;
        const waypoints = [];

        for (let i = 0; i < segments; i++) {
            waypoints.push(curve.getPointAt(i / segments));
        }

        // Ground plane
        const groundColor = trackId === 'manali' ? 0xdde8f0 : trackId === 'bengaluru' ? 0x244a28 : 0x20242e;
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
                new THREE.PlaneGeometry(1800, 650),
                new THREE.MeshStandardMaterial({ color: 0x0e4d78, roughness: 0.18, metalness: 0.35 })
            );
            ocean.rotation.x = -Math.PI / 2;
            ocean.position.set(420, -0.04, 0);
            ocean.rotation.z = Math.PI / 2;
            group.add(ocean);
        }

        // Road & Kerb ribbon geometry with UVs
        const roadVerts = [];
        const roadUvs = [];
        const roadIndices = [];
        const kerbVerts = [];
        const kerbUvs = [];
        const kerbIndices = [];
        const isWet = weatherKey === 'Rain';

        for (let i = 0; i <= segments; i++) {
            const t = (i % segments) / segments;
            const p = curve.getPointAt(t);
            const tan = curve.getTangentAt(t).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();

            const halfW = roadWidth / 2;
            const kerbW = halfW + 1.3;
            const vCoord = i * 0.65;

            const l = p.clone().addScaledVector(right, -halfW);
            const r = p.clone().addScaledVector(right, halfW);
            roadVerts.push(l.x, 0.02, l.z, r.x, 0.02, r.z);
            roadUvs.push(0, vCoord, 1, vCoord);

            const kl = p.clone().addScaledVector(right, -kerbW);
            const kr = p.clone().addScaledVector(right, kerbW);
            kerbVerts.push(kl.x, 0.01, kl.z, kr.x, 0.01, kr.z);
            kerbUvs.push(0, i * 0.5, 1, i * 0.5);

            if (i < segments) {
                const idx = i * 2;
                roadIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
                kerbIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
            }
        }

        const roadGeo = new THREE.BufferGeometry();
        roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
        roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
        roadGeo.setIndex(roadIndices);
        roadGeo.computeVertexNormals();

        const roadMat = new THREE.MeshStandardMaterial({
            map: getRoadTexture(),
            roughness: isWet ? 0.16 : 0.8,
            metalness: isWet ? 0.35 : 0.05,
            side: THREE.DoubleSide,
        });
        const roadMesh = new THREE.Mesh(roadGeo, roadMat);
        roadMesh.receiveShadow = true;
        group.add(roadMesh);

        const kerbGeo = new THREE.BufferGeometry();
        kerbGeo.setAttribute('position', new THREE.Float32BufferAttribute(kerbVerts, 3));
        kerbGeo.setAttribute('uv', new THREE.Float32BufferAttribute(kerbUvs, 2));
        kerbGeo.setIndex(kerbIndices);
        kerbGeo.computeVertexNormals();
        const kerbMesh = new THREE.Mesh(
            kerbGeo,
            new THREE.MeshStandardMaterial({
                map: getKerbTexture(trackCfg.color),
                roughness: 0.7,
                side: THREE.DoubleSide,
            })
        );
        group.add(kerbMesh);

        // Dashed yellow center line
        const dashMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        for (let i = 0; i < segments; i += 3) {
            const p = waypoints[i];
            const next = waypoints[(i + 1) % segments];
            const angle = Math.atan2(next.x - p.x, next.z - p.z);
            const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.0), dashMat);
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

        // Scenery & City Landmarks
        _buildScenery(group, trackId, waypoints, roadWidth);

        // Speed Boost Pads (placed at clean intervals along the track)
        const boostPads = [];
        const boostMat = new THREE.MeshBasicMaterial({
            map: getBoostPadTexture(),
            transparent: true,
            opacity: 0.95,
        });
        const boostStep = Math.floor(segments / 7);
        const boostIndices = new Set();
        for (let i = boostStep; i < segments - 12; i += boostStep) {
            boostIndices.add(i);
            const p = waypoints[i];
            const next = waypoints[(i + 1) % segments];
            const tan = next.clone().sub(p).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
            const angle = Math.atan2(tan.x, tan.z);

            const laneShift = ((i / boostStep) % 2 === 0 ? 1 : -1) * (roadWidth * 0.18);
            const padPos = p.clone().addScaledVector(right, laneShift);

            const padMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 8.8), boostMat);
            padMesh.rotation.x = -Math.PI / 2;
            padMesh.rotation.z = -angle;
            padMesh.position.set(padPos.x, 0.055, padPos.z);
            group.add(padMesh);

            boostPads.push({ mesh: padMesh, position: padPos });
        }

        // Destructible Obstacles & Collectible Coins (skipping near boost pads)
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
            if ([...boostIndices].some((bi) => Math.abs(bi - i) < 4)) continue;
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

    function _addGantry(group, pos, roadAngle, roadWidth, title, sub, bgColor) {
        const metroConcreteMat = new THREE.MeshStandardMaterial({ color: 0x7a828c, roughness: 0.85 });
        const gantry = new THREE.Group();
        gantry.position.copy(pos);
        gantry.rotation.y = roadAngle;

        const gL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 9, 8), metroConcreteMat);
        gL.position.set(-roadWidth / 2 - 1, 4.5, 0);
        const gR = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 9, 8), metroConcreteMat);
        gR.position.set(roadWidth / 2 + 1, 4.5, 0);
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(roadWidth + 2, 3.2, 0.5),
            new THREE.MeshBasicMaterial({ map: getSignboardTexture(title, sub, bgColor) })
        );
        signBoard.position.set(0, 8.5, 0);
        gantry.add(gL, gR, signBoard);
        group.add(gantry);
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
        const sandstoneMat = new THREE.MeshStandardMaterial({
            map: getBuildingTexture('sandstone'),
            roughness: 0.8,
        });
        const artDecoMat = new THREE.MeshStandardMaterial({
            map: getBuildingTexture('art_deco'),
            roughness: 0.65,
        });

        const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
        const treeLeafMat = new THREE.MeshStandardMaterial({ color: trackId === 'manali' ? 0xd8eef5 : 0x2d7a3a });
        const metroConcreteMat = new THREE.MeshStandardMaterial({ color: 0x7a828c, roughness: 0.85 });
        const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x444b54, metalness: 0.6 });
        const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });

        const step = trackId === 'gurugram' ? 5 : 6;

        for (let i = 0; i < waypoints.length; i += step) {
            const p = waypoints[i];
            const next = waypoints[(i + 1) % waypoints.length];
            const tan = next.clone().sub(p).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
            const roadAngle = Math.atan2(tan.x, tan.z);

            // Streetlights every 2 steps (especially iconic for Mumbai Queen's Necklace & Gurugram Night)
            if (i % (step * 2) === 0) {
                const lampPos = p.clone().addScaledVector(right, roadWidth * 0.5 + 2.2);
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.5, 6), lampPoleMat);
                pole.position.set(lampPos.x, 3.25, lampPos.z);
                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), lampBulbMat);
                bulb.position.set(lampPos.x, 6.6, lampPos.z);
                group.add(pole, bulb);
            }

            [-1, 1].forEach((side) => {
                const dist = roadWidth * 0.5 + 13 + (i % 3) * 6;
                const pos = p.clone().addScaledVector(right, side * dist);

                if (trackId === 'manali' && i > 70 && i < 145) {
                    if (side === 1) {
                        const tunnelArch = new THREE.Mesh(
                            new THREE.TorusGeometry(roadWidth * 0.72, 1.4, 8, 18, Math.PI),
                            new THREE.MeshStandardMaterial({ color: 0x555b66, roughness: 0.8 })
                        );
                        tunnelArch.position.set(p.x, 0, p.z);
                        tunnelArch.rotation.y = roadAngle;
                        group.add(tunnelArch);
                    }
                } else if (trackId === 'manali' && i % 12 === 0) {
                    // Snowy mountain peaks
                    const peakH = 28 + (i % 24);
                    const peak = new THREE.Mesh(
                        new THREE.ConeGeometry(16, peakH, 6),
                        new THREE.MeshStandardMaterial({ color: 0x6c7a89, roughness: 0.9 })
                    );
                    peak.position.set(pos.x + side * 12, peakH / 2, pos.z);
                    const cap = new THREE.Mesh(
                        new THREE.ConeGeometry(6.5, peakH * 0.36, 6),
                        new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.6 })
                    );
                    cap.position.set(pos.x + side * 12, peakH * 0.82, pos.z);
                    group.add(peak, cap);
                } else if (trackId === 'bengaluru' && i % 12 === 0) {
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 4.5, 6), treeTrunkMat);
                    trunk.position.set(pos.x, 2.25, pos.z);
                    const crown = new THREE.Mesh(new THREE.ConeGeometry(3.8, 7.5, 7), treeLeafMat);
                    crown.position.set(pos.x, 7.2, pos.z);
                    group.add(trunk, crown);
                } else if (trackId === 'mumbai' && side === 1 && i < 140) {
                    // Keep ocean view open on Marine Drive's coastal side
                } else {
                    const isGurugram = trackId === 'gurugram';
                    const h = isGurugram ? (22 + ((i * 11 + (side > 0 ? 9 : 3)) % 42)) : (14 + ((i * 7) % 26));
                    const w = isGurugram ? (10 + (i % 6)) : (7 + (i % 5));
                    const d = isGurugram ? (10 + ((i * 3) % 6)) : w;

                    let mat = concreteMat;
                    if (isGurugram) mat = (i + (side > 0 ? 1 : 0)) % 2 === 0 ? glassBlueMat : glassTealMat;
                    else if (trackId === 'delhi') mat = i % 3 === 0 ? sandstoneMat : concreteMat;
                    else if (trackId === 'mumbai') mat = artDecoMat;
                    else if (trackId === 'bengaluru') mat = i % 2 === 0 ? glassTealMat : concreteMat;

                    const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
                    bldg.position.set(pos.x, h / 2, pos.z);
                    bldg.rotation.y = roadAngle;
                    bldg.castShadow = true;
                    group.add(bldg);
                }
            });

            // Gurugram Rapid Metro viaduct
            if (trackId === 'gurugram' && i >= 10 && i <= 150 && i % 10 === 0) {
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
        }

        // City-specific highway gantries
        if (trackId === 'gurugram') {
            _addGantry(group, waypoints[40], Math.atan2(waypoints[41].x - waypoints[40].x, waypoints[41].z - waypoints[40].z), roadWidth, 'DLF CYBER CITY  ▲', 'CYBERHUB  |  RAPID METRO', '#0b5d34');
            _addGantry(group, waypoints[180], Math.atan2(waypoints[181].x - waypoints[180].x, waypoints[181].z - waypoints[180].z), roadWidth, 'IFFCO CHOWK • NH-48', 'DELHI 22 KM  •  JAIPUR 230 KM', '#0b5d34');
        } else if (trackId === 'delhi') {
            _addGantry(group, waypoints[36], Math.atan2(waypoints[37].x - waypoints[36].x, waypoints[37].z - waypoints[36].z), roadWidth, 'KARTAVYA PATH  ▲', 'INDIA GATE  |  CONNAUGHT PLACE', '#0b5d34');
            // India Gate monument
            const gate = new THREE.Group();
            const legL = new THREE.Mesh(new THREE.BoxGeometry(3.5, 16, 4.5), sandstoneMat);
            legL.position.set(-5, 8, 0);
            const legR = new THREE.Mesh(new THREE.BoxGeometry(3.5, 16, 4.5), sandstoneMat);
            legR.position.set(5, 8, 0);
            const top = new THREE.Mesh(new THREE.BoxGeometry(15, 4.5, 5), sandstoneMat);
            top.position.set(0, 17, 0);
            gate.add(legL, legR, top);
            gate.position.set(110, 0, 210);
            group.add(gate);
        } else if (trackId === 'mumbai') {
            _addGantry(group, waypoints[36], Math.atan2(waypoints[37].x - waypoints[36].x, waypoints[37].z - waypoints[36].z), roadWidth, 'MARINE DRIVE  ▲', 'NARIMAN POINT  |  OVAL MAIDAN', '#144c7a');
        } else if (trackId === 'bengaluru') {
            _addGantry(group, waypoints[36], Math.atan2(waypoints[37].x - waypoints[36].x, waypoints[37].z - waypoints[36].z), roadWidth, '100 FEET ROAD  ▲', 'INDIRANAGAR  |  NAMMA METRO', '#4b2c7a');
        } else if (trackId === 'manali') {
            _addGantry(group, waypoints[65], Math.atan2(waypoints[66].x - waypoints[65].x, waypoints[66].z - waypoints[65].z), roadWidth, 'ATAL TUNNEL  ▲', 'ELEVATION 3,000 M  •  SPEED LIMIT 80', '#0b5d34');
        }
    }

    return { build };
})();
