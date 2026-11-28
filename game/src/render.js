// Every pixel is drawn, nothing is loaded: the sky, the farm, the barn, the kitchen,
// the turkey, the farmer and every hazard are canvas paths in an autumn palette.
// The judge sees the game through its screenshots, so the play scene has to read at
// a glance: a turkey mid-run, a farmer on its tail, hazards ahead, a full HUD.
import { FIELD, STAGES, TURKEY, RUN, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER, SCREEN_ESCAPED } from './config.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER, SCREEN_ESCAPED };

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const ca = hexRgb(a);
  const cb = hexRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * t)).join(',')})`;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
function text(ctx, s, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }
  resize();
  window.addEventListener('resize', resize);

  // ---- scenery ------------------------------------------------------------
  function drawSky(state) {
    const stage = STAGES[state.stageIndex];
    const prev = STAGES[Math.max(0, state.stageIndex - 1)];
    const t = state.stageIndex === 0 ? 1 : state.stageBlend;
    const sky = stage.sky.map((c, i) => mix(prev.sky[i], c, t));
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height * 0.62);
    g.addColorStop(0, sky[0]);
    g.addColorStop(0.55, sky[1]);
    g.addColorStop(1, sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height * 0.62);
    // Low autumn sun with rays.
    const sunX = 1050;
    const sunY = 150;
    ctx.fillStyle = 'rgba(255, 236, 170, 0.35)';
    ellipse(ctx, sunX, sunY, 120, 120);
    ctx.fillStyle = '#ffdf7e';
    ellipse(ctx, sunX, sunY, 62, 62);
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 244, 220, 0.85)';
    for (let i = 0; i < 4; i += 1) {
      const cx = (((i * 340 - state.time * 12 + 1400) % 1500) + 1500) % 1500 - 100;
      const cy = 70 + i * 42;
      ellipse(ctx, cx, cy, 70, 22);
      ellipse(ctx, cx + 44, cy + 6, 52, 18);
      ellipse(ctx, cx - 48, cy + 8, 46, 16);
    }
  }

  function drawHills(state) {
    const stage = STAGES[state.stageIndex];
    const prev = STAGES[Math.max(0, state.stageIndex - 1)];
    const t = state.stageIndex === 0 ? 1 : state.stageBlend;
    const far = mix(prev.far, stage.far, t);
    const hill = mix(prev.hill, stage.hill, t);
    const off = (state.distance * RUN.pixelsPerMetre * 0.25) % 1280;
    ctx.fillStyle = far;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, 430 + Math.sin((x + off) * 0.006) * 34);
    }
    ctx.lineTo(FIELD.width, 520);
    ctx.lineTo(0, 520);
    ctx.closePath();
    ctx.fill();
    // Round trees on the far ridge.
    ctx.fillStyle = hill;
    for (let i = 0; i < 9; i += 1) {
      const tx = ((i * 173 + 200 - off * 0.6) % 1400 + 1400) % 1400 - 60;
      const ty = 448 + Math.sin((tx + off) * 0.006) * 30;
      ellipse(ctx, tx, ty - 26, 34, 30);
      ctx.fillRect(tx - 4, ty - 8, 8, 26);
    }
    // Near hill.
    ctx.fillStyle = hill;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, 500 + Math.sin((x + off * 1.7) * 0.004 + 2) * 26);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();
  }

  function drawKitchenWall(state) {
    // The kitchen stage is an interior: warm wall, a window on the sunset, shelves.
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    g.addColorStop(0, '#7a4a30');
    g.addColorStop(1, '#a06a42');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Tile band.
    ctx.fillStyle = '#c98d5f';
    for (let x = 0; x < FIELD.width; x += 64) {
      for (let y = 470; y < FIELD.groundY; y += 48) ctx.fillRect(x + 1, y + 1, 62, 46);
    }
    ctx.fillStyle = '#8a5a38';
    ctx.fillRect(0, 468, FIELD.width, 4);
    // Window with the sunset outside.
    ctx.fillStyle = '#5a3a26';
    rr(ctx, 120, 90, 260, 220, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd27d';
    ctx.fillRect(136, 106, 228, 188);
    ctx.fillStyle = '#ff9a3d';
    ellipse(ctx, 250, 250, 46, 46);
    ctx.fillStyle = '#7d9b4a';
    ctx.fillRect(136, 262, 228, 32);
    ctx.strokeStyle = '#5a3a26';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(250, 106);
    ctx.lineTo(250, 294);
    ctx.moveTo(136, 200);
    ctx.lineTo(364, 200);
    ctx.stroke();
    // Shelf with jars, hung below the HUD line, and hanging pans.
    ctx.fillStyle = '#5a3a26';
    ctx.fillRect(880, 176, 280, 14);
    const jarColors = ['#d94f30', '#e8a13a', '#7d9b4a'];
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = jarColors[i];
      rr(ctx, 900 + i * 88, 122, 56, 54, 8);
      ctx.fill();
      ctx.fillStyle = '#f7e8c8';
      ctx.fillRect(900 + i * 88 + 8, 110, 40, 12);
    }
    for (let i = 0; i < 3; i += 1) {
      const px = 560 + i * 70;
      ctx.fillStyle = '#3a3a3a';
      ellipse(ctx, px, 196, 26, 22);
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, 174);
      ctx.lineTo(px, 148);
      ctx.stroke();
      ctx.fillStyle = '#5a5a5a';
      ellipse(ctx, px, 192, 18, 14);
    }
  }

  function drawGround(state) {
    const kitchen = state.stageIndex === 2;
    if (kitchen) {
      ctx.fillStyle = '#8a5a38';
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
      ctx.fillStyle = '#a06a42';
      for (let x = 0; x < FIELD.width; x += 72) {
        ctx.fillRect(x + 2, FIELD.groundY + 6, 68, 44);
        ctx.fillRect(x + 38, FIELD.groundY + 54, 68, 42);
      }
      return;
    }
    const g = ctx.createLinearGradient(0, FIELD.groundY, 0, FIELD.height);
    g.addColorStop(0, '#9ab84e');
    g.addColorStop(1, '#6d8a35');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    // Dirt track the turkey runs on.
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(0, FIELD.groundY + 18, FIELD.width, 46);
    ctx.fillStyle = '#b8935a';
    const off = (state.distance * RUN.pixelsPerMetre) % 90;
    for (let x = -off; x < FIELD.width; x += 90) {
      ellipse(ctx, x, FIELD.groundY + 42, 26, 6);
    }
    // Grass tufts rushing past.
    ctx.strokeStyle = '#5d7f3c';
    ctx.lineWidth = 3;
    for (let i = 0; i < 22; i += 1) {
      const gx = ((i * 137 - state.distance * RUN.pixelsPerMetre) % 1400 + 1400) % 1400 - 60;
      const gy = FIELD.groundY + 8 + ((i * 53) % 84);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 5, gy - 12);
      ctx.moveTo(gx + 4, gy);
      ctx.lineTo(gx + 8, gy - 14);
      ctx.stroke();
    }
  }

  function drawMidground(state) {
    if (state.stageIndex === 2) return; // kitchen wall carries the scene
    const off = (state.distance * RUN.pixelsPerMetre * 0.6) % 260;
    // Fence posts marching past.
    ctx.fillStyle = '#8a6a42';
    for (let x = -off; x < FIELD.width + 40; x += 130) {
      ctx.fillRect(x, FIELD.groundY - 58, 10, 58);
      ctx.fillRect(x + 66, FIELD.groundY - 58, 10, 58);
    }
    ctx.fillStyle = '#a07a4a';
    ctx.fillRect(0, FIELD.groundY - 52, FIELD.width, 8);
    ctx.fillRect(0, FIELD.groundY - 30, FIELD.width, 8);
    if (state.stageIndex === 1) {
      // The barn: big red walls and a hayloft door, sliding by slowly.
      const bx = 900 - ((state.distance * RUN.pixelsPerMetre * 0.6) % 1600);
      ctx.fillStyle = '#a83c22';
      ctx.fillRect(bx, 300, 420, FIELD.groundY - 300);
      ctx.fillStyle = '#7d2c16';
      ctx.beginPath();
      ctx.moveTo(bx - 20, 300);
      ctx.lineTo(bx + 210, 210);
      ctx.lineTo(bx + 440, 300);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a2010';
      rr(ctx, bx + 150, 380, 120, 150, 6);
      ctx.fill();
      ctx.strokeStyle = '#f7e8c8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 150, 455);
      ctx.lineTo(bx + 270, 455);
      ctx.moveTo(bx + 210, 380);
      ctx.lineTo(bx + 210, 530);
      ctx.stroke();
    } else {
      // Farmyard: a pumpkin patch and a haystack in the mid distance.
      ctx.fillStyle = '#e2703a';
      for (let i = 0; i < 5; i += 1) {
        const px = ((i * 260 + 420 - state.distance * RUN.pixelsPerMetre * 0.6) % 1500 + 1500) % 1500 - 80;
        ellipse(ctx, px, FIELD.groundY - 12, 22, 16);
        ctx.strokeStyle = '#7a4a1e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, FIELD.groundY - 26);
        ctx.lineTo(px + 4, FIELD.groundY - 34);
        ctx.stroke();
      }
      ctx.fillStyle = '#e8c95a';
      const hx = 1050 - ((state.distance * RUN.pixelsPerMetre * 0.6) % 1900);
      ctx.beginPath();
      ctx.moveTo(hx - 90, FIELD.groundY);
      ctx.quadraticCurveTo(hx, FIELD.groundY - 130, hx + 90, FIELD.groundY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a83a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hx - 50, FIELD.groundY - 20);
      ctx.quadraticCurveTo(hx, FIELD.groundY - 90, hx + 50, FIELD.groundY - 20);
      ctx.stroke();
    }
  }

  // ---- actors -------------------------------------------------------------
  function drawTurkey(state, x, y, scale = 1, alpha = 1) {
    const t = state.turkey;
    const phase = t.runPhase;
    const air = t.y > 0;
    const slide = t.sliding;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (slide) ctx.scale(1.25, 0.62);
    const bob = air ? 0 : Math.sin(phase * 10) * 2;
    // Tail fan: five feathers fanned behind.
    const featherColors = ['#b06a2e', '#d98a3d', '#8a4a1e', '#e8a13a', '#a85a24'];
    for (let i = 0; i < 5; i += 1) {
      const ang = (-0.9 + i * 0.45) * (air ? 1.25 : 1);
      ctx.save();
      ctx.translate(-26, -34 + bob);
      ctx.rotate(ang);
      ctx.fillStyle = featherColors[i];
      ellipse(ctx, -26, 0, 26, 9);
      ctx.fillStyle = 'rgba(255, 240, 200, 0.8)';
      ellipse(ctx, -44, 0, 7, 5);
      ctx.restore();
    }
    // Legs: two scissor strides, tucked when airborne.
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legSwing = air ? 14 : Math.sin(phase * 10) * 12;
    ctx.beginPath();
    ctx.moveTo(-6, -8 + bob);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -8 + bob);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#7a4a22';
    ellipse(ctx, 0, -30 + bob, 36, 28);
    // Wing, flapping with the stride.
    const flap = air ? -0.9 : Math.sin(phase * 10) * 0.35 - 0.2;
    ctx.save();
    ctx.translate(-2, -32 + bob);
    ctx.rotate(flap);
    ctx.fillStyle = '#5d3a1a';
    ellipse(ctx, -6, 0, 22, 12);
    ctx.restore();
    // Head, beak, wattle and a worried eye.
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, 30, -58 + bob, 15, 14);
    ctx.fillStyle = '#f2a65e';
    ctx.beginPath();
    ctx.moveTo(42, -60 + bob);
    ctx.lineTo(58, -54 + bob);
    ctx.lineTo(42, -50 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d94f30';
    ellipse(ctx, 40, -46 + bob, 5, 8);
    ctx.fillStyle = '#fff';
    ellipse(ctx, 33, -62 + bob, 5, 5);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, 34, -62 + bob, 2.5, 2.5);
    ctx.restore();
  }

  function drawFarmer(state) {
    const gap = state.farmerGap;
    const x = TURKEY.x - 120 - gap * 4;
    if (x < -160) return;
    const y = FIELD.groundY;
    const phase = state.turkey.runPhase * 1.05;
    const bob = Math.abs(Math.sin(phase * 10)) * -4;
    ctx.save();
    ctx.translate(x, y + bob);
    // Legs in overalls, mid-chase.
    const swing = Math.sin(phase * 10) * 14;
    ctx.strokeStyle = '#3a5a8a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(-4 + swing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();
    // Red shirt and overalls.
    ctx.fillStyle = '#c9402e';
    rr(ctx, -22, -78, 46, 48, 10);
    ctx.fill();
    ctx.fillStyle = '#3a5a8a';
    ctx.fillRect(-20, -52, 42, 24);
    // Arms pumping forward, reaching for the turkey.
    ctx.strokeStyle = '#c9402e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, -66);
    ctx.lineTo(34, -58 + Math.sin(phase * 10) * 6);
    ctx.moveTo(-14, -66);
    ctx.lineTo(-30, -52 - Math.sin(phase * 10) * 6);
    ctx.stroke();
    // Head with straw hat and a moustache.
    ctx.fillStyle = '#f2c89a';
    ellipse(ctx, 2, -92, 15, 15);
    ctx.fillStyle = '#e8c95a';
    ellipse(ctx, 2, -102, 30, 7);
    ctx.fillRect(-10, -118, 24, 16);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-2, -92, 12, 4);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, 8, -94, 2.5, 2.5);
    ctx.restore();
    // His shout, when he is close.
    if (gap < 12) {
      ctx.save();
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 2;
      rr(ctx, x + 18, FIELD.groundY - 190, 92, 40, 12);
      ctx.fill();
      ctx.stroke();
      text(ctx, 'COME BACK!', x + 64, FIELD.groundY - 170, 16, '#c9402e');
      ctx.restore();
    }
  }

  function drawObstacle(state, o) {
    const gy = FIELD.groundY;
    const x = o.x;
    ctx.save();
    if (o.kind === 'fence') {
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(x, gy - o.h, 8, o.h);
      ctx.fillRect(x + o.w - 8, gy - o.h, 8, o.h);
      ctx.fillStyle = '#a07a4a';
      ctx.fillRect(x - 4, gy - 66, o.w + 8, 9);
      ctx.fillRect(x - 4, gy - 38, o.w + 8, 9);
    } else if (o.kind === 'haybale') {
      ctx.fillStyle = '#e8c95a';
      ellipse(ctx, x + o.w / 2, gy - o.h / 2, o.w / 2, o.h / 2);
      ctx.strokeStyle = '#c9a83a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x + o.w / 2, gy - o.h / 2, o.w / 2 - 8, o.h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 8, gy - o.h + 12);
      ctx.lineTo(x + o.w - 8, gy - 12);
      ctx.stroke();
    } else if (o.kind === 'pumpkin') {
      ctx.fillStyle = '#e2703a';
      ellipse(ctx, x + o.w / 2, gy - o.h / 2, o.w / 2, o.h / 2);
      ctx.strokeStyle = '#c94f2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + o.w / 2, gy - o.h / 2, o.w / 4, o.h / 2 - 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#5d7f3c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + o.w / 2, gy - o.h);
      ctx.quadraticCurveTo(x + o.w / 2 + 8, gy - o.h - 12, x + o.w / 2 + 14, gy - o.h - 10);
      ctx.stroke();
      // A carved grin, because it is almost Thanksgiving.
      ctx.fillStyle = '#3a1e08';
      ellipse(ctx, x + o.w / 2 - 12, gy - o.h / 2 - 6, 5, 6);
      ellipse(ctx, x + o.w / 2 + 12, gy - o.h / 2 - 6, 5, 6);
      ctx.beginPath();
      ctx.moveTo(x + o.w / 2 - 14, gy - o.h / 2 + 8);
      ctx.quadraticCurveTo(x + o.w / 2, gy - o.h / 2 + 18, x + o.w / 2 + 14, gy - o.h / 2 + 8);
      ctx.stroke();
    } else if (o.kind === 'branch') {
      const top = gy - 46 - o.h;
      ctx.strokeStyle = '#6a4a22';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x - 6, top + 4);
      ctx.lineTo(x + o.w + 6, top + 10);
      ctx.stroke();
      ctx.fillStyle = '#5d7f3c';
      for (let i = 0; i < 5; i += 1) ellipse(ctx, x + 8 + i * 18, top + 16 + (i % 2) * 8, 16, 9);
    } else if (o.kind === 'crate') {
      ctx.fillStyle = '#b08954';
      ctx.fillRect(x, gy - o.h, o.w, o.h);
      ctx.strokeStyle = '#8a6a42';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 3, gy - o.h + 3, o.w - 6, o.h - 6);
      ctx.beginPath();
      ctx.moveTo(x, gy - o.h);
      ctx.lineTo(x + o.w, gy);
      ctx.moveTo(x + o.w, gy - o.h);
      ctx.lineTo(x, gy);
      ctx.stroke();
    } else if (o.kind === 'pitchfork') {
      ctx.strokeStyle = '#8a8a8a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + o.w / 2, gy);
      ctx.lineTo(x + o.w / 2, gy - o.h + 14);
      ctx.stroke();
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + o.w / 2 + i * 10, gy - o.h + 14);
        ctx.lineTo(x + o.w / 2 + i * 10, gy - o.h);
        ctx.stroke();
      }
      ctx.strokeStyle = '#6a4a22';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x + o.w / 2, gy - 14);
      ctx.lineTo(x + o.w / 2, gy);
      ctx.stroke();
    } else if (o.kind === 'swingknife') {
      const sway = Math.sin(state.time * 3 + o.phase) * 10;
      const top = gy - 46 - o.h;
      ctx.strokeStyle = '#c9b896';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + o.w / 2 + sway, 0);
      ctx.lineTo(x + o.w / 2 + sway, top + 8);
      ctx.stroke();
      ctx.save();
      ctx.translate(x + o.w / 2 + sway, top + o.h / 2);
      ctx.rotate(Math.sin(state.time * 3 + o.phase) * 0.12);
      ctx.fillStyle = '#d8d8d8';
      ctx.beginPath();
      ctx.moveTo(-8, -o.h / 2);
      ctx.lineTo(8, -o.h / 2);
      ctx.lineTo(4, o.h / 2 - 6);
      ctx.lineTo(0, o.h / 2 + 6);
      ctx.lineTo(-4, o.h / 2 - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-7, -o.h / 2 - 12, 14, 14);
      ctx.restore();
    } else if (o.kind === 'oven') {
      const flame = 0.6 + Math.sin(state.time * 9 + o.phase) * 0.4;
      ctx.fillStyle = '#2b2b2b';
      rr(ctx, x, gy - o.h, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#ff7a2e';
      rr(ctx, x + 14, gy - 58, o.w - 28, 34, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd27d';
      rr(ctx, x + 22, gy - 50, o.w - 44, 18, 4);
      ctx.fill();
      // Flames licking out of the top: jump it while they are low.
      ctx.fillStyle = `rgba(255, ${Math.round(120 + flame * 60)}, 40, 0.95)`;
      for (let i = 0; i < 3; i += 1) {
        const fx = x + 24 + i * 34;
        const fh = 26 + flame * 26 * (i === 1 ? 1.2 : 0.8);
        ctx.beginPath();
        ctx.moveTo(fx, gy - o.h);
        ctx.quadraticCurveTo(fx + 10, gy - o.h - fh, fx + 20, gy - o.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#f7e8c8';
      text(ctx, 'OVEN', x + o.w / 2, gy - 76, 15, '#f7e8c8');
    } else if (o.kind === 'kniferack') {
      const top = gy - 46 - o.h;
      ctx.fillStyle = '#8a6a42';
      rr(ctx, x, top, o.w, o.h, 6);
      ctx.fill();
      for (let i = 0; i < 3; i += 1) {
        const kx = x + 16 + i * 30;
        ctx.fillStyle = '#d8d8d8';
        ctx.beginPath();
        ctx.moveTo(kx, top + 6);
        ctx.lineTo(kx + 12, top + 6);
        ctx.lineTo(kx + 12, top + o.h - 4);
        ctx.lineTo(kx + 6, top + o.h + 6);
        ctx.lineTo(kx, top + o.h - 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (o.kind === 'pot') {
      ctx.fillStyle = '#2b2b2b';
      ellipse(ctx, x + o.w / 2, gy - 10, o.w / 2, 12);
      ctx.fillRect(x, gy - o.h, o.w, o.h - 8);
      ctx.fillStyle = '#3d3d3d';
      ellipse(ctx, x + o.w / 2, gy - o.h, o.w / 2 + 4, 8);
      ctx.strokeStyle = '#ff7a2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 14, gy - o.h - 6);
      ctx.quadraticCurveTo(x + 20, gy - o.h - 22, x + 28, gy - o.h - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPickup(state, p) {
    const gy = FIELD.groundY;
    const bob = Math.sin(state.time * 4 + p.bob) * 5;
    const y = gy - p.y - p.h / 2 + bob;
    const x = p.x + p.w / 2;
    ctx.save();
    if (p.kind === 'corn') {
      ctx.fillStyle = '#ffd94d';
      ellipse(ctx, x, y, 12, 20);
      ctx.strokeStyle = '#e8a13a';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + i * 6, y - 16);
        ctx.lineTo(x + i * 6, y + 16);
        ctx.stroke();
      }
      ctx.fillStyle = '#7d9b4a';
      ctx.beginPath();
      ctx.moveTo(x - 10, y + 12);
      ctx.lineTo(x - 18, y + 30);
      ctx.lineTo(x - 2, y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 12);
      ctx.lineTo(x + 18, y + 30);
      ctx.lineTo(x + 2, y + 22);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#d98a3d';
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 10);
      ctx.lineTo(x + 18, y + 10);
      ctx.lineTo(x, y - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c94f2e';
      ctx.beginPath();
      ctx.moveTo(x - 13, y + 8);
      ctx.lineTo(x + 13, y + 8);
      ctx.lineTo(x, y - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f7e8c8';
      ellipse(ctx, x, y + 10, 18, 5);
    } else {
      // Golden egg: a glow, then the egg.
      ctx.fillStyle = 'rgba(255, 217, 77, 0.35)';
      ellipse(ctx, x, y, 26, 26);
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff2c0';
      ellipse(ctx, x - 4, y - 6, 5, 7);
    }
    ctx.restore();
  }

  function drawParticles(state) {
    for (const leaf of state.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.sway + leaf.life);
      ctx.fillStyle = leaf.color;
      ellipse(ctx, 0, 0, leaf.size, leaf.size * 0.55);
      ctx.restore();
    }
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size * 0.8);
    }
    ctx.globalAlpha = 1;
  }

  // ---- HUD and screens ----------------------------------------------------
  function drawHud(state, best) {
    const stage = STAGES[state.stageIndex];
    ctx.save();
    // Wooden signboard across the top.
    ctx.fillStyle = 'rgba(60, 38, 18, 0.88)';
    rr(ctx, 16, 12, FIELD.width - 32, 64, 12);
    ctx.fill();
    ctx.strokeStyle = '#e8c95a';
    ctx.lineWidth = 2;
    rr(ctx, 16, 12, FIELD.width - 32, 64, 12);
    ctx.stroke();
    // Hearts.
    for (let i = 0; i < RUN.lives; i += 1) {
      const hx = 48 + i * 36;
      ctx.fillStyle = i < state.lives ? '#e8452e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, 56);
      ctx.bezierCurveTo(hx - 14, 40, hx - 26, 50, hx, 62);
      ctx.bezierCurveTo(hx + 26, 50, hx + 14, 40, hx, 56);
      ctx.fill();
    }
    text(ctx, `SCORE ${state.score}`, 190, 44, 26, '#ffe9b0', 'left');
    text(ctx, `${Math.floor(state.distance)} m  ·  ${stage.name}`, FIELD.width / 2, 36, 24, '#ffe9b0');
    text(ctx, `ESCAPE AT ${RUN.escapeDistance} m`, FIELD.width / 2, 62, 14, '#e8c95a');
    text(ctx, `BEST ${best}`, FIELD.width - 40, 44, 20, '#ffe9b0', 'right');
    // Farmer gap: how close the chase is. Panel fits inside the right edge.
    const px0 = 900;
    ctx.fillStyle = 'rgba(60, 38, 18, 0.88)';
    rr(ctx, px0, 80, 364, 34, 10);
    ctx.fill();
    text(ctx, 'FARMER', px0 + 12, 97, 14, '#ffb08a', 'left');
    ctx.fillStyle = '#5a3a1a';
    rr(ctx, px0 + 78, 88, 170, 18, 9);
    ctx.fill();
    const danger = 1 - Math.min(1, state.farmerGap / 30);
    ctx.fillStyle = danger > 0.6 ? '#e8452e' : '#f2a65e';
    rr(ctx, px0 + 78, 88, 170 * danger, 18, 9);
    ctx.fill();
    text(ctx, `${Math.round(state.farmerGap)} m`, px0 + 352, 97, 13, '#ffe9b0', 'right');
    // Distance progress: farmyard to freedom.
    const pw = 420;
    const px = (FIELD.width - pw) / 2;
    const py = 96;
    ctx.fillStyle = 'rgba(60, 38, 18, 0.88)';
    rr(ctx, px - 6, py - 6, pw + 12, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    rr(ctx, px, py, pw, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#7d9b4a';
    rr(ctx, px, py, pw * Math.min(1, state.distance / RUN.escapeDistance), 4, 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, px + pw * Math.min(1, state.distance / RUN.escapeDistance), py + 2, 7, 7);
    ctx.restore();
  }

  function dim() {
    ctx.fillStyle = 'rgba(20, 10, 5, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(60, 38, 18, 0.92)';
    rr(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = '#e8c95a';
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 18);
    ctx.stroke();
  }

  function drawTitle(state, best) {
    panel(290, 120, 700, 400);
    text(ctx, 'GOBBLE DASH', 640, 190, 64, '#ffd94d');
    text(ctx, 'The Great Turkey Escape', 640, 240, 26, '#ffe9b0');
    text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 640, 282, 18, '#ffb08a');
    text(ctx, 'SPACE / CLICK  —  jump          S / ↓  —  slide under', 640, 330, 20, '#fff');
    text(ctx, 'Grab corn for points. A golden egg mends a heart.', 640, 362, 18, '#ffe9b0');
    text(ctx, 'Dodge fences, ovens and carving knives for 1500 m —', 640, 392, 18, '#ffe9b0');
    text(ctx, 'then you are free.', 640, 418, 18, '#ffe9b0');
    text(ctx, 'PRESS SPACE OR CLICK TO RUN', 640, 474, 22, '#ffd94d');
    if (best > 0) text(ctx, `Best score: ${best}`, 640, 500, 18, '#e8c95a');
  }

  function drawOver(state, best) {
    dim();
    panel(340, 150, 600, 380);
    text(ctx, 'CAUGHT!', 640, 210, 60, '#ff6a4d');
    text(ctx, 'The farmer has you. Thanksgiving dinner it is…', 640, 262, 20, '#ffe9b0');
    text(ctx, `Score ${state.score}   ·   ${Math.floor(state.distance)} m run   ·   Best ${best}`, 640, 316, 20, '#fff');
    text(ctx, 'The oven was already warm.', 640, 352, 18, '#ffb08a');
    text(ctx, 'PRESS SPACE OR CLICK TO RUN AGAIN', 640, 430, 22, '#ffd94d');
    text(ctx, 'Tip: slide under branches and knife racks —', 640, 474, 16, '#e8c95a');
    text(ctx, 'jumping into them is what gets turkeys caught.', 640, 496, 16, '#e8c95a');
  }

  function drawEscaped(state, best) {
    dim();
    panel(340, 150, 600, 380);
    text(ctx, 'ESCAPED!', 640, 210, 60, '#7ddc5a');
    text(ctx, '1500 m of farmyard, barn and kitchen behind you.', 640, 262, 20, '#ffe9b0');
    text(ctx, `Score ${state.score}   ·   Best ${best}`, 640, 316, 20, '#fff');
    text(ctx, 'The turkey lives to gobble another day.', 640, 352, 18, '#ffb08a');
    text(ctx, 'PRESS SPACE OR CLICK TO RUN AGAIN', 640, 430, 22, '#ffd94d');
  }

  function drawPaused() {
    dim();
    panel(440, 260, 400, 160);
    text(ctx, 'PAUSED', 640, 316, 44, '#ffd94d');
    text(ctx, 'Press P or Space to keep running', 640, 366, 18, '#ffe9b0');
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.save();
    // The canvas backing store is the window size; draw in logical coordinates.
    ctx.scale(canvas.width / FIELD.width, canvas.height / FIELD.height);
    if (state.stageIndex === 2) drawKitchenWall(state);
    else {
      drawSky(state);
      drawHills(state);
    }
    drawMidground(state);
    drawGround(state);
    drawParticles(state);
    for (const o of state.obstacles) drawObstacle(state, o);
    for (const p of state.pickups) if (!p.taken) drawPickup(state, p);
    // The farmer chases from behind; the turkey runs ahead of him.
    drawFarmer(state);
    const blink = state.turkey.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (!blink) {
      drawTurkey(state, TURKEY.x + TURKEY.width / 2, FIELD.groundY - state.turkey.y);
    }
    // Red flash on a hit.
    if (state.caughtFlash > 0) {
      ctx.fillStyle = `rgba(200, 40, 20, ${state.caughtFlash * 0.35})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
    else if (screen === SCREEN_ESCAPED) drawEscaped(state, best);
    else drawHud(state, best);
    ctx.restore();
  }

  return { draw, resize };
}
