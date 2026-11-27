import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * "O mar agora": a gravura viva da capa.
 *
 * Uma cena 3D (three.js) desenhada como gravura de jornal: o mar é uma malha
 * cujas linhas engrossam na sombra e afinam na luz, como num talho de madeira.
 * A altura das ondas, a velocidade e a posição do sol vêm do boletim real.
 *
 * Cuidados:
 *  - só anima enquanto está na tela e a aba está visível;
 *  - com "reduzir movimento" desenha um quadro parado;
 *  - sem WebGL, quem chama mostra uma gravura estática (prop `aoFalhar`).
 */

export interface MarAgoraProps {
  /** Altura das ondas em metros (null = valor padrão). */
  ondas: number | null;
  /** Vento em km/h (null = valor padrão). */
  vento: number | null;
  /** É dia? */
  dia: boolean;
  /** 0 = nascer do sol, 1 = pôr do sol. Fora de [0,1] é noite. */
  progressoSol: number;
  aoFalhar?: () => void;
  className?: string;
}

const PAPEL = "#FAF8F5";
const TINTA = "#17334d";
const TURQUESA = "#2FA6A0";
const TERRA = "#DE5E32";
const NOITE = "#0c1c2a";
const LUAR = "#EDE6DA";
const TERRA_CLARA = "#F2A27C";

const LINHAS = 58;
const D_PERTO = 3.2;
const D_LONGE = 78;
const CAM_Z = 9;

// A mesma onda no shader e no JavaScript (os barcos precisam flutuar nela).
const ONDA_GLSL = /* glsl */ `
  float onda(vec2 p, float t) {
    float h = sin(p.x * 0.33 + t * 0.9 + p.y * 0.16) * 0.42;
    h += sin(p.x * 0.78 - t * 1.25 + p.y * 0.47) * 0.20;
    h += sin(p.y * 0.55 + t * 0.75) * 0.30;
    h += sin(p.x * 1.6 + p.y * 1.05 + t * 1.8) * 0.07;
    return h;
  }
`;
function onda(x: number, z: number, t: number) {
  let h = Math.sin(x * 0.33 + t * 0.9 + z * 0.16) * 0.42;
  h += Math.sin(x * 0.78 - t * 1.25 + z * 0.47) * 0.2;
  h += Math.sin(z * 0.55 + t * 0.75) * 0.3;
  h += Math.sin(x * 1.6 + z * 1.05 + t * 1.8) * 0.07;
  return h;
}
/** Quanto a onda achata com a distância (igual ao shader). */
const achata = (z: number) => {
  const d = CAM_Z - z;
  const v = THREE.MathUtils.clamp((1 / D_PERTO - 1 / d) / (1 / D_PERTO - 1 / D_LONGE), 0, 1);
  return THREE.MathUtils.lerp(1, 0.5, v);
};

