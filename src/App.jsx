import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";

const BLUE = "#1E5EFF";
const BLUE_DEEP = "#0A2FA8";
const BLUE_LIGHT = "#6E9BFF";
const INK = "#0B1220";
const MUTED = "#7A8699";

// ---------- face texture painter ----------
function makeFaceTexture(label) {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");

  const g = ctx.createRadialGradient(size * 0.38, size * 0.38, size * 0.1, size / 2, size / 2, size * 0.55);
  g.addColorStop(0, "#5B8CFF");
  g.addColorStop(0.55, "#2B63F0");
  g.addColorStop(1, "#0A2FA8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.translate(size / 2, size / 2);

  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 4;
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.385, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (label === "H") {
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 30, size * 0.27, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 " + size * 0.42 + "px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillText("H", 0, -14);
    ctx.shadowColor = "transparent";
    ctx.font = "700 " + size * 0.075 + "px Arial, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText("H E A D S", 0, size * 0.24);
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = size * 0.31;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 " + size * 0.42 + "px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillText("T", 0, -14);
    ctx.shadowColor = "transparent";
    ctx.font = "700 " + size * 0.075 + "px Arial, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText("T A I L S", 0, size * 0.24);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  return tex;
}

function tick(S, dt) {
  const { coin } = S;
  if (!coin) return;

  if (S.phase === "idle") {
    S.idleT += dt;
    coin.position.y = S.restY + Math.sin(S.idleT * 1.6) * 0.08;
    coin.rotation.z += dt * 0.35;
  }

  if (S.phase === "toss") {
    S.t += dt;
    const D = 1.5;
    const p = Math.min(S.t / D, 1);
    coin.position.y = S.restY + 4.2 * Math.sin(Math.PI * p);
    const ease = 1 - Math.pow(1 - p, 3);
    coin.rotation.x = S.startXRot + (S.targetXRot - S.startXRot) * ease;
    coin.rotation.z += S.spinSpeed * dt * (1 - p * 0.6);
    if (p >= 1) {
      coin.rotation.x = S.targetXRot;
      S.phase = "land";
      S.t = 0;
      S.shake = 1;
      burstParticles(S);
      if (S.onLand) S.onLand();
    }
  }

  if (S.phase === "land") {
    S.t += dt;
    const b = Math.abs(Math.sin(S.t * 9)) * Math.exp(-S.t * 4.5) * 0.9;
    coin.position.y = S.restY + b;
    coin.rotation.z += dt * 1.2 * Math.exp(-S.t * 3);
    if (S.t > 1.1) {
      S.phase = "idle";
      S.idleT = 0;
    }
  }

  if (S.pMat.opacity > 0) {
    const pos = S.pGeo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += S.pVel[i] * dt;
      pos[i + 1] += S.pVel[i + 1] * dt;
      pos[i + 2] += S.pVel[i + 2] * dt;
      S.pVel[i + 1] -= 6 * dt;
    }
    S.pGeo.attributes.position.needsUpdate = true;
    S.pMat.opacity = Math.max(0, S.pMat.opacity - dt * 0.9);
  }
}

function burstParticles(S) {
  const pos = S.pGeo.attributes.position.array;
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = S.coin.position.x;
    pos[i + 1] = S.restY;
    pos[i + 2] = S.coin.position.z;
    const a = Math.random() * Math.PI * 2;
    const v = 1.5 + Math.random() * 2.5;
    S.pVel[i] = Math.cos(a) * v;
    S.pVel[i + 1] = 1.5 + Math.random() * 2.5;
    S.pVel[i + 2] = Math.sin(a) * v;
  }
  S.pGeo.attributes.position.needsUpdate = true;
  S.pMat.opacity = 1;
}

