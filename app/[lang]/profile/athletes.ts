// トライアスロンのコースを進む3人（スイム・バイク・ラン）の、手足のコマを計算する。
// 体の寸法は3人で同じにし、関節の角度や手足の通り道から、肘と膝の位置を求める。
// 座標は 48×48 の箱で、右が前、下が地面（または水の中）。コマの数は FRAMES。
// 返すのは SVG の path の d だけで、描き方（色、線の太さ、薄さ）はページの CSS が決める。

export const FRAMES = 16;
// 地面（ランとバイク）の高さ。つま先とタイヤの外側の縁が、ここに着く。ページはこの高さをコースの線にそろえる
export const GROUND = 46.9;

type Pt = readonly [number, number];

// 体の寸法。脚の長さ（腿＋すね）を 19.4 とし、ほかは人の体の比に合わせる
const BODY = {
  head: 3.3,
  neck: 4.6,
  torso: 11.5,
  upperArm: 6.2,
  forearm: 5.8,
  thigh: 9.8,
  shin: 9.6,
  foot: 2.8,
} as const;

const deg = Math.PI / 180;
const round = (v: number) => Math.round(v * 10) / 10;
const pt = (p: Pt) => `${round(p[0])} ${round(p[1])}`;
const polyline = (...ps: Pt[]) => `M${ps.map(pt).join(" L")}`;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const scale = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
// 長さ len、向き a の線の先。a は真下を 0 とし、前（右）へ回るほど大きい
const limb = (from: Pt, len: number, a: number): Pt => [from[0] + len * Math.sin(a), from[1] + len * Math.cos(a)];
const wrap = (q: number) => ((q % 1) + 1) % 1;

// 2本の骨（l1, l2）で a から b に届く関節の位置。曲がる向きは side（+1: 進む向きへ、a→b を見て左手側の解）
function joint(a: Pt, b: Pt, l1: number, l2: number, side: 1 | -1): Pt {
  const d = sub(b, a);
  const dist = Math.min(Math.hypot(d[0], d[1]), l1 + l2 - 1e-6);
  const ux = d[0] / Math.hypot(d[0], d[1]);
  const uy = d[1] / Math.hypot(d[0], d[1]);
  const x = (dist * dist + l1 * l1 - l2 * l2) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [a[0] + ux * x + side * uy * h, a[1] + uy * x - side * ux * h];
}

// 1周する値を、決めた点のあいだで滑らかにつなぐ（周期のある Catmull-Rom）。keys は [位相, 値] を位相の順に
function cycle(keys: readonly (readonly [number, number])[]) {
  const n = keys.length;
  const at = (i: number) => {
    const k = keys[((i % n) + n) % n];
    return [k[0] + Math.floor(i / n), k[1]] as const;
  };
  return (q: number) => {
    q = wrap(q);
    let i = n - 1;
    for (let j = 0; j < n; j++) if (keys[j][0] <= q) i = j;
    const [t0, v0] = at(i - 1);
    const [t1, v1] = at(i);
    const [t2, v2] = at(i + 1);
    const [t3, v3] = at(i + 2);
    const qq = q < t1 ? q + 1 : q;
    const h = t2 - t1;
    const s = (qq - t1) / h;
    const m1 = ((v2 - v0) / (t2 - t0)) * h;
    const m2 = ((v3 - v1) / (t3 - t1)) * h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * v1 + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * v2 + (s3 - s2) * m2;
  };
}
const cycle2 = (keys: readonly (readonly [number, number, number])[]) => {
  const x = cycle(keys.map((k) => [k[0], k[1]] as const));
  const y = cycle(keys.map((k) => [k[0], k[2]] as const));
  return (q: number): Pt => [x(q), y(q)];
};

export const HEAD = BODY.head;

export type Frame = {
  far: string; // 奥の手足（薄く描く）
  near: string[]; // 手前の体と手足。重ねる順に並べ、1枚ずつまわりを背景の色で縁取ってから描く
  head: Pt;
};

// ---------------------------------------------------------------- ラン
// 位相 0 は手前の足が地面に着いたとき。着いている足（立脚）は地面の上で止まり、体だけが前へ進む。
// 1周で体が進む長さが RUN_STRIDE。ページは、区間の幅をこの長さで割って、繰り返す回数を決める
const RUN = {
  ground: GROUND - 1.3, // つま先の線の中心（線の太さの半分だけ上）
  hipX: 21,
  hipY: GROUND - 1.3 - 18.9, // 腰の高さの平均
  bob: 0.6, // 上下の揺れ（片足ごとに1回。地面を踏んだ真ん中で低く、宙に浮いた真ん中で高い）
  stance: 0.36, // 足が地面に着いているあいだ（1周に対する割合）
  toeOn: 7.2, // 着地したときのつま先（腰からの前後）
  toeOff: -7.6, // 地面を離れるときのつま先
  lean: 10 * deg, // 体の前傾
};
export const RUN_STRIDE = (RUN.toeOn - RUN.toeOff) / RUN.stance;

