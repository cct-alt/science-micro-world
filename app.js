/* =========================================================
   宏觀與微觀粒子探索館｜主程式（3D 結構 + 2D 剛體碰撞物理）
   ========================================================= */

const state = {
    filter: "all",
    current: null,
    showSymbols: true,
    isMoving: true,
    quizScore: 0,
    quizTotal: 0,
    quizCurrent: null,
    quizAnswered: false,
    quizShowSymbols: false
};

// DOM 元素
const galleryView = document.getElementById("galleryView");
const detailView = document.getElementById("detailView");
const quizView = document.getElementById("quizView");
const cardGrid = document.getElementById("cardGrid");
const btnGallery = document.getElementById("btnGallery");
const btnQuiz = document.getElementById("btnQuiz");
const btnBack = document.getElementById("btnBack");
const btnReplay = document.getElementById("btnReplay");
const btnToggleSymbols = document.getElementById("btnToggleSymbols");
const btnToggleMotion = document.getElementById("btnToggleMotion");

const zoomOverlay = document.getElementById("zoomOverlay");
const zoomPhoto = document.getElementById("zoomPhoto");
const magBadge = document.getElementById("magBadge");
const rotateHint = document.getElementById("rotateHint");

const microCanvas = document.getElementById("microCanvas");
const quizCanvas = document.getElementById("quizCanvas");

/* =========================================================
   1. 3D 結構幾何資料生成器（按教材附圖精準構造）
   ========================================================= */

// 鑽石：30 顆碳原子組成的 3D 四面體網狀晶格（具完整六元椅式環，無孤立原子）
function buildDiamondGeometry() {
    const raw = [];
    for (let x = -1; x <= 5; x++) {
        for (let y = -1; y <= 5; y++) {
            for (let z = -1; z <= 5; z++) {
                const allEven = (x & 1) === 0 && (y & 1) === 0 && (z & 1) === 0;
                const allOdd = (x & 1) !== 0 && (y & 1) !== 0 && (z & 1) !== 0;
                const mod4 = ((x + y + z) % 4 + 4) % 4;
                if ((allEven && mod4 === 0) || (allOdd && mod4 === 3)) {
                    const dx = x - 2;
                    const dy = y - 2;
                    const dz = z - 2;
                    if (dx * dx + dy * dy + dz * dz <= 12.1) {
                        raw.push({ x: dx, y: dy, z: dz });
                    }
                }
            }
        }
    }

    const bonds = [];
    const connected = new Set();
    for (let i = 0; i < raw.length; i++) {
        for (let j = i + 1; j < raw.length; j++) {
            const dx = raw[i].x - raw[j].x;
            const dy = raw[i].y - raw[j].y;
            const dz = raw[i].z - raw[j].z;
            if (dx * dx + dy * dy + dz * dz === 3) {
                bonds.push([i, j]);
                connected.add(i);
                connected.add(j);
            }
        }
    }

    const indexMap = new Map();
    const atoms = [];
    raw.forEach((p, idx) => {
        if (connected.has(idx)) {
            indexMap.set(idx, atoms.length);
            atoms.push({
                x: p.x * 0.62,
                y: p.y * 0.62,
                z: p.z * 0.62,
                r: 15,
                color: "#334155",
                symbol: "C",
                textColor: "#ffffff"
            });
        }
    });

    const cleanBonds = bonds.map(([a, b]) => ({
        a: indexMap.get(a),
        b: indexMap.get(b),
        type: "covalent"
    }));

    return { atoms, bonds: cleanBonds };
}

// 石墨：3 層平行六角形蜂巢層片 + 層間弱引力虛線
function buildGraphiteGeometry() {
    const atoms = [];
    const bonds = [];
    const bondLen = 0.72;
    const layerYs = [-1.45, 0, 1.45];

    // 生成每層 16 顆碳原子（2x2 蜂巢六角形片）
    const baseLayer = [];
    const a1 = { x: Math.sqrt(3) * bondLen, z: 0 };
    const a2 = { x: (Math.sqrt(3) / 2) * bondLen, z: 1.5 * bondLen };

    const uniqueKey = (x, z) => `${Math.round(x * 100)}_${Math.round(z * 100)}`;
    const seen = new Set();
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (i === 1 && j === 1) continue;
            if (i === -1 && j === -1) continue;
            const cx = i * a1.x + j * a2.x;
            const cz = i * a1.z + j * a2.z;
            for (let k = 0; k < 6; k++) {
                const ang = (Math.PI / 3) * k + Math.PI / 6;
                const px = cx + bondLen * Math.cos(ang);
                const pz = cz + bondLen * Math.sin(ang);
                const key = uniqueKey(px, pz);
                if (!seen.has(key)) {
                    seen.add(key);
                    baseLayer.push({ x: px, z: pz });
                }
            }
        }
    }

    // 將單層重心置中
    const meanX = baseLayer.reduce((s, p) => s + p.x, 0) / baseLayer.length;
    const meanZ = baseLayer.reduce((s, p) => s + p.z, 0) / baseLayer.length;
    baseLayer.forEach((p) => {
        p.x -= meanX;
        p.z -= meanZ;
    });

    const layerSize = baseLayer.length;
    layerYs.forEach((ly, layerIdx) => {
        const offset = layerIdx * layerSize;
        baseLayer.forEach((p) => {
            atoms.push({
                x: p.x,
                y: ly,
                z: p.z,
                r: 13.5,
                color: "#475569",
                symbol: "C",
                textColor: "#ffffff"
            });
        });

        // 同層共價鍵
        for (let i = 0; i < layerSize; i++) {
            for (let j = i + 1; j < layerSize; j++) {
                const dx = baseLayer[i].x - baseLayer[j].x;
                const dz = baseLayer[i].z - baseLayer[j].z;
                const dist = Math.hypot(dx, dz);
                if (dist > bondLen * 0.8 && dist < bondLen * 1.18) {
                    bonds.push({ a: offset + i, b: offset + j, type: "covalent" });
                }
            }
        }
    });

    // 層間弱引力（虛線）
    for (let layerIdx = 0; layerIdx < layerYs.length - 1; layerIdx++) {
        const o1 = layerIdx * layerSize;
        const o2 = (layerIdx + 1) * layerSize;
        for (let i = 0; i < layerSize; i += 2) {
            bonds.push({ a: o1 + i, b: o2 + i, type: "weak" });
        }
    }

    return { atoms, bonds, layerSize };
}

