import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { asset } from "@core/utils/asset";
import { EASE } from "@view/components/revealConfig";

// Lanterna vintage em latão, com telhado em gomos, uma estrela acesa no centro do vidro e poeira
// luminosa ao redor (partículas que surgem e somem). Não há corrente nem haste visível: o balanço
// pendular gira em torno de um ponto de suspensão acima do quadro.
//
// Hierarquia: `pivot` (ponto de suspensão, acima do quadro) → balanço pendular (rotation z/x)
//             └ `spinner` → giro no próprio eixo vertical (arrastar com mouse/touch)
//                └ `lantern` → corpo da lanterna
// O arraste só gira em Y; o movimento vertical do ponteiro é ignorado (e no touch fica para o
// scroll da página, via `touch-action: pan-y`). Ao soltar, o giro segue por inércia, assenta com uma
// bezier na face mais próxima e, só então, o balanço pendular volta gradualmente.

// ---------------------------------------------------------------------------------------------------
// Medidas (unidades da cena; y negativo = para baixo a partir do topo do quadro)

const PIVOT_Y = 1.8; // ponto de suspensão (invisível) do balanço, fora do quadro
const STAR_Y = -2.8; // centro do corpo envidraçado, onde fica a estrela
const LANTERN = { height: 2.6, rTop: 1.2, rBottom: 0.84 }; // corpo: altura e raios do hexágono
const SIDES = 6;
const FACE = (Math.PI * 2) / SIDES; // ângulo entre faces: o giro sempre assenta num múltiplo disso
const WINDOW = { side: 0.07, rail: 0.12, radius: 0.14 }; // moldura lateral, moldura de cima/baixo e raio dos cantos
// Telhado (y a partir do centro do corpo): beiral, altura até o ápice, raios, estufamento dos gomos,
// chanfro do beiral e quanto as quinas sobem a mais.
const ROOF = {
  base: LANTERN.height / 2 + 0.12,
  height: 0.85,
  rApex: 0.16,
  rEave: LANTERN.rTop * 1.32,
  bulge: 0.09,
  flare: 0.07,
  cornerLift: 0.1,
};

// Enquadramento
const CAMERA_POSITION = new THREE.Vector3(0, -1.3, 14);
const CAMERA_TARGET = new THREE.Vector3(0, -2.55, 0);
const CAMERA_DISTANCE = CAMERA_POSITION.distanceTo(CAMERA_TARGET);
const MIN_HALF_HEIGHT = 3.25;
const MIN_HALF_WIDTH = 1.95;
const MIN_VISIBLE = 0.2; // fração mínima visível para o loop rodar

// Pêndulo
const SWING_PERIOD = 6; // s (o SVG anterior: 3s ida + 3s volta)
const SWING_ANGLE = 0.035; // rad, no eixo z (lado a lado)
const SWING_DEPTH = 0.012; // rad, no eixo x (leve vai-e-vem em profundidade)
const SWING_TWIST = 0.05; // rad, torção natural em y

// Interação
const MAX_SPIN_SPEED = 14; // rad/s
const SPIN_FRICTION = 2.2; // decaimento exponencial da inércia (1/s)
const SETTLE_SPEED = 0.8; // rad/s: abaixo disso a inércia cede ao assentamento
const RETURN_DURATION = 1.6; // s até o pêndulo voltar à amplitude total

const PARTICLE_VOLUME = { x: 2.3, yMin: -5.8, yMax: -0.4, z: 1.8 };

// ---------------------------------------------------------------------------------------------------
// Easing

