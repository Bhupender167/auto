// ============================================================================
// AUTO RUSH - Particle Effects System
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Particles = (() => {
    let scene = null;
    const particles = [];
    let sharedGeo = null;
    const materials = {};

    function init(threeScene) {
        clear();
        scene = threeScene;
        if (!sharedGeo) {
            sharedGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
        }
    }

    function getMat(colorHex) {
        if (!materials[colorHex]) {
            materials[colorHex] = new THREE.MeshBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 0.9,
            });
        }
        return materials[colorHex];
    }

    function spawn(pos, vel, colorHex = 0xffaa00, life = 0.5, scale = 1) {
        if (!scene) return;
        // Cap active particles for smooth 60fps
        if (particles.length > 260) {
            const oldest = particles.shift();
            scene.remove(oldest.mesh);
        }
        const mesh = new THREE.Mesh(sharedGeo, getMat(colorHex).clone());
        mesh.position.copy(pos);
        mesh.scale.setScalar(scale);
        scene.add(mesh);

        particles.push({
            mesh,
            vel: vel.clone(),
            life,
            maxLife: life,
            baseScale: scale,
        });
    }

    function emitExhaust(pos, forwardDir, isNitro) {
        const color = isNitro ? 0x00e5ff : 0xaaaaaa;
        const vel = forwardDir.clone().multiplyScalar(-6 - Math.random() * 4);
        vel.x += (Math.random() - 0.5) * 1.4;
        vel.y += 0.6 + Math.random() * 0.8;
        vel.z += (Math.random() - 0.5) * 1.4;
        spawn(pos, vel, color, isNitro ? 0.35 : 0.25, isNitro ? 1.3 : 0.7);
    }

    function emitDriftSpark(pos) {
        const vel = new THREE.Vector3(
            (Math.random() - 0.5) * 5,
            1.5 + Math.random() * 2.5,
            (Math.random() - 0.5) * 5
        );
        const color = Math.random() > 0.4 ? 0xffaa00 : 0xffffff;
        spawn(pos, vel, color, 0.3, 0.65);
    }

    function emitExplosion(pos, count = 18) {
        for (let i = 0; i < count; i++) {
            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 18,
                3 + Math.random() * 10,
                (Math.random() - 0.5) * 18
            );
            const colors = [0xff6b00, 0xffd700, 0xff1744, 0x333333];
            const c = colors[i % colors.length];
            spawn(pos, vel, c, 0.45 + Math.random() * 0.35, 1.2 + Math.random() * 1.1);
        }
    }

    function update(dt) {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= dt;
            if (p.life <= 0) {
                if (scene) scene.remove(p.mesh);
                p.mesh.material.dispose();
                particles.splice(i, 1);
                continue;
            }
            p.mesh.position.addScaledVector(p.vel, dt);
            p.vel.y -= 6 * dt;
            const t = p.life / p.maxLife;
            p.mesh.scale.setScalar(p.baseScale * t);
            p.mesh.material.opacity = t;
        }
    }

    function clear() {
        if (scene) {
            particles.forEach((p) => {
                scene.remove(p.mesh);
                p.mesh.material.dispose();
            });
        }
        particles.length = 0;
    }

    return {
        init,
        spawn,
        emitExhaust,
        emitDriftSpark,
        emitExplosion,
        update,
        clear,
    };
})();
