// Twin Lanterns — four hand-drawn procedural scenes.
// Every scene is drawn twice from the same code: once as the original and
// once with `changed=true`, which flips exactly the listed differences.
// Coordinates live in a 600x540 scene space, matching the canvases.

export const SCENE_W = 600;
export const SCENE_H = 540;

export const LEVELS = [
  {
    name: "Harbor Dawn",
    subtitle: "Fishing boats, a lighthouse, first light",
    diffs: [
      { x: 498, y: 86, r: 52, label: "The sun lost its rays" },
      { x: 118, y: 262, r: 48, label: "The lighthouse stripe changed colour" },
      { x: 130, y: 76, r: 34, label: "The lighthouse flag changed colour" },
      { x: 222, y: 92, r: 36, label: "An extra gull appeared" },
      { x: 362, y: 356, r: 54, label: "The big sail changed colour" },
      { x: 430, y: 304, r: 36, label: "A cottage window went dark" },
      { x: 310, y: 66, r: 46, label: "A cloud shrank" },
      { x: 522, y: 458, r: 38, label: "The buoy vanished" },
    ],
  },
  {
    name: "Garden Market",
    subtitle: "Fruit stalls under the plane trees",
    diffs: [
      { x: 150, y: 242, r: 58, label: "The awning stripes changed colour" },
      { x: 105, y: 322, r: 46, label: "The apples turned green" },
      { x: 306, y: 386, r: 44, label: "The second sunflower vanished" },
      { x: 430, y: 208, r: 52, label: "The tree fruit changed colour" },
      { x: 522, y: 120, r: 40, label: "An extra balloon appeared" },
      { x: 356, y: 262, r: 38, label: "The market lamp lit up" },
      { x: 486, y: 438, r: 44, label: "The cat's collar changed colour" },
      { x: 238, y: 452, r: 42, label: "The flower pot changed colour" },
    ],
  },
  {
    name: "Night Observatory",
    subtitle: "A dome, a telescope, and a quiet hill",
    diffs: [
      { x: 492, y: 92, r: 50, label: "The moon became full" },
      { x: 168, y: 102, r: 50, label: "The comet vanished" },
      { x: 330, y: 84, r: 42, label: "The ringed planet lost its ring" },
      { x: 261, y: 421, r: 30, label: "A window lit up" },
      { x: 408, y: 392, r: 54, label: "The telescope changed colour" },
      { x: 96, y: 216, r: 40, label: "An extra star joined the constellation" },
      { x: 300, y: 452, r: 34, label: "The observatory door changed colour" },
      { x: 520, y: 398, r: 48, label: "Snow appeared on the pine" },
    ],
  },
  {
    name: "The Corner Bakery",
    subtitle: "Warm bread, jam jars, and one sleepy cat",
    diffs: [
      { x: 498, y: 96, r: 44, label: "The clock shows a different time" },
      { x: 150, y: 300, r: 50, label: "A cherry vanished from the cake" },
      { x: 279, y: 94, r: 42, label: "A jam jar changed flavour" },
      { x: 338, y: 452, r: 46, label: "The cat's bow changed colour" },
      { x: 84, y: 110, r: 46, label: "The plant's flowers changed colour" },
      { x: 300, y: 58, r: 46, label: "A bunting flag changed colour" },
      { x: 262, y: 342, r: 50, label: "The teapot changed colour" },
      { x: 512, y: 268, r: 54, label: "The curtain pattern changed" },
      { x: 120, y: 452, r: 44, label: "The bread basket lost a loaf" },
    ],
  },
];

