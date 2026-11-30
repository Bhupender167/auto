// ============================================================================
// AUTO RUSH - 3D Auto-Rickshaw Vehicle & Physics
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Vehicle = (() => {
    class Rickshaw {
        constructor(options = {}) {
            this.id = options.id || 'player';
            this.name = options.name || 'You';
            this.isPlayer = !!options.isPlayer;
            this.livery = options.livery || AutoRush.Config.LIVERIES[0];
            this.upgrades = options.upgrades || { speed: 0, accel: 0, grip: 0, gunPow: 0, armour: 0 };

            const P = AutoRush.Config.PHYSICS;
            const U = AutoRush.Config.UPGRADES;

            this.maxSpeed = P.MAX_SPEED + (this.upgrades.speed || 0) * U.speed.effect;
            this.accelRate = P.ACCELERATION + (this.upgrades.accel || 0) * U.accel.effect;
            this.gripBonus = (this.upgrades.grip || 0) * U.grip.effect;
            this.turretDamage = P.TURRET_DAMAGE + (this.upgrades.gunPow || 0) * U.gunPow.effect;
            this.maxHp = 100 + (this.upgrades.armour || 0) * U.armour.effect;
            this.hp = this.maxHp;

            // Transform & Physics state
            this.position = new THREE.Vector3(0, 0, 0);
            this.heading = 0; // radians, 0 = +Z
            this.speed = 0;   // km/h
            this.steerAngle = 0;
            this.isDrifting = false;
            this.driftDistance = 0;
            this.nitro = 100;
            this.nitroTimer = 0;
            this.turretCooldown = 0;
            this.stunTimer = 0;
            this.bounceTime = Math.random() * 10;

            // Race progress
            this.lap = 1;
            this.waypointIndex = 0;
            this.totalProgress = 0;
            this.finished = false;
            this.finishTime = 0;
            this.coinsCollected = 0;

            // Build 3D Mesh
            this.mesh = new THREE.Group();
            this.bodyGroup = new THREE.Group();
            this.mesh.add(this.bodyGroup);

            this.materials = {};
            this.wheels = [];
            this.frontWheelPivot = null;
            this.turretGroup = null;

            this._buildMesh();
            this.setLivery(this.livery);
        }

        _buildMesh() {
            this.materials.body = new THREE.MeshStandardMaterial({ color: 0x2e8b57, roughness: 0.4, metalness: 0.25 });
            this.materials.roof = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.55, metalness: 0.1 });
            this.materials.trim = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.4, metalness: 0.3 });
            const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e1e24, roughness: 0.8 });
            const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.3, metalness: 0.8 });
            const glassMat = new THREE.MeshStandardMaterial({
                color: 0x88d8ff,
                transparent: true,
                opacity: 0.55,
                roughness: 0.1,
                metalness: 0.2,
            });
            const headlightMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: 0xffeeaa,
                emissiveIntensity: 1.4,
            });
            const taillightMat = new THREE.MeshStandardMaterial({
                color: 0xff1122,
                emissive: 0xff0022,
                emissiveIntensity: 1.0,
            });

            // Lower chassis base
            const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 2.75), this.materials.body);
            chassis.position.set(0, 0.52, 0);
            chassis.castShadow = true;
            chassis.receiveShadow = true;
            this.bodyGroup.add(chassis);

            // Front nose cowling
            const nose = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.85), this.materials.body);
            nose.position.set(0, 0.88, 1.02);
            nose.castShadow = true;
            this.bodyGroup.add(nose);

            // Trim bumper
            const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 2.86), this.materials.trim);
            bumper.position.set(0, 0.36, 0);
            this.bodyGroup.add(bumper);

            // Rear passenger cabin sides
            const rearBack = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.9, 0.2), this.materials.body);
            rearBack.position.set(0, 1.15, -1.26);
            rearBack.castShadow = true;
            this.bodyGroup.add(rearBack);

            const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 1.35), this.materials.body);
            sideL.position.set(0.7, 1.0, -0.55);
            this.bodyGroup.add(sideL);

            const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 1.35), this.materials.body);
            sideR.position.set(-0.7, 1.0, -0.55);
            this.bodyGroup.add(sideR);

            // Windshield
            const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.08), glassMat);
            windshield.position.set(0, 1.45, 0.88);
            windshield.rotation.x = -0.25;
            this.bodyGroup.add(windshield);

            // Canopy Pillars
            const pillarPositions = [
                [0.62, 1.55, 0.72],
                [-0.62, 1.55, 0.72],
                [0.66, 1.55, -1.22],
                [-0.66, 1.55, -1.22],
            ];
            pillarPositions.forEach(([px, py, pz]) => {
                const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), darkMat);
                pillar.position.set(px, py, pz);
                this.bodyGroup.add(pillar);
            });

            // Iconic curved/box canopy roof
            const roof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 2.35), this.materials.roof);
            roof.position.set(0, 2.02, -0.22);
            roof.castShadow = true;
            this.bodyGroup.add(roof);

            const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 1.95), this.materials.roof);
            roofCap.position.set(0, 2.14, -0.22);
            this.bodyGroup.add(roofCap);

            // Headlight & Taillights
            const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), headlightMat);
            headlight.rotation.x = Math.PI / 2;
            headlight.position.set(0, 0.85, 1.45);
            this.bodyGroup.add(headlight);

            if (this.isPlayer) {
                const headGlow = new THREE.PointLight(0xffeeaa, 0.9, 26);
                headGlow.position.set(0, 1.0, 2.2);
                this.bodyGroup.add(headGlow);
            }

            [-0.55, 0.55].forEach((tx) => {
                const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), taillightMat);
                tl.position.set(tx, 0.65, -1.39);
                this.bodyGroup.add(tl);
            });

            // Roof-mounted Turret
            this.turretGroup = new THREE.Group();
            this.turretGroup.position.set(0, 2.28, -0.1);
            const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.16, 12), darkMat);
            this.turretGroup.add(turretBase);
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 8), rimMat);
            barrel.rotation.x = Math.PI / 2;
            barrel.position.set(0, 0.08, 0.42);
            this.turretGroup.add(barrel);
            this.bodyGroup.add(this.turretGroup);

            // Wheels (1 front, 2 rear)
            const makeWheel = () => {
                const wGroup = new THREE.Group();
                const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 16), darkMat);
                tire.rotation.z = Math.PI / 2;
                tire.castShadow = true;
                const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 10), rimMat);
                rim.rotation.z = Math.PI / 2;
                wGroup.add(tire, rim);
                this.wheels.push(wGroup);
                return wGroup;
            };

            this.frontWheelPivot = new THREE.Group();
            this.frontWheelPivot.position.set(0, 0.33, 1.15);
            this.frontWheelPivot.add(makeWheel());
            this.mesh.add(this.frontWheelPivot);

            const rearL = makeWheel();
            rearL.position.set(0.76, 0.33, -0.92);
            this.mesh.add(rearL);

            const rearR = makeWheel();
            rearR.position.set(-0.76, 0.33, -0.92);
            this.mesh.add(rearR);
        }

        setLivery(livery) {
            if (!livery) return;
            this.livery = livery;
            this.materials.body.color.setHex(livery.body);
            this.materials.roof.color.setHex(livery.roof);
            this.materials.trim.color.setHex(livery.trim);
        }

        getForwardVector() {
            return new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
        }

        takeDamage(amount) {
            if (this.stunTimer > 0) return false;
            this.hp = Math.max(0, this.hp - amount);
            if (this.hp <= 0) {
                this.hp = this.maxHp;
                this.stunTimer = 1.4;
                this.speed *= 0.25;
                if (AutoRush.Particles) {
                    AutoRush.Particles.emitExplosion(this.position.clone().add(new THREE.Vector3(0, 1, 0)), 20);
                }
                if (AutoRush.Audio) AutoRush.Audio.playExplosion();
                return true;
            }
            return false;
        }

        update(dt, input, track) {
            const P = AutoRush.Config.PHYSICS;

            if (this.turretCooldown > 0) this.turretCooldown = Math.max(0, this.turretCooldown - dt);
            if (this.stunTimer > 0) {
                this.stunTimer -= dt;
                this.bodyGroup.rotation.y += dt * 10;
            } else {
                const targetDriftYaw = this.isDrifting ? this.steerAngle * 0.35 : 0;
                this.bodyGroup.rotation.y += (targetDriftYaw - this.bodyGroup.rotation.y) * Math.min(1, dt * 8);
            }

            // Nitro activation
            if (input.nitro && this.nitro > 12 && this.nitroTimer <= 0 && this.stunTimer <= 0) {
                this.nitroTimer = P.NITRO_DURATION;
                this.nitro = Math.max(0, this.nitro - 35);
                if (this.isPlayer && AutoRush.Audio) AutoRush.Audio.playNitro();
                if (this.isPlayer && AutoRush.Game && AutoRush.Game.onNitroUsed) {
                    AutoRush.Game.onNitroUsed();
                }
            }
            if (this.nitroTimer > 0) {
                this.nitroTimer -= dt;
            } else {
                this.nitro = Math.min(100, this.nitro + dt * 6);
            }

            const isNitro = this.nitroTimer > 0;
            const effectiveMaxSpeed = this.maxSpeed + (isNitro ? P.NITRO_SPEED_BOOST : 0);

            // Throttle / Brake
            if (this.stunTimer <= 0) {
                if (input.throttle) {
                    this.speed += (this.accelRate + (isNitro ? 45 : 0)) * dt;
                } else if (input.brake) {
                    if (this.speed > 5) {
                        this.speed -= P.BRAKE_FORCE * dt;
                    } else {
                        this.speed -= this.accelRate * 0.6 * dt;
                    }
                } else {
                    this.speed *= Math.pow(P.DRAG, dt * 60);
                    if (Math.abs(this.speed) < 0.4) this.speed = 0;
                }
            } else {
                this.speed *= Math.pow(0.94, dt * 60);
            }

            this.speed = Math.max(-35, Math.min(effectiveMaxSpeed, this.speed));

            // Steering & Drifting
            const steerInput = (input.left ? 1 : 0) - (input.right ? 1 : 0);
            this.isDrifting = !!(input.drift && Math.abs(this.speed) > 30 && steerInput !== 0);

            const targetSteer = steerInput * P.MAX_STEER_ANGLE;
            this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, dt * 10);

            const speedFactor = Math.min(1, Math.abs(this.speed) / 25);
            const reverseSign = this.speed >= 0 ? 1 : -1;
            const driftMult = this.isDrifting ? P.DRIFT_STEER_MULT : 1.0;
            const gripFactor = 1 + this.gripBonus;

            this.heading += this.steerAngle * P.STEERING_SPEED * speedFactor * reverseSign * driftMult * gripFactor * dt;

            // Move position
            const forward = this.getForwardVector();
            const speedMs = this.speed / 3.6;
            this.position.addScaledVector(forward, speedMs * dt);

            if (this.isDrifting) {
                const dDist = Math.abs(speedMs) * dt;
                this.driftDistance += dDist;
                this.nitro = Math.min(100, this.nitro + dt * 14);
                if (AutoRush.Particles && Math.random() < 0.6) {
                    AutoRush.Particles.emitDriftSpark(this.position.clone().add(new THREE.Vector3(0, 0.2, 0)));
                }
            } else if (this.driftDistance > 0) {
                if (this.isPlayer && AutoRush.Game && AutoRush.Game.onDriftComplete) {
                    AutoRush.Game.onDriftComplete(this.driftDistance);
                }
                this.driftDistance = 0;
            }

            // Keep on track & handle smooth wall scrape
            if (track && track.getClosestPoint) {
                const closest = track.getClosestPoint(this.position);
                const maxOffset = track.roadWidth * 0.56;
                const distFromCenter = this.position.distanceTo(closest.point);
                if (distFromCenter > maxOffset) {
                    const pushDir = closest.point.clone().sub(this.position).normalize();
                    this.position.copy(closest.point).addScaledVector(pushDir, -maxOffset);
                    // Gentle scrape penalty instead of abrupt stop
                    this.speed = Math.max(25, this.speed * (1 - 0.35 * Math.min(1, dt * 8)));
                }
            }

            // Exhaust particles
            if (AutoRush.Particles && (Math.abs(this.speed) > 15 || isNitro) && Math.random() < (isNitro ? 0.85 : 0.25)) {
                const exhaustPos = this.position.clone().addScaledVector(forward, -1.45);
                exhaustPos.y += 0.35;
                AutoRush.Particles.emitExhaust(exhaustPos, forward, isNitro);
            }

            // Visual suspension bounce & body roll
            this.bounceTime += dt * (4 + Math.abs(this.speed) * 0.12);
            const bounceY = Math.sin(this.bounceTime) * P.SUSPENSION_BOUNCE * Math.min(1, Math.abs(this.speed) / 60);
            this.bodyGroup.position.y = bounceY;
            const targetRoll = -this.steerAngle * P.BODY_ROLL_FACTOR * (this.isDrifting ? 1.8 : 1.0) * speedFactor;
            this.bodyGroup.rotation.z += (targetRoll - this.bodyGroup.rotation.z) * Math.min(1, dt * 10);

            // Wheel rotation
            if (this.frontWheelPivot) {
                this.frontWheelPivot.rotation.y = this.steerAngle * 0.8;
            }
            const wheelSpin = speedMs * dt * 2.8;
            this.wheels.forEach((w) => {
                w.children[0].rotation.x += wheelSpin;
                w.children[1].rotation.x += wheelSpin;
            });

            // Sync root mesh
            this.mesh.position.copy(this.position);
            this.mesh.rotation.y = this.heading;
        }
    }

    return { Rickshaw };
})();
