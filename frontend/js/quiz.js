let currentQuestionIndex = 0;
let currentScore = 0;
let answered = false;
let playerName = 'Player';

document.addEventListener('DOMContentLoaded', () => {
  playerName = localStorage.getItem('brain_vs_banana_player') || 'Player';
  const displayPlayerEl = document.getElementById('display-player-name');
  if (displayPlayerEl) {
    displayPlayerEl.textContent = playerName;
  }

  currentQuestionIndex = 0;
  currentScore = 0;
  loadQuestion(currentQuestionIndex);
});

function loadQuestion(index) {
  answered = false;
  const qData = QUIZ_QUESTIONS[index];
  if (!qData) {
    finishQuiz();
    return;
  }

  // Update UI Elements
  document.getElementById('q-indicator').textContent = `Question ${index + 1} of ${QUIZ_QUESTIONS.length}`;
  document.getElementById('question-text').textContent = qData.question;
  document.getElementById('visual-badge').textContent = qData.bananaVisual || '🍌';
  document.getElementById('display-score').textContent = currentScore;
  
  // Progress Bar
  const progressPercent = ((index + 1) / QUIZ_QUESTIONS.length) * 100;
  document.getElementById('progress-bar').style.width = `${progressPercent}%`;

  // Hide Feedback and Next button
  const feedbackBox = document.getElementById('feedback-box');
  feedbackBox.className = 'feedback-box';
  feedbackBox.style.display = 'none';
  feedbackBox.innerHTML = '';

  const nextContainer = document.getElementById('next-btn-container');
  nextContainer.style.display = 'none';

  // Render Options
  const optionsGrid = document.getElementById('options-grid');
  optionsGrid.innerHTML = '';

  const optionLetters = ['A', 'B', 'C', 'D'];

  qData.options.forEach((optText, optIndex) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.id = `option-${optIndex}`;
    btn.innerHTML = `<span><strong>${optionLetters[optIndex]}.</strong> ${optText}</span><span class="option-icon"></span>`;
    btn.onclick = () => handleSelectOption(optIndex);
    optionsGrid.appendChild(btn);
  });
}

function handleSelectOption(selectedIndex) {
  if (answered) return;
  answered = true;

  const qData = QUIZ_QUESTIONS[currentQuestionIndex];
  const isCorrect = (selectedIndex === qData.correctAnswer);
  const optionsGrid = document.getElementById('options-grid');
  const allButtons = optionsGrid.querySelectorAll('.option-btn');

  // Disable all buttons
  allButtons.forEach(btn => btn.disabled = true);

  // Style buttons
  allButtons.forEach((btn, idx) => {
    if (idx === qData.correctAnswer) {
      btn.classList.add('correct');
      btn.querySelector('.option-icon').textContent = '✅';
    } else if (idx === selectedIndex && !isCorrect) {
      btn.classList.add('incorrect');
      btn.querySelector('.option-icon').textContent = '❌';
    }
  });

  // Calculate score (+10 for each correct)
  if (isCorrect) {
    currentScore += 10;
    document.getElementById('display-score').textContent = currentScore;
  }

  // Show Feedback
  const feedbackBox = document.getElementById('feedback-box');
  if (isCorrect) {
    feedbackBox.className = 'feedback-box correct';
    feedbackBox.innerHTML = `<strong>🎉 Correct! +10 Points!</strong><br>${qData.explanation}`;
  } else {
    feedbackBox.className = 'feedback-box incorrect';
    feedbackBox.innerHTML = `<strong>🍌 Oops! Not quite!</strong><br>${qData.explanation}`;
  }
  feedbackBox.style.display = 'block';

  // Show Next Button
  const nextContainer = document.getElementById('next-btn-container');
  const nextBtn = document.getElementById('next-btn');
  if (currentQuestionIndex >= QUIZ_QUESTIONS.length - 1) {
    nextBtn.innerHTML = 'See Final Results 🏆';
  } else {
    nextBtn.innerHTML = 'Next Question ➡️';
  }
  nextContainer.style.display = 'block';
}

function handleNextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < QUIZ_QUESTIONS.length) {
    loadQuestion(currentQuestionIndex);
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  localStorage.setItem('brain_vs_banana_score', currentScore.toString());
  window.location.href = 'result.html';
}
