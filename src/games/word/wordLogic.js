const WORDS = {
  uz: [
    'KITOB','QALAM','STOL','MEVA','GULOB','DARYO','TOGLAR','BAHOR',
    'YULDUZ','OSMON','SHAMOL','BULUT','NARSA','KECHA','BUGUN','ERTAGA',
    'ODAM','BOLA','QIZIL','YASHIL','SARIQ','MOVIY','OYNA','ESHIK',
    'DEVOR','POLIZ','BOGCHA','SHAHAR','QISHLOQ','MASJID',
  ],
  ru: [
    'СЛОВО','КНИГА','СТОЛ','НЕБО','ЗЕМЛЯ','ВОДА','ОГОНЬ','ВЕТЕР',
    'ЗВЕЗДА','ГОРОД','ШКОЛА','ПАРК','ДОРОГА','МОСТ','РЕКА','ГОРА',
    'СОЛНЦЕ','ЛУНА','КОШКА','СОБАКА','ПТИЦА','РЫБА','ЦВЕТОК','ЛИСТ',
    'КАМЕНЬ','ДЕРЕВО','ОБЛАКО','ЗИМА','ЛЕТО','ВЕСНА',
  ],
  en: [
    'BRAIN','SMART','LOGIC','THINK','LEARN','SOLVE','FOCUS','SHARP',
    'QUICK','SKILL','POWER','NOBLE','BRAVE','LIGHT','DREAM','SPARK',
    'CHESS','BLOCK','FLAME','STONE','RIVER','CLOUD','MUSIC','DANCE',
    'HEART','MAGIC','STORM','PEACE','GRACE','TRUST',
  ],
};

export function getRandomWord(lang = 'uz') {
  const list = WORDS[lang] || WORDS.uz;
  return list[Math.floor(Math.random() * list.length)];
}

export function newWordGame(lang = 'uz') {
  const word = getRandomWord(lang);
  return {
    word,
    guesses: [],
    currentGuess: '',
    maxGuesses: 6,
    finished: false,
    won: false,
    time: 0,
  };
}

export function checkGuess(guess, word) {
  const result = Array(word.length).fill('absent');
  const wordArr = word.split('');
  const guessArr = guess.split('');
  const used = Array(word.length).fill(false);

  // Correct positions first
  for (let i = 0; i < word.length; i++) {
    if (guessArr[i] === wordArr[i]) {
      result[i] = 'correct';
      used[i] = true;
    }
  }
  // Present but wrong position
  for (let i = 0; i < word.length; i++) {
    if (result[i] === 'correct') continue;
    for (let j = 0; j < word.length; j++) {
      if (!used[j] && guessArr[i] === wordArr[j]) {
        result[i] = 'present';
        used[j] = true;
        break;
      }
    }
  }
  return result;
}

export const LETTER_STATE_COLORS = {
  correct: '#4ade80',
  present: '#fbbf24',
  absent:  '#2a2a3a',
  unused:  '#1e1e2a',
};

export function calcWordScore(guesses, time, won) {
  if (!won) return 0;
  const base = 300;
  const guessPenalty = (guesses - 1) * 40;
  const timeBonus = Math.max(0, 120 - time) * 2;
  return Math.max(20, base - guessPenalty + timeBonus);
}

// Keyboard layout
export const KEYBOARD_ROWS = {
  uz: [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['ENTER','Z','X','C','V','B','N','M','⌫'],
  ],
  ru: [
    ['Й','Ц','У','К','Е','Н','Г','Ш','Щ','З'],
    ['Ф','Ы','В','А','П','Р','О','Л','Д'],
    ['ENTER','Э','Я','Ч','С','М','И','Т','⌫'],
  ],
  en: [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['ENTER','Z','X','C','V','B','N','M','⌫'],
  ],
};
