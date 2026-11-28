// Gobble Dash's simulation: the turkey, the farmer, the hazards and the pickups.
// The turkey runs right on its own; the player jumps, slides and hides. The farmer
// closes in whenever the turkey stumbles, and catches it when the gap hits zero.
// Distance is the win: 800 metres takes the turkey through the farmyard, the barn
// and the kitchen, and out the back door to freedom.

import {
  FIELD, STEP, WIN_DISTANCE, STAGES, TURKEY, FARMER, HIDE,
  METRES_PER_PIXEL, SCORE,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_STAGE = 16;
export const EVENT_HIDE = 32;

const HAZARD_SIZE = {
  fence: { w: 46, h: 72 },
  bale: { w: 64, h: 56 },
  pumpkin: { w: 46, h: 46 },
  knife: { w: 34, h: 104 },
  oven: { w: 96, h: 84 },
  pot: { w: 52, h: 50 },
};

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      distance: 0,
      score: 0,
      gap: FARMER.startGap,
      speed: STAGES[0].speed,
      stageIndex: 0,
      stageBanner: 0,
      turkey: {
        y: FIELD.groundY - TURKEY.standHeight,
        vy: 0,
        grounded: true,
        sliding: false,
        slideT: 0,
        hidden: false,
        hiddenT: 0,
        hideResetDone: false,
        invulnT: 0,
        runPhase: 0,
      },
      obstacles: [],
      pickups: [],
      haystacks: [],
      particles: [],
      spawnT: 1.4,
      cornT: 1.0,
      hayT: 8,
      outcome: null,
    };
  }

  function reset() {
    Object.assign(state, freshState());
  }

  function turkeyHeight() {
    return state.turkey.sliding ? TURKEY.slideHeight : TURKEY.standHeight;
  }

  function turkeyRect() {
    const t = state.turkey;
    return { x: TURKEY.x, y: t.y, w: TURKEY.width, h: turkeyHeight() };
  }

  function obstacleRect(o) {
    if (o.kind === 'knife') return { x: o.x, y: FIELD.groundY - 150, w: o.w, h: o.h };
    return { x: o.x, y: FIELD.groundY - o.h, w: o.w, h: o.h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function burst(x, y, colour, count, speed) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x, y,
        vx: random.range(-speed, speed * 0.4),
        vy: random.range(-speed, -speed * 0.2),
        life: random.range(0.35, 0.8),
        maxLife: 0.8,
        colour,
        size: random.range(3, 7),
      });
    }
  }

  function stageFor(distance) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i += 1) {
      if (distance >= STAGES[i].from) index = i;
    }
    return index;
  }

  function spawnHazard() {
    const stage = STAGES[state.stageIndex];
    const kind = random.pick(stage.hazards);
    const size = HAZARD_SIZE[kind];
    state.obstacles.push({ kind, x: FIELD.width + 80, w: size.w, h: size.h, passed: false, spin: random.next() * Math.PI * 2 });
    // A corn cob sometimes rides just past the hazard, as a reward for the jump.
    if (random.chance(0.45)) {
      state.pickups.push({ kind: 'corn', x: FIELD.width + 80 + size.w + 90, y: FIELD.groundY - 150, taken: false });
    }
  }

  function spawnCornRow() {
    const y = random.chance(0.6) ? FIELD.groundY - 46 : FIELD.groundY - 150;
    for (let i = 0; i < 3; i += 1) {
      state.pickups.push({ kind: 'corn', x: FIELD.width + 80 + i * 52, y, taken: false });
    }
    if (random.chance(0.25)) {
      state.pickups.push({ kind: 'pie', x: FIELD.width + 80 + 3 * 52 + 30, y: FIELD.groundY - 46, taken: false });
    }
  }

  function spawnHaystack() {
    state.haystacks.push({ x: FIELD.width + 80, w: 120, h: 82, used: false });
  }

  function tryHide() {
    const t = state.turkey;
    if (!t.grounded || t.hidden) return false;
    for (const hay of state.haystacks) {
      if (!hay.used && TURKEY.x + TURKEY.width > hay.x + 10 && TURKEY.x < hay.x + hay.w - 10) {
        t.hidden = true;
        t.hiddenT = HIDE.seconds;
        t.hideResetDone = false;
        hay.used = true;
        return true;
      }
    }
    return false;
  }

  function step(dt, actions, attract) {
    const t = state.turkey;
    state.time += dt;
    let events = 0;

    // The title screen's world keeps scrolling with nobody in danger.
    if (attract) {
      state.distance += 120 * dt * METRES_PER_PIXEL;
      t.runPhase += dt * 14;
      return events;
    }

    const stage = STAGES[state.stageIndex];
    state.speed = stage.speed;

    // --- the turkey ---
    t.runPhase += dt * (t.grounded ? 14 : 6);
    if (t.invulnT > 0) t.invulnT -= dt;

    if (t.hidden) {
      t.hiddenT -= dt;
      if (!t.hideResetDone && t.hiddenT < HIDE.seconds - 1.0) {
        state.gap = HIDE.resetGap;
        t.hideResetDone = true;
      }
      if (t.hiddenT <= 0) {
        t.hidden = false;
        t.invulnT = 1.0;
      }
    } else {
      if (actions.jump && t.grounded) {
        t.vy = -TURKEY.jumpSpeed;
        t.grounded = false;
        t.sliding = false;
      }
      if (actions.slide && t.grounded) {
        if (tryHide()) {
          events |= EVENT_HIDE;
        } else if (!t.sliding) {
          t.sliding = true;
          t.slideT = TURKEY.slideSeconds;
        }
      }
      if (t.sliding) {
        t.slideT -= dt;
        if (t.slideT <= 0 || !t.grounded) t.sliding = false;
      }
      if (!t.grounded) {
        t.vy += TURKEY.gravity * dt;
        t.y += t.vy * dt;
        if (t.y >= FIELD.groundY - turkeyHeight()) {
          t.y = FIELD.groundY - turkeyHeight();
          t.vy = 0;
          t.grounded = true;
        }
      }
      // Distance only grows while the turkey is actually running.
      state.distance += state.speed * dt * METRES_PER_PIXEL;
      state.score += state.speed * dt * METRES_PER_PIXEL * SCORE.perMetre;
    }

    // --- the farmer closes in ---
    if (!t.hidden) {
      state.gap -= FARMER.creep * dt;
      if (state.gap <= 0) {
        state.gap = 0;
        state.outcome = 'caught';
        return events | EVENT_OVER;
      }
    }

    // --- stage changes ---
    const nextStage = stageFor(state.distance);
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.stageBanner = 2.2;
      events |= EVENT_STAGE;
    }
    if (state.stageBanner > 0) state.stageBanner -= dt;

    // --- spawning ---
    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      spawnHazard();
      state.spawnT = stage.spawnEvery * random.range(0.85, 1.25);
    }
    state.cornT -= dt;
    if (state.cornT <= 0) {
      spawnCornRow();
      state.cornT = random.range(2.2, 3.6);
    }
    if (state.stageIndex < 2) {
      state.hayT -= dt;
      if (state.hayT <= 0) {
        spawnHaystack();
        state.hayT = random.range(11, 16);
      }
    }

    // --- move the world left ---
    const dx = state.speed * dt;
    for (const o of state.obstacles) {
      o.x -= dx;
      if (o.kind === 'pumpkin' || o.kind === 'pot') o.spin += dt * 6;
    }
    for (const p of state.pickups) p.x -= dx;
    for (const h of state.haystacks) h.x -= dx;
    state.obstacles = state.obstacles.filter((o) => o.x > -200);
    state.pickups = state.pickups.filter((p) => p.x > -100);
    state.haystacks = state.haystacks.filter((h) => h.x > -200);

    // --- pickups ---
    const rect = turkeyRect();
    for (const p of state.pickups) {
      if (p.taken || t.hidden) continue;
      const r = { x: p.x - 16, y: p.y - 16, w: 32, h: 32 };
      if (overlaps(rect, r)) {
        p.taken = true;
        if (p.kind === 'corn') {
          state.score += SCORE.corn;
          state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.cornBonus);
        } else {
          state.score += SCORE.pie;
          state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.pieBonus);
        }
        burst(p.x, p.y, p.kind === 'corn' ? '#f2c94c' : '#e07840', 8, 160);
        events |= EVENT_PICKUP;
      }
    }
    state.pickups = state.pickups.filter((p) => !p.taken);

    // --- hazards ---
    if (!t.hidden && t.invulnT <= 0) {
      for (const o of state.obstacles) {
        if (overlaps(rect, obstacleRect(o))) {
          state.gap -= FARMER.hitCost;
          t.invulnT = TURKEY.invulnerableSeconds;
          burst(TURKEY.x + 28, t.y + 20, '#8a5230', 14, 260);
          burst(TURKEY.x + 28, t.y + 20, '#e8a33c', 8, 200);
          events |= EVENT_HIT;
          if (state.gap <= 0) {
            state.gap = 0;
            state.outcome = 'caught';
            return events | EVENT_OVER;
          }
          break;
        }
      }
    }

    // --- running dust ---
    if (t.grounded && !t.hidden && random.chance(0.3)) {
      state.particles.push({
        x: TURKEY.x + 6, y: FIELD.groundY - 2,
        vx: random.range(-70, -30), vy: random.range(-50, -10),
        life: 0.4, maxLife: 0.4, colour: '#d8c49a', size: random.range(2, 4),
      });
    }
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);

    // --- the escape ---
    if (state.distance >= WIN_DISTANCE) {
      state.outcome = 'escaped';
      return events | EVENT_OVER | EVENT_ESCAPED;
    }
    return events;
  }

  /** The nearest hazard ahead of the turkey, or null. */
  function nextHazard() {
    let best = null;
    for (const o of state.obstacles) {
      if (o.x + o.w < TURKEY.x) continue;
      if (!best || o.x < best.x) best = o;
    }
    return best;
  }

  /** The nearest unused haystack ahead of the turkey, or null. */
  function nextHaystack() {
    let best = null;
    for (const h of state.haystacks) {
      if (h.used || h.x + h.w < TURKEY.x) continue;
      if (!best || h.x < best.x) best = h;
    }
    return best;
  }

  return { state, reset, step, nextHazard, nextHaystack, turkeyRect };
}

export { STEP };
