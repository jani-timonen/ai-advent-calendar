function createHighScores(list) {
  const storageKey = 'santa-game.high-scores';
  const highScoreLimit = 5;
  let savedHighScores = loadHighScores() ?? [];
  let unsavedScores = [];

  function rankHighScores(scores) {
    return scores
      .filter((value) => Number.isSafeInteger(value) && value > 0)
      .sort((a, b) => b - a)
      .slice(0, highScoreLimit);
  }

  function loadHighScores() {
    try {
      const savedScores = JSON.parse(window.localStorage.getItem(storageKey));
      return Array.isArray(savedScores) ? rankHighScores(savedScores) : [];
    } catch (error) {
      // Invalid data can be replaced; inaccessible storage cannot be refreshed.
      return error instanceof SyntaxError ? [] : null;
    }
  }

  function renderHighScores(highScores) {
    const items = highScores.map((value) => {
      const item = document.createElement('li');
      item.textContent = String(value);
      return item;
    });
    list.replaceChildren(...items);
  }

  function record(score) {
    if (score === 0) return;

    const freshHighScores = loadHighScores();
    savedHighScores = freshHighScores ?? savedHighScores;
    unsavedScores = rankHighScores([...unsavedScores, score]);
    const highScores = rankHighScores([...savedHighScores, ...unsavedScores]);
    if (freshHighScores !== null) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(highScores));
        savedHighScores = highScores;
        unsavedScores = [];
      } catch {
        // Keep unsaved scores on this page so the next save can retry them.
      }
    }
    renderHighScores(highScores);
  }

  renderHighScores(savedHighScores);
  return { record };
}
