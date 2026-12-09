import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import LumiereMark from "./LumiereMark";
import { LANTERN_PATH, LOGO_VIEWBOX, STAR_PATH } from "./logoPaths";

// Composição no estilo Manim: o contorno do ícone é fatiado em trechos curtos, e cada trecho é
// "desenhado" como um traço de caneta. O traço tem o comprimento do trecho, entra numa curva suave
// que termina na tangente do seu ponto inicial e desliza, rígido, até cobrir o trecho. Nenhum traço estica
// ou deforma: só percorre o caminho.
//
// O canvas é maior que o frame e tem uma máscara radial (CSS `mask-image`): opaco no centro,
// transparente nas bordas. Assim os traços surgem do nada, sem depender da cor de fundo.
// Quando todos assentam, o SVG real aparece por cima, o canvas some e começam o pêndulo e o
// giro da estrela (CSS, em `index.css`).

const POINTS = 16;
const SVG_NS = "http://www.w3.org/2000/svg";

/** Comprimento (unidades do viewBox) de cada trecho da lanterna. Maior = menos traços. */
const CHUNK = { regular: 70, compact: 110 };
/** Duração (s) média do percurso de cada traço (varia ± `ORGANIC`). */
const STROKE_DURATION = 1.1;
const STAR_TIMING = { start: 0, spread: 0.6, jitter: 0.08 };
const LANTERN_TIMING = { start: 0.45, spread: 1.4, jitter: 0.12 };
/** Espessura final de cada parte (unidades do viewBox). */
const WIDTH = { star: 1.5, lantern: 0.9 };
/**
 * Quanto cada traço foge do "perfeito" (0 = mecânico): curvatura da entrada, variação de
 * duração e de espessura entre traços. 0.2 = 20%.
 */
const ORGANIC = 0.2;
/** Pontos da entrada curva de cada traço. */
const LEAD_POINTS = 10;
const FADE_OUT_MS = 900;

/** Máscara do canvas: opaca até 70% do raio, some até a borda. */
const CANVAS_MASK =
  "radial-gradient(closest-side, #000 70%, rgb(0 0 0 / 0.45) 86%, transparent 100%)";

type Point = [number, number];

interface Line {
  /** Pontos do trecho, intercalados [x0, y0, x1, y1, ...], em unidades do viewBox. */
  target: Float32Array;
  delay: number;
  duration: number;
  width: number;
  /** Desvio lateral da entrada, em fração da distância até a borda (com sinal). */
  bend: number;
}

/** Traço já posicionado em px: entrada reta + trecho, com comprimentos acumulados. */
interface Stroke {
  xs: Float32Array;
  ys: Float32Array;
  cum: Float32Array;
  total: number;
  /** Comprimento (px) do trecho; é também o comprimento visível do traço. */
  arc: number;
  delay: number;
  duration: number;
  width: number;
}

const CENTER: Point = [LOGO_VIEWBOX.width / 2, 270]; // centro da estrela

const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Chega rápido e assenta devagar, como a mão terminando um traço. */
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function polylineLength(points: Point[]) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
    );
  }
  return total;
}

/** Reamostra uma polilinha em `POINTS` pontos igualmente espaçados. */
function resample(points: Point[]): Float32Array {
  const out = new Float32Array(POINTS * 2);
  const total = polylineLength(points);
  let segment = 1;
  let walked = 0;
  for (let k = 0; k < POINTS; k++) {
    const at = (k / (POINTS - 1)) * total;
    while (segment < points.length - 1) {
      const len = Math.hypot(
        points[segment][0] - points[segment - 1][0],
        points[segment][1] - points[segment - 1][1],
      );
      if (walked + len >= at) break;
      walked += len;
      segment++;
    }
    const [ax, ay] = points[segment - 1];
    const [bx, by] = points[segment];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const f = clamp01((at - walked) / len);
    out[k * 2] = ax + (bx - ax) * f;
    out[k * 2 + 1] = ay + (by - ay) * f;
  }
  return out;
}

/** Os 48 raios da estrela: vale → ponta → vale. */
function starRays(): Point[][] {
  const nums = STAR_PATH.match(/-?\d*\.?\d+/g)!.map(Number);
  const vertices: Point[] = [];
  for (let i = 0; i < nums.length; i += 2) vertices.push([nums[i], nums[i + 1]]);
  // O path fecha repetindo o primeiro vértice.
  const [fx, fy] = vertices[0];
  const [lx, ly] = vertices[vertices.length - 1];
  if (fx === lx && fy === ly) vertices.pop();

  const n = vertices.length; // vértices pares = pontas, ímpares = vales
  const rays: Point[][] = [];
  for (let i = 0; i < n; i += 2) {
    rays.push([vertices[(i - 1 + n) % n], vertices[i], vertices[(i + 1) % n]]);
  }
  return rays;
}

