// Home page controller
function handleStartQuiz(event) {
  event.preventDefault();
  const nameInput = document.getElementById('player-name');
  const errorMsg = document.getElementById('name-error');
  const playerName = nameInput.value.trim();

  if (!playerName) {
    errorMsg.style.display = 'block';
    nameInput.focus();
    return;
  }

  errorMsg.style.display = 'none';
  localStorage.setItem('brain_vs_banana_player', playerName);
  localStorage.setItem('brain_vs_banana_score', '0');
  localStorage.setItem('brain_vs_banana_current_q', '0');

  // Navigate to quiz
  window.location.href = 'quiz.html';
}

// Prefill previous name if exists
document.addEventListener('DOMContentLoaded', () => {
  const existingName = localStorage.getItem('brain_vs_banana_player');
  if (existingName) {
    const nameInput = document.getElementById('player-name');
    if (nameInput) {
      nameInput.value = existingName;
    }
  }
});
