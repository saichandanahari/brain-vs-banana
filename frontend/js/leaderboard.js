document.addEventListener('DOMContentLoaded', () => {
  fetchLeaderboard();
});

async function fetchLeaderboard() {
  const loadingEl = document.getElementById('loading-leaderboard');
  const emptyEl = document.getElementById('empty-state');
  const tableEl = document.getElementById('leaderboard-table');
  const tbodyEl = document.getElementById('leaderboard-body');

  try {
    const response = await fetch('/api/scores');
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const scores = await response.json();
    loadingEl.style.display = 'none';

    if (!scores || scores.length === 0) {
      emptyEl.style.display = 'block';
      tableEl.style.display = 'none';
      return;
    }

    emptyEl.style.display = 'none';
    tableEl.style.display = 'table';
    tbodyEl.innerHTML = '';

    scores.forEach((item, index) => {
      const row = document.createElement('tr');
      row.className = 'leaderboard-row';

      let rankDisplay = `${index + 1}.`;
      if (index === 0) {
        row.classList.add('rank-gold');
        rankDisplay = `🥇 1.`;
      } else if (index === 1) {
        row.classList.add('rank-silver');
        rankDisplay = `🥈 2.`;
      } else if (index === 2) {
        row.classList.add('rank-bronze');
        rankDisplay = `🥉 3.`;
      } else {
        rankDisplay = `${index + 1}.`;
      }

      // Format date if needed
      const safeName = escapeHtml(item.player_name || 'Anonymous');
      const safeScore = item.score !== undefined ? item.score : 0;

      row.innerHTML = `
        <td>${rankDisplay}</td>
        <td>${safeName}</td>
        <td>${safeScore} pts</td>
      `;

      tbodyEl.appendChild(row);
    });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    loadingEl.style.display = 'none';
    emptyEl.innerHTML = '😂 No scores yet. Be the first!';
    emptyEl.style.display = 'block';
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