/** Bezier cúbica no formato CSS `cubic-bezier(x1, y1, x2, y2)`, resolvida por bissecção. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const axis = (t: number, p1: number, p2: number) =>
    3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    let t = x;
    for (let i = 0; i < 24; i += 1) {
      t = (low + high) / 2;
      if (axis(t, x1, x2) < x) low = t;
      else high = t;
    }
    return axis(t, y1, y2);
  };
}

const settleEase = cubicBezier(...EASE); // mesma curva de entrada do site (easeOutCubic)
const returnEase = cubicBezier(0.45, 0, 0.55, 1); // ease-in-out suave para o pêndulo voltar

const { clamp, damp, lerp } = THREE.MathUtils;

// ---------------------------------------------------------------------------------------------------
// Texturas (canvas)

function canvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Estrela de raios finos (mesmo desenho do SVG anterior): raios longos e curtos alternados. */
function createStarTexture() {
  return canvasTexture(512, (ctx) => {
    const c = 256;
    const rays = 36;
    ctx.translate(c, c);
    for (let i = 0; i < rays; i += 1) {
      const length = (i % 2 === 0 ? 0.98 : 0.62) * c;
      const gradient = ctx.createLinearGradient(0, 0, 0, -length);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.35, "rgba(255,236,200,0.85)");
      gradient.addColorStop(1, "rgba(255,210,150,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(-4.5, 0);
      ctx.lineTo(0, -length);
      ctx.lineTo(4.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.rotate((Math.PI * 2) / rays);
    }
  });
}

function createGlowTexture(stops: [number, string][]) {
  return canvasTexture(256, (ctx) => {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  });
}

// ---------------------------------------------------------------------------------------------------
// Geometria — estrutura física da lanterna vintage (corpo sextavado em tronco de pirâmide, mais largo
// em cima; cada face é uma chapa com janela trapezoidal de cantos arredondados e o vidro logo atrás). A origem dos grupos é o
// centro do corpo envidraçado; y positivo = para cima.

const { height: H, rTop: Rt, rBottom: Rb } = LANTERN;
const Y_TOP = H / 2;
const Y_BOT = -H / 2;
const APO_TOP = Rt * Math.cos(Math.PI / 6); // apótemas do hexágono
const APO_BOT = Rb * Math.cos(Math.PI / 6);
const TILT = Math.atan((APO_TOP - APO_BOT) / H); // inclinação das faces
const SLANT = Math.hypot(H, APO_TOP - APO_BOT); // altura inclinada da face

/** Haste cilíndrica entre dois pontos. */
function beamGeometry(
  from: THREE.Vector3,
  to: THREE.Vector3,
  radius: number,
  heightSegments = 1,
) {
  const direction = new THREE.Vector3().subVectors(to, from);
  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    direction.length(),
    8,
    heightSegments,
  );
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    ),
  );
  geometry.translate(...from.clone().add(to).multiplyScalar(0.5).toArray());
  return geometry;
}

/** Prisma sextavado com uma quina para frente, alinhado às colunas do corpo. */
function hexGeometry(rTop: number, rBottom: number, height: number) {
  const geometry = new THREE.CylinderGeometry(rTop, rBottom, height, SIDES);
  geometry.rotateY(Math.PI / 6);
  return geometry;
}

/**
 * Janela de uma face: trapézio com cantos arredondados que acompanha a face (mais largo em cima),
 * recuado `side` nas laterais e `rail` em cima e embaixo.
 */
function windowPath(side: number, rail: number, radius: number) {
  const y0 = -SLANT / 2 + rail;
  const y1 = SLANT / 2 - rail;
  // Meia-largura da face em cada altura, menos a moldura lateral.
  const half = (y: number) =>
    lerp(Rb / 2, Rt / 2, (y + SLANT / 2) / SLANT) - side;
  const corners = [
    new THREE.Vector2(-half(y0), y0),
    new THREE.Vector2(half(y0), y0),
    new THREE.Vector2(half(y1), y1),
    new THREE.Vector2(-half(y1), y1),
  ];
  const path = new THREE.Path();
  corners.forEach((corner, i) => {
    const prev = corners[(i + corners.length - 1) % corners.length];
    const next = corners[(i + 1) % corners.length];
    const from = corner
      .clone()
      .addScaledVector(prev.clone().sub(corner).normalize(), radius);
    const to = corner
      .clone()
      .addScaledVector(next.clone().sub(corner).normalize(), radius);
    if (i === 0) path.moveTo(from.x, from.y);
    else path.lineTo(from.x, from.y);
    path.quadraticCurveTo(corner.x, corner.y, to.x, to.y);
  });
  path.closePath();
  return path;
}

