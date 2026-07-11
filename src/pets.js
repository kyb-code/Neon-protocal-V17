// pets.js — companion drones (gacha rewards) + the DATA CAPSULE gacha pool.
// Pets are procedural canvas drawings that float beside the ship: pure charm,
// zero balance impact, maximum flex.
import { TAU } from './utils.js';

export const PETS = [
  { id: 'bit', rarity: 'common', icon: '▪',
    name: { en: 'BIT', ko: '비트' },
    desc: { en: 'A loyal little data cube. The classic first friend.', ko: '충직한 꼬마 데이터 큐브. 국룰 첫 친구.' } },
  { id: 'orb', rarity: 'common', icon: '●',
    name: { en: 'ORB', ko: '오브' },
    desc: { en: 'A perfectly round packet. Bounces when happy.', ko: '완벽하게 둥근 패킷. 기분 좋으면 통통 튄다.' } },
  { id: 'spark', rarity: 'common', icon: '✦',
    name: { en: 'SPARK', ko: '스파크' },
    desc: { en: 'A stray charge that decided to stay.', ko: '떠돌다 눌러앉기로 한 전하 한 톨.' } },
  { id: 'moth', rarity: 'common', icon: '𓆤',
    name: { en: 'MOTH', ko: '모스' },
    desc: { en: 'Drawn to your engine glow. Flutters constantly.', ko: '엔진 불빛에 이끌렸다. 쉴 새 없이 파닥인다.' } },
  { id: 'ghost', rarity: 'rare', icon: '👻',
    name: { en: 'GHOST.EXE', ko: '고스트.exe' },
    desc: { en: 'A deleted process that refused to leave you.', ko: '삭제됐지만 네 곁을 떠나길 거부한 프로세스.' } },
  { id: 'clover', rarity: 'rare', icon: '☘',
    name: { en: 'CLOVER', ko: '클로버' },
    desc: { en: 'Four-leaf checksum. Feels lucky to have around.', ko: '네 잎 체크섬. 곁에 있으면 어쩐지 운이 좋다.' } },
  { id: 'heart', rarity: 'rare', icon: '♥',
    name: { en: 'PULSE', ko: '펄스' },
    desc: { en: 'Beats in sync with your dash cooldown.', ko: '네 대시 쿨다운에 맞춰 고동친다.' } },
  { id: 'crown', rarity: 'epic', icon: '♛',
    name: { en: 'CROWNLET', ko: '크라운렛' },
    desc: { en: 'A tiny floating crown. You earned the flex.', ko: '떠다니는 작은 왕관. 플렉스는 쟁취하는 것.' } },
  { id: 'dragon', rarity: 'epic', icon: '🜲',
    name: { en: 'WYRM.SYS', ko: '웜.sys' },
    desc: { en: 'A newborn data dragon. Breathes tiny sparks.', ko: '갓 태어난 데이터 드래곤. 작은 불꽃을 내뿜는다.' } },
  { id: 'phoenix', rarity: 'mythic', icon: '🜂',
    name: { en: 'EMBERBYTE', ko: '엠버바이트' },
    desc: { en: 'A phoenix compiled from crash dumps. Trails golden fire.', ko: '크래시 덤프에서 컴파일된 불사조. 황금 불꽃을 흘린다.' } },
  { id: 'zeroth_shard', rarity: 'legendary', icon: '☀',
    name: { en: 'SHARD OF THE ZEROTH', ko: '제로스의 조각' },
    desc: { en: 'A living fragment of the first process. It measures everything you kill.', ko: '최초 프로세스의 살아 있는 조각. 네가 처치하는 모든 것을 측정한다.' } },
  // ---- ADMIN ONLY — never drops, never sold. Only the Administrator may equip. ----
  { id: 'admin_eye', rarity: 'admin', adminOnly: true, icon: '👁',
    name: { en: 'EYE OF THE OVERSEER', ko: '감시자의 눈' },
    desc: { en: 'The Administrator sees all. All sees the Administrator.', ko: '관리자는 모든 것을 본다. 모든 것이 관리자를 본다.' } },
  { id: 'admin_crown', rarity: 'admin', adminOnly: true, icon: '👑',
    name: { en: 'ROOT AUTHORITY', ko: '루트 권한' },
    desc: { en: 'A rotating golden sigil of absolute permission.', ko: '절대 권한을 상징하는 회전하는 황금 인장.' } },
];

