// @ts-nocheck
/* Copie de design/pictos.js (source de vérité du dessin). Ne modifier que là-bas puis recopier. */
/* =====================================================================
   Pictogrammes d'exercices animés — style manga/dojo
   Silhouettes en volume (capsules), contour encre, muscle travaillé en rouge,
   cinématique inverse 2D : pieds / épaules / mains ancrés là où ils le sont en vrai.
   Repère "corps" : sol en y = 0, y négatif vers le haut, personnage tourné vers la droite.
   dir(a) : 0 = bas, 90 = avant, 180 = haut, -90 = arrière.
   ===================================================================== */
var D = Math.PI / 180;
var dir = function (a) { return [Math.sin(a * D), Math.cos(a * D)]; };
var add = function (a, b) { return [a[0] + b[0], a[1] + b[1]]; };
var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1]]; };
var mul = function (a, s) { return [a[0] * s, a[1] * s]; };
var len = function (a) { return Math.hypot(a[0], a[1]); };
var unit = function (a) { var l = len(a) || 1; return [a[0] / l, a[1] / l]; };
var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1]; };
var mix = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
var angOf = function (v) { return Math.atan2(v[0], v[1]) / D; };
var side = function (a, b) { var d = unit(sub(b, a)); return [d[1], -d[0]]; }; /* "avant" d'un segment */
var LN = { TOR: 30, NECK: 10, UA: 17, FA: 16, TH: 22, SH: 21, FOOT: 7 };
var CO = { B: '#f3eee4', FAR: '#a8a296', INK: '#0c0c0c', R: '#e5262e', M: '#6a6a6a', CB: '#a09a90', HD: '#f3eee4' };
var f1 = function (n) { return n.toFixed(1); };

function ik(R, T, l1, l2, pref) {
  var v = sub(T, R), d = len(v), base = Math.atan2(v[1], v[0]);
  var dc = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.001);
  var a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc))));
  var j1 = add(R, [Math.cos(base + a) * l1, Math.sin(base + a) * l1]);
  var j2 = add(R, [Math.cos(base - a) * l1, Math.sin(base - a) * l1]);
  var mid = add(R, mul(v, 0.5));
  var J = dot(sub(j1, mid), pref) >= dot(sub(j2, mid), pref) ? j1 : j2;
  return [J, add(J, mul(unit(sub(T, J)), l2))];
}
function lerpPose(A, B, k) {
  var o = {};
  for (var n in A) {
    var a = A[n], b = B && B[n] !== undefined ? B[n] : a;
    o[n] = Array.isArray(a) ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : a + (b - a) * k;
  }
  return o;
}

/* ---------- formes ---------- */
/* capsule effilée de a (rayon ra) à b (rayon rb) */
function capD(a, b, ra, rb) {
  var d = unit(sub(b, a)), n = [-d[1], d[0]];
  var a1 = add(a, mul(n, ra)), b1 = add(b, mul(n, rb)), b2 = sub(b, mul(n, rb)), a2 = sub(a, mul(n, ra));
  return 'M' + f1(a1[0]) + ' ' + f1(a1[1]) + 'L' + f1(b1[0]) + ' ' + f1(b1[1]) +
    'A' + f1(rb) + ' ' + f1(rb) + ' 0 0 0 ' + f1(b2[0]) + ' ' + f1(b2[1]) +
    'L' + f1(a2[0]) + ' ' + f1(a2[1]) +
    'A' + f1(ra) + ' ' + f1(ra) + ' 0 0 0 ' + f1(a1[0]) + ' ' + f1(a1[1]) + 'Z';
}
function cirD(p, r) {
  return 'M' + f1(p[0] - r) + ' ' + f1(p[1]) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z';
}
/* primitives de décor (appareils) : ligne ou disque */
function L(a, b, c, w, op) { return { d: 'M' + f1(a[0]) + ' ' + f1(a[1]) + 'L' + f1(b[0]) + ' ' + f1(b[1]), s: c, w: w, f: 'none', o: op || 1 }; }
function Ci(p, r, fill, stroke, sw) { return { d: cirD(p, r), s: stroke || 'none', w: sw || 0, f: fill || 'none', o: 1 }; }
function Fi(d, fill, op) { return { d: d, s: 'none', w: 0, f: fill, o: op || 1 }; }

/* passe d'encre : contour noir derrière chaque couche */
function inked(list) {
  var out = [];
  list.forEach(function (q) {
    if (q.o < 1 || q.ink === false) return;
    if (q.f !== 'none') out.push({ d: q.d, s: CO.INK, w: 3.2, f: CO.INK, o: 1 });
    else if (q.w >= 2.5) out.push({ d: q.d, s: CO.INK, w: q.w + 3, f: 'none', o: 1 });
  });
  return out.concat(list);
}