// 足の甲の傾き（つま先が下がるほど大きい）。着地はほぼ水平、蹴り出しで大きく伸ばし、脚を戻すあいだに戻す
const runFoot = cycle([
  [0, 12],
  [0.18, 14],
  [0.28, 30],
  [0.36, 60],
  [0.48, 62],
  [0.7, 30],
  [0.88, 8],
]);
// 脚を前へ戻すあいだ（遊脚）の、腿の角度と膝の曲がり。蹴り出したあと、かかとをお尻へ引きつけ、膝を前へ高く出し、伸ばして着地へ
const runSwing = [
  [0.46, -16, 76],
  [0.6, 8, 118],
  [0.72, 36, 104],
  [0.84, 44, 52],
  [0.93, 34, 22],
] as const;

function runHip(q: number): Pt {
  return [RUN.hipX, RUN.hipY + RUN.bob * Math.cos(4 * Math.PI * (q - RUN.stance / 2))];
}
// 立脚のつま先（腰からの前後）
const runToe = (q: number) => RUN.toeOn + (RUN.toeOff - RUN.toeOn) * (q / RUN.stance);

function runAnkle(q: number): Pt {
  q = wrap(q);
  const hip = runHip(q);
  const footAt = (p: number) => {
    const a = runFoot(p) * deg;
    return [Math.cos(a) * BODY.foot, Math.sin(a) * BODY.foot] as const;
  };
  if (q <= RUN.stance) {
    const f = footAt(q);
    return [hip[0] + runToe(q) - f[0], RUN.ground - f[1]];
  }
  // 遊脚: 腿と膝の角度から求めた足首の位置を、蹴り出しと着地の位置につなぐ
  const ends: (readonly [number, number, number])[] = [];
  const stanceAnkle = (p: number) => {
    const h = runHip(p);
    const f = footAt(p);
    return [h[0] + runToe(p) - f[0] - RUN.hipX, RUN.ground - f[1] - h[1]] as const;
  };
  // つなぎ目の前後は立脚の動きをそのまま使い、向きをそろえる
  for (const p of [RUN.stance - 0.04, RUN.stance]) {
    const a = stanceAnkle(p);
    ends.push([p, a[0], a[1]]);
  }
  for (const [p, thigh, knee] of runSwing) {
    const k = limb([0, 0], BODY.thigh, thigh * deg);
    const a = limb(k, BODY.shin, (thigh - knee) * deg);
    ends.push([p, a[0], a[1]]);
  }
  for (const p of [1, 1.04]) {
    const a = stanceAnkle(p - 1);
    ends.push([p, a[0], a[1]]);
  }
  const rel = spline(ends)(q);
  return add(hip, rel);
}

// 端のある Catmull-Rom（点は位相の順）
function spline(keys: readonly (readonly [number, number, number])[]) {
  return (q: number): Pt => {
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1][0] <= q) i++;
    const k0 = keys[Math.max(0, i - 1)];
    const k1 = keys[i];
    const k2 = keys[i + 1];
    const k3 = keys[Math.min(keys.length - 1, i + 2)];
    const h = k2[0] - k1[0];
    const s = (q - k1[0]) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    const out = [0, 0] as [number, number];
    for (const c of [1, 2] as const) {
      const m1 = ((k2[c] - k0[c]) / (k2[0] - k0[0] || h)) * h;
      const m2 = ((k3[c] - k1[c]) / (k3[0] - k1[0] || h)) * h;
      out[c - 1] = (2 * s3 - 3 * s2 + 1) * k1[c] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * k2[c] + (s3 - s2) * m2;
    }
    return out;
  };
}

// 腕は、同じ側の脚と逆に振る（手前の腿が一番前に出るころ、手前の腕は一番後ろ）。
// 肘はほぼ直角に曲げたまま、前では手が胸の高さへ、後ろでは腰の横へ来る
const runShoulderSwing = cycle([
  [0.1, 0],
  [0.35, 40],
  [0.6, 0],
  [0.85, -44],
]);
const runElbow = cycle([
  [0.35, 104],
  [0.85, 78],
]);