/** Trapézio de uma face (base Rb, topo Rt — o lado do hexágono é igual ao raio). */
function faceShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo((-Rb / 2) * scale, (-SLANT / 2) * scale);
  shape.lineTo((Rb / 2) * scale, (-SLANT / 2) * scale);
  shape.lineTo((Rt / 2) * scale, (SLANT / 2) * scale);
  shape.lineTo((-Rt / 2) * scale, (SLANT / 2) * scale);
  shape.closePath();
  return shape;
}

/**
 * Textura de latão envelhecido (multiplica a cor do material): escovado horizontal, manchas escuras
 * suaves e um quase nada de pátina esverdeada — metal nobre pouco oxidado.
 */
function createMetalTextures() {
  const size = 512;
  const paint = (
    base: string,
    draw: (ctx: CanvasRenderingContext2D) => void,
    colorSpace: THREE.ColorSpace,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    draw(ctx);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = colorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  };
  const spots = (
    ctx: CanvasRenderingContext2D,
    count: number,
    maxRadius: number,
    colors: string[],
  ) => {
    for (let i = 0; i < count; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 4 + Math.random() * maxRadius;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, colors[i % colors.length]);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  };
  const brush = (ctx: CanvasRenderingContext2D, alpha: number) => {
    for (let i = 0; i < 900; i += 1) {
      const light = Math.random() > 0.5;
      ctx.fillStyle = light
        ? `rgba(255,255,255,${alpha * Math.random()})`
        : `rgba(0,0,0,${alpha * Math.random()})`;
      ctx.fillRect(
        Math.random() * size,
        Math.random() * size,
        20 + Math.random() * 160,
        1,
      );
    }
  };

  const map = paint(
    "#ffffff",
    (ctx) => {
      brush(ctx, 0.08);
      spots(ctx, 140, 40, ["rgba(70,45,20,0.22)", "rgba(110,80,50,0.16)"]);
      spots(ctx, 26, 26, ["rgba(150,205,175,0.2)"]); // pátina leve
    },
    THREE.SRGBColorSpace,
  );
  const roughnessMap = paint(
    "#7a7a7a",
    (ctx) => {
      brush(ctx, 0.25);
      spots(ctx, 120, 36, ["rgba(255,255,255,0.35)", "rgba(40,40,40,0.3)"]);
    },
    THREE.NoColorSpace,
  );
  return { map, roughnessMap };
}