/* ---------- squelette -> silhouette ---------- */
function legShapes(H, K, F, toe, fill) {
  var calf = mix(K, F, 0.3), back = mul(side(K, F), -1);
  var heel = add(F, mul(unit(sub(F, toe)), 1.6));
  return [
    Fi(capD(H, K, 6.4, 4.4), fill),
    Fi(capD(K, F, 4.2, 2.5), fill),
    Fi(capD(add(K, mul(back, 0.6)), add(calf, mul(back, 1.4)), 3.6, 4.1), fill),
    Fi(capD(heel, toe, 2.6, 1.7), fill)
  ];
}
function armShapes(S, E, Hn, fill) {
  return [
    Fi(cirD(S, 4.9), fill),
    Fi(capD(S, E, 4.3, 3.2), fill),
    Fi(capD(E, Hn, 3.3, 2.3), fill),
    Fi(cirD(Hn, 2.9), fill)
  ];
}
function torsoShapes(G, fill) {
  var H = G.H, S = G.S, u = G.u, fr = G.front, bk = G.back;
  return [
    Fi(capD(add(H, mul(bk, 0.5)), add(S, mul(u, -2)), 7, 7.2), fill),                 /* tronc */
    Fi(capD(add(H, add(mul(u, 15), mul(fr, 1.6))), add(S, add(mul(u, -3), mul(fr, 1.4))), 6.6, 7.4), fill), /* cage */
    Fi(cirD(add(H, add(mul(bk, 2.6), mul(u, -0.5))), 6.6), fill),                      /* fessiers */
    Fi(capD(S, G.Hd, 3.3, 3.3), fill),                                               /* cou */
    Fi(cirD(G.Hd, 6.3), fill)                                                        /* tête */
  ];
}
/* muscle travaillé : capsule rouge à l'intérieur du segment, côté donné */
function band(a, b, sd, off, t0, t1, r0, r1) {
  return Fi(capD(add(mix(a, b, t0), mul(sd, off)), add(mix(a, b, t1), mul(sd, off)), r0, r1), CO.R);
}
function muscles(P, G, list) {
  var out = [], fl = P.prone ? -1 : 1;
  var thF = mul(side(G.H, G.K), fl), shF = mul(side(G.K, G.F), fl), uaF = side(G.S, G.E);
  var fr = G.front, bk = G.back, u = G.u, H = G.H, S = G.S;
  list.forEach(function (m) {
    if (m === 'quads') out.push(band(G.H, G.K, thF, 2, 0.14, 0.8, 3.6, 2.6));
    if (m === 'hams') out.push(band(G.H, G.K, mul(thF, -1), 2, 0.2, 0.82, 3.4, 2.4));
    if (m === 'glutes') out.push(Fi(cirD(add(H, add(mul(bk, 3), mul(u, -0.6))), 4.6), CO.R));
    if (m === 'calves') out.push(band(G.K, G.F, mul(shF, -1), 1.6, 0.12, 0.5, 3, 2.2));
    if (m === 'chest') out.push(Fi(capD(add(H, add(mul(u, 18), mul(fr, 4.2))), add(H, add(mul(u, 25.5), mul(fr, 4.2))), 3.5, 3.9), CO.R));
    if (m === 'abs') out.push(Fi(capD(add(H, add(mul(u, 4), mul(fr, 3.6))), add(H, add(mul(u, 15), mul(fr, 4))), 2.8, 3), CO.R));
    if (m === 'lats') out.push(Fi(capD(add(H, add(mul(u, 11), mul(bk, 3.4))), add(S, add(mul(u, -4), mul(bk, 4))), 2.8, 4.2), CO.R));
    if (m === 'lowback') out.push(Fi(capD(add(H, add(mul(u, 3), mul(bk, 3.5))), add(H, add(mul(u, 14), mul(bk, 3.6))), 2.4, 2.6), CO.R));
  });
  return out;
}
function armMuscles(G, list) {
  var out = [], uaF = side(G.S, G.E);
  list.forEach(function (m) {
    if (m === 'delts') out.push(Fi(cirD(G.S, 3.9), CO.R));
    if (m === 'reardelt') out.push(Fi(cirD(add(G.S, mul(G.back, 1.2)), 3.4), CO.R));
    if (m === 'biceps') out.push(band(G.S, G.E, uaF, 1.4, 0.25, 0.85, 2.6, 2));
    if (m === 'triceps') out.push(band(G.S, G.E, mul(uaF, -1), 1.4, 0.2, 0.85, 2.6, 2));
  });
  return out;
}
/* casquette rouge (calotte + visière vers l'avant) + œil : donne l'orientation */
function capCrown(c, up, bk, r, lift) {
  var pts = [];
  for (var i = 0; i <= 12; i++) {
    var th = i / 12 * Math.PI;
    pts.push(add(add(c, mul(up, lift)), add(mul(bk, Math.cos(th) * r), mul(up, Math.sin(th) * r * 0.92))));
  }
  return 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z';
}
function headband(G) {
  var c = G.Hd, u = G.u, fr = G.front, bk = G.back;
  var crown = capCrown(c, u, bk, 6.9, 0.6);
  var v0 = add(c, add(mul(fr, 4.8), mul(u, 0.5))), v1 = add(c, add(mul(fr, 12), mul(u, -0.4)));
  return inked([
    Fi(capD(v0, v1, 1.5, 1.1), CO.R),                                   /* visière */
    Fi(crown, CO.R),                                                    /* calotte */
    Fi(cirD(add(c, mul(u, 7.3)), 1), CO.R)                              /* bouton */
  ]).concat([
    L(add(c, add(mul(bk, 2.4), mul(u, 6.6))), add(c, add(mul(fr, 2.6), mul(u, 6.6))), CO.INK, 0.6),
    Fi(cirD(add(c, add(mul(fr, 3.2), mul(u, -1.4))), 0.9), CO.INK)     /* œil */
  ]);
}