// 硫：多個立體皇冠狀 S8 分子組成的固體群集（中間一個突出供標註）
function buildSulphurGeometry() {
    const atoms = [];
    const bonds = [];

    const rings = [
        { cx: 0, cy: 0, cz: 0.25, rx: 0.35, rz: 0.05, scale: 1.05, main: true },
        { cx: -2.05, cy: -1.15, cz: -0.6, rx: 0.65, rz: 0.4, scale: 0.88, main: false },
        { cx: 2.05, cy: -1.05, cz: -0.5, rx: 0.45, rz: -0.35, scale: 0.88, main: false },
        { cx: -1.95, cy: 1.25, cz: -0.45, rx: 0.25, rz: -0.25, scale: 0.88, main: false },
        { cx: 1.95, cy: 1.2, cz: -0.55, rx: 0.55, rz: 0.28, scale: 0.88, main: false }
    ];

    rings.forEach((ring) => {
        const startIdx = atoms.length;
        const R = 0.72 * ring.scale;
        const h = 0.24 * ring.scale;

        for (let k = 0; k < 8; k++) {
            const ang = (Math.PI * 2 * k) / 8;
            let x = R * Math.cos(ang);
            let y = (k % 2 === 0 ? h : -h);
            let z = R * Math.sin(ang);

            // 分子本身微傾斜增加立體感
            const y1 = y * Math.cos(ring.rx) - z * Math.sin(ring.rx);
            const z1 = y * Math.sin(ring.rx) + z * Math.cos(ring.rx);
            const x2 = x * Math.cos(ring.rz) - y1 * Math.sin(ring.rz);
            const y2 = x * Math.sin(ring.rz) + y1 * Math.cos(ring.rz);

            atoms.push({
                x: ring.cx + x2,
                y: ring.cy + y2,
                z: ring.cz + z1,
                r: ring.main ? 18 : 15,
                color: "#facc15",
                symbol: "S",
                textColor: "#1e293b",
                main: ring.main
            });
        }

        for (let k = 0; k < 8; k++) {
            bonds.push({
                a: startIdx + k,
                b: startIdx + ((k + 1) % 8),
                type: "covalent"
            });
        }
    });

    return { atoms, bonds };
}

// 磷：只顯示正四面體 P4 分子
function buildPhosphorusGeometry() {
    const atoms = [];
    const bonds = [];

    const centers = [
        { cx: 0, cy: 0, cz: 0.2, rot: 0.2, scale: 1.08 },
        { cx: -1.85, cy: -0.95, cz: -0.45, rot: 1.1, scale: 0.92 },
        { cx: 1.85, cy: -0.9, cz: -0.35, rot: 2.3, scale: 0.92 },
        { cx: -1.75, cy: 1.05, cz: -0.35, rot: 0.7, scale: 0.92 },
        { cx: 1.8, cy: 1.05, cz: -0.45, rot: 1.8, scale: 0.92 }
    ];

    const baseTetra = [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1]
    ];

    centers.forEach((c) => {
        const startIdx = atoms.length;
        const s = 0.4 * c.scale;
        const cosR = Math.cos(c.rot);
        const sinR = Math.sin(c.rot);

        baseTetra.forEach(([vx, vy, vz]) => {
            const rx = vx * cosR - vz * sinR;
            const rz = vx * sinR + vz * cosR;
            atoms.push({
                x: c.cx + rx * s,
                y: c.cy + vy * s,
                z: c.cz + rz * s,
                r: 17 * c.scale,
                color: "#f97316",
                symbol: "P",
                textColor: "#ffffff"
            });
        });

        for (let i = 0; i < 4; i++) {
            for (let j = i + 1; j < 4; j++) {
                bonds.push({ a: startIdx + i, b: startIdx + j, type: "covalent" });
            }
        }
    });

    return { atoms, bonds };
}

/* =========================================================
   2. 粒子模擬器類別（支援 3D 結構 + 2D 剛體防重疊碰撞）
   ========================================================= */

class ParticleSimulator {
    constructor(canvas, interactive = true) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.interactive = interactive;
        this.substanceId = null;
        this.showSymbols = true;
        this.isMoving = true;

        this.width = 600;
        this.height = 480;
        this.time = 0;

        // 3D 旋轉狀態
        this.rotX = 0.32;
        this.rotY = 0.45;
        this.dragging = false;
        this.lastPtrX = 0;
        this.lastPtrY = 0;
        this.geom3D = null;

