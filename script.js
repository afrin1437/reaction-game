// State
let state = 'idle'; // idle | waiting | ready | result | toosoon
let timeout = null;
let startTime = 0;
let attempts = [];

const defaultConfig = {
  game_title: 'Reaction Speed Test',
  wait_message: 'Wait for green...',
  background_color: '#0a0a0f',
  surface_color: '#16161f',
  text_color: '#e2e8f0',
  primary_action_color: '#22c55e',
  secondary_action_color: '#64748b',
  font_family: 'Outfit',
  font_size: 16
};

function applyConfig(config) {
  const c = { ...defaultConfig, ...config };
  const font = c.font_family || defaultConfig.font_family;
  const baseSize = c.font_size || defaultConfig.font_size;

  document.body.style.background = c.background_color;
  document.getElementById('gameTitle').textContent = c.game_title;
  document.getElementById('gameTitle').style.color = c.text_color;
  document.getElementById('gameTitle').style.fontFamily = `${font}, sans-serif`;
  document.getElementById('gameTitle').style.fontSize = `${baseSize * 2.8}px`;
  document.getElementById('gameSubtitle').style.color = c.secondary_action_color;

  const zone = document.getElementById('gameZone');
  if (state === 'idle' || state === 'waiting') {
    zone.style.background = c.surface_color;
    zone.style.borderColor = '#1e1e2e';
  }
  if (state === 'idle') {
    document.getElementById('gameMessage').textContent = c.wait_message;
  }
}

// Removed SDK init for static version

function getRandomPosition() {
  const boxSize = 220;
  const padding = 20;
  const maxX = Math.max(window.innerWidth - boxSize - padding, boxSize);
  const maxY = Math.max(window.innerHeight - boxSize - padding, boxSize);
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  const avoidRadius = 150; // Avoid within 150px of center
  let x, y;
  do {
    x = padding + Math.random() * (maxX - 2 * padding);
    y = padding + Math.random() * (maxY - 2 * padding);
  } while (Math.abs(x + boxSize / 2 - centerX) < avoidRadius && Math.abs(y + boxSize / 2 - centerY) < avoidRadius);
  return { x: Math.round(x), y: Math.round(y) };
}

function startGame() {
  if (state === 'waiting' || state === 'ready') return;
  state = 'waiting';
  const zone = document.getElementById('gameZone');
  const msg = document.getElementById('gameMessage');
  const icon = document.getElementById('iconArea');

  // Hide box initially
  zone.style.opacity = '0';
  zone.style.pointerEvents = 'none';

  document.getElementById('resultArea').classList.add('hidden');
  document.getElementById('playAgainBtn').classList.add('hidden');

  const delay = 1500 + Math.random() * 3500;
  timeout = setTimeout(() => {
    state = 'ready';
    startTime = performance.now();

    // Position and show the box
    const pos = getRandomPosition();
    zone.style.left = pos.x + 'px';
    zone.style.top = pos.y + 'px';

    zone.style.background = 'linear-gradient(135deg, #166534, #15803d)';
    zone.style.borderColor = '#22c55e';
    zone.classList.remove('shake');
    zone.classList.add('glow-green');
    msg.textContent = 'CLICK NOW!';
    msg.style.color = '#ffffff';
    icon.innerHTML = '<i data-lucide="zap" style="width:40px;height:40px;color:#fbbf24;"></i>';
    lucide.createIcons();

    // Fade in box
    zone.style.opacity = '1';
    zone.style.pointerEvents = 'auto';
  }, delay);
}

function handleClick() {
  if (state === 'idle') {
    return;
  }
  if (state === 'waiting') {
    clearTimeout(timeout);
    state = 'toosoon';
    const zone = document.getElementById('gameZone');
    const msg = document.getElementById('gameMessage');
    const icon = document.getElementById('iconArea');
    zone.style.background = '#2a1215';
    zone.style.borderColor = '#ef4444';
    zone.classList.remove('glow-green');
    zone.classList.add('shake');
    msg.textContent = 'Too soon! 😬';
    msg.style.color = '#ef4444';
    icon.innerHTML = '<i data-lucide="x-circle" style="width:36px;height:36px;color:#ef4444;"></i>';
    lucide.createIcons();
    document.getElementById('playAgainBtn').classList.remove('hidden');
    return;
  }
  if (state === 'ready') {
    const elapsed = (performance.now() - startTime) / 1000;
    state = 'result';
    showResult(elapsed);
  }
}