// ---------- tiny drawing helpers ----------
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rect(c, x, y, w, h, fill) {
  if (fill) c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function cloud(c, x, y, s, fill = "rgba(255,255,255,.92)") {
  ellipse(c, x, y, 44 * s, 20 * s, fill);
  ellipse(c, x - 30 * s, y + 6 * s, 30 * s, 15 * s, fill);
  ellipse(c, x + 32 * s, y + 6 * s, 32 * s, 16 * s, fill);
  ellipse(c, x + 2 * s, y - 13 * s, 28 * s, 17 * s, fill);
}
function bird(c, x, y, s, stroke = "#3c4a63") {
  c.beginPath();
  c.moveTo(x - 16 * s, y);
  c.quadraticCurveTo(x - 6 * s, y - 10 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 10 * s, x + 16 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = "round"; c.stroke();
}
function star5(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function flower(c, x, y, s, petal, centre = "#ffd166") {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ellipse(c, x + Math.cos(a) * 9 * s, y + Math.sin(a) * 9 * s, 8 * s, 6 * s, petal, a);
  }
  circle(c, x, y, 5.5 * s, centre);
}
function pine(c, x, y, s, green = "#2e6b4f", snow = false) {
  rect(c, x - 5 * s, y - 26 * s, 10 * s, 28 * s, "#6b4a2f");
  tri(c, x - 34 * s, y - 20 * s, x + 34 * s, y - 20 * s, x, y - 78 * s, green);
  tri(c, x - 27 * s, y - 58 * s, x + 27 * s, y - 58 * s, x, y - 112 * s, green);
  tri(c, x - 19 * s, y - 92 * s, x + 19 * s, y - 92 * s, x, y - 140 * s, green);
  if (snow) {
    tri(c, x - 12 * s, y - 116 * s, x + 12 * s, y - 116 * s, x, y - 140 * s, "#ffffff");
    ellipse(c, x - 10 * s, y - 66 * s, 10 * s, 4 * s, "rgba(255,255,255,.85)");
    ellipse(c, x + 11 * s, y - 34 * s, 11 * s, 4 * s, "rgba(255,255,255,.85)");
  }
}
function roundTree(c, x, y, s, leaf = "#4c9a5b", fruit = null) {
  rect(c, x - 6 * s, y - 60 * s, 12 * s, 62 * s, "#7a5230");
  circle(c, x, y - 96 * s, 46 * s, leaf);
  circle(c, x - 38 * s, y - 72 * s, 32 * s, leaf);
  circle(c, x + 38 * s, y - 72 * s, 32 * s, leaf);
  circle(c, x - 14 * s, y - 112 * s, 26 * s, "rgba(255,255,255,.14)");
  if (fruit) {
    const spots = [[-30, -92], [8, -118], [34, -80], [-6, -76], [22, -104], [-38, -64]];
    for (const [dx, dy] of spots) circle(c, x + dx * s, y + dy * s, 6.5 * s, fruit);
  }
}
function cat(c, x, y, s, body = "#f0a35e", collar = "#d64550", bow = false) {
  ellipse(c, x, y, 34 * s, 20 * s, body);                       // body
  circle(c, x - 30 * s, y - 16 * s, 17 * s, body);             // head
  tri(c, x - 44 * s, y - 26 * s, x - 36 * s, y - 42 * s, x - 28 * s, y - 28 * s, body);
  tri(c, x - 24 * s, y - 30 * s, x - 16 * s, y - 44 * s, x - 12 * s, y - 26 * s, body);
  c.beginPath();                                                // tail
  c.moveTo(x + 30 * s, y - 4 * s);
  c.quadraticCurveTo(x + 58 * s, y - 16 * s, x + 52 * s, y - 40 * s);
  c.strokeStyle = body; c.lineWidth = 9 * s; c.lineCap = "round"; c.stroke();
  line(c, x - 38 * s, y - 18 * s, x - 31 * s, y - 18 * s, "#5b4636", 2.4 * s); // closed eye
  circle(c, x - 45 * s, y - 10 * s, 2.6 * s, "#c96f7a");       // nose
  for (const dx of [-8, 6, 20]) line(c, x + dx * s, y - 16 * s, x + dx * s, y - 4 * s, "rgba(120,70,30,.45)", 4 * s);
  if (bow) {
    tri(c, x - 20 * s, y - 34 * s, x - 4 * s, y - 44 * s, x - 6 * s, y - 26 * s, collar);
    tri(c, x - 20 * s, y - 34 * s, x - 36 * s, y - 44 * s, x - 34 * s, y - 26 * s, collar);
    circle(c, x - 20 * s, y - 35 * s, 4.5 * s, collar);
  } else {
    c.beginPath(); c.arc(x - 28 * s, y - 8 * s, 13 * s, 0.25, Math.PI - 0.4);
    c.strokeStyle = collar; c.lineWidth = 5.5 * s; c.stroke();
    circle(c, x - 28 * s, y + 6 * s, 4 * s, "#ffd166");
  }
}

// ---------- scene 1: Harbor Dawn ----------
function drawHarbor(c, alt) {
  rect(c, 0, 0, SCENE_W, 340, grad(c, 0, 0, 0, 340, [[0, "#8ec9e8"], [0.55, "#cfe9f2"], [1, "#ffe3b3"]]));
  // sun (difference 1)
  if (!alt) {
    c.save(); c.translate(498, 86); c.strokeStyle = "#f7b733"; c.lineWidth = 5; c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      c.beginPath();
      c.moveTo(Math.cos(a) * 46, Math.sin(a) * 46);
      c.lineTo(Math.cos(a) * 60, Math.sin(a) * 60);
      c.stroke();
    }
    c.restore();
    circle(c, 498, 86, 38, "#ffd166");
    circle(c, 498, 86, 30, "#ffe29a");
  } else {
    circle(c, 498, 86, 38, "#f6c6c6");
    circle(c, 498, 86, 30, "#f9dcdc");
  }
  cloud(c, 120, 58, 0.9);
  cloud(c, 310, 66, alt ? 0.45 : 1.0);            // difference 7
  cloud(c, 420, 140, 0.7, "rgba(255,255,255,.75)");
  bird(c, 170, 120, 1); bird(c, 262, 140, 0.8); bird(c, 392, 96, 0.9);
  if (alt) bird(c, 222, 92, 1.05, "#24344d");     // difference 4
  // distant headland
  poly(c, [[0, 330], [150, 268], [300, 322], [430, 282], [600, 330], [600, 360], [0, 360]], "#9db8a4");
  // sea
  rect(c, 0, 336, SCENE_W, 204, grad(c, 0, 336, 0, 540, [[0, "#3f9db8"], [1, "#1f6f8b"]]));
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.lineCap = "round";
  const waves = [[40, 392], [150, 428], [250, 398], [380, 436], [470, 404], [90, 478], [300, 486], [430, 498], [540, 478], [200, 512]];
  for (const [x, y] of waves) {
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + 14, y - 8, x + 28, y);
    c.quadraticCurveTo(x + 42, y + 8, x + 56, y);
    c.stroke();
  }
  ellipse(c, 498, 392, 46, 8, "rgba(255,209,102,.5)");
  ellipse(c, 498, 424, 34, 6, "rgba(255,209,102,.4)");
  // rocky point + lighthouse
  poly(c, [[30, 400], [70, 330], [170, 330], [205, 400], [190, 430], [45, 430]], "#7d7a72");
  poly(c, [[55, 400], [92, 345], [150, 345], [178, 400]], "#8f8b81");
  const lx = 118;
  poly(c, [[lx - 30, 345], [lx - 20, 150], [lx + 20, 150], [lx + 30, 345]], "#f7f3ea");
  poly(c, [[lx - 27, 300], [lx - 24, 238], [lx + 24, 238], [lx + 27, 300]], alt ? "#17877b" : "#d64550"); // diff 2
  poly(c, [[lx - 22, 196], [lx - 20, 150], [lx + 20, 150], [lx + 22, 196]], alt ? "#17877b" : "#d64550");
  rrect(c, lx - 24, 118, 48, 34, 4, "#33415c");
  rrect(c, lx - 15, 124, 30, 22, 3, "#ffe29a");
  tri(c, lx - 30, 120, lx + 30, 120, lx, 88, "#33415c");
  line(c, lx, 88, lx, 66, "#33415c", 3);
  tri(c, lx, 66, lx, 84, lx + 26, 75, alt ? "#7b5ea7" : "#2e9e6b");  // difference 3
  rrect(c, lx - 9, 308, 18, 36, 8, "#5b4636");
  circle(c, lx, 268, 7, "#33415c");
  // cottages on the shore
  const cottage = (x, y, wall, roof, litWindow) => {
    rect(c, x, y, 76, 56, wall);
    tri(c, x - 8, y, x + 84, y, x + 38, y - 36, roof);
    rrect(c, x + 30, y + 24, 17, 32, 3, "#5b4636");
    rrect(c, x + 8, y + 14, 15, 15, 2, litWindow ? "#ffd166" : "#33415c");
    rrect(c, x + 53, y + 14, 15, 15, 2, "#ffd166");
    rect(c, x + 56, y - 30, 10, 20, "#9a8f83");
  };
  cottage(232, 292, "#fdf0d5", "#c96f4a", true);
  cottage(414, 282, "#e8f2e4", "#7a9e7e", !alt);  // difference 6 (window at ~452,296)
  cottage(512, 300, "#fde8e8", "#a26769", true);
  // big sailboat (difference 5)
  const bx = 332, by = 420;
  line(c, bx, by - 118, bx, by - 8, "#5b4636", 5);
  tri(c, bx + 6, by - 114, bx + 6, by - 16, bx + 66, by - 16, alt ? "#f2762e" : "#ffffff");
  tri(c, bx - 6, by - 100, bx - 6, by - 16, bx - 52, by - 16, "#ffe3b3");
  tri(c, bx, by - 118, bx, by - 104, bx + 24, by - 111, "#d64550");
  poly(c, [[bx - 62, by], [bx + 70, by], [bx + 48, by + 26], [bx - 40, by + 26]], "#8a5a3b");
  rect(c, bx - 62, by - 6, 132, 8, "#6b4a2f");
  ellipse(c, bx + 4, by + 40, 62, 7, "rgba(255,255,255,.35)");
  // small boat
  const sx = 150, sy = 472;
  line(c, sx, sy - 62, sx, sy - 4, "#5b4636", 4);
  tri(c, sx + 4, sy - 58, sx + 4, sy - 8, sx + 40, sy - 8, "#a8dadc");
  poly(c, [[sx - 42, sy], [sx + 46, sy], [sx + 32, sy + 18], [sx - 28, sy + 18]], "#457b9d");
  // buoy (difference 8)
  if (!alt) {
    poly(c, [[506, 478], [538, 478], [530, 448], [514, 448]], "#d64550");
    rect(c, 512, 460, 20, 8, "#ffffff");
    circle(c, 522, 440, 7, "#ffd166");
    ellipse(c, 522, 486, 26, 5, "rgba(255,255,255,.4)");
  }
  // foreground rocks + grass tufts
  ellipse(c, 52, 528, 90, 26, "#6f6c64");
  ellipse(c, 560, 534, 80, 22, "#6f6c64");
  c.strokeStyle = "#5e8c5a"; c.lineWidth = 3;
  for (const x of [36, 70, 104, 520, 552]) {
    c.beginPath(); c.moveTo(x, 516); c.quadraticCurveTo(x - 4, 500, x - 9, 494); c.stroke();
    c.beginPath(); c.moveTo(x + 8, 516); c.quadraticCurveTo(x + 10, 500, x + 16, 494); c.stroke();
  }
}