        // 2D 剛體粒子列表
        this.bodies = [];
        this.lattice = [];
        this.chains = [];

        if (interactive) {
            this.bindPointerEvents();
        }
    }

    bindPointerEvents() {
        this.canvas.addEventListener("pointerdown", (e) => {
            if (!this.geom3D) return;
            this.dragging = true;
            this.lastPtrX = e.clientX;
            this.lastPtrY = e.clientY;
            this.canvas.setPointerCapture(e.pointerId);
        });

        this.canvas.addEventListener("pointermove", (e) => {
            if (!this.dragging) return;
            const dx = e.clientX - this.lastPtrX;
            const dy = e.clientY - this.lastPtrY;
            this.lastPtrX = e.clientX;
            this.lastPtrY = e.clientY;
            this.rotY += dx * 0.0085;
            this.rotX = Math.max(-1.35, Math.min(1.35, this.rotX + dy * 0.0085));
        });

        const stopDrag = () => {
            this.dragging = false;
        };
        this.canvas.addEventListener("pointerup", stopDrag);
        this.canvas.addEventListener("pointercancel", stopDrag);
    }

    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = Math.round(rect.width * dpr);
        this.canvas.height = Math.round(rect.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (this.substanceId) {
            this.initScene(this.substanceId, false);
        }
    }

    setSubstance(id) {
        this.substanceId = id;
        this.rotX = id === "graphite" ? 0.28 : 0.34;
        this.rotY = id === "diamond" ? 0.55 : 0.42;
        this.initScene(id, true);
    }

    initScene(id, resetBodies = true) {
        this.geom3D = null;
        this.lattice = [];
        this.chains = [];

        if (id === "diamond") {
            this.geom3D = buildDiamondGeometry();
            return;
        }
        if (id === "graphite") {
            this.geom3D = buildGraphiteGeometry();
            return;
        }
        if (id === "sulphur") {
            this.geom3D = buildSulphurGeometry();
            return;
        }
        if (id === "phosphorus") {
            this.geom3D = buildPhosphorusGeometry();
            return;
        }
        if (id === "copper") {
            this.buildCopperLattice();
            return;
        }
        if (id === "nacl") {
            this.buildNaClLattice();
            return;
        }
        if (id === "plastic") {
            this.buildPlasticChains();
            return;
        }
        if (id === "wood") {
            this.buildWoodFibers();
            return;
        }
        if (resetBodies || this.bodies.length === 0) {
            this.buildCollidingMolecules(id);
        }
    }

    buildCopperLattice() {
        const r = Math.min(this.width, this.height) < 420 ? 22 : 27;
        const spacingX = r * 2.06;
        const spacingY = r * 1.82;
        const cols = Math.min(9, Math.max(5, Math.floor((this.width - 100) / spacingX)));
        const rows = Math.min(6, Math.max(4, Math.floor((this.height - 110) / spacingY)));
        const startX = (this.width - (cols - 1) * spacingX) / 2;
        const startY = (this.height - (rows - 1) * spacingY) / 2 + 10;

        for (let row = 0; row < rows; row++) {
            const shift = (row % 2) * (spacingX * 0.5) - spacingX * 0.25;
            for (let col = 0; col < cols; col++) {
                this.lattice.push({
                    bx: startX + col * spacingX + shift,
                    by: startY + row * spacingY,
                    r,
                    color: "#d97742",
                    symbol: "Cu",
                    textColor: "#ffffff",
                    phase: Math.random() * Math.PI * 2
                });
            }
        }
    }

    buildNaClLattice() {
        const spacing = Math.min(this.width, this.height) < 420 ? 48 : 58;
        const cols = Math.min(8, Math.max(5, Math.floor((this.width - 120) / spacing)));
        const rows = Math.min(6, Math.max(4, Math.floor((this.height - 120) / spacing)));
        const startX = (this.width - (cols - 1) * spacing) / 2;
        const startY = (this.height - (rows - 1) * spacing) / 2 + 10;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const isNa = (row + col) % 2 === 0;
                this.lattice.push({
                    bx: startX + col * spacing,
                    by: startY + row * spacing,
                    r: isNa ? spacing * 0.34 : spacing * 0.48,
                    color: isNa ? "#a855f7" : "#22c55e",
                    symbol: isNa ? "Na⁺" : "Cl⁻",
                    textColor: isNa ? "#ffffff" : "#052e16",
                    phase: Math.random() * Math.PI * 2
                });
            }
        }
    }

    buildPlasticChains() {
        const chainCount = 4;
        const nodesPerChain = 11;
        const marginX = 56;
        const usableW = this.width - marginX * 2;
        const usableH = this.height - 130;

        for (let c = 0; c < chainCount; c++) {
            const nodes = [];
            const baseY = 78 + (usableH / (chainCount - 1)) * c;
            const amp = 28 + (c % 2) * 14;
            const freq = 0.72 + c * 0.14;
            const offset = c * 1.4;

            for (let i = 0; i < nodesPerChain; i++) {
                const t = i / (nodesPerChain - 1);
                const x = marginX + t * usableW;
                const y = baseY + Math.sin(i * freq + offset) * amp + (i % 2 === 0 ? -7 : 7);
                nodes.push({ bx: x, by: y, phase: c * 1.1 + i * 0.45 });
            }
            this.chains.push({ type: "plastic", nodes });
        }
    }

    buildWoodFibers() {
        const fiberCount = 5;
        const nodesPerFiber = 10;
        const marginX = 58;
        const usableW = this.width - marginX * 2;
        const usableH = this.height - 140;

        for (let f = 0; f < fiberCount; f++) {
            const nodes = [];
            const baseY = 82 + (usableH / (fiberCount - 1)) * f;
            for (let i = 0; i < nodesPerFiber; i++) {
                const t = i / (nodesPerFiber - 1);
                const x = marginX + t * usableW;
                const isOxygenBridge = i % 2 === 1;
                nodes.push({
                    bx: x,
                    by: baseY + (isOxygenBridge ? -5 : 5),
                    isOxygenBridge,
                    phase: f * 0.7 + i * 0.35
                });
            }
            this.chains.push({ type: "wood", nodes });
        }
    }

    // 生成防重疊的 2D 剛體分子（水、氧氣、二氧化碳、空氣）
    buildCollidingMolecules(id) {
        this.bodies = [];
        const specs = [];

        if (id === "water") {
            for (let i = 0; i < 20; i++) specs.push({ kind: "H2O", colR: 26, mass: 1.8, speed: 68 });
        } else if (id === "oxygen") {
            for (let i = 0; i < 14; i++) specs.push({ kind: "O2", colR: 27, mass: 3.2, speed: 135 });
        } else if (id === "co2") {
            for (let i = 0; i < 12; i++) specs.push({ kind: "CO2", colR: 34, mass: 4.4, speed: 120 });
        } else if (id === "air") {
            for (let i = 0; i < 12; i++) specs.push({ kind: "N2", colR: 25, mass: 2.8, speed: 145 });
            for (let i = 0; i < 4; i++) specs.push({ kind: "O2", colR: 26, mass: 3.2, speed: 135 });
            for (let i = 0; i < 2; i++) specs.push({ kind: "CO2", colR: 33, mass: 4.4, speed: 115 });
        }

        const pad = 18;
        const minY = id === "water" ? this.height * 0.14 : pad;

        for (const sp of specs) {
            let placed = false;
            for (let attempt = 0; attempt < 250; attempt++) {
                const x = pad + sp.colR + Math.random() * Math.max(20, this.width - 2 * (pad + sp.colR));
                const y = minY + sp.colR + Math.random() * Math.max(20, this.height - minY - pad - 2 * sp.colR);

                let overlap = false;
                for (const other of this.bodies) {
                    const dist = Math.hypot(x - other.x, y - other.y);
                    if (dist < sp.colR + other.colR + 6) {
                        overlap = true;
                        break;
                    }
                }

                if (!overlap) {
                    const dir = Math.random() * Math.PI * 2;
                    const speed = sp.speed * (0.75 + Math.random() * 0.5);
                    this.bodies.push({
                        kind: sp.kind,
                        x,
                        y,
                        vx: Math.cos(dir) * speed,
                        vy: Math.sin(dir) * speed,
                        angle: Math.random() * Math.PI * 2,
                        vAngle: (Math.random() - 0.5) * 2.2,
                        colR: sp.colR,
                        mass: sp.mass
                    });
                    placed = true;
                    break;
                }
            }
            if (!placed) break;
        }
    }

    // 2D 剛體彈性碰撞物理引擎（每幀 4 次子步進確保絕不重疊）
    stepPhysics(dt) {
        const subSteps = 4;
        const subDt = Math.min(dt, 0.033) / subSteps;
        const pad = 12;
        const topLimit = this.substanceId === "water" ? this.height * 0.12 : pad;

        for (let step = 0; step < subSteps; step++) {
            // 1. 移動與邊界反彈
            for (const b of this.bodies) {
                b.x += b.vx * subDt;
                b.y += b.vy * subDt;
                b.angle += b.vAngle * subDt;

                if (b.x - b.colR < pad) {
                    b.x = pad + b.colR;
                    b.vx = Math.abs(b.vx);
                } else if (b.x + b.colR > this.width - pad) {
                    b.x = this.width - pad - b.colR;
                    b.vx = -Math.abs(b.vx);
                }

                if (b.y - b.colR < topLimit) {
                    b.y = topLimit + b.colR;
                    b.vy = Math.abs(b.vy);
                } else if (b.y + b.colR > this.height - pad) {
                    b.y = this.height - pad - b.colR;
                    b.vy = -Math.abs(b.vy);
                }
            }

            // 2. 分子間完全彈性碰撞與位置分離
            for (let i = 0; i < this.bodies.length; i++) {
                for (let j = i + 1; j < this.bodies.length; j++) {
                    const a = this.bodies[i];
                    const b = this.bodies[j];
                    let dx = b.x - a.x;
                    let dy = b.y - a.y;
                    let dist = Math.hypot(dx, dy);
                    const minDist = a.colR + b.colR + 2;

                    if (dist < minDist) {
                        if (dist < 0.001) {
                            dx = 1;
                            dy = 0;
                            dist = 1;
                        }
                        const nx = dx / dist;
                        const ny = dy / dist;

                        // 分離重疊距離
                        const overlap = minDist - dist;
                        const invMassA = 1 / a.mass;
                        const invMassB = 1 / b.mass;
                        const totalInvMass = invMassA + invMassB;

                        a.x -= nx * overlap * (invMassA / totalInvMass);
                        a.y -= ny * overlap * (invMassA / totalInvMass);
                        b.x += nx * overlap * (invMassB / totalInvMass);
                        b.y += ny * overlap * (invMassB / totalInvMass);

                        // 沿法線方向計算彈性碰撞衝量
                        const rvx = b.vx - a.vx;
                        const rvy = b.vy - a.vy;
                        const velAlongNormal = rvx * nx + rvy * ny;

                        if (velAlongNormal < 0) {
                            const restitution = 1.0;
                            const impulse = (-(1 + restitution) * velAlongNormal) / totalInvMass;
                            a.vx -= impulse * invMassA * nx;
                            a.vy -= impulse * invMassA * ny;
                            b.vx += impulse * invMassB * nx;
                            b.vy += impulse * invMassB * ny;

                            // 碰撞時帶出輕微自轉變化
                            const tangentSpin = (rvx * -ny + rvy * nx) * 0.004;
                            a.vAngle = Math.max(-3.2, Math.min(3.2, a.vAngle + tangentSpin));
                            b.vAngle = Math.max(-3.2, Math.min(3.2, b.vAngle - tangentSpin));
                        }
                    }
                }
            }
        }
    }

    /* ================= 繪圖輔助函式 ================= */

    drawSphere(x, y, r, color, symbol, textColor = "#ffffff") {
        const ctx = this.ctx;
        const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.1, x, y, r);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.28, color);
        grad.addColorStop(1, shadeColor(color, -42));

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.stroke();

        if (this.showSymbols && symbol) {
            ctx.fillStyle = textColor;
            const fontSize = symbol.length >= 3 ? Math.max(9, r * 0.62) : Math.max(10, r * 0.82);
            ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(symbol, x, y + 0.5);
        }
    }

    drawBondLine(x1, y1, x2, y2, width = 4, color = "rgba(203, 213, 225, 0.78)", dashed = false) {
        const ctx = this.ctx;
        ctx.save();
        ctx.beginPath();
        if (dashed) ctx.setLineDash([6, 6]);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.strokeStyle = color;
        ctx.stroke();
        ctx.restore();
    }

    /* ================= 各種物質渲染 ================= */

    render(dt) {
        const ctx = this.ctx;
        if (this.isMoving) {
            this.time += dt;
            if (this.geom3D && !this.dragging) {
                this.rotY += dt * 0.28;
            }
            if (this.bodies.length > 0) {
                this.stepPhysics(dt);
            }
        }

        // 畫布深色顯微背景
        const bgGrad = ctx.createRadialGradient(
            this.width * 0.5,
            this.height * 0.45,
            20,
            this.width * 0.5,
            this.height * 0.5,
            Math.max(this.width, this.height) * 0.75
        );
        bgGrad.addColorStop(0, "#132138");
        bgGrad.addColorStop(1, "#070d19");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, this.width, this.height);

        // 液體水加上微弱水面線
        if (this.substanceId === "water") {
            const surfaceY = this.height * 0.12;
            ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
            ctx.fillRect(0, surfaceY, this.width, this.height - surfaceY);
            ctx.beginPath();
            ctx.moveTo(0, surfaceY);
            ctx.lineTo(this.width, surfaceY);
            ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (this.geom3D) {
            this.render3D();
        } else if (this.lattice.length > 0) {
            this.renderLattice();
        } else if (this.chains.length > 0) {
            this.renderChains();
        } else if (this.bodies.length > 0) {
            this.renderBodies();
        }
    }

    render3D() {
        const cx = this.width * 0.5;
        const cy = this.height * 0.52;
        const baseScale = Math.min(this.width, this.height) * 0.21;
        const fov = 8.5;

        const cosY = Math.cos(this.rotY);
        const sinY = Math.sin(this.rotY);
        const cosX = Math.cos(this.rotX);
        const sinX = Math.sin(this.rotX);

        const vibAmp = this.isMoving ? 0.015 : 0;

        // 投影所有 3D 原子
        const projected = this.geom3D.atoms.map((a, idx) => {
            const vx = a.x + Math.sin(this.time * 7 + idx * 1.7) * vibAmp;
            const vy = a.y + Math.cos(this.time * 6.5 + idx * 2.1) * vibAmp;
            const vz = a.z;

            const x1 = vx * cosY - vz * sinY;
            const z1 = vx * sinY + vz * cosY;
            const y2 = vy * cosX - z1 * sinX;
            const z2 = vy * sinX + z1 * cosX;

            const persp = fov / (fov - z2);
            return {
                sx: cx + x1 * baseScale * persp,
                sy: cy + y2 * baseScale * persp,
                z: z2,
                sr: a.r * persp * (Math.min(this.width, this.height) / 500),
                atom: a,
                idx
            };
        });

        // 組合所有需繪製物件（鍵結 + 球體）按深度排序
        const drawables = [];

        this.geom3D.bonds.forEach((b) => {
            const pa = projected[b.a];
            const pb = projected[b.b];
            drawables.push({
                kind: "bond",
                z: (pa.z + pb.z) * 0.5 - 0.05,
                pa,
                pb,
                type: b.type
            });
        });

        projected.forEach((p) => {
            drawables.push({ kind: "atom", z: p.z, p });
        });

        drawables.sort((u, v) => u.z - v.z);

        for (const item of drawables) {
            if (item.kind === "bond") {
                if (item.type === "weak") {
                    this.drawBondLine(
                        item.pa.sx,
                        item.pa.sy,
                        item.pb.sx,
                        item.pb.sy,
                        2,
                        "rgba(148, 163, 184, 0.55)",
                        true
                    );
                } else {
                    const w = this.substanceId === "sulphur" ? 5 : 4.2;
                    this.drawBondLine(
                        item.pa.sx,
                        item.pa.sy,
                        item.pb.sx,
                        item.pb.sy,
                        w,
                        "rgba(226, 232, 240, 0.78)",
                        false
                    );
                }
            } else {
                const { sx, sy, sr, atom } = item.p;
                this.drawSphere(sx, sy, Math.max(7, sr), atom.color, atom.symbol, atom.textColor);
            }
        }

        // 教材參考圖對應標註（僅在非測驗詳情頁顯示，免洩漏答案）
        if (this.interactive && this.showSymbols) {
            this.renderTextbookCallouts(projected);
        }
    }

    renderTextbookCallouts(projected) {
        const ctx = this.ctx;
        ctx.save();
        ctx.font = "700 13px -apple-system, BlinkMacSystemFont, PingFang HK, sans-serif";

        if (this.substanceId === "sulphur") {
            // 標註中央 S8 皇冠分子
            const targetAtom = projected[0];
            const lx = Math.min(this.width - 125, targetAtom.sx + 78);
            const ly = Math.max(58, targetAtom.sy - 68);
            this.drawCallout(targetAtom.sx, targetAtom.sy - targetAtom.sr, lx, ly, "硫原子 (S)");

            const bx = Math.max(18, this.width * 0.5 - 165);
            const by = this.height - 38;
            this.drawPillLabel(bx, by, "皇冠狀硫分子 (S₈)");
        } else if (this.substanceId === "graphite") {
            this.drawPillLabel(16, this.height - 86, "實線：層內強共價鍵");
            this.drawPillLabel(16, this.height - 46, "虛線：層間弱引力（容易滑動）");
        } else if (this.substanceId === "diamond") {
            this.drawPillLabel(16, this.height - 46, "每個碳原子連接 4 個碳原子（立體四面體網狀）");
        } else if (this.substanceId === "phosphorus") {
            this.drawPillLabel(16, this.height - 46, "每個磷分子 (P₄) 呈正四面體結構");
        }
        ctx.restore();
    }

    drawCallout(ax, ay, lx, ly, text) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(lx, ly + 10);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        this.drawPillLabel(lx - 8, ly - 6, text);
    }

    drawPillLabel(x, y, text) {
        const ctx = this.ctx;
        const padX = 10;
        const metrics = ctx.measureText(text);
        const w = metrics.width + padX * 2;
        const h = 28;

        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e0f2fe";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(text, x + padX, y + h / 2);
    }

    renderLattice() {
        const vib = this.isMoving ? 2.1 : 0;
        for (const p of this.lattice) {
            const ox = Math.sin(this.time * 9 + p.phase) * vib;
            const oy = Math.cos(this.time * 8.2 + p.phase * 1.3) * vib;
            this.drawSphere(p.bx + ox, p.by + oy, p.r, p.color, p.symbol, p.textColor);
        }
    }

    renderChains() {
        const vib = this.isMoving ? 3.2 : 0;

        for (const chain of this.chains) {
            const pts = chain.nodes.map((n) => ({
                ...n,
                x: n.bx + Math.cos(this.time * 2.4 + n.phase) * vib * 0.5,
                y: n.by + Math.sin(this.time * 2.8 + n.phase) * vib
            }));

            // 先畫主鏈共價鍵
            for (let i = 0; i < pts.length - 1; i++) {
                this.drawBondLine(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, 4.5, "rgba(203,213,225,0.65)");
            }

            if (chain.type === "plastic") {
                // 聚乙烯：每個碳原子連接上下 2 粒氫原子
                pts.forEach((p, idx) => {
                    const hDist = 20;
                    const h1y = p.y - hDist;
                    const h2y = p.y + hDist;
                    this.drawBondLine(p.x, p.y, p.x, h1y, 2.5, "rgba(203,213,225,0.5)");
                    this.drawBondLine(p.x, p.y, p.x, h2y, 2.5, "rgba(203,213,225,0.5)");
                    this.drawSphere(p.x, h1y, 8.5, "#e2e8f0", "H", "#0f172a");
                    this.drawSphere(p.x, h2y, 8.5, "#e2e8f0", "H", "#0f172a");
                    this.drawSphere(p.x, p.y, 14, "#475569", "C", "#ffffff");
                });
            } else {
                // 木頭纖維素：平行纖維束（碳環節 + 氧橋鍵 + 氫側基）
                pts.forEach((p) => {
                    if (p.isOxygenBridge) {
                        this.drawSphere(p.x, p.y, 13, "#ef4444", "O", "#ffffff");
                    } else {
                        const hy = p.y - 19;
                        this.drawBondLine(p.x, p.y, p.x, hy, 2.5, "rgba(203,213,225,0.5)");
                        this.drawSphere(p.x, hy, 8, "#e2e8f0", "H", "#0f172a");
                        this.drawSphere(p.x, p.y, 14.5, "#64748b", "C", "#ffffff");
                    }
                });
            }
        }
    }

    renderBodies() {
        for (const b of this.bodies) {
            const cos = Math.cos(b.angle);
            const sin = Math.sin(b.angle);
            const toWorld = (lx, ly) => ({
                x: b.x + lx * cos - ly * sin,
                y: b.y + lx * sin + ly * cos
            });

            if (b.kind === "H2O") {
                // V 形水分子（鍵角約 104.5°）
                const oPos = toWorld(0, -4);
                const h1 = toWorld(-14, 10);
                const h2 = toWorld(14, 10);
                this.drawBondLine(oPos.x, oPos.y, h1.x, h1.y, 3.5);
                this.drawBondLine(oPos.x, oPos.y, h2.x, h2.y, 3.5);
                this.drawSphere(h1.x, h1.y, 10, "#e2e8f0", "H", "#0f172a");
                this.drawSphere(h2.x, h2.y, 10, "#e2e8f0", "H", "#0f172a");
                this.drawSphere(oPos.x, oPos.y, 15, "#ef4444", "O", "#ffffff");
            } else if (b.kind === "O2") {
                const p1 = toWorld(-11, 0);
                const p2 = toWorld(11, 0);
                this.drawBondLine(p1.x, p1.y, p2.x, p2.y, 5);
                this.drawSphere(p1.x, p1.y, 14, "#ef4444", "O", "#ffffff");
                this.drawSphere(p2.x, p2.y, 14, "#ef4444", "O", "#ffffff");
            } else if (b.kind === "N2") {
                const p1 = toWorld(-10.5, 0);
                const p2 = toWorld(10.5, 0);
                this.drawBondLine(p1.x, p1.y, p2.x, p2.y, 5);
                this.drawSphere(p1.x, p1.y, 13.5, "#3b82f6", "N", "#ffffff");
                this.drawSphere(p2.x, p2.y, 13.5, "#3b82f6", "N", "#ffffff");
            } else if (b.kind === "CO2") {
                // 直線形 O=C=O
                const o1 = toWorld(-20, 0);
                const c = toWorld(0, 0);
                const o2 = toWorld(20, 0);
                this.drawBondLine(o1.x, o1.y, o2.x, o2.y, 5);
                this.drawSphere(o1.x, o1.y, 12.5, "#ef4444", "O", "#ffffff");
                this.drawSphere(o2.x, o2.y, 12.5, "#ef4444", "O", "#ffffff");
                this.drawSphere(c.x, c.y, 13.5, "#475569", "C", "#ffffff");
            }
        }
    }
}

