import type { CSSProperties } from "react";

export type Corpus = {
  /** デモが打ち込む検索語。最初のまとまりの中で、この語を含む1件を開いて見せる */
  query: string;
  unit: "char" | "word";
  join: string;
  slots: Record<string, string[]>;
  terms: (string | string[])[];
  topics: { n: number; open: string[]; follow: string[] }[];
};

export type Cluster = {
  n: number;
  words: string[];
  x: number;
  y: number;
  rx: number;
  ry: number;
  lx: number;
  ly: number;
  align: "center" | "left" | "right";
  members: number[];
};

export type Model = {
  query: string;
  lines: string[];
  ids: number[];
  of: number[];
  at: { x: number; y: number; x0: number; y0: number }[];
  clusters: Cluster[];
  terms: string[];
  surfaces: string[][];
  bags: Set<number>[];
  idf: number[];
};

const K = 6;
const aspect = 1.45;

export function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let v = s;
    v = Math.imul(v ^ (v >>> 15), v | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function generate(c: Corpus) {
  const r = random(7);
  const pick = (list: string[]) => list[Math.floor(r() * list.length)];
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, slot: string) => pick(c.slots[slot]));
  const out: string[] = [];
  for (const topic of c.topics) {
    for (let j = 0; j < topic.n; j++) {
      const first = fill(pick(topic.open));
      const second = fill(pick(topic.follow));
      out.push(second ? `${first}${c.join}${second}` : first);
    }
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function units(c: Corpus, s: string) {
  return c.unit === "char" ? [...s] : (s.toLowerCase().match(/[a-z0-9]+/g) ?? []);
}

function tokenizer(c: Corpus) {
  const dict = new Map<string, number>();
  const terms: string[] = [];
  const surfaces: string[][] = [];
  for (const entry of c.terms) {
    const [head, ...rest] = Array.isArray(entry) ? entry : [entry];
    const id = terms.push(head) - 1;
    surfaces.push([head, ...rest]);
    for (const s of [head, ...rest]) dict.set(units(c, s).join(" "), id);
  }
  const longest = Math.max(...[...dict.keys()].map((k) => k.split(" ").length));
  const split = (line: string) => {
    const u = units(c, line);
    const out: number[] = [];
    for (let i = 0; i < u.length;) {
      let m = Math.min(longest, u.length - i);
      for (; m > 0; m--) {
        const id = dict.get(u.slice(i, i + m).join(" "));
        if (id !== undefined) {
          out.push(id);
          break;
        }
      }
      i += Math.max(m, 1);
    }
    return out;
  };
  return { terms, surfaces, split };
}

type Sparse = [number, number][];

const dot = (v: Sparse, c: Float64Array) => v.reduce((s, [id, w]) => s + w * c[id], 0);

function normalize(c: Float64Array) {
  const n = Math.hypot(...c);
  if (n > 0) for (let i = 0; i < c.length; i++) c[i] /= n;
  return c;
}

function kmeans(vecs: Sparse[], V: number, seed: number) {
  const r = random(seed);
  const N = vecs.length;
  const dense = (v: Sparse) => {
    const c = new Float64Array(V);
    for (const [id, w] of v) c[id] = w;
    return c;
  };
  const centers = [dense(vecs[Math.floor(r() * N)])];
  while (centers.length < K) {
    const far = vecs.map((v) => (1 - Math.max(...centers.map((c) => dot(v, c)))) ** 2);
    let x = r() * far.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < N - 1 && (x -= far[i]) > 0) i++;
    centers.push(dense(vecs[i]));
  }
  const of = new Array<number>(N).fill(-1);
  for (let round = 0; round < 50; round++) {
    let moved = false;
    vecs.forEach((v, i) => {
      let best = 0;
      let top = -Infinity;
      centers.forEach((c, k) => {
        const s = dot(v, c);
        if (s > top) {
          top = s;
          best = k;
        }
      });
      if (of[i] !== best) {
        of[i] = best;
        moved = true;
      }
    });
    centers.forEach((c) => c.fill(0));
    vecs.forEach((v, i) => {
      for (const [id, w] of v) centers[of[i]][id] += w;
    });
    centers.forEach(normalize);
    if (!moved) break;
  }
  const fit = vecs.reduce((s, v, i) => s + dot(v, centers[of[i]]), 0);
  return { of, centers, fit };
}