function createMaterials() {
  // Latão vintage: o tom da marca (--color-bronze, #b7803f), mais escuro no corpo; detalhes um pouco
  // mais claros e polidos, como peças manuseadas.
  const textures = createMetalTextures();
  const metal = new THREE.MeshStandardMaterial({
    color: 0x7a5329,
    metalness: 1,
    roughness: 0.55,
    ...textures,
    side: THREE.DoubleSide,
  });
  const metalFaceted = metal.clone();
  metalFaceted.flatShading = true;
  const accent = new THREE.MeshStandardMaterial({
    color: 0xa87538,
    metalness: 1,
    roughness: 0.42,
    ...textures,
    side: THREE.DoubleSide,
  });
  const accentFaceted = accent.clone();
  accentFaceted.flatShading = true;
  // Vidro fumê (escuro), aquecido pela luz de dentro.
  const glass = new THREE.MeshStandardMaterial({
    color: 0x0b1528,
    emissive: 0x5a3412,
    emissiveIntensity: 0.35,
    metalness: 0.2,
    roughness: 0.06,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return {
    metal,
    metalFaceted,
    accent,
    accentFaceted,
    glass,
    textures: [textures.map, textures.roughnessMap],
  };
}

type Materials = ReturnType<typeof createMaterials>;

/** Superfície do telhado em `u` (0 = ápice, 1 = beiral) e `theta` (0 = centro da face da frente). */
function roofPoint(u: number, theta: number) {
  const { base, height, rApex, rEave, bulge, flare, cornerLift } = ROOF;
  // Distância angular ao centro da face mais próxima: 0 no meio do gomo, FACE/2 na quina.
  const delta = Math.abs(
    ((((theta + FACE / 2) % FACE) + FACE) % FACE) - FACE / 2,
  );
  const corner = delta / (FACE / 2);
  // Hexágono (quinas alinhadas às colunas) estufado no meio de cada gomo.
  const hexRadius =
    (lerp(rApex, rEave, u) * Math.cos(FACE / 2)) / Math.cos(delta);
  const lobe =
    1 +
    bulge *
      Math.cos(corner * (Math.PI / 2)) *
      (0.35 + 0.65 * Math.sin(Math.PI * Math.min(u * 1.2, 1)));
  const r = hexRadius * lobe;
  // Perfil côncavo (íngreme no alto, quase plano no beiral) + chanfro levantando a ponta do beiral,
  // mais acentuado nas quinas, como nos telhados japoneses.
  const tip = THREE.MathUtils.smoothstep(u, 0.72, 1);
  const y =
    base +
    height * (1 - u) ** 1.7 +
    flare * tip * tip +
    cornerLift * tip * corner ** 2;
  return new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r);
}

/** Telhado em gomos: seis lóbulos entre nervuras, com o beiral levemente arrebitado. */
function roofGeometry() {
  const rings = 40;
  const segments = SIDES * 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= rings; i += 1) {
    const u = i / rings;
    for (let j = 0; j <= segments; j += 1) {
      // Começa numa quina: a costura fica escondida sob uma nervura.
      const theta = FACE / 2 + (j / segments) * Math.PI * 2;
      positions.push(...roofPoint(u, theta).toArray());
      uvs.push((j / segments) * SIDES, u);
    }
  }
  const row = segments + 1;
  for (let i = 0; i < rings; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const a = i * row + j;
      indices.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Corpo da lanterna (gira com o arraste): faces, colunas, telhado em gomos e ponteiras. */
function createLantern({
  metal,
  metalFaceted,
  accent,
  accentFaceted,
  glass,
}: Materials) {
  const lantern = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material);
    lantern.add(mesh);
    return mesh;
  };

  // Faces: chapa com janela arredondada + vidro.
  const plateShape = faceShape();
  // Janela trapezoidal: moldura fina entre as facetas, um pouco mais larga em cima e embaixo.
  plateShape.holes.push(windowPath(WINDOW.side, WINDOW.rail, WINDOW.radius));
  const depth = 0.035;
  const plateGeometry = new THREE.ExtrudeGeometry(plateShape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 18,
  });
  plateGeometry.translate(0, 0, -depth / 2);
  const glassGeometry = new THREE.ShapeGeometry(faceShape(0.985));

  for (let k = 0; k < SIDES; k += 1) {
    const face = new THREE.Group();
    face.rotation.y = k * FACE; // face 0 de frente para a câmera
    const inner = new THREE.Group();
    inner.position.z = (APO_TOP + APO_BOT) / 2;
    inner.rotation.x = TILT;
    face.add(inner);

    inner.add(new THREE.Mesh(plateGeometry, metal));
    const pane = new THREE.Mesh(glassGeometry, glass);
    pane.position.z = -0.03;
    inner.add(pane);

    lantern.add(face);

    // Colunas nos vértices.
    const b = k * FACE + FACE / 2;
    add(
      beamGeometry(
        new THREE.Vector3(
          Math.sin(b) * Rb * 1.02,
          Y_BOT,
          Math.cos(b) * Rb * 1.02,
        ),
        new THREE.Vector3(
          Math.sin(b) * Rt * 1.02,
          Y_TOP,
          Math.cos(b) * Rt * 1.02,
        ),
        0.038,
      ),
      metal,
    );
  }

  // Cinta superior e forro sob o beiral.
  add(hexGeometry(Rt * 1.06, Rt * 1.05, 0.1), metalFaceted).position.y =
    Y_TOP + 0.03;
  add(hexGeometry(Rt * 1.2, Rt * 1.08, 0.12), accentFaceted).position.y =
    Y_TOP + 0.13;

  // Telhado em gomos, nervuras nas quinas e friso no beiral.
  add(roofGeometry(), metal);
  for (let k = 0; k < SIDES; k += 1) {
    const theta = k * FACE + FACE / 2;
    // Levemente para fora e para cima da superfície, para a nervura assentar sobre a quina.
    const rib = Array.from({ length: 25 }, (_, i) => {
      const p = roofPoint(0.04 + (0.96 * i) / 24, theta);
      return p.set(p.x * 1.012, p.y + 0.012, p.z * 1.012);
    });
    add(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rib), 48, 0.022, 6),
      accent,
    );
  }
  const lip = Array.from({ length: SIDES * 24 }, (_, i) =>
    roofPoint(1, FACE / 2 + (i / (SIDES * 24)) * Math.PI * 2),
  );
  add(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(lip, true),
      SIDES * 48,
      0.026,
      8,
      true,
    ),
    accent,
  );

  // Ponteira de cima, espelhando a de baixo (sem haste nem corrente).
  const apex = ROOF.base + ROOF.height;
  const collar = add(new THREE.TorusGeometry(ROOF.rApex, 0.03, 10, 28), accent);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = apex;
  add(new THREE.SphereGeometry(0.11, 20, 14), accent).position.y = apex + 0.1;
  const topRing = add(new THREE.TorusGeometry(0.08, 0.02, 8, 20), accent);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = apex + 0.21;
  add(new THREE.ConeGeometry(0.06, 0.38, 12), accent).position.y = apex + 0.41;

  // Cinta inferior, funil e ponteira.
  add(hexGeometry(Rb * 1.06, Rb * 1.07, 0.1), metalFaceted).position.y =
    Y_BOT - 0.03;
  add(hexGeometry(Rb, 0.16, 0.42), metalFaceted).position.y = Y_BOT - 0.29;
  add(new THREE.SphereGeometry(0.1, 20, 14), accent).position.y = Y_BOT - 0.55;
  const lowRing = add(new THREE.TorusGeometry(0.08, 0.02, 8, 20), accent);
  lowRing.rotation.x = Math.PI / 2;
  lowRing.position.y = Y_BOT - 0.66;
  const spike = add(new THREE.ConeGeometry(0.06, 0.38, 12), accent);
  spike.rotation.x = Math.PI;
  spike.position.y = Y_BOT - 0.86;

  lantern.position.y = STAR_Y - PIVOT_Y;
  return lantern;
}

