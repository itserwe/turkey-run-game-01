// The world: one run of Gobble Dash. Fixed 1/60 s steps, every random choice from a
// seeded source, so the same seed replays the same run. The turkey auto-runs right;
// the player jumps, slides and grabs corn while the farmer closes in behind.
import {
  FIELD, RUN, STAGES, STAGE_HAZARDS, HAZARDS, PICKUPS, TURKEY,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_HEART = 16;

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      distance: 0,
      speed: RUN.startSpeed,
      score: 0,
      bonus: 0,
      lives: RUN.lives,
      farmerGap: 26,
      turkey: { y: 0, vy: 0, sliding: false, slideTimer: 0, invulnerable: 0, runPhase: 0, gobbleTimer: 2 },
      obstacles: [],
      pickups: [],
      particles: [],
      leaves: [],
      nextSpawnAt: 25,
      nextLeafAt: 0,
      nextDustAt: 0,
      over: false,
      escaped: false,
      stageIndex: 0,
      stageBlend: 0,
      caughtFlash: 0,
    };
  }

  function stageFor(distance) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i += 1) {
      if (distance >= STAGES[i].from) index = i;
    }
    return index;
  }

  function spawnObstacle() {
    const stage = STAGES[state.stageIndex];
    const kinds = STAGE_HAZARDS[stage.name];
    const kind = kinds[random.int(0, kinds.length)];
    const spec = HAZARDS[kind];
    const x = FIELD.width + 40;
    const obstacle = {
      kind, x, w: spec.w, h: spec.h, need: spec.need, passed: false, phase: random.next() * Math.PI * 2,
    };
    state.obstacles.push(obstacle);
    // A corn arc sometimes rides just over the hazard, daring the player to jump it.
    if (random.next() < 0.45) {
      for (let i = 0; i < 3; i += 1) {
        state.pickups.push({
          kind: 'corn', x: x - 30 + i * 46, y: spec.h + 120 + (i === 1 ? 34 : 0), w: PICKUPS.corn.w, h: PICKUPS.corn.h, taken: false, bob: random.next() * Math.PI * 2,
        });
      }
    }
    // A pie or, rarely past 600 m, a golden egg floats at jump height.
    const roll = random.next();
    if (roll < 0.12) {
      state.pickups.push({
        kind: 'pie', x: x + 190, y: 150, w: PICKUPS.pie.w, h: PICKUPS.pie.h, taken: false, bob: 0,
      });
    } else if (roll < 0.18 && state.distance > 600) {
      state.pickups.push({
        kind: 'egg', x: x + 190, y: 150, w: PICKUPS.egg.w, h: PICKUPS.egg.h, taken: false, bob: 0,
      });
    }
  }

  function spawnGroundCorn() {
    const x = FIELD.width + 40;
    for (let i = 0; i < 3; i += 1) {
      state.pickups.push({
        kind: 'corn', x: x + i * 46, y: 44, w: PICKUPS.corn.w, h: PICKUPS.corn.h, taken: false, bob: random.next() * Math.PI * 2,
      });
    }
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = random.next() * Math.PI * 2;
      const v = speed * (0.4 + random.next() * 0.8);
      state.particles.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 60,
        life: 0, maxLife: 0.5 + random.next() * 0.5,
        color, size: 3 + random.next() * 5, gravity: 500,
      });
    }
  }

  function turkeyBox() {
    const t = state.turkey;
    const height = t.sliding ? TURKEY.slideHeight : TURKEY.height;
    return {
      x: TURKEY.x, y: FIELD.groundY - t.y - height, w: TURKEY.width, h: height,
    };
  }

  function obstacleBox(o) {
    if (o.need === 'slide') {
      // Hangs above the ground: a sliding turkey ducks under it.
      const sway = o.kind === 'swingknife' ? Math.sin(state.time * 3 + o.phase) * 10 : 0;
      return { x: o.x + sway, y: FIELD.groundY - 46 - o.h, w: o.w, h: o.h };
    }
    return { x: o.x, y: FIELD.groundY - o.h, w: o.w, h: o.h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function step(dt, actions, titleMode) {
    if (state.over || state.escaped) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    const t = state.turkey;

    // The turkey runs on its own; the player only jumps, slides and hides.
    const speed = titleMode ? RUN.startSpeed * 0.55 : state.speed;
    const dx = (speed * dt) / RUN.pixelsPerMetre;
    if (!titleMode) {
      state.distance += dx;
      state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.distance * RUN.speedPerMetre);
      state.score = Math.floor(state.distance) + state.bonus;
    }
    const movePx = speed * dt;

    // Jump and slide.
    if (!titleMode && (actions & 1) && t.y === 0 && !t.sliding) {
      t.vy = TURKEY.jumpVelocity;
    }
    if (!titleMode && (actions & 2) && t.y === 0) {
      t.sliding = true;
      t.slideTimer = 0.45;
    }
    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0) t.sliding = false;
    }
    t.vy -= TURKEY.gravity * dt;
    t.y = Math.max(0, t.y + t.vy * dt);
    if (t.y === 0) t.vy = 0;
    t.runPhase += (speed / 60) * dt;
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (state.caughtFlash > 0) state.caughtFlash -= dt;
    t.gobbleTimer -= dt;
    if (t.gobbleTimer <= 0) {
      t.gobbleTimer = 3 + random.next() * 4;
      burst(TURKEY.x + 60, FIELD.groundY - t.y - 60, '#fff2c0', 3, 60);
    }

    // The farmer gains on every stumble and eases off while the turkey runs clean.
    const targetGap = 6 + state.lives * 7;
    state.farmerGap += (targetGap - state.farmerGap) * Math.min(1, dt * 0.8);

    // Stage: farmyard, then barn, then kitchen; blend the palette at the border.
    const nextIndex = stageFor(state.distance);
    if (nextIndex !== state.stageIndex) {
      state.stageIndex = nextIndex;
      state.stageBlend = 0;
    }
    state.stageBlend = Math.min(1, state.stageBlend + dt / 1.5);

    // Spawn hazards and corn lines ahead of the run.
    if (!titleMode) {
      while (state.distance >= state.nextSpawnAt) {
        state.nextSpawnAt += 22 + random.next() * 22;
        if (random.next() < 0.72) spawnObstacle();
        else spawnGroundCorn();
      }
    }

    // Move the world left past the turkey.
    for (const o of state.obstacles) o.x -= movePx;
    for (const p of state.pickups) p.x -= movePx;
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -80);
    state.pickups = state.pickups.filter((p) => p.x + p.w > -80 && !p.taken);

    // Pickups: corn, pie and the rare golden egg.
    if (!titleMode) {
      const box = turkeyBox();
      for (const p of state.pickups) {
        if (p.taken) continue;
        const pb = { x: p.x, y: FIELD.groundY - p.y - p.h, w: p.w, h: p.h };
        if (overlaps(box, pb)) {
          p.taken = true;
          state.bonus += PICKUPS[p.kind].score;
          state.score = Math.floor(state.distance) + state.bonus;
          events |= EVENT_PICKUP;
          if (p.kind === 'egg' && state.lives < RUN.lives) {
            state.lives += 1;
            events |= EVENT_HEART;
          }
          burst(p.x + p.w / 2, FIELD.groundY - p.y - p.h / 2, p.kind === 'egg' ? '#ffd94d' : '#ffe9a8', 8, 120);
        }
      }
    }

    // Hazards: a hit costs a heart and the farmer lunges closer.
    if (!titleMode && t.invulnerable <= 0) {
      const box = turkeyBox();
      for (const o of state.obstacles) {
        if (o.passed) continue;
        if (overlaps(box, obstacleBox(o))) {
          o.passed = true;
          state.lives -= 1;
          state.farmerGap = Math.max(2, state.farmerGap - 9);
          state.caughtFlash = 0.5;
          t.invulnerable = RUN.invulnerableSeconds;
          events |= EVENT_HIT;
          burst(TURKEY.x + TURKEY.width / 2, FIELD.groundY - t.y - 40, '#8a5a2b', 14, 200);
          burst(TURKEY.x + TURKEY.width / 2, FIELD.groundY - t.y - 40, '#ffffff', 8, 160);
          if (state.lives <= 0) {
            state.over = true;
            events |= EVENT_OVER;
          }
          break;
        }
      }
    }

    // Freedom: 1500 m and the turkey is out past the fence, free.
    if (!titleMode && state.distance >= RUN.escapeDistance) {
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }

    // Ambient autumn leaves and the dust at the turkey's feet.
    if (state.time >= state.nextLeafAt) {
      state.nextLeafAt = state.time + 0.35 + random.next() * 0.4;
      state.leaves.push({
        x: FIELD.width + 20, y: 60 + random.next() * 300,
        vx: -(40 + random.next() * 60), vy: 30 + random.next() * 40,
        sway: random.next() * Math.PI * 2, life: 0, maxLife: 9,
        color: ['#e2703a', '#f2a65e', '#c94f2e', '#ffd27d'][random.int(0, 4)],
        size: 5 + random.next() * 6,
      });
    }
    for (const leaf of state.leaves) {
      leaf.x += leaf.vx * dt;
      leaf.y += leaf.vy * dt + Math.sin(state.time * 2 + leaf.sway) * 20 * dt;
      leaf.life += dt;
    }
    state.leaves = state.leaves.filter((l) => l.x > -30 && l.life < l.maxLife);
    if (!titleMode && t.y === 0 && state.time >= state.nextDustAt) {
      state.nextDustAt = state.time + 0.14;
      state.particles.push({
        x: TURKEY.x + 8, y: FIELD.groundY - 4,
        vx: -40 - random.next() * 40, vy: -20 - random.next() * 30,
        life: 0, maxLife: 0.5, color: '#d9c49a', size: 4 + random.next() * 4, gravity: -40,
      });
    }
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.life += dt;
    }
    state.particles = state.particles.filter((p) => p.life < p.maxLife);

    return events;
  }

  return {
    state,
    reset() {
      const next = freshState();
      for (const key of Object.keys(next)) state[key] = next[key];
    },
    step,
    turkeyBox,
  };
}