// gacha filler (non-pet drops)
export const CAPSULE_FILLER = [
  { id: 'f_cr150', rarity: 'common', kind: 'credits', amount: 150, icon: '⬡', name: { en: '150 Coins', ko: '코인 150' } },
  { id: 'f_cr400', rarity: 'rare', kind: 'credits', amount: 400, icon: '⬡', name: { en: '400 Coins', ko: '코인 400' } },
  { id: 'f_rb2', rarity: 'rare', kind: 'rubies', amount: 2, icon: '◆', name: { en: '2 Rubies', ko: '루비 2' } },
  { id: 'f_cr1200', rarity: 'epic', kind: 'credits', amount: 1200, icon: '⬡', name: { en: '1,200 Coins', ko: '코인 1,200' } },
];

const RARITY_W = { common: 60, rare: 29, epic: 8, mythic: 2.5, legendary: 0.5 };

// one pull → { kind:'pet'|'credits'|'rubies', item, dup?, refund? }
export function rollCapsule(ownedPetIds, forceRareUp = false) {
  const pool = [];
  for (const p of PETS) {
    if (p.adminOnly) continue; // admin regalia never drops
    pool.push({ w: RARITY_W[p.rarity], kind: 'pet', item: p, rarity: p.rarity });
  }
  for (const f of CAPSULE_FILLER) pool.push({ w: RARITY_W[f.rarity] * 0.55, kind: f.kind, item: f, rarity: f.rarity });
  const filtered = forceRareUp ? pool.filter((e) => e.rarity !== 'common') : pool;
  let total = 0;
  for (const e of filtered) total += e.w;
  let r = Math.random() * total;
  let pick = filtered[filtered.length - 1];
  for (const e of filtered) { r -= e.w; if (r <= 0) { pick = e; break; } }
  if (pick.kind === 'pet' && ownedPetIds.includes(pick.item.id)) {
    const refunds = { common: 120, rare: 300, epic: 600, mythic: 1500, legendary: 4000 };
    return { kind: 'pet', item: pick.item, dup: true, refund: refunds[pick.rarity] || 120 };
  }
  return { kind: pick.kind, item: pick.item };
}

