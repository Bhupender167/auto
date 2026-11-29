// ============================================================================
// AUTO RUSH - Time of Day & Weather System
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Weather = (() => {
    let scene = null;
    let sunLight = null;
    let ambientLight = null;
    let rainPoints = null;
    let rainPositions = null;
    let isRaining = false;

    function apply(threeScene, timeKey = 'Morning', weatherKey = 'Clear') {
        scene = threeScene;
        const tod = AutoRush.Config.TIME_OF_DAY[timeKey] || AutoRush.Config.TIME_OF_DAY.Morning;
        const weather = AutoRush.Config.WEATHER[weatherKey] || AutoRush.Config.WEATHER.Clear;

        // Clear previous lights/rain
        if (sunLight) scene.remove(sunLight);
        if (ambientLight) scene.remove(ambientLight);
        if (rainPoints) {
            scene.remove(rainPoints);
            rainPoints.geometry.dispose();
            rainPoints.material.dispose();
            rainPoints = null;
        }

        // Sky & Fog
        scene.background = new THREE.Color(tod.sky[0]);
        scene.fog = new THREE.Fog(tod.fog.color, tod.fog.near, tod.fog.far);

        // Ambient Light
        ambientLight = new THREE.AmbientLight(tod.ambient.color, tod.ambient.intensity * 1.4);
        scene.add(ambientLight);

        // Hemisphere Light for nicer ground bounce
        const hemi = new THREE.HemisphereLight(tod.sky[0], 0x222233, 0.55);
        scene.add(hemi);

        // Sun / Moon Directional Light
        sunLight = new THREE.DirectionalLight(tod.sun.color, tod.sun.intensity);
        sunLight.position.set(tod.sun.pos[0], tod.sun.pos[1], tod.sun.pos[2]);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        sunLight.shadow.camera.near = 5;
        sunLight.shadow.camera.far = 260;
        const d = 80;
        sunLight.shadow.camera.left = -d;
        sunLight.shadow.camera.right = d;
        sunLight.shadow.camera.top = d;
        sunLight.shadow.camera.bottom = -d;
        scene.add(sunLight);

        // Rain
        isRaining = !!weather.rain;
        if (isRaining) {
            const count = weather.rainIntensity || 800;
            const geo = new THREE.BufferGeometry();
            rainPositions = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                rainPositions[i * 3]     = (Math.random() - 0.5) * 90;
                rainPositions[i * 3 + 1] = Math.random() * 45;
                rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
            }
            geo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
            const mat = new THREE.PointsMaterial({
                color: 0xaaddff,
                size: 0.35,
                transparent: true,
                opacity: 0.65,
            });
            rainPoints = new THREE.Points(geo, mat);
            scene.add(rainPoints);
        }
    }

    function update(dt, focusPos) {
        if (sunLight && focusPos) {
            sunLight.position.set(focusPos.x + 50, 60, focusPos.z + 30);
            sunLight.target.position.copy(focusPos);
            sunLight.target.updateMatrixWorld();
        }
        if (!isRaining || !rainPoints || !rainPositions) return;

        if (focusPos) {
            rainPoints.position.set(focusPos.x, 0, focusPos.z);
        }
        const fallSpeed = 38 * dt;
        for (let i = 0; i < rainPositions.length; i += 3) {
            rainPositions[i + 1] -= fallSpeed;
            if (rainPositions[i + 1] < 0) {
                rainPositions[i + 1] = 45;
            }
        }
        rainPoints.geometry.attributes.position.needsUpdate = true;
    }

    return {
        apply,
        update,
    };
})();