function shadeColor(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + percent));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + percent));
    const b = Math.max(0, Math.min(255, (num & 0x0000ff) + percent));
    return `rgb(${r},${g},${b})`;
}

/* =========================================================
   3. 介面渲染與事件綁定
   ========================================================= */

const detailSim = new ParticleSimulator(microCanvas, true);
const quizSim = new ParticleSimulator(quizCanvas, false);

let magTimers = [];

function clearMagTimers() {
    magTimers.forEach((t) => clearTimeout(t));
    magTimers = [];
}

function playZoomTransition(substance) {
    clearMagTimers();
    zoomPhoto.src = substance.image;
    zoomPhoto.alt = substance.name;

    zoomOverlay.classList.remove("playing");
    void zoomOverlay.offsetWidth; // 重新觸發 CSS 動畫
    zoomOverlay.classList.add("playing");

    magBadge.textContent = "1× 肉眼宏觀觀察";
    magTimers.push(setTimeout(() => (magBadge.textContent = "1,000× 微細結構"), 380));
    magTimers.push(setTimeout(() => (magBadge.textContent = "1,000,000× 分子層級"), 820));
    magTimers.push(setTimeout(() => (magBadge.textContent = "10,000,000× 微觀粒子視角"), 1250));
}

function renderGallery() {
    cardGrid.innerHTML = "";
    const list =
        state.filter === "all"
            ? SUBSTANCES
            : SUBSTANCES.filter((s) => s.category === state.filter);

    list.forEach((item) => {
        const card = document.createElement("article");
        card.className = "substance-card";
        card.innerHTML = `
      <div class="card-photo-wrap">
        <img src="${item.image}" alt="${item.name}實物圖" loading="lazy" />
        <span class="card-tag tag-${item.category}">${item.categoryLabel}</span>
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <h3>${item.name}</h3>
          <span class="card-formula">${item.formula}</span>
        </div>
        <p class="card-desc">${item.macroDesc}</p>
        <div class="card-cta">點擊放大探索微觀粒子 →</div>
      </div>
    `;
        card.addEventListener("click", () => openDetail(item));
        cardGrid.appendChild(card);
    });
}

