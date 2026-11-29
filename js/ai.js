// ============================================================================
// AUTO RUSH - AI Opponents Controller
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.AI = (() => {
    const AI_PROFILES = [
        { name: 'Raju Turbo',     liveryIdx: 1 },
        { name: 'Munna Express',  liveryIdx: 2 },
        { name: 'Vikram Nitro',   liveryIdx: 5 },
    ];

    class AIController {
        constructor(vehicle, difficulty = 'Normal', laneOffset = 0) {
            this.vehicle = vehicle;
            this.diff = AutoRush.Config.DIFFICULTY[difficulty] || AutoRush.Config.DIFFICULTY.Normal;
            this.laneOffset = laneOffset;
            this.fireTimer = 1 + Math.random() * 2;
        }

        update(dt, track, playerVehicle, onFireCallback) {
            if (!track || !track.waypoints || track.waypoints.length === 0) return;

            const v = this.vehicle;
            const wps = track.waypoints;
            const lookAheadIdx = (v.waypointIndex + 5) % wps.length;
            const nextIdx = (v.waypointIndex + 6) % wps.length;

            const targetPt = wps[lookAheadIdx].clone();
            const tan = wps[nextIdx].clone().sub(targetPt).normalize();
            const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
            targetPt.addScaledVector(right, this.laneOffset);

            const toTarget = targetPt.sub(v.position);
            const desiredHeading = Math.atan2(toTarget.x, toTarget.z);
            let angleDiff = desiredHeading - v.heading;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            // Rubber-banding relative to player
            let rubberBoost = 1.0;
            if (playerVehicle) {
                const progressDiff = playerVehicle.totalProgress - v.totalProgress;
                if (progressDiff > 0.15) {
                    rubberBoost = 1 + this.diff.rubberBand * 0.25;
                } else if (progressDiff < -0.2) {
                    rubberBoost = 1 - this.diff.rubberBand * 0.12;
                }
            }

            const targetSpeed = v.maxSpeed * this.diff.speedMult * rubberBoost;
            const wantThrottle = v.speed < targetSpeed;
            const wantBrake = Math.abs(angleDiff) > 0.85 && v.speed > 75;
            const wantNitro = v.nitro > 80 && Math.abs(angleDiff) < 0.2 && Math.random() < 0.02 * this.diff.aggression;

            const input = {
                throttle: wantThrottle && !wantBrake,
                brake: wantBrake,
                left: angleDiff > 0.08,
                right: angleDiff < -0.08,
                drift: Math.abs(angleDiff) > 0.55 && v.speed > 55,
                nitro: wantNitro,
                fire: false,
            };

            v.update(dt, input, track);

            // Occasional AI turret fire if player is ahead in range
            this.fireTimer -= dt;
            if (this.fireTimer <= 0 && playerVehicle && onFireCallback) {
                this.fireTimer = 1.5 + Math.random() * 2.5;
                const dist = v.position.distanceTo(playerVehicle.position);
                if (dist < AutoRush.Config.PHYSICS.TURRET_RANGE * 0.85 && Math.random() < this.diff.aggression) {
                    const toPlayer = playerVehicle.position.clone().sub(v.position).normalize();
                    const dot = v.getForwardVector().dot(toPlayer);
                    if (dot > 0.82) {
                        onFireCallback(v);
                    }
                }
            }
        }
    }

    function createOpponents(track, difficulty = 'Normal') {
        const opponents = [];
        const laneOffsets = [-3.5, 3.5, -1.5];
        for (let i = 0; i < AI_PROFILES.length; i++) {
            const prof = AI_PROFILES[i];
            const livery = AutoRush.Config.LIVERIES[prof.liveryIdx % AutoRush.Config.LIVERIES.length];
            const rick = new AutoRush.Vehicle.Rickshaw({
                id: `ai_${i}`,
                name: prof.name,
                isPlayer: false,
                livery,
            });
            opponents.push(new AIController(rick, difficulty, laneOffsets[i]));
        }
        return opponents;
    }

    return {
        AIController,
        createOpponents,
    };
})();
