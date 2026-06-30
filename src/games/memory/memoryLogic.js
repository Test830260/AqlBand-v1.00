const EMOJI_SETS = {
  easy:   ['🦁','🐯','🦊','🐺','🦅','🐉','🦋','🎯'],
  medium: ['🦁','🐯','🦊','🐺','🦅','🐉','🦋','🎯','⚡','🔥','🌟','💎'],
  hard:   ['🦁','🐯','🦊','🐺','🦅','🐉','🦋','🎯','⚡','🔥','🌟','💎','🧠','🎭','🚀','👑'],
};

export function newMemoryGame(difficulty = 'easy') {
  const emojis = EMOJI_SETS[difficulty] || EMOJI_SETS.easy;
  const pairs = [...emojis, ...emojis];
  const shuffled = pairs.sort(() => Math.random() - 0.5);
  const cards = shuffled.map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }));
  return {
    cards,
    flipped: [],
    matched: 0,
    moves: 0,
    time: 0,
    finished: false,
    difficulty,
    total: emojis.length,
  };
}

export function flipCard(game, id) {
  if (game.flipped.length >= 2) return game;
  const card = game.cards.find(c => c.id === id);
  if (!card || card.flipped || card.matched) return game;

  const cards = game.cards.map(c =>
    c.id === id ? { ...c, flipped: true } : c
  );
  const flipped = [...game.flipped, id];

  let matched = game.matched;
  let newCards = cards;
  let finished = false;

  if (flipped.length === 2) {
    const [a, b] = flipped.map(fid => cards.find(c => c.id === fid));
    if (a.emoji === b.emoji) {
      newCards = cards.map(c =>
        c.id === a.id || c.id === b.id ? { ...c, matched: true } : c
      );
      matched += 1;
      finished = matched === game.total;
    }
  }

  return {
    ...game,
    cards: newCards,
    flipped: flipped.length === 2 ? [] : flipped,
    matched,
    moves: game.moves + (flipped.length === 2 ? 1 : 0),
    finished,
  };
}

export function unflipUnmatched(game) {
  const cards = game.cards.map(c =>
    c.flipped && !c.matched ? { ...c, flipped: false } : c
  );
  return { ...game, cards, flipped: [] };
}

export function calcMemoryScore(moves, time, difficulty, total) {
  const base = difficulty === 'easy' ? 200 : difficulty === 'medium' ? 400 : 700;
  const minMoves = total;
  const movePenalty = Math.max(0, moves - minMoves) * 10;
  const timeBonus = Math.max(0, 180 - time) * 2;
  return Math.max(20, base - movePenalty + timeBonus);
}