const MAR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying float vRow;
  varying vec3 vPos;
  varying float vV;
  varying float vH;
  ${ONDA_GLSL}
  void main() {
    float v = uv.y;
    // 1/d linear em v: as linhas ficam regulares na tela, um pouco mais
    // juntas perto do horizonte
    float inv = mix(1.0 / ${D_PERTO.toFixed(1)}, 1.0 / ${D_LONGE.toFixed(1)}, pow(v, 1.22));
    float d = 1.0 / inv;
    vec3 p = vec3((uv.x - 0.5) * 190.0, 0.0, ${CAM_Z.toFixed(1)} - d);
    float h = onda(p.xz, uTime) * mix(1.0, 0.5, v);
    p.y = h * uAmp;
    vH = h;
    vRow = v * ${LINHAS.toFixed(1)};
    vPos = p;
    vV = v;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

const MAR_FRAG = /* glsl */ `
  uniform vec3 uPapel;
  uniform vec3 uTinta;
  uniform vec3 uAguada;
  uniform vec3 uBrilho;
  uniform vec3 uLuz;
  uniform float uSolX;
  uniform float uReflexo;
  uniform float uTime;
  varying float vRow;
  varying vec3 vPos;
  varying float vV;
  varying float vH;
  void main() {
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    if (n.y < 0.0) n = -n;
    float luz = clamp(dot(n, normalize(uLuz)), 0.0, 1.0);
    // tom: 0 = claro (linha fina), 1 = sombra (linha grossa)
    float tom = 1.0 - smoothstep(0.50, 0.97, luz);
    tom = mix(tom, 0.45, smoothstep(0.72, 1.0, vV));
    float crista = smoothstep(0.50, 0.92, vH);
    float w = mix(0.06, 0.40, tom) * (1.0 - crista * 0.92);
    float d = abs(fract(vRow) - 0.5);
    float aa = fwidth(vRow) * 0.9;
    float linha = 1.0 - smoothstep(w - aa, w + aa, d);
    // no horizonte as linhas viram uma tinta rala, sem moiré
    linha = mix(linha, w * 1.7, smoothstep(0.80, 0.99, vV));
    float aguada = (0.20 + 0.52 * smoothstep(0.20, -0.65, vH)) * (1.0 - 0.45 * vV);
    vec3 base = mix(uPapel, uAguada, aguada);
    // reflexo do sol (ou da lua): traços que piscam numa faixa sob o astro
    float faixa = exp(-pow((vPos.x - uSolX * (0.12 + vV * 0.9)) / (1.1 + vV * 7.5), 2.0));
    float pisca = step(0.42, fract(sin(floor(vRow) * 12.9898 + floor(vPos.x * 0.9 + uTime * 0.8) * 78.233) * 43758.5453));
    vec3 tinta = mix(uTinta, uBrilho, faixa * pisca * uReflexo);
    gl_FragColor = vec4(mix(base, tinta, linha), 1.0);
  }
`;

const HACHURA_FRAG = /* glsl */ `
  uniform vec3 uTinta;
  uniform vec3 uPapel;
  uniform float uDensidade;
  void main() {
    float f = fract((gl_FragCoord.x + gl_FragCoord.y) / 7.0);
    float l = step(f, uDensidade);
    gl_FragColor = vec4(mix(uPapel, uTinta, l), 1.0);
  }
`;

const ASTRO_FRAG = /* glsl */ `
  uniform vec3 uCor;
  uniform vec3 uPapel;
  uniform float uListras;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - 0.5;
    float r = length(c) * 2.0;
    float disco = 1.0 - smoothstep(0.98, 1.0, r);
    if (disco < 0.01) discard;
    // listras de gravura na metade de baixo
    float y = vUv.y;
    float faixa = step(0.5, fract(y * 13.0)) * smoothstep(0.62, 0.20, y) * uListras;
    gl_FragColor = vec4(mix(uCor, uPapel, faixa), 1.0);
  }
`;

const UV_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const SIMPLES_VERT = /* glsl */ `
  void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** Perfil de morros a partir de alturas, fechado embaixo. */
function morro(x0: number, x1: number, alturas: number[]) {
  const s = new THREE.Shape();
  s.moveTo(x0, -1.2);
  const n = alturas.length - 1;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    if (i === 0) s.lineTo(x, alturas[0]);
    else {
      const xa = x0 + ((x1 - x0) * (i - 0.5)) / n;
      s.quadraticCurveTo(xa, Math.max(alturas[i - 1], alturas[i]) + 0.25, x, alturas[i]);
    }
  }
  s.lineTo(x1, -1.2);
  s.closePath();
  return new THREE.ShapeGeometry(s, 10);
}

function criarBarco(corCasco: string, corVela: string, corTraco: string) {
  const g = new THREE.Group();
  const casco = new THREE.Shape();
  casco.moveTo(-1.1, 0.3);
  casco.lineTo(1.3, 0.3);
  casco.lineTo(0.92, -0.14);
  casco.lineTo(-0.82, -0.14);
  casco.closePath();
  const cascoGeo = new THREE.ExtrudeGeometry(casco, { depth: 0.5, bevelEnabled: false });
  cascoGeo.translate(0, 0, -0.25);
  g.add(new THREE.Mesh(cascoGeo, new THREE.MeshBasicMaterial({ color: corCasco })));

  const mastro = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 2.0, 0.06),
    new THREE.MeshBasicMaterial({ color: corTraco }),
  );
  mastro.position.set(0.08, 1.3, 0);
  g.add(mastro);

  const vela = (pts: [number, number][]) => {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([x, y]) => s.lineTo(x, y));
    s.closePath();
    const geo = new THREE.ShapeGeometry(s);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: corVela, side: THREE.DoubleSide }));
    const borda = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: corTraco }),
    );
    m.add(borda);
    return m;
  };
  g.add(vela([[0.0, 0.46], [0.0, 2.25], [-1.05, 0.46]]));
  g.add(vela([[0.18, 0.46], [0.18, 1.95], [1.2, 0.46]]));
  return g;
}

function criarGaivota(cor: string) {
  const g = new THREE.Group();
  const asa = () => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0.95, 0.1, 0, 0.5, 0.2, 0, 0, 0.07, 0]), 3),
    );
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide }));
  };
  const d = asa();
  const e = asa();
  e.scale.x = -1;
  g.add(d, e);
  g.userData.asas = [d, e];
  return g;
}

export default function MarAgora({ ondas, vento, dia, progressoSol, aoFalhar, className }: MarAgoraProps) {
  const caixa = useRef<HTMLDivElement>(null);
  const [pronto, setPronto] = useState(false);
  // os dados entram por ref para não recriar a cena a cada atualização
  const dados = useRef({ ondas, vento, dia, progressoSol });
  dados.current = { ondas, vento, dia, progressoSol };
  const aplicar = useRef<() => void>(() => {});

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;

    THREE.ColorManagement.enabled = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      aoFalhar?.();
      return;
    }
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const cena = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 2, 0.5, 220);
    camera.position.set(0, 2.4, CAM_Z);
    const alvo = new THREE.Vector3(0, 1.1, -20);
    camera.lookAt(alvo);

    // ----- mar
    const marMat = new THREE.ShaderMaterial({
      vertexShader: MAR_VERT,
      fragmentShader: MAR_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uAmp: { value: 0.7 },
        uPapel: { value: new THREE.Color(PAPEL) },
        uTinta: { value: new THREE.Color(TINTA) },
        uAguada: { value: new THREE.Color(TURQUESA) },
        uBrilho: { value: new THREE.Color(TERRA) },
        uLuz: { value: new THREE.Vector3(0, 0.6, -1) },
        uSolX: { value: 0 },
        uReflexo: { value: 1 },
      },
    });
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 300, 150), marMat);
    mar.frustumCulled = false;
    cena.add(mar);

    // ----- astro (sol de dia, lua de noite)
    const astroMat = new THREE.ShaderMaterial({
      vertexShader: UV_VERT,
      fragmentShader: ASTRO_FRAG,
      uniforms: {
        uCor: { value: new THREE.Color(TERRA) },
        uPapel: { value: new THREE.Color(PAPEL) },
        uListras: { value: 1 },
      },
      transparent: true,
    });
    const astro = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), astroMat);
    astro.renderOrder = -2;
    cena.add(astro);

    // ----- morros no horizonte (cabo à esquerda, ilha à direita)
    const hachuraMat = (densidade: number) =>
      new THREE.ShaderMaterial({
        vertexShader: SIMPLES_VERT,
        fragmentShader: HACHURA_FRAG,
        uniforms: {
          uTinta: { value: new THREE.Color(TINTA) },
          uPapel: { value: new THREE.Color(PAPEL) },
          uDensidade: { value: densidade },
        },
      });
    const morros: THREE.Mesh[] = [];
    const addMorro = (geo: THREE.BufferGeometry, z: number, densidade: number) => {
      const m = new THREE.Mesh(geo, hachuraMat(densidade));
      m.position.z = z;
      m.renderOrder = -1;
      cena.add(m);
      morros.push(m);
    };
    // cabo à esquerda (o pico fica dentro do quadro mesmo no celular)
    addMorro(morro(-95, -14, [1.0, 3.4, 5.2, 4.4, 6.4, 7.6, 9.0, 6.2, 3.0, 0.0]), -66, 0.42);
    addMorro(morro(-95, -27, [3.2, 4.6, 3.6, 5.0, 3.4, 1.6, 0.0]), -63, 1.0);
    // ilha e ponta à direita
    addMorro(morro(20, 50, [0.0, 2.2, 4.6, 3.6, 1.6, 0.0]), -65, 0.42);
    addMorro(morro(40, 95, [0.0, 1.8, 3.6, 5.4, 4.2, 5.8, 3.0]), -63, 1.0);

    // farol no cabo
    const farol = new THREE.Group();
    const torre = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.5), new THREE.MeshBasicMaterial({ color: PAPEL }));
    torre.position.y = 1.1;
    const contorno = new THREE.LineSegments(
      new THREE.EdgesGeometry(torre.geometry),
      new THREE.LineBasicMaterial({ color: TINTA }),
    );
    torre.add(contorno);
    const lanterna = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.66), new THREE.MeshBasicMaterial({ color: TERRA }));
    lanterna.position.y = 2.4;
    farol.add(torre, lanterna);
    farol.position.set(-41.0, 8.7, -66);
    farol.scale.setScalar(1.15);
    cena.add(farol);

    // ----- barcos
    const barcos = [
      { g: criarBarco(TERRA, PAPEL, TINTA), x: -7.5, z: -9, s: 1.15, vel: 0.11, fase: 0.3 },
      { g: criarBarco(TINTA, PAPEL, TINTA), x: 6.5, z: -19, s: 1.35, vel: -0.07, fase: 1.7 },
      { g: criarBarco(TINTA, TERRA_CLARA, TINTA), x: 15, z: -34, s: 1.8, vel: 0.05, fase: 2.9 },
    ];
    barcos.forEach((b) => {
      b.g.scale.setScalar(b.s);
      cena.add(b.g);
    });

    // ----- gaivotas
    const gaivotas = [
      { g: criarGaivota(TINTA), x: -14, y: 9.5, z: -40, vel: 0.9, fase: 0 },
      { g: criarGaivota(TINTA), x: -17, y: 10.6, z: -42, vel: 0.9, fase: 1.3 },
      { g: criarGaivota(TINTA), x: 9, y: 12.5, z: -52, vel: 0.6, fase: 2.4 },
    ];
    gaivotas.forEach((b) => cena.add(b.g));

    // ----- estado vindo dos dados
    let amp = 0.7;
    let ritmo = 1;
    const cores = { papel: new THREE.Color(), tinta: new THREE.Color() };
    aplicar.current = () => {
      const { ondas: o, vento: v, dia: eDia, progressoSol: p } = dados.current;
      amp = THREE.MathUtils.clamp(0.3 + (o ?? 0.9) * 0.42, 0.3, 1.25);
      ritmo = THREE.MathUtils.clamp(0.65 + (v ?? 14) / 38, 0.65, 1.7);
      const noite = !eDia;
      cores.papel.set(noite ? NOITE : PAPEL);
      cores.tinta.set(noite ? LUAR : TINTA);

      marMat.uniforms.uAmp.value = amp;
      marMat.uniforms.uPapel.value.copy(cores.papel);
      marMat.uniforms.uTinta.value.copy(cores.tinta);
      marMat.uniforms.uAguada.value.set(noite ? "#1E507A" : TURQUESA);
      marMat.uniforms.uBrilho.value.set(noite ? "#ffffff" : TERRA);

      const pp = THREE.MathUtils.clamp(p, 0, 1);
      const arco = Math.sin(pp * Math.PI);
      if (noite) {
        astro.position.set(16, 15.5, -72);
        astro.scale.setScalar(6.2);
        astroMat.uniforms.uCor.value.set(LUAR);
        astroMat.uniforms.uListras.value = 0;
        marMat.uniforms.uReflexo.value = 0.75;
      } else {
        astro.position.set((pp - 0.5) * 44, 2.2 + arco * 12.5, -72);
        astro.scale.setScalar(11.5);
        astroMat.uniforms.uCor.value.set(TERRA);
        astroMat.uniforms.uListras.value = 1;
        marMat.uniforms.uReflexo.value = 1.0 - arco * 0.45;
      }
      astroMat.uniforms.uPapel.value.copy(cores.papel);
      marMat.uniforms.uSolX.value = astro.position.x;
      marMat.uniforms.uLuz.value.set(astro.position.x * 0.02, Math.max(0.34, astro.position.y / 16), -1);

      morros.forEach((m) => {
        const u = (m.material as THREE.ShaderMaterial).uniforms;
        u.uPapel.value.copy(cores.papel);
        u.uTinta.value.set(noite ? "#254a6b" : TINTA);
      });
      (torre.material as THREE.MeshBasicMaterial).color.set(noite ? LUAR : PAPEL);
      (contorno.material as THREE.LineBasicMaterial).color.copy(cores.tinta);
      (lanterna.material as THREE.MeshBasicMaterial).color.set(noite ? "#FFD9A0" : TERRA);
      gaivotas.forEach((b) => {
        b.g.visible = !noite;
      });
      el.dataset.noite = noite ? "1" : "0";
      pedirQuadro();
    };

    // ----- laço de desenho
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 7.3;
    let ultimo = performance.now();
    let raf = 0;
    let naTela = true;
    let jaDesenhou = false;
    const ponteiro = { x: 0, y: 0 };
    let rolagem = 0;

    const desenhar = (agora: number) => {
      raf = 0;
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      if (!semMovimento) t += dt * ritmo;
      marMat.uniforms.uTime.value = t;

      barcos.forEach((b) => {
        if (!semMovimento) b.x += b.vel * dt;
        if (b.x > 30) b.x = -30;
        if (b.x < -30) b.x = 30;
        const f = achata(b.z) * amp;
        const y = onda(b.x, b.z, t) * f;
        const inclina = (onda(b.x + 0.7, b.z, t) - onda(b.x - 0.7, b.z, t)) * f;
        b.g.position.set(b.x, y + 0.02, b.z);
        b.g.rotation.z = Math.atan2(inclina, 1.4) * 0.9;
        b.g.rotation.x = Math.sin(t * 0.9 + b.fase) * 0.06;
        b.g.rotation.y = b.vel > 0 ? Math.PI : 0;
      });
      gaivotas.forEach((b) => {
        const x = ((b.x + t * b.vel + 40) % 80) - 40;
        b.g.position.set(x, b.y + Math.sin(t * 0.7 + b.fase) * 0.5, b.z);
        const bate = Math.sin(t * 5.2 + b.fase) * 0.55;
        const [d, e] = b.g.userData.asas as THREE.Mesh[];
        d.rotation.z = bate;
        e.rotation.z = -bate;
      });

      // câmera: paralaxe leve com o ponteiro e subida com a rolagem
      const cx = ponteiro.x * 1.1;
      const cy = 2.4 + ponteiro.y * 0.25 + rolagem * 1.6;
      camera.position.x += (cx - camera.position.x) * 0.06;
      camera.position.y += (cy - camera.position.y) * 0.08;
      camera.lookAt(alvo);

      renderer.render(cena, camera);
      if (!jaDesenhou) {
        jaDesenhou = true;
        setPronto(true);
      }
      if (!semMovimento && naTela && !document.hidden) raf = requestAnimationFrame(desenhar);
    };
    const pedirQuadro = () => {
      if (!raf) {
        ultimo = performance.now();
        raf = requestAnimationFrame(desenhar);
      }
    };

    const ajustar = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // em tela estreita, abre o campo de visão para o sol e os barcos caberem
      camera.fov = camera.aspect < 1.5 ? 50 : camera.aspect < 2.1 ? 42 : 36;
      camera.updateProjectionMatrix();
      pedirQuadro();
    };

    const ro = new ResizeObserver(ajustar);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      naTela = e.isIntersecting;
      if (naTela) pedirQuadro();
    });
    io.observe(el);

    const aoMover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ponteiro.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ponteiro.y = ((e.clientY - r.top) / r.height - 0.5) * -2;
      if (semMovimento) return;
      pedirQuadro();
    };
    const aoRolar = () => {
      const r = el.getBoundingClientRect();
      rolagem = THREE.MathUtils.clamp(-r.top / Math.max(r.height, 1), 0, 1);
    };
    const aoVoltar = () => {
      if (!document.hidden) pedirQuadro();
    };
    window.addEventListener("pointermove", aoMover, { passive: true });
    window.addEventListener("scroll", aoRolar, { passive: true });
    document.addEventListener("visibilitychange", aoVoltar);

    ajustar();
    aplicar.current();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("scroll", aoRolar);
      document.removeEventListener("visibilitychange", aoVoltar);
      cena.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
      aplicar.current = () => {};
    };
    // a cena é montada uma vez; os dados entram por `aplicar`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    aplicar.current();
  }, [ondas, vento, dia, progressoSol]);

  return (
    <div
      ref={caixa}
      className={className}
      data-pronto={pronto ? "1" : "0"}
      role="img"
      aria-label="Gravura animada do mar de Cabo Frio, com veleiros e o sol no horizonte"
    />
  );
}