// ---------------------------------------------------------------------------------------------------
// Poeira luminosa

const particleVertex = /* glsl */ `
  attribute vec4 aSeed; // fase, velocidade, tamanho, deriva
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uVolume; // largura x, base y, altura y
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float speed = aSeed.y;
    // Sobe devagar e reaparece embaixo, com um leve vaivém.
    p.y = uVolume.y + mod(p.y - uVolume.y + uTime * 0.12 * speed, uVolume.z);
    p.x += sin(uTime * 0.5 * speed + aSeed.x * 6.283) * 0.18 * aSeed.w;
    p.z += cos(uTime * 0.4 * speed + aSeed.x * 3.141) * 0.18 * aSeed.w;

    // Cada grão acende e apaga no próprio ritmo.
    float cycle = fract(uTime / (2.8 + 3.5 * speed) + aSeed.x);
    float twinkle = smoothstep(0.0, 0.3, cycle) * (1.0 - smoothstep(0.42, 0.95, cycle));
    // Some perto das bordas do volume, para não "estourar" ao reaparecer.
    float edge = smoothstep(0.0, 0.7, p.y - uVolume.y)
               * (1.0 - smoothstep(uVolume.z - 0.7, uVolume.z, p.y - uVolume.y))
               * (1.0 - smoothstep(uVolume.x * 0.75, uVolume.x, abs(p.x)));
    vAlpha = twinkle * edge;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(1.5, aSeed.z * uScale / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const particleFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCore;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float halo = 1.0 - smoothstep(0.0, 0.5, d);
    float core = 1.0 - smoothstep(0.0, 0.16, d);
    gl_FragColor = vec4(mix(uColor, uCore, core), halo * halo * vAlpha);
  }
`;

