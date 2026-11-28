// Every pixel of Gobble Dash, drawn on one canvas: the autumn farm, the barn, the
// kitchen, the turkey, the farmer, the HUD and the screens. All art is code —
// ellipses, arcs and polygons in a warm Thanksgiving palette.

import { FIELD, TURKEY, FARMER, WIN_DISTANCE, STAGES, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const METRES_PER_SCROLL = 42;

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function text(str, x, y, size, colour, align = 'center', weight = 'bold') {
    ctx.fillStyle = colour;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  // ---------- scenery ----------

  function drawSky(stage) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    if (stage === 0) {
      g.addColorStop(0, PALETTE.skyTop);
      g.addColorStop(0.6, PALETTE.skyMid);
      g.addColorStop(1, PALETTE.skyLow);
    } else if (stage === 1) {
      g.addColorStop(0, '#8a5a2e');
      g.addColorStop(1, '#5e3517');
    } else {
      g.addColorStop(0, '#f7e8c8');
      g.addColorStop(1, PALETTE.kitchenWall);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    if (stage === 0) {
      // Low autumn sun.
      ctx.fillStyle = PALETTE.sun;
      ellipse(1080, 110, 52, 52);
      ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
      ellipse(1080, 110, 78, 78);
    }
  }

  function drawClouds(state) {
    if (state.stageIndex !== 0) return;
    ctx.fillStyle = 'rgba(255, 248, 236, 0.85)';
    for (let i = 0; i < 4; i += 1) {
      const x = ((i * 340 + 120 - state.distance * 8) % 1400 + 1400) % 1400 - 60;
      const y = 70 + i * 42;
      ellipse(x, y, 46, 18);
      ellipse(x + 34, y + 6, 36, 15);
      ellipse(x - 36, y + 8, 30, 13);
    }
  }

  function drawFarmyard(state) {
    // Far hills.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, 500 + Math.sin((x + state.distance * 6) * 0.004) * 26);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // The barn on the horizon.
    const bx = ((900 - state.distance * 12) % 1600 + 1600) % 1600 - 160;
    ctx.fillStyle = '#a33d2a';
    ctx.fillRect(bx, 400, 150, 120);
    ctx.fillStyle = '#7c2d1e';
    ctx.beginPath();
    ctx.moveTo(bx - 12, 400);
    ctx.lineTo(bx + 75, 340);
    ctx.lineTo(bx + 162, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e3c8';
    ctx.fillRect(bx + 58, 452, 34, 68);
    // A fence scrolling past, near layer.
    ctx.fillStyle = PALETTE.fence;
    const off = (state.distance * METRES_PER_SCROLL) % 120;
    for (let x = -off; x < FIELD.width + 120; x += 120) {
      ctx.fillRect(x, 560, 10, 60);
    }
    ctx.fillRect(0, 572, FIELD.width, 8);
    ctx.fillRect(0, 592, FIELD.width, 8);
  }

  function drawBarn(state) {
    // Wooden wall planks.
    ctx.fillStyle = PALETTE.barnWood;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.fillStyle = PALETTE.barnDark;
    for (let y = 0; y < FIELD.groundY; y += 64) ctx.fillRect(0, y, FIELD.width, 4);
    // Roof beams.
    ctx.fillStyle = '#4a2a12';
    ctx.fillRect(0, 0, FIELD.width, 26);
    for (let x = 80; x < FIELD.width; x += 240) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(0.5);
      ctx.fillRect(-14, -40, 28, 220);
      ctx.restore();
    }
    // Hanging lanterns, swaying gently.
    for (let i = 0; i < 3; i += 1) {
      const x = 240 + i * 400;
      const sway = Math.sin(state.time * 1.4 + i * 2) * 6;
      ctx.strokeStyle = '#3a2110';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 26);
      ctx.lineTo(x + sway, 96);
      ctx.stroke();
      ctx.fillStyle = '#ffb347';
      ellipse(x + sway, 112, 16, 20);
      ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
      ellipse(x + sway, 112, 34, 40);
    }
    // Hay bales stacked at the back.
    ctx.fillStyle = PALETTE.hay;
    ellipse(150, 560, 70, 44);
    ellipse(240, 580, 60, 36);
    ellipse(1150, 570, 66, 40);
  }

  function drawKitchen(state) {
    // Tiled wall.
    ctx.fillStyle = PALETTE.kitchenTile;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.strokeStyle = PALETTE.tileLine;
    ctx.lineWidth = 2;
    for (let y = 0; y < FIELD.groundY; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (let x = 0; x < FIELD.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FIELD.groundY);
      ctx.stroke();
    }
    // The big oven at the back, glowing.
    ctx.fillStyle = PALETTE.ovenBody;
    rr(880, 300, 300, 220, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenGlow;
    rr(920, 360, 220, 120, 10);
    ctx.fill();
    ctx.fillStyle = '#2b2b30';
    rr(940, 380, 180, 80, 8);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ellipse(1030, 420, 34, 18);
    // Hanging pots.
    for (let i = 0; i < 3; i += 1) {
      const x = 180 + i * 130;
      ctx.strokeStyle = '#6b6b72';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 120);
      ctx.stroke();
      ctx.fillStyle = '#4a4a52';
      ctx.beginPath();
      ctx.arc(x, 150, 34, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x - 34, 148, 68, 8);
    }
    // A Thanksgiving table with a (mercifully empty) platter.
    ctx.fillStyle = '#7c4a21';
    ctx.fillRect(60, 520, 260, 18);
    ctx.fillRect(80, 538, 14, 82);
    ctx.fillRect(286, 538, 14, 82);
    ctx.fillStyle = '#e8e0d0';
    ellipse(190, 516, 62, 12);
  }

  function drawGround(state) {
    const stage = state.stageIndex;
    if (stage === 0) {
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(0, FIELD.groundY, FIELD.width, 22);
      ctx.fillStyle = PALETTE.grassDark;
      const off = (state.distance * METRES_PER_SCROLL) % 46;
      for (let x = -off; x < FIELD.width + 46; x += 46) {
        ctx.beginPath();
        ctx.moveTo(x, FIELD.groundY);
        ctx.lineTo(x + 8, FIELD.groundY - 12);
        ctx.lineTo(x + 16, FIELD.groundY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.ground;
      ctx.fillRect(0, FIELD.groundY + 22, FIELD.width, FIELD.height - FIELD.groundY - 22);
    } else if (stage === 1) {
      ctx.fillStyle = '#6e4423';
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
      ctx.fillStyle = '#5e3517';
      const off = (state.distance * METRES_PER_SCROLL) % 90;
      for (let x = -off; x < FIELD.width + 90; x += 90) ctx.fillRect(x, FIELD.groundY, 4, FIELD.height - FIELD.groundY);
    } else {
      ctx.fillStyle = '#d9c9a8';
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
      ctx.strokeStyle = '#bfae8a';
      ctx.lineWidth = 2;
      const off = (state.distance * METRES_PER_SCROLL) % 72;
      for (let x = -off; x < FIELD.width + 72; x += 72) {
        ctx.beginPath();
        ctx.moveTo(x, FIELD.groundY);
        ctx.lineTo(x, FIELD.height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, FIELD.groundY + 44);
      ctx.lineTo(FIELD.width, FIELD.groundY + 44);
      ctx.stroke();
    }
  }

  // ---------- things ----------

  function drawHaystack(h) {
    ctx.fillStyle = PALETTE.hayDark;
    ellipse(h.x + h.w / 2, FIELD.groundY - 6, h.w / 2 + 6, h.h / 2 + 8);
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(h.x, FIELD.groundY);
    ctx.quadraticCurveTo(h.x + h.w / 2, FIELD.groundY - h.h, h.x + h.w, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(h.x + 18 + i * 20, FIELD.groundY - 12);
      ctx.quadraticCurveTo(h.x + 24 + i * 20, FIELD.groundY - h.h * 0.55, h.x + 30 + i * 20, FIELD.groundY - h.h + 8);
      ctx.stroke();
    }
  }

  function drawCorn(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#3f7d2c';
    ellipse(-16, 10, 12, 5);
    ctx.fillStyle = PALETTE.corn;
    rr(-12, -10, 30, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#d9a92f';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(-6 + i * 7, -8, 2, 14);
    ctx.restore();
  }

  function drawPie(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 18, -0.4, Math.PI + 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.pie;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 14, -0.3, Math.PI + 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ellipse(0, -6, 6, 4);
    ctx.restore();
  }

  function drawObstacle(o) {
    if (o.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(o.x, FIELD.groundY - 72, 8, 72);
      ctx.fillRect(o.x + 38, FIELD.groundY - 72, 8, 72);
      ctx.fillRect(o.x - 4, FIELD.groundY - 62, 54, 8);
      ctx.fillRect(o.x - 4, FIELD.groundY - 38, 54, 8);
    } else if (o.kind === 'bale') {
      ctx.fillStyle = PALETTE.hayDark;
      ellipse(o.x + 32, FIELD.groundY - 4, 36, 30);
      ctx.fillStyle = PALETTE.hay;
      ellipse(o.x + 32, FIELD.groundY - 8, 32, 26);
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(o.x + 32, FIELD.groundY - 8, 18, 0, Math.PI * 2);
      ctx.stroke();
    } else if (o.kind === 'pumpkin' || o.kind === 'pot') {
      ctx.save();
      ctx.translate(o.x + o.w / 2, FIELD.groundY - o.h / 2);
      ctx.rotate(o.spin);
      if (o.kind === 'pumpkin') {
        ctx.fillStyle = '#e07840';
        ellipse(0, 0, 24, 22);
        ctx.fillStyle = '#c85a28';
        ellipse(-8, 0, 8, 20);
        ellipse(8, 0, 8, 20);
        ctx.fillStyle = '#3f7d2c';
        ctx.fillRect(-3, -26, 6, 10);
      } else {
        ctx.fillStyle = '#4a4a52';
        ellipse(0, 0, 26, 24);
        ctx.fillStyle = '#6b6b72';
        ellipse(0, -6, 26, 8);
      }
      ctx.restore();
    } else if (o.kind === 'knife') {
      // A carving knife swinging from a rope: slide under the blade.
      const sway = Math.sin(o.x * 0.01) * 10;
      ctx.strokeStyle = '#3a2a18';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(o.x + 17 + sway, 0);
      ctx.lineTo(o.x + 17, FIELD.groundY - 150);
      ctx.stroke();
      ctx.save();
      ctx.translate(o.x + 17, FIELD.groundY - 150);
      ctx.rotate(sway * 0.01);
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-6, 0, 12, 26);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-8, 26);
      ctx.lineTo(8, 26);
      ctx.lineTo(0, 104);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-4, 30, 3, 56);
      ctx.restore();
    } else if (o.kind === 'oven') {
      ctx.fillStyle = PALETTE.ovenBody;
      rr(o.x, FIELD.groundY - 84, 96, 84, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenGlow;
      rr(o.x + 12, FIELD.groundY - 66, 72, 44, 6);
      ctx.fill();
      ctx.fillStyle = '#2b2b30';
      rr(o.x + 20, FIELD.groundY - 56, 56, 26, 4);
      ctx.fill();
      // Heat shimmer: three little flames above the vent.
      ctx.fillStyle = '#ff9a3c';
      for (let i = 0; i < 3; i += 1) {
        const fx = o.x + 26 + i * 24;
        const fh = 12 + Math.sin(performance.now() / 90 + i * 2) * 4;
        ctx.beginPath();
        ctx.moveTo(fx - 6, FIELD.groundY - 84);
        ctx.quadraticCurveTo(fx, FIELD.groundY - 84 - fh, fx + 6, FIELD.groundY - 84);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawTurkey(state) {
    const t = state.turkey;
    const phase = t.runPhase;
    const legSwing = t.grounded ? Math.sin(phase) * 12 : 0;

    // Hidden: only three tail feathers poke out of the haystack.
    if (t.hidden) {
      const hay = state.haystacks.find((h) => h.used);
      if (hay) {
        const cx = hay.x + hay.w / 2;
        ctx.fillStyle = PALETTE.turkeyTail[1];
        for (let i = -1; i <= 1; i += 1) {
          ctx.save();
          ctx.translate(cx + i * 14, FIELD.groundY - hay.h + 6);
          ctx.rotate(i * 0.35);
          ellipse(0, -16, 7, 18);
          ctx.restore();
        }
        text('...', cx, FIELD.groundY - hay.h - 24, 22, PALETTE.textLight);
      }
      return;
    }

    // Blinking while invulnerable after a stumble.
    if (t.invulnT > 0 && Math.floor(state.time * 12) % 2 === 0) return;

    const sliding = t.sliding;
    const bodyY = sliding ? t.y + 16 : t.y + 30;
    const bodyRx = sliding ? 34 : 30;
    const bodyRy = sliding ? 16 : 22;

    ctx.save();
    ctx.translate(TURKEY.x + 28, bodyY);

    // Tail fan.
    ctx.fillStyle = PALETTE.turkeyTail[0];
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.rotate(-0.5 - i * 0.42);
      ellipse(-30, 0, 9, sliding ? 16 : 26);
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(0, 0, bodyRx, bodyRy);
    ctx.fillStyle = PALETTE.turkeyDark;
    ellipse(-6, 6, bodyRx - 8, bodyRy - 8);
    // Wing.
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.save();
    ctx.translate(-2, sliding ? -2 : -16);
    ctx.rotate(sliding ? 0.2 : (t.grounded ? Math.sin(phase) * 0.2 : -0.9));
    ellipse(0, 0, 14, 8);
    ctx.restore();
    // Head and neck.
    const headX = sliding ? 26 : 24;
    const headY = sliding ? -8 : -30;
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.fillRect(headX - 6, headY + 4, 10, 22);
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(headX, headY, 11, 11);
    // Beak, wattle, eye.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 20, headY + 2);
    ctx.lineTo(headX + 8, headY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ellipse(headX + 4, headY + 10, 3, 6);
    ctx.fillStyle = '#2b1d12';
    ellipse(headX + 4, headY - 3, 2, 2);
    // Legs.
    if (!sliding) {
      ctx.strokeStyle = '#e8a33c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, bodyRy - 4);
      ctx.lineTo(-8 + legSwing, bodyRy + 16);
      ctx.moveTo(8, bodyRy - 4);
      ctx.lineTo(8 - legSwing, bodyRy + 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFarmer(state) {
    const fx = TURKEY.x - state.gap - FARMER.width;
    if (fx < -FARMER.width - 20) return;
    const phase = state.turkey.runPhase * 1.15;
    const bob = Math.abs(Math.sin(phase)) * 4;
    const top = FIELD.groundY - FARMER.height - bob;
    ctx.save();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(fx + 16, top + 44, 32, 48);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(fx + 12, top + 22, 40, 30);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(fx + 12, top + 22, 40, 8);
    // Arms pumping, one holding the carving knife.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 7;
    const swing = Math.sin(phase) * 10;
    ctx.beginPath();
    ctx.moveTo(fx + 16, top + 28);
    ctx.lineTo(fx + 2, top + 40 + swing);
    ctx.moveTo(fx + 48, top + 28);
    ctx.lineTo(fx + 62, top + 36 - swing);
    ctx.stroke();
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.fillRect(fx + 58, top + 12 - swing, 5, 26);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(fx + 56, top + 6 - swing, 9, 10);
    // Legs.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    const legSwing = Math.sin(phase) * 14;
    ctx.beginPath();
    ctx.moveTo(fx + 24, top + 88);
    ctx.lineTo(fx + 24 + legSwing, FIELD.groundY);
    ctx.moveTo(fx + 40, top + 88);
    ctx.lineTo(fx + 40 - legSwing, FIELD.groundY);
    ctx.stroke();
    // Head, straw hat, moustache.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(fx + 32, top + 12, 13, 13);
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(fx + 32, top + 2, 20, 6);
    ctx.fillRect(fx + 20, top - 8, 24, 10);
    ctx.fillStyle = '#3a2a18';
    ellipse(fx + 32, top + 18, 7, 3);
    ctx.fillStyle = '#2b1d12';
    ellipse(fx + 28, top + 10, 1.6, 1.6);
    ellipse(fx + 37, top + 10, 1.6, 1.6);
    ctx.restore();
    // His shout, when he is close.
    if (state.gap < 110) {
      text('COME BACK HERE!', fx + 32, top - 34, 18, PALETTE.danger);
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.colour;
      ellipse(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- HUD and screens ----------

  function drawHud(state, best, muted) {
    // Top panel.
    ctx.fillStyle = PALETTE.panel;
    rr(12, 12, 1256, 64, 12);
    ctx.fill();
    // Score, left.
    text(`SCORE ${Math.floor(state.score)}`, 32, 34, 26, PALETTE.textLight, 'left');
    text(`BEST ${best}`, 32, 60, 14, '#d8c49a', 'left');
    // Distance bar, centre.
    const barX = 330;
    const barW = 560;
    const barY = 30;
    ctx.fillStyle = 'rgba(255, 248, 236, 0.25)';
    rr(barX, barY, barW, 14, 7);
    ctx.fill();
    const done = Math.min(1, state.distance / WIN_DISTANCE);
    ctx.fillStyle = PALETTE.corn;
    rr(barX, barY, Math.max(14, barW * done), 14, 7);
    ctx.fill();
    for (const s of STAGES.slice(1)) {
      const tx = barX + (s.from / WIN_DISTANCE) * barW;
      ctx.fillStyle = PALETTE.textLight;
      ctx.fillRect(tx - 1, barY - 4, 2, 22);
    }
    text(`🦃 ${Math.floor(state.distance)}m / ${WIN_DISTANCE}m — ${STAGES[state.stageIndex].name}`, barX + barW / 2, 60, 14, PALETTE.textLight);
    // Farmer gap meter, right.
    const meterX = 980;
    text('FARMER', meterX, 30, 13, '#ffb3b3', 'left');
    ctx.fillStyle = 'rgba(255, 248, 236, 0.25)';
    rr(meterX, 40, 220, 12, 6);
    ctx.fill();
    const gapFrac = Math.max(0, state.gap / FARMER.maxGap);
    ctx.fillStyle = gapFrac > 0.5 ? PALETTE.safe : gapFrac > 0.25 ? '#e8a33c' : PALETTE.danger;
    rr(meterX, 40, Math.max(8, 220 * gapFrac), 12, 6);
    ctx.fill();
    text(muted ? 'M: MUTED' : 'M: SOUND', 1244, 60, 12, '#d8c49a', 'right');
    // Danger flash when the farmer is on the turkey's tail.
    if (state.gap < 90 && !state.turkey.hidden) {
      const pulse = 0.25 + 0.2 * Math.sin(state.time * 10);
      ctx.strokeStyle = `rgba(216, 35, 42, ${pulse})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, FIELD.width - 10, FIELD.height - 10);
      text("HE'S RIGHT BEHIND YOU!", FIELD.width / 2, 108, 24, PALETTE.danger);
    }
    // Stage banner.
    if (state.stageBanner > 0) {
      ctx.globalAlpha = Math.min(1, state.stageBanner);
      text(STAGES[state.stageIndex].name, FIELD.width / 2, 190, 44, PALETTE.textLight);
      text('Run faster. The oven is lit.', FIELD.width / 2, 232, 18, '#ffe3c2');
      ctx.globalAlpha = 1;
    }
    // Early controls hint.
    if (state.distance < 60 && state.time < 8) {
      text('SPACE / CLICK — JUMP      ↓ — SLIDE / HIDE IN HAYSTACKS', FIELD.width / 2, FIELD.height - 30, 16, PALETTE.textLight);
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(43, 29, 18, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('GOBBLE DASH', FIELD.width / 2, 170, 92, '#fff3b0');
    text('A TURKEY\u2019S GREAT ESCAPE', FIELD.width / 2, 232, 26, PALETTE.textLight);
    text('Thanksgiving dinner is at 6. The farmer has the carving knife.', FIELD.width / 2, 272, 18, '#ffe3c2');
    text('Run 800 metres — farmyard, barn, kitchen — and out the back door.', FIELD.width / 2, 300, 18, '#ffe3c2');
    // Controls card.
    ctx.fillStyle = PALETTE.panel;
    rr(FIELD.width / 2 - 330, 340, 660, 120, 14);
    ctx.fill();
    text('SPACE / CLICK — JUMP', FIELD.width / 2, 372, 20, PALETTE.textLight);
    text('↓ — SLIDE UNDER KNIVES · HIDE IN HAYSTACKS', FIELD.width / 2, 404, 20, PALETTE.textLight);
    text('GRAB CORN TO OUTRUN THE FARMER · P — PAUSE · M — MUTE', FIELD.width / 2, 436, 16, '#d8c49a');
    if (best > 0) text(`BEST SCORE ${best}`, FIELD.width / 2, 496, 18, PALETTE.corn);
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) text('PRESS SPACE OR CLICK TO RUN', FIELD.width / 2, 560, 26, '#fff3b0');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PAUSED', FIELD.width / 2, 330, 64, PALETTE.textLight);
    text('Press P or Space to keep running', FIELD.width / 2, 390, 20, '#ffe3c2');
  }

  function drawOver(state, best) {
    const escaped = state.outcome === 'escaped';
    ctx.fillStyle = 'rgba(43, 29, 18, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    rr(FIELD.width / 2 - 360, 180, 720, 300, 18);
    ctx.fill();
    if (escaped) {
      text('ESCAPED!', FIELD.width / 2, 250, 64, '#7ee2a0');
      text('800 metres to freedom — no Thanksgiving dinner for you!', FIELD.width / 2, 308, 20, PALETTE.textLight);
    } else {
      text('CAUGHT!', FIELD.width / 2, 250, 64, '#ff8a8a');
      text(`The farmer got you at ${Math.floor(state.distance)}m. So close to freedom!`, FIELD.width / 2, 308, 20, PALETTE.textLight);
    }
    text(`SCORE ${Math.floor(state.score)}`, FIELD.width / 2, 360, 28, PALETTE.corn);
    text(`BEST ${best}    ·    DISTANCE ${Math.floor(state.distance)}m`, FIELD.width / 2, 398, 18, '#d8c49a');
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) text('PRESS SPACE TO RUN AGAIN', FIELD.width / 2, 448, 22, '#fff3b0');
  }

  function draw(state, screen, best, muted) {
    drawSky(state.stageIndex);
    drawClouds(state);
    if (state.stageIndex === 0) drawFarmyard(state);
    else if (state.stageIndex === 1) drawBarn(state);
    else drawKitchen(state);
    drawGround(state);
    for (const h of state.haystacks) drawHaystack(h);
    for (const p of state.pickups) {
      if (p.kind === 'corn') drawCorn(p);
      else drawPie(p);
    }
    for (const o of state.obstacles) drawObstacle(o);
    drawFarmer(state);
    drawTurkey(state);
    drawParticles(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best, muted);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) {
      drawHud(state, best, muted);
      drawOver(state, best);
    }
  }

  return { draw };
}