/** Fatia cada contorno da lanterna em trechos de ~`chunk` unidades. */
function lanternChunks(chunk: number): Point[][] {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  document.body.appendChild(svg);

  const chunks: Point[][] = [];
  try {
    for (const d of LANTERN_PATH.split(/(?=M)/).filter(Boolean)) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
      const total = path.getTotalLength();
      const count = Math.max(1, Math.round(total / chunk));
      for (let c = 0; c < count; c++) {
        const from = (c / count) * total;
        const to = ((c + 1) / count) * total;
        const points: Point[] = [];
        for (let k = 0; k < POINTS; k++) {
          const p = path.getPointAtLength(from + ((to - from) * k) / (POINTS - 1));
          points.push([p.x, p.y]);
        }
        chunks.push(points);
      }
    }
  } finally {
    svg.remove();
  }
  return chunks;
}

/**
 * Escolhe o sentido do trecho cuja entrada (tangente invertida no ponto inicial) aponta mais
 * para fora do ícone: os traços chegam de fora, de lados variados, sem atravessar o desenho.
 */
function orient(target: Float32Array): Float32Array {
  const last = (POINTS - 1) * 2;
  const score = (start: number, next: number) => {
    const lx = target[start] - target[next];
    const ly = target[start + 1] - target[next + 1];
    const rx = target[start] - CENTER[0];
    const ry = target[start + 1] - CENTER[1];
    return (lx * rx + ly * ry) / ((Math.hypot(lx, ly) || 1) * (Math.hypot(rx, ry) || 1));
  };
  if (score(0, 2) >= score(last, last - 2)) return target;
  const flipped = new Float32Array(target.length);
  for (let k = 0; k < POINTS; k++) {
    flipped[k * 2] = target[(POINTS - 1 - k) * 2];
    flipped[k * 2 + 1] = target[(POINTS - 1 - k) * 2 + 1];
  }
  return flipped;
}

function makeLines(
  shapes: Point[][],
  width: number,
  timing: typeof STAR_TIMING,
  order: (a: Float32Array, b: Float32Array) => number,
): Line[] {
  const targets = shapes.map((points) => orient(resample(points)));
  targets.sort(order);
  return targets.map((target, rank) => ({
    target,
    width: width * random(1 - ORGANIC, 1 + ORGANIC),
    duration: STROKE_DURATION * random(1 - ORGANIC, 1 + ORGANIC),
    bend: random(-ORGANIC, ORGANIC),
    delay:
      timing.start +
      (rank / Math.max(1, targets.length - 1)) * timing.spread +
      random(0, timing.jitter),
  }));
}

const meanY = (t: Float32Array) => {
  let y = 0;
  for (let k = 0; k < POINTS; k++) y += t[k * 2 + 1];
  return y / POINTS;
};

function buildLines(compact: boolean): Line[] {
  // Estrela: ordem aleatória. Lanterna: de baixo para cima, terminando na chama.
  const star = makeLines(starRays(), WIDTH.star, STAR_TIMING, () => Math.random() - 0.5);
  const lantern = makeLines(
    lanternChunks(compact ? CHUNK.compact : CHUNK.regular),
    WIDTH.lantern,
    LANTERN_TIMING,
    (a, b) => meanY(b) - meanY(a),
  );
  return [...star, ...lantern];
}

/**
 * Posiciona um traço em px. A entrada é uma curva suave que sai da borda do canvas (deslocada
 * lateralmente por `bend`) e chega ao trecho alinhada à sua tangente, sem quebra.
 */
function layoutStroke(
  line: Line,
  w: number,
  h: number,
  ox: number,
  oy: number,
  scale: number,
): Stroke {
  const n = LEAD_POINTS + POINTS;
  const xs = new Float32Array(n);
  const ys = new Float32Array(n);
  for (let k = 0; k < POINTS; k++) {
    xs[LEAD_POINTS + k] = ox + line.target[k * 2] * scale;
    ys[LEAD_POINTS + k] = oy + line.target[k * 2 + 1] * scale;
  }
  const px = xs[LEAD_POINTS];
  const py = ys[LEAD_POINTS];
  // Direção de entrada: a tangente inicial do trecho, invertida.
  let ux = px - xs[LEAD_POINTS + 1];
  let uy = py - ys[LEAD_POINTS + 1];
  if (Math.hypot(ux, uy) < 1e-3) {
    ux = px - (ox + CENTER[0] * scale);
    uy = py - (oy + CENTER[1] * scale);
  }
  const ul = Math.hypot(ux, uy) || 1;
  ux /= ul;
  uy /= ul;
  const reachX = ux > 0 ? (w - px) / ux : ux < 0 ? -px / ux : Infinity;
  const reachY = uy > 0 ? (h - py) / uy : uy < 0 ? -py / uy : Infinity;
  const reach = Math.max(0, Math.min(reachX, reachY));
  // Curva quadrática: início deslocado na lateral, controle sobre a tangente (chegada contínua).
  const sx = px + ux * reach - uy * line.bend * reach;
  const sy = py + uy * reach + ux * line.bend * reach;
  const cx = px + ux * reach * 0.5;
  const cy = py + uy * reach * 0.5;
  for (let i = 0; i < LEAD_POINTS; i++) {
    const t = i / LEAD_POINTS;
    const a = (1 - t) ** 2;
    const b = 2 * (1 - t) * t;
    const c = t * t;
    xs[i] = a * sx + b * cx + c * px;
    ys[i] = a * sy + b * cy + c * py;
  }

  const cum = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    cum[i] = cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
  }
  return {
    xs,
    ys,
    cum,
    total: cum[n - 1],
    arc: cum[n - 1] - cum[LEAD_POINTS],
    delay: line.delay,
    duration: line.duration,
    width: line.width * scale,
  };
}

