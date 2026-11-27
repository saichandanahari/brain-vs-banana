import { QuizMode } from '../types.ts';

export interface SharePayload {
  playerName: string;
  score: number;
  maxScore: number;
  mode: QuizMode;
  category: string;
  emoji: string;
  isDailyChampion?: boolean;
  editionNumber?: number;
  challengeDate?: string;
  themeTitle?: string;
  answersPattern?: boolean[];
}

export function getShareAppUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://brainvsbanana.app';
}

export function formatAnswersGrid(answersPattern?: boolean[]): string {
  if (!answersPattern || answersPattern.length === 0) return '';
  return answersPattern.map((ok) => (ok ? '🧠' : '🍌')).join('');
}

export function buildShareMessage(payload: SharePayload): {
  title: string;
  text: string;
  instagramCaption: string;
  url: string;
} {
  const url = getShareAppUrl();
  const name = payload.playerName || 'Banana Challenger';
  const grid = formatAnswersGrid(payload.answersPattern);

  if (payload.mode === 'daily') {
    const editionLabel = payload.editionNumber ? `#${payload.editionNumber}` : '';
    const champLine = payload.isDailyChampion ? '\n👑 Crowned DAILY CHAMPION!' : '';
    const gridLine = grid ? `\n${grid}` : '';

    const text = `⚡ Brain vs Banana — Daily Challenge ${editionLabel} 🍌\n${name} scored ${payload.score}/${payload.maxScore}! (${payload.category})${champLine}${gridLine}\n\nThink you can outsmart a banana today? Play here:\n${url}`;
    const instagramCaption = `⚡ Brain vs Banana — Daily Challenge ${editionLabel} 🍌\nScored ${payload.score}/${payload.maxScore} — ${payload.category}!${champLine}${gridLine}\n\nAre you smarter than a banana? 🧠 vs 🍌\n#BrainVsBanana #DailyChallenge #TriviaGame #QuizChallenge`;

    return {
      title: `Brain vs Banana Daily Challenge ${editionLabel}`,
      text,
      instagramCaption,
      url
    };
  }

  const text = `🍌 Brain vs Banana Quiz 🧠\n${name} scored ${payload.score}/${payload.maxScore} and earned "${payload.category}"!\n\nAre YOU smarter than a banana? Beat my score:\n${url}`;
  const instagramCaption = `🍌 Brain vs Banana Quiz 🧠\nI scored ${payload.score}/${payload.maxScore} — ${payload.category}!\n\nChallenge accepted? Tag a friend who would lose to a banana! 😂🍌\n#BrainVsBanana #QuizTime #BrainPower #FunQuiz`;

  return {
    title: 'Brain vs Banana Quiz',
    text,
    instagramCaption,
    url
  };
}