function solve(P, k) {
  var p = lerpPose(P.A, P.B, k);
  if (P.front) return solveFront(P, p);
  var G = { p: p }, H, u;
  if (p.T) {
    G.toe = p.T; G.F = sub(p.T, mul(dir(p.fd), LN.FOOT));
    G.K = add(G.F, [0, -LN.SH]); H = add(G.K, [0, -LN.TH]);
  } else H = p.H;
  if (p.S && !p.H) { u = dir(180 - p.t); H = sub(p.S, mul(u, LN.TOR)); G.S = p.S; }
  else if (p.Sf) { G.S = p.Sf; u = unit(sub(p.Sf, H)); }
  else { u = dir(180 - p.t); G.S = add(H, mul(u, LN.TOR)); }
  G.H = H; G.u = u;
  var fl = P.prone ? -1 : 1;
  G.front = mul([-u[1], u[0]], fl); G.back = mul(G.front, -1);
  if (!G.F) {
    if (p.th !== undefined) { G.K = add(H, mul(dir(p.th), LN.TH)); G.F = add(G.K, mul(dir(p.sh), LN.SH)); }
    else if (p.K) { G.K = p.K; G.F = p.F; }
    else { var r = ik(H, p.F, LN.TH, LN.SH, P.kp || [1, 0]); G.K = r[0]; G.F = r[1]; }
  }
  if (!G.toe) {
    var fd = p.fd !== undefined ? p.fd : angOf(sub(G.F, G.K)) + (P.fr !== undefined ? P.fr : 90);
    G.toe = add(G.F, mul(dir(fd), LN.FOOT));
  }
  if (p.F2) {
    var r2 = ik(H, p.F2, LN.TH, LN.SH, P.kp || [1, 0]); G.K2 = r2[0]; G.F2 = r2[1];
    G.toe2 = add(G.F2, mul(dir(angOf(sub(G.F2, G.K2)) + 90), LN.FOOT));
  }
  G.Hd = add(G.S, mul(u, LN.NECK));
  if (p.ua !== undefined) { G.E = add(G.S, mul(dir(p.ua), LN.UA)); G.Hn = add(G.E, mul(dir(p.fa), LN.FA)); }
  else {
    var tg = P.hand ? P.hand(G, p) : p.hn ? p.hn : add(G.S, p.hr);
    var ra = ik(G.S, tg, LN.UA, LN.FA, P.ep || [0, 1]); G.E = ra[0]; G.Hn = ra[1];
  }
  return G;
}
function drawSide(P, G, ghost) {
  var mu = P.mu || [], eq = P.eq ? P.eq(G) : {};
  var out = [];
  out = out.concat(inked(P.st || []));
  
  out = out.concat(inked(eq.back || []));
  if (G.F2) out = out.concat(inked(legShapes(G.H, G.K2, G.F2, G.toe2, CO.FAR)));
  out = out.concat(inked(legShapes(G.H, G.K, G.F, G.toe, CO.B).concat(torsoShapes(G, CO.B))));
  out = out.concat(muscles(P, G, mu));
  out = out.concat(inked(armShapes(G.S, G.E, G.Hn, CO.B))).concat(armMuscles(G, mu));
  out = out.concat(headband(G));
  out = out.concat(inked(eq.front || []));
  return out;
}
function ghostSide(P) {
  var G = solve(P, 1), sh = legShapes(G.H, G.K, G.F, G.toe, CO.B).concat(torsoShapes(G, CO.B), armShapes(G.S, G.E, G.Hn, CO.B));
  return sh.map(function (q) { return { d: q.d, s: 'none', w: 0, f: CO.B, o: 0.1 }; });
}