function mds(centers: Float64Array[]) {
  const n = centers.length;
  const cos = (a: Float64Array, b: Float64Array) => a.reduce((s, x, i) => s + x * b[i], 0);
  const d2 = centers.map((a) => centers.map((b) => 2 - 2 * cos(a, b)));
  const row = d2.map((r) => r.reduce((a, b) => a + b, 0) / n);
  const all = row.reduce((a, b) => a + b, 0) / n;
  const b = d2.map((r, i) => r.map((v, j) => -0.5 * (v - row[i] - row[j] + all)));
  const axes: number[][] = [];
  for (let a = 0; a < 2; a++) {
    let v = Array.from({ length: n }, (_, i) => Math.sin(i * 1.7 + a + 1));
    let value = 0;
    for (let it = 0; it < 200; it++) {
      let w = b.map((r) => r.reduce((s, x, j) => s + x * v[j], 0));
      for (const u of axes) {
        const p = w.reduce((s, x, i) => s + x * u[i], 0);
        w = w.map((x, i) => x - p * u[i]);
      }
      value = Math.hypot(...w);
      v = w.map((x) => x / (value || 1));
    }
    axes.push(v.map((x) => x * Math.sqrt(value)));
  }
  return centers.map((_, i) => [axes[0][i], axes[1][i]] as const);
}

const labelHeight = 6;
const plane = 520;
const box = { left: 16, right: 84, top: 25, bottom: 81 };

type Label = { lx: number; ly: number; align: "center" | "left" | "right"; from: number; to: number };

function widthOf(label: string) {
  let px = 46;
  for (const ch of label) px += ch.charCodeAt(0) < 128 ? 6.3 : 11.5;
  return (px / plane) * 100;
}

function relax(start: { x: number; y: number }[], radii: number[], target: number[][]) {
  const p = start.map(({ x, y }) => ({ x, y: y / aspect }));
  for (let round = 0; round < 400; round++) {
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        const dx = p[i].x - p[j].x;
        const dy = p[i].y - p[j].y;
        const d = Math.hypot(dx, dy) || 0.01;
        const want = Math.max(target[i][j], radii[i] + radii[j] + 3);
        const f = ((d - want) / d) * 0.2;
        p[i].x -= dx * f;
        p[i].y -= dy * f;
        p[j].x += dx * f;
        p[j].y += dy * f;
      }
    }
    for (const q of p) {
      q.x = clamp(q.x, box.left, box.right);
      q.y = clamp(q.y, box.top / aspect, box.bottom / aspect);
    }
  }
  return p.map(({ x, y }) => ({ x, y: y * aspect }));
}

function labelAt(x: number, y: number, r: number, w: number, below: boolean): Label | null {
  const ly = below ? y + r * aspect * 0.8 + 3 : y - r * aspect * 0.8 - 3;
  if (ly < 4 || ly > 96) return null;
  if (x - w / 2 < 1) return { lx: 1, ly, align: "left", from: 1, to: 1 + w };
  if (x + w / 2 > 99) return { lx: 99, ly, align: "right", from: 99 - w, to: 99 };
  return { lx: x, ly, align: "center", from: x - w / 2, to: x + w / 2 };
}

function labels(pts: { x: number; y: number }[], radii: number[], widths: number[]) {
  const n = pts.length;
  let best: Label[] = [];
  let cost = Infinity;
  for (let mask = 0; mask < 1 << n; mask++) {
    const set = pts.map((p, k) => labelAt(p.x, p.y, radii[k], widths[k], ((mask >> k) & 1) === 1));
    if (set.some((l) => l === null)) continue;
    const ls = set as Label[];
    let c = 0;
    for (let k = 0; k < n; k++) {
      if ((mask >> k) & 1) c += 0.5;
      for (let j = 0; j < n; j++) {
        if (j === k) continue;
        if (j > k) {
          const ox = Math.min(ls[k].to, ls[j].to) - Math.max(ls[k].from, ls[j].from) + 1;
          const oy = labelHeight - Math.abs(ls[k].ly - ls[j].ly);
          if (ox > 0 && oy > 0) c += 10 + Math.min(ox, oy);
        }
        const cx = Math.min(ls[k].to, pts[j].x + radii[j] * 0.6) - Math.max(ls[k].from, pts[j].x - radii[j] * 0.6);
        const cy = labelHeight / 2 + radii[j] * aspect * 0.6 - Math.abs(ls[k].ly - pts[j].y);
        if (cx > 0 && cy > 0) c += 3 + Math.min(cx, cy) / 2;
      }
    }
    if (c < cost) {
      cost = c;
      best = ls;
    }
  }
  return { best, cost };
}

