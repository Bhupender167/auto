// ============================================================================
// AUTO RUSH - Configuration & Game Data
// ============================================================================
window.AutoRush = window.AutoRush || {};

AutoRush.Config = {
    // Physics constants
    PHYSICS: {
        MAX_SPEED: 120,         // km/h base
        ACCELERATION: 35,       // km/h per second
        BRAKE_FORCE: 55,
        DRAG: 0.98,
        STEERING_SPEED: 2.8,
        MAX_STEER_ANGLE: 0.6,
        DRIFT_FACTOR: 0.7,
        DRIFT_STEER_MULT: 1.4,
        BODY_ROLL_FACTOR: 0.12,
        SUSPENSION_BOUNCE: 0.05,
        GRAVITY: -20,
        NITRO_SPEED_BOOST: 60,
        NITRO_DURATION: 3.0,
        NITRO_FOV_BOOST: 15,
        COLLISION_RECOVERY: 0.7,
        TURRET_DAMAGE: 10,
        TURRET_COOLDOWN: 0.3,
        TURRET_RANGE: 80,
    },

    // AI difficulty multipliers
    DIFFICULTY: {
        Easy:   { speedMult: 0.80, rubberBand: 0.3, aggression: 0.2 },
        Normal: { speedMult: 0.92, rubberBand: 0.5, aggression: 0.5 },
        Hard:   { speedMult: 1.00, rubberBand: 0.8, aggression: 0.8 },
    },

    // Camera presets
    CAMERAS: {
        Low:    { offset: [0, 2.5, -7],  lookAt: [0, 1, 8] },
        Normal: { offset: [0, 4.5, -9],  lookAt: [0, 1, 10] },
        High:   { offset: [0, 8, -12],   lookAt: [0, 0, 10] },
        Roof:   { offset: [0, 1.2, 0.5], lookAt: [0, 1.2, 5] },
    },

    // Time-of-day lighting
    TIME_OF_DAY: {
        Morning: {
            sun: { color: 0xfff4e0, intensity: 1.2, pos: [50, 60, 30] },
            ambient: { color: 0x8899bb, intensity: 0.5 },
            sky: [0x87CEEB, 0xE0F0FF],
            fog: { color: 0xC8DFF0, near: 100, far: 500 },
        },
        Sunset: {
            sun: { color: 0xFF8844, intensity: 1.0, pos: [80, 20, -40] },
            ambient: { color: 0x553322, intensity: 0.4 },
            sky: [0xFF6633, 0x2200AA],
            fog: { color: 0x884422, near: 80, far: 400 },
        },
        Night: {
            sun: { color: 0x4466AA, intensity: 0.3, pos: [20, 40, 10] },
            ambient: { color: 0x112244, intensity: 0.3 },
            sky: [0x0a0a2e, 0x000011],
            fog: { color: 0x0a0a1e, near: 40, far: 250 },
        },
    },

    // Weather presets
    WEATHER: {
        Clear: { rain: false, wetness: 0, rainIntensity: 0 },
        Rain:  { rain: true,  wetness: 0.7, rainIntensity: 800 },
    },

    // Liveries
    LIVERIES: [
        { id: 'dilli_classic',   name: 'Dilli Classic',    nameHi: 'दिल्ली क्लासिक',     body: 0x2E8B57, roof: 0xFFD700, trim: 0x228B22, cost: 0,    unlocked: true },
        { id: 'mumbai_kaali',    name: 'Mumbai Kaali',     nameHi: 'मुंबई काली',          body: 0x1a1a1a, roof: 0xFFD700, trim: 0xDD0000, cost: 500,  unlocked: false },
        { id: 'bengaluru_namma', name: 'Bengaluru Namma',  nameHi: 'बेंगलुरु नम्मा',      body: 0x2244AA, roof: 0xEEEEEE, trim: 0x1133AA, cost: 750,  unlocked: false },
        { id: 'jaipur_pink',     name: 'Jaipur Pink',      nameHi: 'जयपुर पिंक',          body: 0xCC5588, roof: 0xFFCCDD, trim: 0xAA3366, cost: 1000, unlocked: false },
        { id: 'kerala_green',    name: 'Kerala Green',     nameHi: 'केरला ग्रीन',         body: 0x006633, roof: 0xFFFFFF, trim: 0x004422, cost: 1200, unlocked: false },
        { id: 'varanasi_fire',   name: 'Varanasi Fire',    nameHi: 'वाराणसी फायर',        body: 0xCC3300, roof: 0xFF6600, trim: 0xFFCC00, cost: 1500, unlocked: false },
        { id: 'cyber_neon',      name: 'Cyber Neon',       nameHi: 'साइबर नियॉन',         body: 0x0a0a0a, roof: 0x00FFFF, trim: 0xFF00FF, cost: 2000, unlocked: false },
        { id: 'royal_gold',      name: 'Royal Gold',       nameHi: 'रॉयल गोल्ड',          body: 0xDAA520, roof: 0xFFD700, trim: 0xB8860B, cost: 3000, unlocked: false },
    ],

    // Upgrade categories
    UPGRADES: {
        speed:  { name: 'Engine',  nameHi: 'इंजन',     icon: '⚡', maxLevel: 5, baseCost: 200, costMult: 1.6, effect: 8 },
        accel:  { name: 'Exhaust', nameHi: 'एक्ज़ॉस्ट', icon: '🔥', maxLevel: 5, baseCost: 150, costMult: 1.5, effect: 5 },
        grip:   { name: 'Tyres',   nameHi: 'टायर',     icon: '🛞', maxLevel: 5, baseCost: 180, costMult: 1.5, effect: 0.06 },
        gunPow: { name: 'Gun',     nameHi: 'बंदूक',    icon: '🔫', maxLevel: 5, baseCost: 250, costMult: 1.7, effect: 5 },
        armour: { name: 'Body',    nameHi: 'बॉडी',     icon: '🛡️', maxLevel: 5, baseCost: 220, costMult: 1.6, effect: 15 },
    },

    // Track definitions
    TRACKS: [
        {
            id: 'gurugram', name: 'Gurugram - Cyber City', nameHi: 'गुरुग्राम - साइबर सिटी',
            unlocked: true, cost: 0,
            description: 'Glass towers, Rapid Metro viaduct, IFFCO Chowk flyover, CyberHub',
            landmarks: ['cyber_towers', 'metro_pillars', 'iffco_flyover', 'mahipalpur_lanes'],
            length: 2800, laps: [1,3,5], color: 0x4488CC,
        },
        {
            id: 'delhi', name: 'Delhi - Kartavya Path', nameHi: 'दिल्ली - कर्तव्य पथ',
            unlocked: false, cost: 1000,
            description: 'India Gate, Connaught Place colonnades, Red Fort walls',
            landmarks: ['india_gate', 'cp_circle', 'red_fort'],
            length: 1400, laps: [1,3,5], color: 0xCC6633,
        },
        {
            id: 'mumbai', name: 'Mumbai - Marine Drive', nameHi: 'मुंबई - मरीन ड्राइव',
            unlocked: false, cost: 1500,
            description: 'Coastal promenade, Oval Maidan, Art Deco buildings',
            landmarks: ['marine_drive', 'oval_maidan'],
            length: 1300, laps: [1,3,5], color: 0x2277AA,
        },
        {
            id: 'bengaluru', name: 'Bengaluru - Indiranagar', nameHi: 'बेंगलुरु - इंदिरानगर',
            unlocked: false, cost: 2000,
            description: 'Tree-lined 100 Feet Road, Metro station underpass',
            landmarks: ['100ft_road', 'metro_underpass'],
            length: 1100, laps: [1,3,5], color: 0x33AA55,
        },
        {
            id: 'manali', name: 'Manali - Atal Tunnel', nameHi: 'मनाली - अटल टनल',
            unlocked: false, cost: 3000,
            description: 'Snowy mountain hairpins, lit tunnel section',
            landmarks: ['mountain_hairpins', 'atal_tunnel'],
            length: 1500, laps: [1,3,5], color: 0xAABBDD,
        },
    ],

    // Daily challenges template
    DAILY_CHALLENGES: [
        { id: 'drift150',   text: 'Drift 150m in a single drift', textHi: '150m ड्रिफ्ट करो',    target: 150, reward: 300, type: 'drift' },
        { id: 'finish_cup', text: 'Finish a Championship Cup',    textHi: 'चैम्पियनशिप जीतो',    target: 1,   reward: 500, type: 'cup' },
        { id: 'drive4km',   text: 'Drive 4km total',              textHi: '4km ड्राइव करो',       target: 4000,reward: 200, type: 'distance' },
        { id: 'win3',       text: 'Win 3 races',                  textHi: '3 रेस जीतो',           target: 3,   reward: 400, type: 'wins' },
        { id: 'nitro5',     text: 'Use Nitro 5 times',            textHi: '5 बार नाइट्रो लगाओ',   target: 5,   reward: 150, type: 'nitro' },
        { id: 'destroy3',   text: 'Destroy 3 obstacles',          textHi: '3 रुकावटें तोड़ो',      target: 3,   reward: 250, type: 'destroy' },
    ],

    // Colors
    COLORS: {
        primary: '#FF6B00',
        secondary: '#FFD700',
        accent: '#00E5FF',
        danger: '#FF1744',
        success: '#00E676',
        dark: '#1A1A2E',
        darker: '#0F0F1E',
        card: 'rgba(26,26,46,0.92)',
        text: '#FFFFFF',
        textMuted: '#AAB0C0',
    },
};