export default function App() {
  const mountRef = useRef(null);
  const stateRef = useRef({});
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState({ heads: 0, tails: 0 });
  const [history, setHistory] = useState([]);
  const [banner, setBanner] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    const W = mount.clientWidth;
    const H = mount.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
    camera.position.set(0, 3.2, 9.5);
    camera.lookAt(0, 1.6, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 0.95);
    key.position.set(4, 8, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -6;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9db9ff, 0.6);
    rim.position.set(-5, 3, -4);
    scene.add(rim);
    const fill = new THREE.PointLight(0x6e9bff, 0.7, 30);
    fill.position.set(0, 2, 5);
    scene.add(fill);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    const R = 1.6, T = 0.22;
    const headsTex = makeFaceTexture("H");
    const tailsTex = makeFaceTexture("T");
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x0a2fa8, metalness: 0.85, roughness: 0.3 });
    const headsMat = new THREE.MeshStandardMaterial({ map: headsTex, metalness: 0.6, roughness: 0.28 });
    const tailsMat = new THREE.MeshStandardMaterial({ map: tailsTex, metalness: 0.6, roughness: 0.28 });
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(R, R, T, 96), [edgeMat, headsMat, tailsMat]);
    coin.castShadow = true;
    coin.rotation.x = Math.PI / 2;
    coin.position.y = 1.6;
    scene.add(coin);

    const P = 90;
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P * 3), 3));
    const pMat = new THREE.PointsMaterial({ color: 0x1e5eff, size: 0.075, transparent: true, opacity: 0 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    const pVel = new Float32Array(P * 3);

    const S = stateRef.current;
    Object.assign(S, {
      renderer, scene, camera, coin, particles, pVel, pMat, pGeo,
      phase: "idle",
      t: 0,
      spinSpeed: 0,
      startXRot: Math.PI / 2,
      targetXRot: Math.PI / 2,
      restY: 1.6,
      outcome: null,
      onLand: null,
      idleT: 0,
      shake: 0,
    });

    const clock = new THREE.Clock();
    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.033);
      tick(S, dt);
      if (S.shake > 0) {
        S.shake -= dt * 3;
        const s = Math.max(S.shake, 0) * 0.12;
        camera.position.x = (Math.random() - 0.5) * s;
        camera.position.y = 3.2 + (Math.random() - 0.5) * s;
      } else {
        camera.position.x = 0;
        camera.position.y = 3.2;
      }
      renderer.render(scene, camera);
    };
    loop();

    const onResize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const flip = useCallback(() => {
    const S = stateRef.current;
    if (!S.coin || S.phase === "toss") return;

    const outcome = Math.random() < 0.5 ? "heads" : "tails";
    const halfTurns = 8 + Math.floor(Math.random() * 5);
    const base = Math.PI / 2 + (outcome === "tails" ? Math.PI : 0);
    const cur = S.coin.rotation.x;
    const curMod = ((cur % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = base - curMod;
    if (delta < 0) delta += Math.PI * 2;
    S.startXRot = cur;
    S.targetXRot = cur + halfTurns * Math.PI * 2 + delta;
    S.spinSpeed = 6 + Math.random() * 4;
    S.outcome = outcome;
    S.phase = "toss";
    S.t = 0;

    setFlipping(true);
    setBanner(false);
    setResult(null);

    S.onLand = () => {
      setFlipping(false);
      setResult(outcome);
      setBanner(true);
      setStats((s) => ({ ...s, [outcome]: s[outcome] + 1 }));
      setHistory((h) => [outcome, ...h].slice(0, 24));
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.code === "Space") { e.preventDefault(); flip(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip]);

  const total = stats.heads + stats.tails;
  const hp = total ? Math.round((stats.heads / total) * 100) : 50;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FFFFFF",
      color: INK,
      fontFamily: "'Inter','Segoe UI',system-ui,sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      userSelect: "none",
      overflow: "hidden",
    }}>
      <header style={{ textAlign: "center", paddingTop: 40 }}>
        <div style={{
          display: "inline-block",
          fontSize: 11, fontWeight: 700, letterSpacing: "0.22em",
          color: BLUE, border: "1px solid " + BLUE + "33",
          padding: "6px 16px", borderRadius: 100, marginBottom: 16,
          background: BLUE + "08",
        }}>
          COIN FLIP · WEBGL
        </div>
        <h1 style={{
          margin: 0, fontSize: "clamp(34px,5.5vw,58px)", fontWeight: 900,
          letterSpacing: "-0.035em", lineHeight: 1,
        }}>
          Heads or <span style={{ color: BLUE }}>Tails</span>
        </h1>
        <p style={{ color: MUTED, marginTop: 10, fontSize: 14 }}>
          Click the coin, hit the button, or press <kbd style={{
            border: "1px solid #D6DCE6", borderRadius: 6, padding: "2px 8px",
            fontSize: 12, background: "#F5F7FA", fontFamily: "inherit",
          }}>Space</kbd>
        </p>
      </header>

      <div
        ref={mountRef}
        onClick={flip}
        style={{
          width: "min(92vw, 760px)",
          height: "min(52vh, 440px)",
          cursor: flipping ? "default" : "pointer",
          position: "relative",
        }}
      />

      <div style={{ height: 56, display: "flex", alignItems: "center" }}>
        {banner && result && (
          <div style={{
            fontSize: 30, fontWeight: 900, letterSpacing: "-0.02em",
            color: BLUE, animation: "pop 0.45s cubic-bezier(0.34,1.56,0.64,1)",
          }}>
            {result === "heads" ? "HEADS" : "TAILS"}
          </div>
        )}
        {!banner && flipping && (
          <div style={{ color: MUTED, fontSize: 14, letterSpacing: "0.1em", animation: "pulse 0.8s infinite" }}>
            IN THE AIR…
          </div>
        )}
      </div>

      <button
        onClick={flip}
        disabled={flipping}
        style={{
          background: flipping ? "#E8ECF3" : "linear-gradient(135deg, " + BLUE_LIGHT + ", " + BLUE + " 55%, " + BLUE_DEEP + ")",
          color: flipping ? MUTED : "#fff",
          border: "none", borderRadius: 100,
          padding: "16px 56px", fontSize: 15, fontWeight: 800,
          letterSpacing: "0.08em", cursor: flipping ? "default" : "pointer",
          boxShadow: flipping ? "none" : "0 12px 32px " + BLUE + "55",
          transition: "transform 0.15s, box-shadow 0.2s",
          transform: flipping ? "scale(0.97)" : "scale(1)",
        }}
      >
        {flipping ? "FLIPPING" : "FLIP COIN"}
      </button>

      {total > 0 && (
        <div style={{
          width: "min(92vw, 480px)", marginTop: 32, marginBottom: 48,
          background: "#F8FAFD", border: "1px solid #E4E9F1",
          borderRadius: 20, padding: "22px 26px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.14em", color: MUTED }}>
              {total} FLIP{total !== 1 ? "S" : ""}
            </span>
            <button
              onClick={() => { setStats({ heads: 0, tails: 0 }); setHistory([]); }}
              style={{ background: "none", border: "none", color: BLUE, fontSize: 12, fontWeight: 700, cursor: "pointer", padding: 0 }}
            >
              RESET
            </button>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: "#E4E9F1", overflow: "hidden", marginBottom: 8 }}>
            <div style={{
              height: "100%", width: hp + "%", borderRadius: 4,
              background: "linear-gradient(90deg, " + BLUE_LIGHT + ", " + BLUE + ")",
              transition: "width 0.5s cubic-bezier(0.22,1,0.36,1)",
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600 }}>
            <span style={{ color: BLUE }}>Heads {stats.heads} ({hp}%)</span>
            <span style={{ color: INK }}>Tails {stats.tails} ({100 - hp}%)</span>
          </div>
          {history.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
              {history.map((h, i) => (
                <span key={i} style={{
                  width: 26, height: 26, borderRadius: "50%",
                  display: "grid", placeItems: "center",
                  fontSize: 10, fontWeight: 900,
                  background: h === "heads" ? BLUE : "#fff",
                  color: h === "heads" ? "#fff" : INK,
                  border: h === "heads" ? "none" : "1.5px solid #C9D2E0",
                  opacity: 1 - i * 0.03,
                }}>
                  {h === "heads" ? "H" : "T"}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <style>{"@keyframes pop { 0% { opacity: 0; transform: scale(0.5) translateY(10px); } 100% { opacity: 1; transform: scale(1) translateY(0); } } @keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }"}</style>
    </div>
  );
}