// ---------- scene 2: Garden Market ----------
function drawMarket(c, alt) {
  rect(c, 0, 0, SCENE_W, 400, grad(c, 0, 0, 0, 400, [[0, "#aee1f9"], [1, "#e8f7e9"]]));
  circle(c, 70, 66, 30, "#ffd166"); circle(c, 70, 66, 23, "#ffe29a");
  cloud(c, 220, 62, 0.85); cloud(c, 470, 52, 0.7);
  bird(c, 330, 92, 0.9); bird(c, 380, 116, 0.7);
  // balloon (difference 5)
  const balloon = (x, y, col) => {
    ellipse(c, x, y, 20, 25, col);
    tri(c, x - 5, y + 23, x + 5, y + 23, x, y + 32, col);
    c.beginPath(); c.moveTo(x, y + 32);
    c.quadraticCurveTo(x - 8, y + 52, x + 2, y + 74);
    c.strokeStyle = "#8a7a68"; c.lineWidth = 2; c.stroke();
    ellipse(c, x - 7, y - 9, 6, 10, "rgba(255,255,255,.45)");
  };
  balloon(478, 128, "#e4572e");
  if (alt) balloon(522, 120, "#7b5ea7");
  // ground
  rect(c, 0, 398, SCENE_W, 142, grad(c, 0, 398, 0, 540, [[0, "#8fce7e"], [1, "#5da854"]]));
  ellipse(c, 300, 540, 340, 60, "#e9d8ae");           // market path
  ellipse(c, 300, 540, 300, 48, "#f0e0ba");
  // background trees + fence
  roundTree(c, 548, 330, 0.95, "#57a773");
  roundTree(c, 44, 344, 0.85, "#57a773");
  c.fillStyle = "#c9a876";
  for (let x = 6; x < 600; x += 34) rect(c, x, 372, 7, 34, "#c9a876");
  rect(c, 0, 382, 600, 6, "#b8935e");
  // fruit tree (difference 4)
  roundTree(c, 430, 316, 1.12, "#4c9a5b", alt ? "#f2a03d" : "#d64550");
  // market stall
  const stallX = 66, stallY = 240;
  rect(c, stallX + 10, stallY + 40, 10, 150, "#7a5230");
  rect(c, stallX + 158, stallY + 40, 10, 150, "#7a5230");
  // awning (difference 1)
  const stripeA = alt ? "#17877b" : "#d64550";
  for (let i = 0; i < 7; i++) {
    const x0 = stallX - 14 + i * 29;
    poly(c, [[x0, stallY + 34], [x0 + 14, stallY - 26], [x0 + 43, stallY - 26], [x0 + 29, stallY + 34]],
      i % 2 === 0 ? stripeA : "#fff6e6");
    ellipse(c, x0 + 14.5, stallY + 34, 14.5, 9, i % 2 === 0 ? stripeA : "#fff6e6");
  }
  rect(c, stallX - 6, stallY + 118, 196, 16, "#8a5a3b");     // counter
  rect(c, stallX + 2, stallY + 134, 180, 56, "#a9714b");
  // crates of produce on the counter
  const crate = (x, y, fruitCol, leafCol = "#57a773") => {
    rrect(c, x, y, 62, 34, 4, "#b07d4f");
    rect(c, x, y + 10, 62, 4, "#96683f"); rect(c, x, y + 22, 62, 4, "#96683f");
    for (const [dx, dy] of [[12, -4], [28, -9], [45, -4], [20, 3], [38, 3]]) {
      circle(c, x + dx, y + dy, 9, fruitCol);
      ellipse(c, x + dx + 4, y + dy - 9, 5, 3, leafCol, -0.6);
    }
  };
  crate(stallX + 8, stallY + 84, alt ? "#8fce4e" : "#d64550");   // diff 2 (apples ~118,356 -> counter area)
  crate(stallX + 76, stallY + 84, "#f2a03d");
  crate(stallX + 140, stallY + 84, "#7b5ea7");
  // hanging sign + bunting
  rrect(c, stallX + 58, stallY + 44, 74, 30, 8, "#fff6e6");
  c.fillStyle = "#8a5a3b"; c.font = "bold 17px Georgia, serif"; c.textAlign = "center";
  c.fillText("FRUIT", stallX + 95, stallY + 65);
  // sunflowers (difference 3)
  const sunflower = (x, y, s) => {
    line(c, x, y, x, y - 74 * s, "#3e7d46", 5 * s);
    ellipse(c, x - 14 * s, y - 34 * s, 14 * s, 6 * s, "#57a773", -0.6);
    ellipse(c, x + 14 * s, y - 50 * s, 14 * s, 6 * s, "#57a773", 0.6);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      ellipse(c, x + Math.cos(a) * 17 * s, y - 86 * s + Math.sin(a) * 17 * s, 11 * s, 6 * s, "#ffc93d", a);
    }
    circle(c, x, y - 86 * s, 13 * s, "#6b4a2f");
    circle(c, x - 4 * s, y - 90 * s, 2 * s, "#8a5a3b");
    circle(c, x + 5 * s, y - 82 * s, 2 * s, "#8a5a3b");
  };
  sunflower(262, 452, 1.15);
  if (!alt) sunflower(306, 462, 0.9);
  // lamp post (difference 6)
  line(c, 356, 452, 356, 292, "#33415c", 6);
  rrect(c, 340, 244, 32, 40, 8, "#33415c");
  if (alt) {
    circle(c, 356, 264, 34, "rgba(255,209,102,.35)");
    rrect(c, 346, 250, 20, 28, 5, "#ffd166");
  } else {
    rrect(c, 346, 250, 20, 28, 5, "#b8c9d9");
  }
  tri(c, 336, 246, 376, 246, 356, 226, "#33415c");
  ellipse(c, 356, 458, 30, 7, "rgba(0,0,0,.14)");
  // flower pot (difference 8)
  poly(c, [[208, 452], [268, 452], [258, 500], [218, 500]], alt ? "#17877b" : "#c96f4a");
  rect(c, 204, 440, 68, 16, alt ? "#12665c" : "#a85738");
  flower(c, 222, 420, 1.15, "#ef7aa5"); flower(c, 244, 408, 1.3, "#f2a03d"); flower(c, 262, 424, 1.05, "#a78bdb");
  line(c, 238, 442, 226, 426, "#3e7d46", 4); line(c, 238, 442, 244, 416, "#3e7d46", 4); line(c, 238, 442, 258, 430, "#3e7d46", 4);
  // picnic blanket + basket
  poly(c, [[330, 500], [452, 486], [486, 526], [356, 540]], "#e4572e");
  poly(c, [[352, 498], [440, 488], [462, 516], [374, 528]], "#fff6e6");
  rrect(c, 386, 478, 48, 30, 6, "#b07d4f");
  c.beginPath(); c.arc(410, 480, 20, Math.PI, 0); c.strokeStyle = "#96683f"; c.lineWidth = 5; c.stroke();
  circle(c, 398, 476, 8, "#d64550"); circle(c, 416, 472, 8, "#f2a03d");
  // cat (difference 7)
  ellipse(c, 486, 470, 52, 9, "rgba(0,0,0,.13)");
  cat(c, 486, 446, 1.05, "#8d99ae", alt ? "#17877b" : "#d64550");
  // scattered flowers + grass
  const petals = ["#ef7aa5", "#ffffff", "#ffd166", "#a78bdb"];
  const spots = [[40, 492], [96, 518], [160, 500], [300, 516], [540, 500], [570, 458], [24, 452], [520, 526]];
  spots.forEach(([x, y], i) => flower(c, x, y, 0.8, petals[i % petals.length]));
  c.strokeStyle = "#4c9a5b"; c.lineWidth = 3;
  for (const x of [60, 180, 320, 560, 120, 470]) {
    c.beginPath(); c.moveTo(x, 530); c.quadraticCurveTo(x - 3, 514, x - 8, 508); c.stroke();
    c.beginPath(); c.moveTo(x + 9, 530); c.quadraticCurveTo(x + 11, 514, x + 17, 508); c.stroke();
  }
}