// 1コマ目は、手前の足で蹴り出して宙に浮いたところ（止まっているときに見せる）
export function runFrames(n = FRAMES): Frame[] {
  return Array.from({ length: n }, (_, f) => {
    const q = wrap(f / n + 7 / 16);
    const hip = runHip(q);
    const shoulder = limb(hip, BODY.torso, Math.PI - RUN.lean);
    const head = limb(shoulder, BODY.neck, Math.PI - RUN.lean - 6 * deg);
    const leg = (p: number) => {
      const ankle = runAnkle(p);
      const knee = joint(hip, ankle, BODY.thigh, BODY.shin, 1);
      const a = runFoot(wrap(p)) * deg;
      const toe = add(ankle, [Math.cos(a) * BODY.foot, Math.sin(a) * BODY.foot]);
      return polyline(hip, knee, ankle, toe);
    };
    const arm = (p: number) => {
      const u = runShoulderSwing(wrap(p)) * deg;
      const elbow = limb(shoulder, BODY.upperArm, u);
      const hand = limb(elbow, BODY.forearm, u + runElbow(wrap(p)) * deg);
      return polyline(shoulder, elbow, hand);
    };
    return {
      far: `${leg(q + 0.5)} ${arm(q + 0.5)}`,
      near: [`${polyline(hip, shoulder)} ${leg(q)}`, arm(q)],
      head,
    };
  });
}

// ---------------------------------------------------------------- バイク
// トライアスロン用の自転車に、肘をハンドルに乗せた前傾の姿勢で乗る。
// 足の指の付け根はペダルに乗ったまま、ペダルが回る。足首は、下で踏み込むほどつま先が下がる
const BIKE = {
  wheel: 7.2,
  rear: 12.4,
  front: 33.6,
  crank: 3.7,
} as const;

const SADDLE = 15.2; // BB からサドルまで
const axle = GROUND - 0.9 - BIKE.wheel; // 0.9 はタイヤの線の太さの半分
const bb: Pt = [BIKE.rear + 8.6, axle + 1.4];
const seat: Pt = [bb[0] - SADDLE * Math.cos(76 * deg), bb[1] - SADDLE * Math.sin(76 * deg)];
const bikeHip: Pt = [seat[0] + 0.6, seat[1] - 1.1];
// 肘は台（pad）に乗せ、肩はその真上に置く。胴の長さが決まっているので、肩の前後は腰からの距離で決まる
const pad: Pt = [30.2, axle - 12.6];
const bikeShoulder: Pt = (() => {
  const dy = pad[1] - (BODY.upperArm - 0.6) - bikeHip[1];
  return [bikeHip[0] + Math.sqrt(BODY.torso ** 2 - dy * dy), bikeHip[1] + dy];
})();
const bikeHand: Pt = [pad[0] + BODY.forearm, pad[1] - 0.9];
// 車体の点: シートチューブの上の端、ヘッドチューブの上と下
const seatTop: Pt = [bb[0] - (SADDLE - 2.6) * Math.cos(76 * deg), bb[1] - (SADDLE - 2.6) * Math.sin(76 * deg)];
const headTop: Pt = [BIKE.front - 4.6, axle - 9];
const headBottom: Pt = [BIKE.front - 3.2, axle - 4.4];

export const bikeFrame = {
  wheels: [
    [BIKE.rear, axle],
    [BIKE.front, axle],
  ] as Pt[],
  wheelR: BIKE.wheel,
  bb,
  // 車体: チェーンステーとシートステー、シートチューブとシートポスト、トップチューブ、ダウンチューブ、
  // ヘッドチューブとフォーク、サドル、肘を乗せるハンドル
  frame: [
    polyline(bb, [BIKE.rear, axle], seatTop),
    polyline(bb, seat),
    polyline(seatTop, headTop, headBottom, bb),
    polyline(headBottom, [BIKE.front - 0.4, axle]),
    polyline([seat[0] - 2.6, seat[1] - 0.1], [seat[0] + 2, seat[1] + 0.2]),
    polyline(headTop, [headTop[0] + 0.2, pad[1] + 1.6], [pad[0] + BODY.forearm + 0.6, pad[1] + 1.6]),
  ].join(" "),
  chainring: 2.4,
};

// 足の甲の傾き（ペダルが上から回った位相ごと）。上ではほぼ水平、踏み下ろして後ろへ引くほど、つま先が下がる
const bikeAnkle = cycle([
  [0, 14],
  [0.25, 10],
  [0.5, 22],
  [0.75, 30],
]);