function createDust(count: number) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  const { x, yMin, yMax, z } = PARTICLE_VOLUME;
  for (let i = 0; i < count; i += 1) {
    // Mais densa perto da lanterna: raio horizontal com viés para o centro.
    const radius = Math.random() ** 0.7;
    const angle = Math.random() * Math.PI * 2;
    positions.set(
      [
        Math.cos(angle) * radius * x,
        lerp(yMin, yMax, Math.random()),
        Math.sin(angle) * radius * z,
      ],
      i * 3,
    );
    seeds.set(
      [
        Math.random(),
        0.5 + Math.random(),
        0.03 + Math.random() * 0.05,
        0.4 + Math.random() * 0.6,
      ],
      i * 4,
    );
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));

  const material = new THREE.ShaderMaterial({
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: 1 },
      uVolume: { value: new THREE.Vector3(x, yMin, yMax - yMin) },
      uColor: { value: new THREE.Color(0xc9955a) },
      uCore: { value: new THREE.Color(0xfff3dc) },
    },
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, material };
}

// ---------------------------------------------------------------------------------------------------
// Componente

function supportsWebGL2() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** Sem WebGL (navegador antigo, GPU desativada): a ilustração estática original. */
function LanternFallback({ className = "" }: { className?: string }) {
  return (
    <img
      className={`object-contain ${className}`}
      src={asset("assets/images/lamp.svg")}
      alt="Ilustração de uma lanterna"
      decoding="async"
    />
  );
}

type Phase = "idle" | "drag" | "coast" | "settle" | "return";

type LanternSceneProps = { className?: string };