// ---------- scene 3: Night Observatory ----------
function drawObservatory(c, alt) {
  rect(c, 0, 0, SCENE_W, SCENE_H, grad(c, 0, 0, 0, SCENE_H, [[0, "#141d38"], [0.6, "#24365e"], [1, "#35507a"]]));
  // deterministic starfield
  let seed = 42;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 600, y = rnd() * 360, r = 0.8 + rnd() * 1.7;
    circle(c, x, y, r, `rgba(255,255,255,${0.45 + rnd() * 0.55})`);
  }
  star5(c, 70, 60, 7, "#ffe9a8"); star5(c, 430, 150, 6, "#ffffff"); star5(c, 250, 170, 5, "#cfe3ff");
  // constellation (difference 6)
  const cons = [[66, 196], [92, 222], [118, 208], [140, 238]];
  c.strokeStyle = "rgba(180,205,255,.65)"; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(cons[0][0], cons[0][1]);
  for (const [x, y] of cons.slice(1)) c.lineTo(x, y);
  if (alt) c.lineTo(96, 262);
  c.stroke();
  for (const [x, y] of cons) star5(c, x, y, 6.5, "#ffe9a8");
  if (alt) star5(c, 96, 262, 7.5, "#ffd166");
  // comet (difference 2)
  if (!alt) {
    const tail = grad(c, 196, 84, 104, 136, [[0, "rgba(190,230,255,.95)"], [1, "rgba(190,230,255,0)"]]);
    poly(c, [[196, 76], [100, 142], [118, 150], [202, 94]], tail);
    circle(c, 198, 84, 11, "#eaf6ff");
    circle(c, 198, 84, 6, "#ffffff");
  }
  // ringed planet (difference 3)
  circle(c, 330, 84, 24, "#e8b4a0");
  ellipse(c, 322, 76, 12, 7, "rgba(255,255,255,.35)", -0.4);
  line(c, 312, 96, 348, 96, "rgba(160,90,70,.5)", 4);
  if (!alt) {
    c.beginPath(); c.ellipse(330, 88, 44, 12, -0.28, 0, Math.PI * 2);
    c.strokeStyle = "#ffd9a0"; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.ellipse(330, 88, 44, 12, -0.28, Math.PI * 0.05, Math.PI * 0.95);
    c.strokeStyle = "#e8b87d"; c.lineWidth = 3; c.stroke();
  }
  // moon (difference 1)
  circle(c, 492, 92, 36, "rgba(255,240,200,.18)");
  circle(c, 492, 92, 30, "#f7ead0");
  circle(c, 482, 82, 6, "#e6d3ac"); circle(c, 502, 102, 5, "#e6d3ac"); circle(c, 490, 108, 4, "#e6d3ac");
  if (!alt) circle(c, 512, 80, 26, "#1b2947");
  // hills
  poly(c, [[0, 430], [140, 372], [320, 420], [470, 380], [600, 430], [600, 540], [0, 540]], "#22355a");
  poly(c, [[0, 478], [180, 430], [400, 472], [600, 442], [600, 540], [0, 540]], "#2c4470");
  ellipse(c, 300, 548, 330, 46, "#33507e");
  // path of lanterns
  for (const [x, y, s] of [[250, 512, 1], [292, 496, 0.85], [330, 484, 0.7]]) {
    line(c, x, y, x, y - 26 * s, "#101a30", 4);
    circle(c, x, y - 32 * s, 12 * s, "rgba(255,209,102,.3)");
    rrect(c, x - 6 * s, y - 40 * s, 12 * s, 15 * s, 4, "#ffd166");
  }
  // observatory building
  const ox = 300;
  rect(c, ox - 96, 372, 192, 118, "#e8e2d4");
  rect(c, ox - 96, 372, 192, 14, "#cbbfa5");
  for (let i = 0; i < 6; i++) rect(c, ox - 84 + i * 30, 392, 4, 98, "rgba(160,145,120,.35)");
  // dome
  c.beginPath(); c.arc(ox, 374, 98, Math.PI, 0); c.closePath();
  c.fillStyle = "#7d93b8"; c.fill();
  c.beginPath(); c.arc(ox, 374, 98, Math.PI, 0);
  c.strokeStyle = "#5d759c"; c.lineWidth = 3; c.stroke();
  for (const dx of [-64, -32, 0, 32, 64]) {
    c.beginPath(); c.moveTo(ox + dx, 374);
    c.quadraticCurveTo(ox + dx * 0.92, 310, ox + dx * 0.35, 282);
    c.strokeStyle = "rgba(93,117,156,.7)"; c.lineWidth = 2.5; c.stroke();
  }
  // dome slit + telescope poking out
  poly(c, [[ox + 6, 374], [ox + 20, 286], [ox + 48, 292], [ox + 40, 374]], "#141d38");
  c.save(); c.translate(ox + 30, 322); c.rotate(-0.62);
  rrect(c, -10, -58, 20, 74, 8, "#c9a24d");
  rrect(c, -13, -66, 26, 14, 5, "#8a6d2f");
  c.restore();
  circle(c, ox, 272, 7, "#ffd166");
  // windows (difference 4 is the left dome-side window)
  if (alt) circle(c, ox - 61, 421, 34, "rgba(255,209,102,.28)");
  rrect(c, ox - 74, 404, 26, 34, 4, alt ? "#ffd166" : "#33415c");
  rrect(c, ox + 48, 404, 26, 34, 4, "#ffd166");
  line(c, ox - 61, 404, ox - 61, 438, "#8a7a5c", 3);
  line(c, ox + 61, 404, ox + 61, 438, "#8a7a5c", 3);
  // door (difference 7)
  rrect(c, ox - 20, 420, 40, 70, 18, alt ? "#17877b" : "#a63d40");
  circle(c, ox + 11, 458, 4, "#ffd166");
  rrect(c, ox - 30, 488, 60, 9, 4, "#b8ab90");
  // outdoor telescope (difference 5)
  const tx = 408, ty = 404;
  line(c, tx, ty, tx - 34, ty + 62, "#101a30", 6);
  line(c, tx, ty, tx + 36, ty + 62, "#101a30", 6);
  line(c, tx, ty, tx + 2, ty + 64, "#101a30", 6);
  c.save(); c.translate(tx, ty - 8); c.rotate(-0.55);
  rrect(c, -58, -13, 116, 26, 12, alt ? "#7b5ea7" : "#d64550");
  rrect(c, 44, -16, 20, 32, 6, "#33415c");
  rrect(c, -70, -8, 16, 16, 5, "#33415c");
  ellipse(c, 0, -6, 40, 5, "rgba(255,255,255,.3)");
  c.restore();
  circle(c, tx, ty - 6, 9, "#33415c");
  // pines (difference 8: snow on the right pine)
  pine(c, 84, 492, 1.25, "#1f4d3a");
  pine(c, 140, 512, 0.95, "#27604a");
  pine(c, 520, 500, 1.3, "#1f4d3a", alt);
  pine(c, 468, 522, 0.9, "#27604a");
  // grass sparkles / fireflies
  for (const [x, y] of [[180, 500], [240, 524], [380, 516], [440, 492], [120, 462], [548, 462]]) {
    circle(c, x, y, 3, "rgba(255,233,168,.9)");
    circle(c, x, y, 7, "rgba(255,233,168,.22)");
  }
}

