document.addEventListener('DOMContentLoaded', () => {
  const playerName = localStorage.getItem('brain_vs_banana_player') || 'Banana Challenger';
  const score = parseInt(localStorage.getItem('brain_vs_banana_score') || '0', 10);

  // Display Name & Score
  const playerCongrats = document.getElementById('player-congrats');
  if (playerCongrats) {
    playerCongrats.textContent = `Great job, ${playerName}!`;
  }

  const finalScoreEl = document.getElementById('final-score-num');
  if (finalScoreEl) {
    finalScoreEl.textContent = score;
  }

  // Determine Category and Message
  let category = '';
  let emoji = '🍌';
  let message = '';

  if (score === 100) {
    category = '👑 Banana Professor';
    emoji = '👑';
    message = 'Mind-blowing genius! You have proven superior intellectual dominance over all yellow fruits in the universe! 🧠⚡🍌';
  } else if (score >= 80) {
    category = '🤣 Meme Master';
    emoji = '🤣';
    message = 'Incredible brain energy! The bananas bow down to your unmatched wit and rapid humor! 🍌✨';
  } else if (score >= 60) {
    category = '😎 Comedy Ninja';
    emoji = '😎';
    message = 'Pretty sharp! You survived the banana tricks with flying colors and solid jokes! 🍌🗡️';
  } else if (score >= 40) {
    category = '🐸 Frog Genius';
    emoji = '🐸';
    message = 'Not bad at all, though a few cheeky bananas slipped right past your guard! Ribbit! 🐸🍌';
  } else {
    category = '🥔 Potato Mode';
    emoji = '🥔';
    message = 'Oh no! The bananas totally outsmarted you this round! Time to recharge your brain batteries! 🥔🔋';
  }

  const categoryBadge = document.getElementById('category-badge');
  if (categoryBadge) {
    categoryBadge.textContent = category;
  }

  const resultMsgEl = document.getElementById('result-message');
  if (resultMsgEl) {
    resultMsgEl.textContent = message;
  }

  const bananaHero = document.getElementById('result-banana-emoji');
  if (bananaHero) {
    bananaHero.textContent = emoji;
  }

  // Save Score to Backend SQLite API
  saveScoreToBackend(playerName, score);
});

async function saveScoreToBackend(playerName, score) {
  const indicator = document.getElementById('saving-indicator');
  try {
    const response = await fetch('/api/scores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        player_name: playerName,
        score: score
      })
    });

    if (response.ok) {
      if (indicator) {
        indicator.innerHTML = '<span style="color: #16a34a;">✅ Score saved to Leaderboard!</span>';
      }
    } else {
      if (indicator) {
        indicator.innerHTML = '<span style="color: #d97706;">⚠️ Score recorded locally!</span>';
      }
    }
  } catch (err) {
    console.error('Failed to save score:', err);
    if (indicator) {
      indicator.innerHTML = '<span style="color: #d97706;">⚠️ Score recorded locally!</span>';
    }
  }
}