function switchView(name) {
    [galleryView, detailView, quizView].forEach((v) => v.classList.remove("active"));
    btnGallery.classList.toggle("active", name !== "quiz");
    btnQuiz.classList.toggle("active", name === "quiz");

    if (name === "gallery") galleryView.classList.add("active");
    if (name === "detail") detailView.classList.add("active");
    if (name === "quiz") quizView.classList.add("active");
}

function openDetail(substance) {
    state.current = substance;
    switchView("detail");

    document.getElementById("detailName").textContent = substance.name;
    document.getElementById("detailFormula").textContent = substance.formula;
    document.getElementById("detailCategory").textContent = `${substance.categoryLabel}｜${substance.state}`;
    document.getElementById("infoMacroImg").src = substance.image;
    document.getElementById("infoMacroImg").alt = substance.name;
    document.getElementById("infoMacroDesc").textContent = substance.macroDesc;
    document.getElementById("infoMicroDesc").textContent = substance.microDesc;

    const ul = document.getElementById("infoKeyPoints");
    ul.innerHTML = substance.keyPoints.map((pt) => `<li>${pt}</li>`).join("");

    const legendEl = document.getElementById("legendList");
    legendEl.innerHTML = substance.legend
        .map(
            (lg) => `
      <span class="legend-item">
        <span class="legend-dot" style="background:${lg.color};color:${lg.textColor}">${lg.symbol}</span>
        <span>${lg.label}</span>
      </span>`
        )
        .join("");

    rotateHint.classList.toggle("hidden", !substance.is3D);

    detailSim.showSymbols = state.showSymbols;
    detailSim.isMoving = state.isMoving;
    detailSim.resize();
    detailSim.setSubstance(substance.id);

    playZoomTransition(substance);
}