/* ---------- vue de face (élévations latérales, écarté) ---------- */
function solveFront(P, p) {
  var arm = function (sg, a, fa) {
    var S = [sg * 10.5, -72], E = add(S, [sg * Math.sin(a * D) * LN.UA, Math.cos(a * D) * LN.UA]);
    return { S: S, E: E, Hn: add(E, [sg * Math.sin((a + fa) * D) * LN.FA, Math.cos((a + fa) * D) * LN.FA]) };
  };
  return { p: p, R: arm(1, p.aR, p.faR), Lf: arm(-1, p.aL, p.faL) };
}
function frontBody(fill) {
  var o = [];
  [-1, 1].forEach(function (s) {
    var hp = [s * 5.5, -45], kn = [s * 6, -24], an = [s * 6.5, -3];
    o.push(Fi(capD(hp, kn, 6.6, 4.4), fill), Fi(capD(kn, an, 4.3, 2.6), fill), Fi(capD(an, [s * 11, -2], 2.4, 1.8), fill));
  });
  o.push(Fi(capD([0, -47], [0, -50], 8, 8), fill), Fi(capD([0, -52], [0, -67], 8.2, 10.4), fill));
  o.push(Fi(capD([0, -70], [0, -79], 3.4, 3.4), fill), Fi(cirD([0, -85], 6.3), fill));
  return o;
}
function drawFront(P, G, ghost) {
  var mu = P.mu || [], eq = P.eq ? P.eq(G) : {}, out = [];
  out = out.concat(inked(P.st || []));
  
  out = out.concat(inked(eq.back || []));
  out = out.concat(inked(frontBody(CO.B)));
  if (mu.indexOf('chest') >= 0) out.push(Fi(capD([-7, -63], [-2.5, -64], 3.2, 3.6), CO.R), Fi(capD([7, -63], [2.5, -64], 3.2, 3.6), CO.R));
  [G.R, G.Lf].forEach(function (a) {
    out = out.concat(inked(armShapes(a.S, a.E, a.Hn, CO.B)));
    if (mu.indexOf('delts') >= 0) out.push(Fi(cirD(a.S, 4), CO.R));
  });
  /* casquette de face : calotte + visière vue de face */
  out = out.concat(inked([
    Fi(capCrown([0, -85], [0, -1], [-1, 0], 6.9, 0.6), CO.R),
    Fi(capD([-7.6, -85.6], [7.6, -85.6], 1.6, 1.6), CO.R)
  ]));
  out.push(L([0, -92], [0, -86.5], CO.INK, 0.6));
  out = out.concat(inked(eq.front || []));
  return out;
}
function ghostFront(P) {
  var G = solve(P, 1), sh = [];
  [G.R, G.Lf].forEach(function (a) { sh = sh.concat(armShapes(a.S, a.E, a.Hn, CO.B)); });
  return sh.map(function (q) { return { d: q.d, s: 'none', w: 0, f: CO.B, o: 0.12 }; });
}

/* ===== Les mouvements ===== */
var bar = function (p) { return Ci(p, 5.3, CO.R); };
var db = function (p) { return Ci(p, 4.2, CO.R); };
var rail = function (a, b) { return L(a, b, CO.M, 3.5); };
var cable = function (a, b) { return L(a, b, CO.CB, 1.3); };
var GROUND = L([-200, 0], [200, 0], CO.B, 1.6, 0.35);
var seatUp = function (x, y) { return [L([x - 7, y + 5], [x + 14, y + 5], CO.M, 4), L([x + 3, y + 5], [x + 3, 0], CO.M, 4)]; };