export function buildSocialShareLinks(payload: SharePayload): {
  whatsapp: string;
  twitter: string;
  telegram: string;
} {
  const { text, url } = buildShareMessage(payload);
  const shortText = text.replace(`\n${url}`, '');

  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shortText)}`
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a high-resolution 1080x1350 Instagram-ready cartoon share card PNG.
 */
export async function generateShareCardImage(payload: SharePayload): Promise<{
  dataUrl: string;
  blob: Blob | null;
  file: File | null;
}> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return { dataUrl: '', blob: null, file: null };
  }

  const isDaily = payload.mode === 'daily';

  // Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (isDaily) {
    bgGrad.addColorStop(0, '#4c1d95'); // deep violet
    bgGrad.addColorStop(0.5, '#7c3aed'); // vibrant purple
    bgGrad.addColorStop(1, '#f59e0b'); // golden amber
  } else {
    bgGrad.addColorStop(0, '#fef08a');
    bgGrad.addColorStop(0.5, '#fde047');
    bgGrad.addColorStop(1, '#f59e0b');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative emojis in background
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.font = '120px "Fredoka", system-ui, sans-serif';
  ctx.fillText('🍌', 60, 180);
  ctx.fillText('🧠', 880, 210);
  ctx.fillText('⭐', 80, 1240);
  ctx.fillText('🍌', 870, 1250);
  ctx.restore();

  // Main Cartoon Card
  const cardX = 80;
  const cardY = 120;
  const cardW = width - 160;
  const cardH = height - 240;

  // Hard cartoon drop shadow
  drawRoundedRect(ctx, cardX, cardY + 20, cardW, cardH, 64);
  ctx.fillStyle = isDaily ? 'rgba(30, 10, 60, 0.4)' : 'rgba(180, 83, 9, 0.35)';
  ctx.fill();

  // White card surface
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 64);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = isDaily ? '#fbbf24' : '#f59e0b';
  ctx.stroke();

  ctx.textAlign = 'center';

  // Top Mode Pill
  const pillText = isDaily
    ? `⚡ DAILY CHALLENGE ${payload.editionNumber ? `#${payload.editionNumber}` : ''}`.trim()
    : '🍌 BRAIN VS BANANA QUIZ';
  drawRoundedRect(ctx, width / 2 - 300, cardY + 60, 600, 74, 37);
  ctx.fillStyle = isDaily ? '#ede9fe' : '#fef3c7';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isDaily ? '#8b5cf6' : '#f59e0b';
  ctx.stroke();

  ctx.fillStyle = isDaily ? '#5b21b6' : '#92400e';
  ctx.font = '900 32px "Fredoka", system-ui, sans-serif';
  ctx.fillText(pillText, width / 2, cardY + 109);

  // Big Hero Emoji
  ctx.font = '136px system-ui, sans-serif';
  ctx.fillText(payload.emoji || '🍌', width / 2, cardY + 285);

  // Player Name
  ctx.fillStyle = '#78350f';
  ctx.font = '900 54px "Fredoka", system-ui, sans-serif';
  const safeName = (payload.playerName || 'Banana Challenger').slice(0, 22);
  ctx.fillText(safeName, width / 2, cardY + 372);

  // Daily Champion Ribbon (if earned!)
  let scoreCircleCenterY = cardY + 565;
  if (payload.isDailyChampion) {
    drawRoundedRect(ctx, width / 2 - 275, cardY + 398, 550, 72, 36);
    const ribbonGrad = ctx.createLinearGradient(width / 2 - 275, 0, width / 2 + 275, 0);
    ribbonGrad.addColorStop(0, '#f59e0b');
    ribbonGrad.addColorStop(0.5, '#fde047');
    ribbonGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = ribbonGrad;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#b45309';
    ctx.stroke();

    ctx.fillStyle = '#451a03';
    ctx.font = '900 34px "Fredoka", system-ui, sans-serif';
    ctx.fillText('👑 DAILY CHAMPION 👑', width / 2, cardY + 446);
    scoreCircleCenterY = cardY + 625;
  }

  // Score Circle
  const circleRadius = 128;
  ctx.beginPath();
  ctx.arc(width / 2, scoreCircleCenterY, circleRadius, 0, Math.PI * 2);
  const circleGrad = ctx.createRadialGradient(
    width / 2 - 30,
    scoreCircleCenterY - 30,
    20,
    width / 2,
    scoreCircleCenterY,
    circleRadius
  );
  circleGrad.addColorStop(0, '#fef08a');
  circleGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = circleGrad;
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#d97706';
  ctx.stroke();

  ctx.fillStyle = '#451a03';
  ctx.font = '900 96px "Fredoka", system-ui, sans-serif';
  ctx.fillText(`${payload.score}`, width / 2, scoreCircleCenterY + 24);

  ctx.fillStyle = '#92400e';
  ctx.font = '800 32px "Fredoka", system-ui, sans-serif';
  ctx.fillText(`/ ${payload.maxScore} PTS`, width / 2, scoreCircleCenterY + 68);

  // Category Badge
  const badgeY = scoreCircleCenterY + 162;
  drawRoundedRect(ctx, width / 2 - 290, badgeY, 580, 78, 39);
  ctx.fillStyle = '#fffbeb';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.font = '900 38px "Fredoka", system-ui, sans-serif';
  ctx.fillText(payload.category, width / 2, badgeY + 52);

  // Emoji Grid for Daily Challenge
  const grid = formatAnswersGrid(payload.answersPattern);
  if (grid) {
    ctx.font = '56px system-ui, sans-serif';
    ctx.fillText(Array.from(grid).join(' '), width / 2, badgeY + 150);
  } else if (payload.themeTitle) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '700 32px "Fredoka", system-ui, sans-serif';
    ctx.fillText(`Theme: ${payload.themeTitle}`, width / 2, badgeY + 138);
  }

  // Footer CTA inside card
  ctx.fillStyle = '#92400e';
  ctx.font = '800 34px "Fredoka", system-ui, sans-serif';
  ctx.fillText('Are YOU smarter than a banana? 🧠🍌', width / 2, cardY + cardH - 58);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  const file = blob
    ? new File([blob], `brain-vs-banana-${isDaily ? 'daily' : 'score'}.png`, { type: 'image/png' })
    : null;

  return { dataUrl, blob, file };
}