/* ================= 考考你挑戰模式 ================= */

function startNewQuizQuestion() {
    state.quizAnswered = false;
    const feedback = document.getElementById("quizFeedback");
    feedback.className = "quiz-feedback hidden";

    const pool = SUBSTANCES;
    let answer = pool[Math.floor(Math.random() * pool.length)];
    if (state.quizCurrent && pool.length > 1) {
        while (answer.id === state.quizCurrent.id) {
            answer = pool[Math.floor(Math.random() * pool.length)];
        }
    }
    state.quizCurrent = answer;

    // 抽出 3 個干擾選項
    const distractors = pool
        .filter((s) => s.id !== answer.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    const options = [answer, ...distractors].sort(() => Math.random() - 0.5);

    document.getElementById("quizHintText").textContent = answer.quizHint;

    const optWrap = document.getElementById("quizOptions");
    optWrap.innerHTML = "";
    options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-opt-btn";
        btn.textContent = `${opt.name}`;
        btn.addEventListener("click", () => handleQuizAnswer(btn, opt, answer));
        optWrap.appendChild(btn);
    });

    quizSim.showSymbols = state.quizShowSymbols;
    quizSim.isMoving = true;
    quizSim.resize();
    quizSim.setSubstance(answer.id);
}

function handleQuizAnswer(clickedBtn, chosen, answer) {
    if (state.quizAnswered) return;
    state.quizAnswered = true;
    state.quizTotal += 1;

    const allBtns = document.querySelectorAll(".quiz-opt-btn");
    allBtns.forEach((b) => {
        b.disabled = true;
        if (b.textContent === answer.name) {
            b.classList.add("correct");
        }
    });

    const feedback = document.getElementById("quizFeedback");
    if (chosen.id === answer.id) {
        state.quizScore += 1;
        feedback.className = "quiz-feedback correct";
        feedback.innerHTML = `<strong>答對了！</strong> 這是<strong>${answer.name}（${answer.formula}）</strong>，屬於${answer.categoryLabel}。<br>${answer.microDesc}`;
    } else {
        clickedBtn.classList.add("wrong");
        feedback.className = "quiz-feedback wrong";
        feedback.innerHTML = `<strong>差一點！</strong> 正確答案是<strong>${answer.name}（${answer.formula}）</strong>，屬於${answer.categoryLabel}。<br>${answer.microDesc}`;
    }

    document.getElementById("quizScore").textContent = state.quizScore;
    document.getElementById("quizTotal").textContent = state.quizTotal;

    // 揭曉化學符號
    quizSim.showSymbols = true;
}