// ---- in-game companion rendering (procedural, no assets) ----
export function drawPet(ctx, pet, x, y, time, facing = 0) {
  const bob = Math.sin(time * 3.1) * 4;
  const px = x, py = y + bob;
  ctx.save();
  ctx.translate(px, py);
  const glow = (color, blur = 10) => { ctx.shadowColor = color; ctx.shadowBlur = blur; };
  switch (pet.id) {
    case 'bit': {
      glow('#00f0ff');
      ctx.fillStyle = '#00f0ff';
      ctx.save(); ctx.rotate(time * 1.4); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
      ctx.fillStyle = '#04121a';
      ctx.save(); ctx.rotate(time * 1.4); ctx.fillRect(-2, -2, 4, 4); ctx.restore();
      break;
    }
    case 'orb': {
      const squash = 1 + Math.max(0, Math.sin(time * 6)) * 0.15;
      glow('#4aff8f');
      ctx.fillStyle = '#4aff8f';
      ctx.beginPath(); ctx.ellipse(0, 0, 6 * squash, 6 / squash, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(-2, -2, 1.6, 0, TAU); ctx.fill();
      break;
    }
    case 'spark': {
      glow('#ffe94a', 14);
      ctx.fillStyle = '#ffe94a';
      ctx.save(); ctx.rotate(time * 2.2);
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2.4, -2.4); ctx.lineTo(0, -8); ctx.lineTo(-2.4, -2.4); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      break;
    }
    case 'moth': {
      glow('#c0f0ff', 8);
      ctx.fillStyle = '#c0f0ff';
      const flap = Math.sin(time * 14) * 0.7;
      ctx.save(); ctx.rotate(facing);
      ctx.beginPath(); ctx.ellipse(-3, 0, 5, 2.4 + flap, 0.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(3, 0, 5, 2.4 - flap, -0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#eafcff'; ctx.fillRect(-1, -3, 2, 6);
      ctx.restore();
      break;
    }
    case 'ghost': {
      glow('#c084fc', 12);
      ctx.fillStyle = 'rgba(192,132,252,0.9)';
      ctx.beginPath();
      ctx.arc(0, -2, 6, Math.PI, 0);
      const wob = time * 8;
      ctx.lineTo(6, 5 + Math.sin(wob) * 1.2);
      for (let i = 2; i >= -2; i--) ctx.lineTo(i * 3, 5 + Math.sin(wob + i) * 1.8 - 1.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1a0a2a';
      ctx.beginPath(); ctx.arc(-2, -2, 1.3, 0, TAU); ctx.arc(2, -2, 1.3, 0, TAU); ctx.fill();
      break;
    }
    case 'clover': {
      glow('#4aff8f', 10);
      ctx.fillStyle = '#4aff8f';
      ctx.save(); ctx.rotate(Math.sin(time * 1.7) * 0.25);
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -4.2, 3, 4, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
      break;
    }
    case 'heart': {
      const beat = 1 + Math.max(0, Math.sin(time * 5.4)) * 0.22;
      glow('#ff5e8a', 13);
      ctx.fillStyle = '#ff5e8a';
      ctx.save(); ctx.scale(beat, beat);
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.bezierCurveTo(-8, -2, -4, -8, 0, -3.5);
      ctx.bezierCurveTo(4, -8, 8, -2, 0, 5);
      ctx.fill(); ctx.restore();
      break;
    }
    case 'crown': {
      glow('#ffd75e', 14);
      ctx.fillStyle = '#ffd75e';
      ctx.save(); ctx.rotate(Math.sin(time * 1.2) * 0.15);
      ctx.beginPath();
      ctx.moveTo(-7, 4); ctx.lineTo(-7, -2); ctx.lineTo(-3.5, 1); ctx.lineTo(0, -5); ctx.lineTo(3.5, 1); ctx.lineTo(7, -2); ctx.lineTo(7, 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, -5.5, 1.4, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    case 'dragon': {
      glow('#ff7b00', 12);
      ctx.fillStyle = '#ff7b00';
      ctx.save(); ctx.rotate(facing + Math.sin(time * 2.4) * 0.2);
      // serpentine body
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const bx = -i * 2.2, by = Math.sin(time * 5 + i * 0.8) * 2.5;
        if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
      }
      ctx.lineWidth = 4; ctx.strokeStyle = '#ff7b00'; ctx.lineCap = 'round'; ctx.stroke();
      // head
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(0, 3.2); ctx.lineTo(0, -3.2); ctx.closePath(); ctx.fill();
      // spark breath
      if (Math.sin(time * 3) > 0.7) { ctx.fillStyle = '#ffe94a'; ctx.beginPath(); ctx.arc(9 + Math.random() * 3, (Math.random() - 0.5) * 3, 1.4, 0, TAU); ctx.fill(); }
      ctx.restore();
      break;
    }
    case 'phoenix': {
      glow('#ffd75e', 16);
      const flap = Math.sin(time * 9) * 0.8;
      ctx.save(); ctx.rotate(facing);
      ctx.fillStyle = '#ffd75e';
      ctx.beginPath(); ctx.ellipse(-4, 0, 6.5, 2.6 + flap, 0.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, 0, 6.5, 2.6 - flap, -0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff8c3a';
      ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-2, 3); ctx.lineTo(-2, -3); ctx.closePath(); ctx.fill();
      // ember trail
      ctx.fillStyle = 'rgba(255,140,58,0.8)';
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(-6 - i * 4, Math.sin(time * 6 + i) * 3, 1.6 - i * 0.35, 0, TAU); ctx.fill(); }
      ctx.restore();
      break;
    }
    case 'zeroth_shard': {
      glow('#ffffff', 18);
      ctx.save(); ctx.rotate(time * 0.8);
      // white core diamond with prismatic orbiters
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 0); ctx.lineTo(0, 7); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
      const cols = ['#ff3b5c', '#ffd75e', '#00f0ff'];
      for (let i = 0; i < 3; i++) {
        const a = time * 2.4 + (i * TAU) / 3;
        ctx.fillStyle = cols[i];
        ctx.beginPath(); ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0, TAU); ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'admin_eye': {
      glow('#ffd75e', 16);
      ctx.save();
      ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 5.4, 0, 0, TAU); ctx.stroke();
      // iris tracks the ship
      ctx.fillStyle = '#ffd75e';
      ctx.beginPath(); ctx.arc(Math.cos(facing) * 2.6, Math.sin(facing) * 1.4, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0a0803';
      ctx.beginPath(); ctx.arc(Math.cos(facing) * 2.6, Math.sin(facing) * 1.4, 1.1, 0, TAU); ctx.fill();
      // lashes
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -5); ctx.lineTo(i * 6.5, -8); ctx.stroke(); }
      ctx.restore();
      break;
    }
    case 'admin_crown': {
      glow('#ffd75e', 18);
      ctx.save(); ctx.rotate(time * 1.6);
      ctx.fillStyle = '#ffd75e';
      ctx.beginPath();
      ctx.moveTo(-8, 5); ctx.lineTo(-8, -2); ctx.lineTo(-4, 1.5); ctx.lineTo(0, -6); ctx.lineTo(4, 1.5); ctx.lineTo(8, -2); ctx.lineTo(8, 5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff3b5c'; ctx.beginPath(); ctx.arc(0, -6.8, 1.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#00f0ff'; ctx.beginPath(); ctx.arc(-8, -2.8, 1.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff2fd6'; ctx.beginPath(); ctx.arc(8, -2.8, 1.2, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    default: break;
  }
  ctx.restore();
}