function showResult(time) {
  const zone = document.getElementById('gameZone');
  zone.classList.remove('glow-green');
  zone.style.background = '#16161f';
  zone.style.borderColor = '#1e1e2e';

  const msg = document.getElementById('gameMessage');
  const icon = document.getElementById('iconArea');
  msg.textContent = 'Nice click!';
  msg.style.color = '#4ade80';
  icon.innerHTML = '<i data-lucide="check-circle" style="width:36px;height:36px;color:#4ade80;"></i>';
  lucide.createIcons();

  // Hide the box after 1.5 seconds, then show results
  setTimeout(() => {
    zone.style.opacity = '0';
    zone.style.pointerEvents = 'none';

    // History
    attempts.unshift(time);
    if (attempts.length > 8) attempts.pop();
    renderHistory();

    const resultArea = document.getElementById('resultArea');
    resultArea.classList.remove('hidden');
    resultArea.querySelector('div').className = 'pop-in';

    document.getElementById('reactionTime').textContent = time.toFixed(3);

    let feedback, feedColor;
    if (time < 0.2) { feedback = 'Insane speed ⚡'; feedColor = '#fbbf24'; }
    else if (time < 0.3) { feedback = 'Pretty fast 🔥'; feedColor = '#f97316'; }
    else if (time < 0.5) { feedback = 'Not bad 👍'; feedColor = '#4ade80'; }
    else { feedback = 'You can do better 😅'; feedColor = '#94a3b8'; }

    document.getElementById('feedbackMsg').textContent = feedback;
    document.getElementById('feedbackMsg').style.color = feedColor;

    // Speed bar (0.1s = 100%, 1s = 10%)
    const pct = Math.max(5, Math.min(100, (1 - (time - 0.1) / 0.9) * 100));
    setTimeout(() => { document.getElementById('speedBar').style.width = pct + '%'; }, 50);

    document.getElementById('playAgainBtn').classList.remove('hidden');
  }, 1500);
}

function renderHistory() {
  const section = document.getElementById('historySection');
  const list = document.getElementById('historyList');
  const highScoreSection = document.getElementById('highScoreSection');
  section.classList.remove('hidden');
  highScoreSection.classList.remove('hidden');
  list.innerHTML = '';

  // Display high score
  if (attempts.length > 0) {
    const bestTime = Math.min(...attempts);
    document.getElementById('highScore').textContent = bestTime.toFixed(3) + 's';
  }

  attempts.forEach((t, i) => {
    const chip = document.createElement('span');
    chip.className = 'attempts-item inline-block px-3 py-1 rounded-full text-xs font-bold';
    chip.style.cssText = `background:#1e1e2e;color:${t < 0.2 ? '#fbbf24' : t < 0.3 ? '#f97316' : t < 0.5 ? '#4ade80' : '#94a3b8'};font-family:'Space Mono',monospace;animation-delay:${i * 60}ms;`;
    chip.textContent = t.toFixed(3) + 's';
    list.appendChild(chip);
  });
}

function resetGame() {
  state = 'idle';
  document.getElementById('speedBar').style.width = '0%';
  document.getElementById('resultArea').classList.add('hidden');
  document.getElementById('playAgainBtn').classList.add('hidden');
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('highScoreSection').classList.add('hidden');
  
  const zone = document.getElementById('gameZone');
  zone.style.opacity = '1';
  zone.style.pointerEvents = 'auto';
  zone.style.background = '#16161f';
  zone.style.borderColor = '#1e1e2e';
  zone.classList.remove('glow-green', 'shake');
  zone.style.left = 'auto';
  zone.style.top = 'auto';
  
  const config = defaultConfig;
  document.getElementById('gameMessage').textContent = config.wait_message || defaultConfig.wait_message;
  document.getElementById('gameMessage').style.color = '#94a3b8';
  document.getElementById('iconArea').innerHTML = '<i data-lucide="zap" style="width:32px;height:32px;color:#64748b;"></i>';
  lucide.createIcons();
  
  startGame();
}

// Permission handler
document.getElementById('startBtn').addEventListener('click', () => {
  document.getElementById('permissionScreen').classList.add('hidden');
  document.getElementById('gameZone').classList.remove('hidden');
  startGame();
});

// Init
lucide.createIcons();