/* ================= 按鈕事件與主循環 ================= */

document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        state.filter = chip.dataset.filter;
        renderGallery();
    });
});

btnGallery.addEventListener("click", () => switchView("gallery"));
btnBack.addEventListener("click", () => switchView("gallery"));

btnQuiz.addEventListener("click", () => {
    switchView("quiz");
    startNewQuizQuestion();
});

btnReplay.addEventListener("click", () => {
    if (state.current) playZoomTransition(state.current);
});

btnToggleSymbols.addEventListener("click", () => {
    state.showSymbols = !state.showSymbols;
    detailSim.showSymbols = state.showSymbols;
    btnToggleSymbols.textContent = state.showSymbols ? "符號：顯示" : "符號：隱藏";
    btnToggleSymbols.classList.toggle("active", state.showSymbols);
});

btnToggleMotion.addEventListener("click", () => {
    state.isMoving = !state.isMoving;
    detailSim.isMoving = state.isMoving;
    btnToggleMotion.textContent = state.isMoving ? "動態：進行中" : "動態：已定格";
    btnToggleMotion.classList.toggle("active", state.isMoving);
});

document.getElementById("btnQuizSymbolToggle").addEventListener("click", (e) => {
    state.quizShowSymbols = !state.quizShowSymbols;
    quizSim.showSymbols = state.quizShowSymbols;
    e.target.textContent = state.quizShowSymbols ? "提示符號：顯示" : "提示符號：隱藏";
    e.target.classList.toggle("active", state.quizShowSymbols);
});

document.getElementById("btnNextQuestion").addEventListener("click", startNewQuizQuestion);

window.addEventListener("resize", () => {
    if (detailView.classList.contains("active")) detailSim.resize();
    if (quizView.classList.contains("active")) quizSim.resize();
});

// 主動畫迴圈
let lastTs = performance.now();
function animate(ts) {
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    if (detailView.classList.contains("active")) {
        detailSim.render(dt);
    }
    if (quizView.classList.contains("active")) {
        quizSim.render(dt);
    }

    requestAnimationFrame(animate);
}

// 啟動
renderGallery();
requestAnimationFrame(animate);