function place(raw: (readonly [number, number])[], radii: number[], gaps: number[][], widths: number[]) {
  const target = gaps.map((row) => row.map((g) => g * 36));
  let best = { pts: [] as { x: number; y: number }[], tags: [] as Label[] };
  let score = -Infinity;
  for (let deg = 0; deg < 360; deg += 15) {
    for (const flip of [1, -1]) {
      const a = (deg * Math.PI) / 180;
      const p = raw.map(([x, y]) => [
        x * Math.cos(a) - flip * y * Math.sin(a),
        x * Math.sin(a) + flip * y * Math.cos(a),
      ]);
      const span = (i: 0 | 1, lo: number, hi: number) => {
        const v = p.map((q) => q[i]);
        const min = Math.min(...v);
        const max = Math.max(...v);
        return v.map((x) => lo + ((x - min) / (max - min || 1)) * (hi - lo));
      };
      const xs = span(0, box.left, box.right);
      const ys = span(1, box.top, box.bottom);
      const pts = relax(
        xs.map((x, i) => ({ x, y: ys[i] })),
        radii,
        target,
      );
      let gap = Infinity;
      let stress = 0;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, (pts[i].y - pts[j].y) / aspect);
          gap = Math.min(gap, d - radii[i] - radii[j]);
          stress += (d - target[i][j]) ** 2;
        }
      }
      const tags = labels(pts, radii, widths);
      const s = Math.min(gap, 3) - tags.cost - stress / 2000;
      if (s > score) {
        score = s;
        best = { pts, tags: tags.best };
      }
    }
  }
  return best;
}

export function analyze(c: Corpus): Model {
  const lines = generate(c);
  const { terms, surfaces, split } = tokenizer(c);
  const N = lines.length;
  const V = terms.length;
  const tokens = lines.map(split);
  const bags = tokens.map((t) => new Set(t));
  const df = new Array<number>(V).fill(0);
  bags.forEach((bag) => bag.forEach((id) => df[id]++));
  const idf = df.map((n) => Math.log((N + 1) / (n + 1)) + 1);
  const vecs: Sparse[] = tokens.map((t) => {
    const tf = new Map<number, number>();
    for (const id of t) tf.set(id, (tf.get(id) ?? 0) + 1);
    const v: Sparse = [...tf].map(([id, n]) => [id, n * idf[id]]);
    const norm = Math.hypot(...v.map(([, w]) => w)) || 1;
    return v.map(([id, w]) => [id, w / norm]);
  });

  let run = kmeans(vecs, V, 1);
  for (let seed = 2; seed <= 12; seed++) {
    const next = kmeans(vecs, V, seed);
    if (next.fit > run.fit + 1e-9) run = next;
  }
  const sizes = Array.from({ length: K }, (_, k) => run.of.filter((x) => x === k).length);
  const order = sizes.map((_, k) => k).sort((a, b) => sizes[b] - sizes[a] || a - b);
  const rank = new Array<number>(K);
  order.forEach((k, i) => (rank[k] = i));
  const of = run.of.map((k) => rank[k]);
  const centers = order.map((k) => run.centers[k]);

  const means = centers.map((_, k) => {
    const m = new Float64Array(V);
    let n = 0;
    vecs.forEach((v, i) => {
      if (of[i] !== k) return;
      n++;
      for (const [id, w] of v) m[id] += w;
    });
    return m.map((x) => x / (n || 1));
  });
  const words = means.map((m, k) =>
    terms
      .map((_, id) => ({ id, s: m[id] - means.reduce((sum, o, j) => (j === k ? sum : sum + o[id]), 0) / (K - 1) }))
      .sort((a, b) => b.s - a.s || a.id - b.id)
      .slice(0, 3)
      .map(({ id }) => terms[id]),
  );

  const members = centers.map((c, k) =>
    vecs
      .map((v, i) => ({ i, s: dot(v, c) }))
      .filter(({ i }) => of[i] === k)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map(({ i }) => i),
  );
  const biggest = Math.max(...members.map((m) => m.length));
  const radii = members.map((m) => 12 * Math.sqrt(m.length / biggest));
  const cosine = (a: Float64Array, b: Float64Array) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const gaps = centers.map((a) => centers.map((b) => Math.sqrt(Math.max(0, 2 - 2 * cosine(a, b)))));
  const widths = words.map((w, k) => widthOf(`${w.join(c.unit === "char" ? "・" : " · ")} ${members[k].length}`));
  const { pts: spots, tags } = place(mds(centers), radii, gaps, widths);

  const at = vecs.map((v, i) => {
    const k = of[i];
    const sims = centers.map((c) => dot(v, c));
    const other = sims
      .map((s, j) => (j === k ? -Infinity : s))
      .reduce((b, s, j, all) => (s > all[b] ? j : b), k === 0 ? 1 : 0);
    const u = (members[k].indexOf(i) + 0.5) / members[k].length;
    const rho = Math.sqrt(-2 * Math.log(1 - 0.93 * u)) / 2.3;
    const angle = (hash(`${i}`) / 4294967296) * Math.PI * 2;
    const pull = (Math.max(0, sims[other]) / (sims[k] + Math.max(0, sims[other]) || 1)) * 0.8;
    const r = random(hash(`at:${i}`));
    return {
      x: round(clamp(spots[k].x + Math.cos(angle) * rho * radii[k] + (spots[other].x - spots[k].x) * pull, 2, 98)),
      y: round(
        clamp(spots[k].y + Math.sin(angle) * rho * radii[k] * aspect + (spots[other].y - spots[k].y) * pull, 3, 97),
      ),
      x0: round(3 + r() * 94),
      y0: round(4 + r() * 92),
    };
  });

  const clusters: Cluster[] = members.map((m, k) => {
    const { x, y } = spots[k];
    const rx = radii[k];
    const ry = radii[k] * aspect;
    const { lx, ly, align } = tags[k];
    return {
      n: m.length,
      words: words[k],
      x: round(x),
      y: round(y),
      rx: round(rx),
      ry: round(ry),
      lx: round(lx),
      ly: round(ly),
      align,
      members: m,
    };
  });

  const ids = lines.map((_, i) => 10231 + i * 3 + (hash(`id:${i}`) % 3));
  return { query: c.query, lines, ids, of, at, clusters, terms, surfaces, bags, idf };
}