var PATS = {
  squat: {
    o: [62, 92], sc: 0.95, con: 'BA', kp: [1, 0], ep: [-0.3, 1],
    A: { H: [-2, -45], t: 5, F: [0, -2] }, B: { H: [-17, -25], t: 42, F: [0, -2] },
    hand: function (G) { return add(add(G.S, mul(G.back, 4.5)), mul(G.u, -1)); },
    st: [GROUND],
    eq: function (G) { return { front: [bar(G.Hn)] }; },
    tr: function (G) { return G.Hn; }
  },
  hack: {
    o: [70, 92], sc: 0.92, con: 'BA', kp: [1, 0], ep: [1, 0.6],
    A: { H: [-8, -45], t: -25, F: [8, -8], fd: 110 }, B: { H: [-1.2, -30.5], t: -25, F: [8, -8], fd: 110 },
    hand: function (G) { return add(add(G.S, mul(G.front, 5)), mul(G.u, 2)); },
    st: [GROUND, rail([-31, -76], [-6, -22]), L([-6, -22], [-6, 0], CO.M, 3.5), L([4, -5], [21, -11.2], CO.M, 4), L([14, -8], [14, 0], CO.M, 3.5)],
    eq: function (G) { return { back: [L(add(G.H, mul(G.back, 5)), add(G.S, add(mul(G.back, 5), mul(G.u, 4))), CO.R, 4)] }; },
    tr: function (G) { return G.H; }
  },
  legpress: {
    o: [77, 92], sc: 0.95, con: 'BA', kp: [-1, -1], ep: [0, 1],
    A: { H: [-20, -22], t: -62, F: [9, -51], fd: 225 }, B: { H: [-20, -22], t: -62, F: [-3, -39], fd: 225 },
    hand: function (G) { return add(G.H, [5, 1]); },
    st: [GROUND, rail([-4, -43], [26, -73]), L([26, -73], [26, 0], CO.M, 3.5), L([-22.3, -17.6], [-50.6, -32.6], CO.M, 4), L([-22.3, -17.6], [-6, -17.6], CO.M, 4), L([-30, -20], [-30, 0], CO.M, 3.5), L([-10, -17], [-10, 0], CO.M, 3.5)],
    eq: function (G) {
      var d = unit([1, -1]), pd = unit([-1, -1]), b = add(G.F, mul(d, 3));
      return { front: [L(add(b, mul(pd, -6)), add(b, mul(pd, 12)), CO.R, 4)] };
    },
    tr: function (G) { return G.F; }
  },
  cpress: {
    o: [60, 92], sc: 0.9, con: 'AB', kp: [1, -0.3], ep: [-1, 0.4],
    A: { H: [0, -24], t: -6, F: [15, -2], hn: [6, -50] }, B: { H: [0, -24], t: -6, F: [15, -2], hn: [28, -50] },
    st: [GROUND].concat(seatUp(0, -24), [L([-5, -23.5], [-8.7, -59.3], CO.M, 4), L([-14, -92], [-14, 0], CO.M, 4), L([-14, -92], [17, -90], CO.M, 4), Ci([17, -90], 2.5, CO.M)]),
    eq: function (G) { return { back: [L([17, -90], G.Hn, CO.M, 3.5)], front: [L(add(G.Hn, [0, -5]), add(G.Hn, [0, 5]), CO.R, 4)] }; },
    tr: function (G) { return G.Hn; }
  },
  bench: {
    o: [71, 92], sc: 0.95, con: 'BA', kp: [0.3, -1], ep: [0.6, 1],
    A: { H: [0, -24], t: -90, F: [18, -2], hn: [-28, -55] }, B: { H: [0, -24], t: -90, F: [18, -2], hn: [-21, -33] },
    st: [GROUND, L([-48, -17], [8, -17], CO.M, 4), L([-42, -17], [-42, 0], CO.M, 3.5), L([2, -17], [2, 0], CO.M, 3.5), L([-35, -64], [-35, 0], CO.M, 3), L([-35, -60], [-30, -60], CO.M, 3)],
    eq: function (G) { return { front: [bar(G.Hn)] }; },
    tr: function (G) { return G.Hn; }
  },
  incline: {
    o: [70, 92], sc: 0.95, con: 'BA', kp: [1, -0.3], ep: [0.2, 1],
    A: { H: [0, -24], t: -58, F: [18, -2], hr: [1, -31] }, B: { H: [0, -24], t: -58, F: [18, -2], hr: [5, -6] },
    st: [GROUND, L([0.7, -17.6], [-33.2, -38.8], CO.M, 4), L([-4, -19], [12, -19], CO.M, 4), L([-2, -18], [-2, 0], CO.M, 3.5), L([-20, -30], [-20, 0], CO.M, 3.5)],
    eq: function (G) { return { front: [db(G.Hn)] }; },
    tr: function (G) { return G.Hn; }
  },
  ohp: {
    o: [58, 92], sc: 0.9, con: 'AB', kp: [1, -0.3], ep: [1, 0.6],
    A: { H: [0, -24], t: -4, F: [15, -2], hr: [8, -8] }, B: { H: [0, -24], t: -4, F: [15, -2], hr: [2, -32] },
    st: [GROUND].concat(seatUp(0, -24), [L([-5, -23], [-7.5, -58], CO.M, 4)]),
    eq: function (G) { return { front: [db(G.Hn)] }; },
    tr: function (G) { return G.Hn; }
  },
  pulldown: {
    o: [62, 92], sc: 0.88, con: 'AB', kp: [1, -0.3], ep: [-0.4, 1],
    A: { H: [0, -24], t: -12, F: [15, -2], hr: [6, -31] }, B: { H: [0, -24], t: -12, F: [15, -2], hr: [7, 2] },
    st: [GROUND].concat(seatUp(0, -24), [L([-18, -100], [-18, 0], CO.M, 4), L([-18, -100], [1, -100], CO.M, 4), Ci([1, -100], 2.5, CO.M)]),
    eq: function (G) { return { back: [cable([1, -100], G.Hn)], front: [Ci(add(G.K, [0, -5.5]), 3.5, CO.M), Ci(G.Hn, 3.2, CO.R)] }; },
    tr: function (G) { return G.Hn; }
  },
  row: {
    o: [46, 92], sc: 0.9, con: 'AB', kp: [1, -0.3], ep: [-1, 0],
    A: { H: [0, -24], t: 8, F: [18, -2], hr: [32, 6] }, B: { H: [0, -24], t: 8, F: [18, -2], hr: [2, 12] },
    st: [GROUND].concat(seatUp(0, -24), [L([12, -42], [12, 0], CO.M, 3.5), Ci([11, -43], 4, CO.M), L([13.4, -84], [13.4, -92], CO.M, 3.5), Ci([13.4, -84], 2.5, CO.M)]),
    eq: function (G) { return { back: [L([13.4, -84], G.Hn, CO.M, 3.5)], front: [L(add(G.Hn, [0, -5]), add(G.Hn, [0, 5]), CO.R, 4)] }; },
    tr: function (G) { return G.Hn; }
  },
  bentrow: {
    o: [58, 92], sc: 0.95, con: 'AB', kp: [1, 0], ep: [-1, -0.2],
    A: { H: [-8, -40], t: 50, F: [0, -2], hn: [15, -28] }, B: { H: [-8, -40], t: 50, F: [0, -2], hn: [4, -38] },
    st: [GROUND], eq: function (G) { return { front: [bar(G.Hn)] }; }, tr: function (G) { return G.Hn; }
  },
  rdl: {
    o: [56, 92], sc: 0.95, con: 'BA', kp: [1, 0], ep: [0, 1],
    A: { H: [-1, -44], t: 3, F: [0, -2], hn: [2, -43] }, B: { H: [-14, -41], t: 78, F: [0, -2], hn: [5, -16] },
    st: [GROUND], eq: function (G) { return { front: [bar(G.Hn)] }; }, tr: function (G) { return G.Hn; }
  },
  curl: {
    o: [58, 92], sc: 0.95, con: 'AB', kp: [1, 0],
    A: { H: [-1, -44], t: 0, F: [0, -2], ua: -4, fa: 4 }, B: { H: [-1, -44], t: 0, F: [0, -2], ua: -4, fa: 148 },
    st: [GROUND], eq: function (G) { return { front: [Ci(G.Hn, 5, CO.R)] }; }, tr: function (G) { return G.Hn; }
  },
  hcurl: {
    o: [58, 92], sc: 0.95, con: 'AB', kp: [1, 0],
    A: { H: [-1, -44], t: 0, F: [0, -2], ua: -4, fa: 4 }, B: { H: [-1, -44], t: 0, F: [0, -2], ua: -4, fa: 145 },
    st: [GROUND], eq: function (G) { return { front: [L(add(G.Hn, mul(dir(G.p.fa + 90), -5)), add(G.Hn, mul(dir(G.p.fa + 90), 5)), CO.R, 4.5)] }; }, tr: function (G) { return G.Hn; }
  },
  pushdown: {
    o: [50, 92], sc: 0.9, con: 'AB', kp: [1, 0],
    A: { H: [-2, -44], t: 12, F: [0, -2], ua: 4, fa: 128 }, B: { H: [-2, -44], t: 12, F: [0, -2], ua: 4, fa: 6 },
    st: [GROUND, L([30, -100], [30, 0], CO.M, 4), L([30, -100], [22, -100], CO.M, 4), Ci([22, -100], 2.5, CO.M)],
    eq: function (G) { return { back: [cable([22, -100], G.Hn)], front: [L(G.Hn, add(G.Hn, [-1, 6]), CO.R, 3.5)] }; },
    tr: function (G) { return G.Hn; }
  },
  ohext: {
    o: [66, 92], sc: 0.82, con: 'AB', kp: [1, 0],
    A: { H: [-2, -43], t: 22, F: [10, -2], F2: [-14, -2], ua: 145, fa: -35 }, B: { H: [-2, -43], t: 22, F: [10, -2], F2: [-14, -2], ua: 145, fa: 150 },
    st: [GROUND, L([-36, -100], [-36, 0], CO.M, 4), Ci([-32, -70], 2.5, CO.M)],
    eq: function (G) { return { back: [cable([-32, -70], G.Hn)], front: [L(G.Hn, add(G.Hn, mul(dir(G.p.fa + 90), 5)), CO.R, 3.5)] }; },
    tr: function (G) { return G.Hn; }
  },
  pullover: {
    o: [50, 92], sc: 0.82, con: 'AB', kp: [1, 0],
    A: { H: [-8, -41], t: 35, F: [0, -2], ua: 150, fa: 160 }, B: { H: [-8, -41], t: 35, F: [0, -2], ua: 12, fa: 20 },
    st: [GROUND, L([52, -104], [52, 0], CO.M, 4), L([52, -104], [46, -104], CO.M, 4), Ci([46, -104], 2.5, CO.M)],
    eq: function (G) { return { back: [cable([46, -104], G.Hn)], front: [Ci(G.Hn, 3.2, CO.R)] }; },
    tr: function (G) { return G.Hn; }
  },
  facepull: {
    o: [46, 92], sc: 0.92, con: 'AB', kp: [1, 0], ep: [-0.6, -1],
    A: { H: [-3, -44], t: -6, F: [4, -2], F2: [-10, -2], hr: [31, -4] }, B: { H: [-3, -44], t: -6, F: [4, -2], F2: [-10, -2], hr: [5, -10] },
    st: [GROUND, L([58, -100], [58, 0], CO.M, 4), Ci([54, -80], 2.5, CO.M)],
    eq: function (G) { return { back: [cable([54, -80], G.Hn)], front: [L(add(G.Hn, [0, -3]), add(G.Hn, [0, 4]), CO.R, 3.5)] }; },
    tr: function (G) { return G.Hn; }
  },
  legcurl: {
    o: [60, 92], sc: 0.95, con: 'AB', fr: -90, ep: [0, 1],
    A: { H: [0, -26], t: -90, th: 90, sh: 90, hn: [-36, -11] }, B: { H: [0, -26], t: -90, th: 90, sh: 200, hn: [-36, -11] },
    st: [GROUND, L([-48, -19], [20, -19], CO.M, 4), L([-40, -19], [-40, 0], CO.M, 3.5), L([14, -19], [14, 0], CO.M, 3.5), L([-36, -19], [-36, -11], CO.M, 3)],
    eq: function (G) {
      var pad = add(add(G.F, mul(dir(G.p.sh + 90), 5)), mul(dir(G.p.sh), -3));
      return { front: [L(G.K, pad, CO.M, 3), Ci(pad, 4.2, CO.R)] };
    },
    tr: function (G) { return G.F; }
  },
  legext: {
    o: [52, 92], sc: 0.95, con: 'AB', ep: [0, 1],
    A: { H: [0, -26], t: -8, th: 88, sh: -5, hn: [3, -21] }, B: { H: [0, -26], t: -8, th: 88, sh: 80, hn: [3, -21] },
    st: [GROUND, L([-6, -20], [20, -20], CO.M, 4), L([-7, -22], [-11, -58], CO.M, 4), L([4, -20], [4, 0], CO.M, 3.5)],
    eq: function (G) {
      var pad = add(add(G.F, mul(dir(G.p.sh + 90), 5)), mul(dir(G.p.sh), -3));
      return { front: [L(G.K, pad, CO.M, 3), Ci(pad, 4.2, CO.R)] };
    },
    tr: function (G) { return G.F; }
  },
  thrust: {
    o: [74, 92], sc: 0.95, con: 'AB', kp: [0.2, -1], ep: [0, -1],
    A: { H: [-8, -6], Sf: [-30, -22], F: [16, -2] }, B: { H: [-2, -24], Sf: [-30, -22], F: [16, -2] },
    hand: function (G) { var n = [-G.u[1] * -1, G.u[0] * -1]; return add(G.H, add(mul(n, 7), [-2, 0])); },
    st: [GROUND, L([-56, -15], [-27, -15], CO.M, 4), L([-50, -15], [-50, 0], CO.M, 3.5), L([-32, -15], [-32, 0], CO.M, 3.5)],
    eq: function (G) { var n = [G.u[1], -G.u[0]]; if (n[1] > 0) n = mul(n, -1); return { front: [bar(add(G.H, mul(n, 7)))] }; },
    tr: function (G) { return G.H; }
  },
  calf: {
    o: [62, 92], sc: 0.82, con: 'AB', ep: [1, 1],
    A: { T: [6, -8], fd: 120, t: 0, hr: [8, -4] }, B: { T: [6, -8], fd: 45, t: 0, hr: [8, -4] },
    st: [GROUND, L([3, -5], [18, -5], CO.M, 6), L([-16, -108], [-16, 0], CO.M, 4)],
    eq: function (G) {
      var pad = add(G.S, [0, -4]);
      return { back: [L([-16, pad[1]], pad, CO.M, 3), L(add(pad, [-6, 0]), add(pad, [7, 0]), CO.R, 4)] };
    },
    tr: function (G) { return G.S; }
  },
  calfpress: {
    o: [77, 92], sc: 0.95, con: 'AB', kp: [-1, -1], ep: [0, 1],
    A: { H: [-20, -22], t: -62, F: [9.3, -51.3], fd: 240 }, B: { H: [-20, -22], t: -62, F: [9.3, -51.3], fd: 195 },
    hand: function (G) { return add(G.H, [5, 1]); },
    st: [GROUND, rail([-4, -43], [26, -73]), L([26, -73], [26, 0], CO.M, 3.5), L([-22.3, -17.6], [-50.6, -32.6], CO.M, 4), L([-22.3, -17.6], [-6, -17.6], CO.M, 4), L([-30, -20], [-30, 0], CO.M, 3.5), L([-10, -17], [-10, 0], CO.M, 3.5)],
    eq: function (G) {
      var d = unit([1, -1]), pd = unit([-1, -1]), b = add(G.toe, mul(d, 2));
      return { front: [L(b, add(b, mul(pd, 17)), CO.R, 4)] };
    },
    tr: function (G) { return G.toe; }
  },
  plank: {
    o: [56, 92], sc: 0.95, con: 'iso', fr: -90, kp: [0, -1],
    A: { H: [3.2, -11.9], Sf: [-26, -19], F: [44, -2], ua: 0, fa: -90 }, B: { H: [3.2, -13], Sf: [-26, -19.6], F: [44, -2], ua: 0, fa: -90 },
    st: [GROUND]
  },
  wheel: {
    o: [36, 92], sc: 0.82, con: 'BA', ep: [0, -1],
    A: { H: [6, -23], t: 65, K: [0, -2], F: [-21, -2], fd: -95, hn: [34, -5] }, B: { H: [20.7, -9.5], t: 82, K: [0, -2], F: [-21, -2], fd: -95, hn: [80, -5.5] },
    st: [GROUND],
    eq: function (G) { return { front: [Ci(G.Hn, 4.6, 'none', CO.R, 2.4)] }; },
    tr: function (G) { return G.Hn; }
  },
  legraise: {
    o: [46, 94], sc: 0.8, con: 'AB', fr: 60, ground: false,
    A: { S: [0, -74], t: 0, th: 2, sh: 2, hn: [0, -107] }, B: { S: [0, -74], t: -10, th: 100, sh: 40, hn: [0, -107] },
    st: [L([-14, -107], [14, -107], CO.M, 4)],
    tr: function (G) { return G.K; }
  },
  lat: {
    front: true, o: [64, 92], sc: 0.92, con: 'AB',
    A: { aR: 10, faR: 8, aL: 6, faL: 4 }, B: { aR: 88, faR: 8, aL: 6, faL: 4 },
    st: [GROUND, L([-40, -100], [-40, 0], CO.M, 4), Ci([-36, -6], 2.5, CO.M)],
    eq: function (G) { return { back: [cable([-36, -6], G.R.Hn)] }; },
    tr: function (G) { return G.R.Hn; }
  },
  fly: {
    front: true, o: [60, 90], sc: 0.82, con: 'AB',
    A: { aR: 72, faR: -12, aL: 72, faL: -12 }, B: { aR: -12, faR: -12, aL: -12, faL: -12 },
    st: [GROUND, L([-58, -104], [-58, 0], CO.M, 4), L([58, -104], [58, 0], CO.M, 4), Ci([-54, -96], 2.5, CO.M), Ci([54, -96], 2.5, CO.M)],
    eq: function (G) { return { back: [cable([54, -96], G.R.Hn), cable([-54, -96], G.Lf.Hn)] }; },
    tr: function (G) { return G.R.Hn; }
  }
};