// ---------- scene 4: The Corner Bakery ----------
function drawBakery(c, alt) {
  rect(c, 0, 0, SCENE_W, SCENE_H, grad(c, 0, 0, 0, SCENE_H, [[0, "#fdf0d5"], [1, "#f7dfba"]]));
  // wallpaper dots
  c.fillStyle = "rgba(201,111,74,.14)";
  for (let y = 26; y < 400; y += 44)
    for (let x = 24 + ((y / 44) % 2) * 22; x < 600; x += 44) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  rect(c, 0, 470, SCENE_W, 70, "#c98d5f");
  for (let x = 0; x < 600; x += 76) line(c, x, 470, x - 26, 540, "rgba(140,90,50,.45)", 3);
  rect(c, 0, 462, SCENE_W, 10, "#a9714b");
  // bunting (difference 6)
  const flagCols = ["#d64550", "#f2a03d", "#17877b", "#7b5ea7", "#ef7aa5", "#4c9a5b", "#e4572e"];
  c.beginPath(); c.moveTo(16, 30); c.quadraticCurveTo(300, 86, 584, 30);
  c.strokeStyle = "#8a7a68"; c.lineWidth = 2.5; c.stroke();
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = 16 + t * 568;
    const y = 30 + Math.sin(t * Math.PI) * 42;
    let col = flagCols[i % flagCols.length];
    if (alt && i === 5) col = "#33415c";
    tri(c, x - 17, y - 4, x + 17, y - 4, x, y + 30, col);
  }
  // window with curtains (difference 8)
  rrect(c, 452, 206, 120, 172, 10, "#8a5a3b");
  rrect(c, 462, 216, 100, 152, 6, "#bfe3f2");
  circle(c, 532, 252, 17, "#ffd166");
  cloud(c, 492, 262, 0.45);
  poly(c, [[462, 368], [500, 316], [536, 344], [562, 322], [562, 368]], "#8fce7e");
  line(c, 512, 216, 512, 368, "#8a5a3b", 6);
  line(c, 462, 292, 562, 292, "#8a5a3b", 6);
  const curtain = alt ? "#17877b" : "#d64550";
  poly(c, [[452, 206], [492, 206], [478, 300], [452, 330]], curtain);
  poly(c, [[572, 206], [532, 206], [546, 300], [572, 330]], curtain);
  if (alt) {
    for (const [x, y] of [[466, 240], [474, 278], [556, 244], [550, 282]]) circle(c, x, y, 5, "#ffffff");
  } else {
    for (const [x, y] of [[466, 240], [474, 278], [556, 244], [550, 282]]) star5(c, x, y, 6, "#ffd166");
  }
  rrect(c, 444, 378, 136, 12, 5, "#a9714b");
  flower(c, 478, 366, 0.85, "#ef7aa5"); flower(c, 540, 366, 0.85, "#f2a03d");
  // clock (difference 1)
  circle(c, 498, 96, 40, "#8a5a3b");
  circle(c, 498, 96, 34, "#fffaf0");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(c, 498 + Math.cos(a) * 27, 96 + Math.sin(a) * 27, 498 + Math.cos(a) * 31, 96 + Math.sin(a) * 31, "#8a7a68", 2.5);
  }
  const hourA = alt ? -Math.PI / 2 + (7.5 / 12) * Math.PI * 2 : -Math.PI / 2 + (4 / 12) * Math.PI * 2;
  const minA = alt ? -Math.PI / 2 + (30 / 60) * Math.PI * 2 : -Math.PI / 2;
  line(c, 498, 96, 498 + Math.cos(hourA) * 17, 96 + Math.sin(hourA) * 17, "#33415c", 5);
  line(c, 498, 96, 498 + Math.cos(minA) * 26, 96 + Math.sin(minA) * 26, "#33415c", 3.5);
  circle(c, 498, 96, 4.5, "#d64550");
  // shelf with jam jars (difference 3)
  rect(c, 196, 196, 220, 12, "#a9714b");
  rect(c, 196, 116, 220, 12, "#a9714b");
  const jar = (x, y, col) => {
    rrect(c, x, y, 34, 44, 7, col);
    rrect(c, x - 2, y - 9, 38, 11, 4, "#c9a24d");
    rrect(c, x + 5, y + 14, 24, 17, 3, "#fffaf0");
    circle(c, x + 17, y + 22, 5, col);
    ellipse(c, x + 9, y + 10, 4, 12, "rgba(255,255,255,.4)");
  };
  jar(212, 72, "#d64550");
  jar(262, 72, alt ? "#4c9a5b" : "#f2a03d");
  jar(312, 72, "#7b5ea7");
  jar(362, 72, "#e4572e");
  jar(226, 152, "#ef7aa5");
  jar(286, 152, "#d64550");
  jar(346, 152, "#f2a03d");
  // hanging plant (difference 5)
  line(c, 84, 44, 84, 96, "#8a7a68", 3);
  poly(c, [[54, 132], [114, 132], [102, 176], [66, 176]], "#c96f4a");
  rect(c, 50, 120, 68, 15, "#a85738");
  const bloom = alt ? "#7b5ea7" : "#ef7aa5";
  for (const [x, y, s] of [[62, 108, 1], [86, 94, 1.2], [108, 110, 1], [74, 122, 0.85], [98, 124, 0.85]]) {
    ellipse(c, x, y + 8, 13 * s, 8 * s, "#57a773", 0.5);
    flower(c, x, y, s, bloom);
  }
  // counter
  rect(c, 36, 368, 380, 18, "#8a5a3b");
  rect(c, 48, 386, 356, 84, "#b07d4f");
  for (let i = 0; i < 4; i++) rrect(c, 66 + i * 88, 400, 68, 54, 8, "rgba(255,246,230,.28)");
  // cake on a stand (difference 2)
  ellipse(c, 150, 368, 66, 9, "#d9d3c3");
  rect(c, 144, 338, 12, 28, "#b8ab90");
  ellipse(c, 150, 340, 74, 11, "#efe9da");
  rrect(c, 92, 292, 116, 46, 10, "#f7c8d8");
  rrect(c, 92, 292, 116, 16, 8, "#fffaf0");
  for (let i = 0; i < 6; i++) ellipse(c, 104 + i * 19, 310, 9, 10, "#fffaf0");
  const cherries = alt ? [112, 150, 188] : [112, 131, 150, 169, 188];
  for (const x of cherries) {
    line(c, x, 288, x + 6, 272, "#3e7d46", 2.5);
    circle(c, x, 290, 9, "#c9184a");
    circle(c, x - 3, 286, 3, "rgba(255,255,255,.65)");
  }
  // teapot + cups (difference 7)
  const tp = alt ? "#17877b" : "#d64550";
  ellipse(c, 262, 344, 40, 30, tp);
  poly(c, [[226, 336], [198, 318], [206, 344], [228, 354]], tp);
  c.beginPath(); c.arc(304, 342, 17, -1.2, 1.2); c.strokeStyle = tp; c.lineWidth = 8; c.stroke();
  rrect(c, 244, 310, 36, 12, 6, tp);
  circle(c, 262, 306, 7, "#33415c");
  ellipse(c, 250, 334, 14, 8, "rgba(255,255,255,.35)", -0.5);
  c.strokeStyle = "rgba(160,160,170,.75)"; c.lineWidth = 3; c.lineCap = "round";
  for (const dx of [-10, 8]) {
    c.beginPath(); c.moveTo(262 + dx, 292);
    c.quadraticCurveTo(254 + dx, 276, 264 + dx, 262); c.stroke();
  }
  const cup = (x, y, col) => {
    poly(c, [[x, y], [x + 34, y], [x + 29, y + 24], [x + 5, y + 24]], col);
    c.beginPath(); c.arc(x + 37, y + 11, 8, -1.2, 1.2); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    ellipse(c, x + 17, y + 2, 15, 4, "#6b4a2f");
  };
  cup(330, 338, "#4c9a5b");
  cup(376, 338, "#f2a03d");
  // bread basket (difference 9)
  const loaf = (x, y, s, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    ellipse(c, 0, 0, 34 * s, 17 * s, "#e0a458");
    ellipse(c, -6 * s, -6 * s, 22 * s, 9 * s, "#f0bc7a");
    for (const dx of [-16, 0, 16]) line(c, dx * s - 5, -10 * s, dx * s + 5, -3 * s, "#b97e3c", 3.5 * s);
    c.restore();
  };
  if (!alt) loaf(96, 438, 0.95, -0.18);
  loaf(132, 430, 1, 0.14);
  loaf(112, 452, 0.9, 0.02);
  poly(c, [[58, 448], [168, 448], [150, 502], [76, 502]], "#a9714b");
  for (let i = 0; i < 4; i++) rect(c, 66, 458 + i * 12, 94 - i * 5, 4, "#8a5a3b");
  rect(c, 54, 440, 118, 13, "#8a5a3b");
  // rug + cat (difference 4)
  ellipse(c, 392, 500, 150, 34, "#d64550");
  ellipse(c, 392, 500, 122, 26, "#ef7aa5");
  ellipse(c, 392, 500, 88, 18, "#fdf0d5");
  cat(c, 352, 470, 1.15, "#5b6b8c", alt ? "#17877b" : "#d64550", true);
  // chalkboard menu
  rrect(c, 452, 420, 118, 76, 8, "#33415c");
  rrect(c, 452, 420, 118, 76, 8, null);
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 6; c.strokeRect(452, 420, 118, 76);
  c.fillStyle = "#fff6e6"; c.font = "bold 15px Georgia, serif"; c.textAlign = "center";
  c.fillText("TODAY", 511, 444);
  c.font = "13px Georgia, serif";
  c.fillText("sourdough", 511, 464);
  c.fillText("plum cake", 511, 482);
}

const PAINTERS = [drawHarbor, drawMarket, drawObservatory, drawBakery];

export function drawScene(ctx, levelIndex, changed) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  PAINTERS[levelIndex](ctx, changed);
}