/** Traça o pedaço do caminho entre as distâncias `from` e `to`. */
function traceRange(ctx: CanvasRenderingContext2D, s: Stroke, from: number, to: number) {
  const { xs, ys, cum } = s;
  let started = false;
  for (let i = 1; i < xs.length; i++) {
    if (cum[i] < from) continue;
    const segLen = cum[i] - cum[i - 1] || 1;
    if (!started) {
      const f = clamp01((from - cum[i - 1]) / segLen);
      ctx.moveTo(xs[i - 1] + (xs[i] - xs[i - 1]) * f, ys[i - 1] + (ys[i] - ys[i - 1]) * f);
      started = true;
    }
    if (cum[i] >= to) {
      const f = clamp01((to - cum[i - 1]) / segLen);
      ctx.lineTo(xs[i - 1] + (xs[i] - xs[i - 1]) * f, ys[i - 1] + (ys[i] - ys[i - 1]) * f);
      return;
    }
    ctx.lineTo(xs[i], ys[i]);
  }
}

interface LogoCompositionProps {
  className?: string;
}

/** Frame do ícone: monta o logo com traços e, depois, mantém o pêndulo e o giro da estrela. */
export default function LogoComposition({ className }: LogoCompositionProps) {
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inView = useInView(frameRef, { once: true, amount: 0.3 });
  const [assembled, setAssembled] = useState(false);
  const [canvasDone, setCanvasDone] = useState(false);
  const showMark = reduce || assembled;

  useEffect(() => {
    if (reduce || !inView) return;
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    const ctx = canvas?.getContext("2d");
    const finish = () => {
      setAssembled(true);
      setCanvasDone(true);
    };
    if (!canvas || !frame || !ctx) return finish();

    let lines: Line[];
    try {
      lines = buildLines(window.innerWidth < 769);
    } catch {
      lines = [];
    }
    if (!lines.length) return finish();

    const color =
      getComputedStyle(frame).getPropertyValue("--color-bronze").trim() || "#b7803f";
    const end = Math.max(...lines.map((l) => l.delay + l.duration));

    const measure = () => {
      const c = canvas.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(c.width * dpr);
      canvas.height = Math.round(c.height * dpr);
      const scale = Math.min(f.width / LOGO_VIEWBOX.width, f.height / LOGO_VIEWBOX.height);
      const ox = f.left - c.left + (f.width - LOGO_VIEWBOX.width * scale) / 2;
      const oy = f.top - c.top + (f.height - LOGO_VIEWBOX.height * scale) / 2;
      return {
        w: c.width,
        h: c.height,
        dpr,
        strokes: lines.map((l) => layoutStroke(l, c.width, c.height, ox, oy, scale)),
      };
    };

    let layout = measure();
    const observer = new ResizeObserver(() => {
      layout = measure();
    });
    observer.observe(frame);

    let raf = 0;
    let startedAt: number | null = null;

    const draw = (now: number) => {
      startedAt ??= now;
      const time = (now - startedAt) / 1000;
      const { w, h, dpr, strokes } = layout;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const s of strokes) {
        const t = (time - s.delay) / s.duration;
        if (t <= 0) continue;
        const head = easeOut(Math.min(t, 1)) * s.total;
        ctx.beginPath();
        traceRange(ctx, s, Math.max(0, head - s.arc), head);
        ctx.lineWidth = s.width;
        ctx.stroke();
      }

      if (time < end) raf = requestAnimationFrame(draw);
      else setAssembled(true);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reduce, inView]);

  return (
    <div ref={frameRef} className={`relative ${className ?? ""}`}>
      {!reduce && !canvasDone && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute -top-[30%] -left-[60%] h-[160%] w-[220%] transition-opacity ease-out ${assembled ? "opacity-0" : "opacity-100"}`}
          style={{
            transitionDuration: `${FADE_OUT_MS}ms`,
            maskImage: CANVAS_MASK,
            WebkitMaskImage: CANVAS_MASK,
          }}
          onTransitionEnd={() => setCanvasDone(true)}
        />
      )}
      <LumiereMark
        // Só balança depois que o canvas sumiu, para não desencontrar dos traços parados.
        animate={!reduce && canvasDone}
        className={`relative size-full overflow-visible transition-opacity duration-900 ease-out ${showMark ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