/* muscles travaillés (en rouge) et postures à plat ventre */
var MU = {
  squat: ['quads', 'glutes'], hack: ['quads', 'glutes'], legpress: ['quads', 'glutes'], cpress: ['chest', 'triceps'],
  bench: ['chest', 'triceps'], incline: ['chest', 'delts'], ohp: ['delts', 'triceps'], pulldown: ['lats', 'biceps'],
  row: ['lats', 'reardelt'], bentrow: ['lats', 'reardelt', 'lowback'], rdl: ['hams', 'glutes', 'lowback'], curl: ['biceps'],
  hcurl: ['biceps'], pushdown: ['triceps'], ohext: ['triceps'], pullover: ['lats'], facepull: ['reardelt'],
  legcurl: ['hams'], legext: ['quads'], thrust: ['glutes', 'hams'], calf: ['calves'], calfpress: ['calves'],
  plank: ['abs'], wheel: ['abs', 'lats'], legraise: ['abs'], lat: ['delts'], fly: ['chest']
};
for (var key in MU) PATS[key].mu = MU[key];
PATS.legcurl.prone = true; PATS.plank.prone = true;

/* exercice (id du programme) -> mouvement */
var PAT = { presse: 'legpress', chest: 'cpress', tirv: 'pulldown', legcurl: 'legcurl', elev: 'lat', gainage: 'plank', hack: 'hack',
  incl: 'incline', rowiso: 'row', hipt: 'thrust', devh: 'ohp', roue: 'wheel', bench: 'bench', rowbar: 'bentrow', ez: 'curl',
  tric: 'pushdown', squat: 'squat', rdl: 'rdl', mollp: 'calfpress', ecart: 'fly', pullo: 'pullover', face: 'facepull',
  mart: 'hcurl', nuque: 'ohext', legext: 'legext', molld: 'calf', releve: 'legraise' };