export type Prepared = Model & { peekAt: number };

/** 画面に置くまでの計算。ビルドのときにサーバーで1度だけ流し、結果をデモに渡す */
export function prepare(c: Corpus): Prepared {
  const model = analyze(c);
  const q = c.query.toLowerCase();
  const first = model.clusters[0];
  const peekAt =
    first.members.find((i) => {
      const p = model.at[i];
      return (
        model.lines[i].toLowerCase().includes(q) && p.y > first.ly + 10 && Math.abs(p.x - first.x) < first.rx * 0.6
      );
    }) ?? first.members[0];
  return { ...model, peekAt };
}

/** 点ごとの置き場所と、現れる時間のずれ */
export function dotStyles(model: Model): CSSProperties[] {
  return model.at.map(
    (p, i) =>
      ({
        "--x0": p.x0,
        "--y0": p.y0,
        "--x": p.x,
        "--y": p.y,
        "--d": `${Math.round(random(hash(`d:${i}`))() * 650)}ms`,
      }) as CSSProperties,
  );
}

const round = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function cooccur(model: Model, k: number, center: number) {
  const count = new Map<number, number>();
  for (const i of model.clusters[k].members) {
    const bag = model.bags[i];
    if (!bag.has(center)) continue;
    for (const id of bag) if (id !== center) count.set(id, (count.get(id) ?? 0) + 1);
  }
  const scored = [...count]
    .filter(([, n]) => n >= 2)
    .map(([id, n]) => ({ id, s: n * model.idf[id] }))
    .sort((a, b) => b.s - a.s || a.id - b.id)
    .slice(0, 6);
  const top = scored[0]?.s ?? 1;
  return scored.map(({ id, s }) => [model.terms[id], Math.round((s / top) * 100) / 100] as [string, number]);
}

export function centerTerm(model: Model, k: number, q: string) {
  const fallback = model.terms.indexOf(model.clusters[k].words[0]);
  if (!q) return fallback;
  const count = new Map<number, number>();
  for (const i of model.clusters[k].members) {
    if (!model.lines[i].toLowerCase().includes(q)) continue;
    for (const id of model.bags[i]) {
      if (model.surfaces[id].some((s) => s.toLowerCase().includes(q))) count.set(id, (count.get(id) ?? 0) + 1);
    }
  }
  const found = [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  return found ? found[0] : fallback;
}