export function bikeFrames(n = FRAMES): (Frame & { crank: string })[] {
  return Array.from({ length: n }, (_, f) => {
    const q = f / n;
    // 位相 0 で手前のペダルが前（3時）。時計回りに回る
    const pedal = (p: number): Pt => {
      const a = 2 * Math.PI * p;
      return [bb[0] + BIKE.crank * Math.cos(a), bb[1] + BIKE.crank * Math.sin(a)];
    };
    const leg = (p: number) => {
      const pd = pedal(p);
      // 位相はペダルが上（12時）から数える
      const a = bikeAnkle(wrap(p + 0.25)) * deg;
      const ankle = sub(pd, scale([Math.cos(a), Math.sin(a)], BODY.foot - 0.9));
      const toe = add(pd, scale([Math.cos(a), Math.sin(a)], 0.9));
      const knee = joint(bikeHip, ankle, BODY.thigh, BODY.shin, 1);
      return polyline(bikeHip, knee, ankle, toe);
    };
    const head = limb(bikeShoulder, BODY.neck, Math.PI / 2 + 64 * deg);
    return {
      far: leg(q + 0.5),
      near: [leg(q), polyline(bikeHip, bikeShoulder, pad, bikeHand)],
      crank: polyline(pedal(q + 0.5), pedal(q)), // 左右のクランクは一直線
      head,
    };
  });
}

// ---------------------------------------------------------------- スイム
// クロール。手前の腕は、入水、前へ伸ばす、肘を立てて水をとらえる、胸の下をかく、腿まで押す、水から抜く、
// 肘を高くして前へ戻す、の順に回る。奥の腕は半周ずらす。キックはトライアスロンで多い2ビート（1周に左右1回ずつ）。
// 手前の腕で水を押し切るころに、顔を手前へ上げて息を吸う

// 水面（波の線の山）。これより下は水の中として薄く描く
export const WATER = 39.6;
const SWIM = {
  shoulder: [34, WATER - 1.6] as Pt,
  slope: 4 * deg, // 肩から腰へ、少し下がる
};
const swimHip: Pt = [
  SWIM.shoulder[0] - BODY.torso * Math.cos(SWIM.slope),
  SWIM.shoulder[1] + BODY.torso * Math.sin(SWIM.slope),
];
// 手の位置（肩からの前後と上下）
const swimHand = cycle2([
  [0, 11, 0.8], // 入水
  [0.12, 12, 2.6], // 前へ伸ばす
  [0.24, 9.6, 7.6], // 肘を立てて水をとらえる
  [0.36, 3, 10.6], // 胸の下をかく
  [0.48, -6, 9.4], // 腿まで押す
  [0.57, -10.6, 4.2],
  [0.64, -10.4, -0.8], // 水から抜く
  [0.73, -7.2, -5], // 肘を高くして戻す。手は頭から離して、前へ運ぶ
  [0.81, -1.2, -7.6],
  [0.88, 5, -6.6],
  [0.95, 9.6, -3],
]);
// 2ビートキック: 腿の角度（下が正）と膝の曲がり。奥の腕が入水するころに、手前の脚で打ち下ろす
const swimKick = cycle([
  [0, -2],
  [0.25, -4],
  [0.42, -3],
  [0.55, 7],
  [0.7, 5],
  [0.85, 1],
]);
const swimKnee = cycle([
  [0, 3],
  [0.3, 10],
  [0.45, 16],
  [0.56, 3],
  [0.75, 0],
]);
// 息つぎ: 顔を上げる量
const swimBreath = cycle([
  [0, 0],
  [0.4, 0],
  [0.55, 0.7],
  [0.66, 1],
  [0.78, 0.5],
  [0.9, 0],
]);

// 1コマ目は、手前の腕を肘から水の上へ戻しているところ
export function swimFrames(n = FRAMES): Frame[] {
  return Array.from({ length: n }, (_, f) => {
    const q = wrap(f / n + 12 / 16);
    const sh = SWIM.shoulder;
    const arm = (p: number) => {
      const hand = add(sh, swimHand(wrap(p)));
      // 肘は、水の中でも外でも水面に近い側（高い肘）
      const a = joint(sh, hand, BODY.upperArm, BODY.forearm, 1);
      const b = joint(sh, hand, BODY.upperArm, BODY.forearm, -1);
      return polyline(sh, a[1] < b[1] ? a : b, hand);
    };
    const leg = (p: number) => {
      const t = swimKick(wrap(p)) * deg;
      const k = swimKnee(wrap(p)) * deg;
      const back = (a: number): Pt => [-Math.cos(a), Math.sin(a)];
      const knee = add(swimHip, scale(back(t), BODY.thigh));
      const ankle = add(knee, scale(back(t - k), BODY.shin));
      // 足の甲は伸ばしたまま、すねの向きに続ける
      const toe = add(ankle, scale(back(t - k + 8 * deg), BODY.foot - 0.4));
      return polyline(swimHip, knee, ankle, toe);
    };
    const b = swimBreath(q);
    const head: Pt = [sh[0] + BODY.neck - 0.6 * b, sh[1] - 0.2 - 1.6 * b];
    return {
      far: `${arm(q + 0.5)} ${leg(q + 0.5)}`,
      near: [`${polyline(swimHip, sh)} ${leg(q)}`, arm(q)],
      head,
    };
  });
}