/* tempo : concentrique rapide (~1 s), excentrique lent (~1,5 s), pauses courtes ; cycle de 3,2 s */
var PERIOD = 3200;
function tempo(con, ph) {
  var ss = function (x) { return x * x * (3 - 2 * x); };
  if (con === 'iso') return 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI);
  var seg = con === 'AB' ? [0.08, 0.30, 0.14, 0.48] : [0.08, 0.48, 0.10, 0.34];
  if (ph < seg[0]) return 0;
  ph -= seg[0]; if (ph < seg[1]) return ss(ph / seg[1]);
  ph -= seg[1]; if (ph < seg[2]) return 1;
  ph -= seg[2]; return 1 - ss(Math.min(1, ph / seg[3]));
}
var GHOSTS = {}, TRAILS = {};
/* renvoie les chemins SVG d'un mouvement à l'avancement k (0 = départ, 1 = fin de la phase active) */
function picto(key, k) {
  var P = PATS[key] || PATS.squat;
  if (!GHOSTS[key]) {
    GHOSTS[key] = 1;
    var pts = [];
    if (P.tr) for (var i = 0; i <= 14; i++) { var q = P.tr(solve(P, i / 14)); pts.push(f1(q[0]) + ',' + f1(q[1])); }
    TRAILS[key] = pts.join(' ');
  }
  var G = solve(P, k);
  return {
    paths: P.front ? drawFront(P, G) : drawSide(P, G),
    trail: TRAILS[key], tw: (1.6 / P.sc).toFixed(2),
    tf: 'translate(' + P.o[0] + ' ' + P.o[1] + ') scale(' + P.sc + ')'
  };
}

export { picto, tempo, PATS, PAT, PERIOD };