// Carregado com React.lazy (ver Section_01), para o three.js ficar fora do bundle principal.
export default function LanternScene({ className = "" }: LanternSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported] = useState(supportsWebGL2);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglSupported) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const compact = window.matchMedia("(max-width: 1024px)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, compact ? 1.5 : 2),
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const canvas = renderer.domElement;
    Object.assign(canvas.style, {
      width: "100%",
      height: "100%",
      display: "block",
      opacity: "0",
      transition: "opacity 600ms ease",
      cursor: "grab",
      touchAction: "pan-y", // vertical continua sendo scroll da página
      userSelect: "none",
    });
    container.prepend(canvas);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTexture = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    scene.environment = envTexture;
    scene.environmentIntensity = 0.75;

    const key = new THREE.DirectionalLight(0xfff1e0, 1.8);
    key.position.set(-5, 4, 7);
    const rim = new THREE.DirectionalLight(0xc9955a, 1.2);
    rim.position.set(5, 1, -4);
    scene.add(key, rim);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.copy(CAMERA_POSITION);
    camera.lookAt(CAMERA_TARGET);

    // --- Montagem ----------------------------------------------------------------------------------
    const pivot = new THREE.Group();
    pivot.position.y = PIVOT_Y;
    const spinner = new THREE.Group();
    const lanternMaterials = createMaterials();
    pivot.add(spinner);
    spinner.add(createLantern(lanternMaterials));
    scene.add(pivot);

    // Estrela: sprites sempre de frente para a câmera, no centro do vidro.
    const starTexture = createStarTexture();
    const coreTexture = createGlowTexture([
      [0, "rgba(255,255,255,1)"],
      [0.25, "rgba(255,226,170,0.9)"],
      [0.6, "rgba(255,170,80,0.25)"],
      [1, "rgba(255,150,60,0)"],
    ]);
    const haloTexture = createGlowTexture([
      [0, "rgba(214,150,80,0.38)"],
      [0.45, "rgba(201,149,90,0.12)"],
      [1, "rgba(201,149,90,0)"],
    ]);
    const additive = (map: THREE.Texture, color: number, opacity = 1) =>
      new THREE.SpriteMaterial({
        map,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    const starCenter = new THREE.Vector3(0, STAR_Y - PIVOT_Y, 0);

    // Halo quente atrás da lanterna (mistura normal: aparece sobre o fundo creme).
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTexture,
        transparent: true,
        depthWrite: false,
      }),
    );
    halo.position.copy(starCenter).setZ(-1.4);
    halo.scale.setScalar(4.4); // menor que a largura visível: o gradiente não encosta na borda do canvas
    halo.renderOrder = -1;

    const glow = new THREE.Sprite(additive(coreTexture, 0xffb866, 0.55));
    glow.scale.setScalar(2.1);
    const star = new THREE.Sprite(additive(starTexture, 0xffd59a));
    star.scale.setScalar(1.5);
    const core = new THREE.Sprite(additive(coreTexture, 0xffffff));
    core.scale.setScalar(0.5);
    for (const sprite of [glow, star, core]) {
      sprite.position.copy(starCenter);
      sprite.renderOrder = 2; // depois do vidro
    }
    const starLight = new THREE.PointLight(0xffb45c, 9, 7, 2);
    starLight.position.copy(starCenter);
    pivot.add(halo, glow, star, core, starLight);

    const dust = createDust(compact ? 55 : 90);
    scene.add(dust.points);

    // --- Estado da interação -------------------------------------------------------------------------
    let phase: Phase = "idle";
    let angle = 0; // giro acumulado no eixo Y
    let velocity = 0; // rad/s
    let swing = reducedMotion ? 0 : 1; // amplitude do pêndulo (0..1)
    let settle = { from: 0, to: 0, start: 0, duration: 1 };
    let returnFrom = { amount: 0, start: 0 };
    let dragX = 0;
    let dragTime = 0;
    let elapsed = 0;

    const beginSettle = () => {
      // Assenta na próxima face no sentido do giro, para a lanterna nunca parar de quina.
      const target =
        velocity >= 0
          ? Math.ceil(angle / FACE - 0.05) * FACE
          : Math.floor(angle / FACE + 0.05) * FACE;
      const distance = Math.abs(target - angle);
      phase = "settle";
      settle = {
        from: angle,
        to: target,
        start: elapsed,
        duration: clamp(0.5 + distance * 1.1, 0.5, 1.3),
      };
    };

    const beginReturn = () => {
      phase = reducedMotion ? "idle" : "return";
      returnFrom = { amount: swing, start: elapsed };
    };

    const step = (dt: number) => {
      elapsed += dt;

      switch (phase) {
        case "drag":
          swing = damp(swing, 0, 6, dt);
          break;
        case "coast":
          swing = damp(swing, 0, 6, dt);
          velocity *= Math.exp(-SPIN_FRICTION * dt);
          angle += velocity * dt;
          if (Math.abs(velocity) < SETTLE_SPEED) beginSettle();
          break;
        case "settle": {
          swing = damp(swing, 0, 6, dt);
          const progress = clamp(
            (elapsed - settle.start) / settle.duration,
            0,
            1,
          );
          angle = lerp(settle.from, settle.to, settleEase(progress));
          if (progress >= 1) {
            // Normaliza para não acumular voltas.
            angle = settle.to % (Math.PI * 2);
            beginReturn();
          }
          break;
        }
        case "return": {
          const progress = clamp(
            (elapsed - returnFrom.start) / RETURN_DURATION,
            0,
            1,
          );
          swing = lerp(returnFrom.amount, 1, returnEase(progress));
          if (progress >= 1) phase = "idle";
          break;
        }
        default:
          break;
      }

      // Pêndulo: o tempo do balanço segue correndo; a amplitude é que entra e sai.
      const w = (Math.PI * 2) / SWING_PERIOD;
      pivot.rotation.z = swing * SWING_ANGLE * Math.sin(w * elapsed);
      pivot.rotation.x =
        swing * SWING_DEPTH * Math.sin(w * 0.7 * elapsed + 1.3);
      spinner.rotation.y =
        angle + swing * SWING_TWIST * Math.sin(w * 0.5 * elapsed);

      // Estrela viva: giro lento, cintilar e luz oscilando junto.
      if (!reducedMotion) {
        const flicker =
          1 +
          0.045 * Math.sin(elapsed * 2.3) +
          0.025 * Math.sin(elapsed * 5.7 + 1);
        star.material.rotation = elapsed * 0.12;
        star.scale.setScalar(1.5 * flicker);
        core.scale.setScalar(0.5 * (1 + 0.08 * Math.sin(elapsed * 3.1)));
        glow.material.opacity = 0.5 + 0.08 * Math.sin(elapsed * 1.7);
        starLight.intensity = 9 * flicker;
        dust.material.uniforms.uTime.value = elapsed;
      }
    };

    const render = () => {
      renderer.render(scene, camera);
      canvas.style.opacity = "1";
    };

    // --- Loop: só roda com a cena visível; com movimento reduzido, só enquanto há interação ---------
    let visible = false;
    let running = false;
    let lastTime: number | null = null;
    const animate = (now: number) => {
      const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      step(dt);
      render();
      if (reducedMotion && phase === "idle") stop();
    };
    const start = () => {
      if (running || !visible) return;
      running = true;
      lastTime = null;
      renderer.setAnimationLoop(animate);
    };
    const stop = () => {
      running = false;
      renderer.setAnimationLoop(null);
    };

    // --- Arraste (mouse/touch): só o deslocamento horizontal conta -----------------------------------
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
      phase = "drag";
      velocity = 0;
      dragX = event.clientX;
      dragTime = event.timeStamp;
      start();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (phase !== "drag" || !canvas.hasPointerCapture(event.pointerId))
        return;
      // Arrastar a largura inteira do quadro = meia volta.
      const delta = ((event.clientX - dragX) / container.clientWidth) * Math.PI;
      const dt = Math.max((event.timeStamp - dragTime) / 1000, 1 / 240);
      angle += delta;
      velocity = clamp(
        lerp(velocity, delta / dt, 0.4),
        -MAX_SPIN_SPEED,
        MAX_SPIN_SPEED,
      );
      dragX = event.clientX;
      dragTime = event.timeStamp;
    };
    const onPointerUp = (event: PointerEvent) => {
      if (phase !== "drag") return;
      if (canvas.hasPointerCapture(event.pointerId))
        canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = "grab";
      // Ponteiro parado antes de soltar: sem inércia.
      if (event.timeStamp - dragTime > 90) velocity = 0;
      phase = "coast";
      start();
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    // --- Enquadramento ---------------------------------------------------------------------------
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = container;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const halfHeight = Math.max(
        MIN_HALF_HEIGHT,
        MIN_HALF_WIDTH / camera.aspect,
      );
      const fov = 2 * Math.atan(halfHeight / CAMERA_DISTANCE);
      camera.fov = THREE.MathUtils.radToDeg(fov);
      camera.updateProjectionMatrix();
      // Tamanho dos grãos em px: unidades de mundo → pixels do buffer na distância 1.
      dust.material.uniforms.uScale.value =
        (height * renderer.getPixelRatio()) / (2 * Math.tan(fov / 2));
      step(0);
      render();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= MIN_VISIBLE;
        if (visible && (!reducedMotion || phase !== "idle")) start();
        else if (!visible) stop();
      },
      { threshold: [0, MIN_VISIBLE] },
    );
    visibilityObserver.observe(container);

    if (reducedMotion) dust.material.uniforms.uTime.value = 7; // poeira congelada num quadro bonito
    resize();

    return () => {
      stop();
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.Sprite
        ) {
          geometries.add(object.geometry);
          for (const material of [object.material].flat())
            materials.add(material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      for (const texture of [
        starTexture,
        coreTexture,
        haloTexture,
        envTexture,
        ...lanternMaterials.textures,
      ])
        texture.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [webglSupported]);

  if (!webglSupported) return <LanternFallback className={className} />;

  return (
    <div
      ref={containerRef}
      className={className}
      role="img"
      aria-label="Lanterna vintage com uma estrela acesa. Arraste para girar."
    />
  );
}
