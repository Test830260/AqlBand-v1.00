// Tovush va tebranish tizimi
// expo-av o'rniga oddiy Vibration ishlatamiz (Expo Go da ishlaydi)
import { Vibration } from 'react-native';

let soundEnabled = true;
let vibrationEnabled = true;

export function setSoundEnabled(val) { soundEnabled = val; }
export function setVibrationEnabled(val) { vibrationEnabled = val; }

// Tebranish patterntlari
const PATTERNS = {
  tap:      [0, 8],
  correct:  [0, 15],
  error:    [0, 30, 20, 30],
  win:      [0, 20, 10, 20, 10, 40],
  coin:     [0, 10, 5, 10],
  hint:     [0, 20],
  undo:     [0, 8],
  erase:    [0, 8],
  levelup:  [0, 30, 10, 30, 10, 60],
};

export function vibrate(type = 'tap') {
  if (!vibrationEnabled) return;
  try {
    const pattern = PATTERNS[type] || PATTERNS.tap;
    if (pattern.length > 2) {
      Vibration.vibrate(pattern);
    } else {
      Vibration.vibrate(pattern[1] || 10);
    }
  } catch {}
}

// Sound placeholder - future da expo-av bilan almashtiriladi
export function playSound(type = 'tap') {
  if (!soundEnabled) return;
  // Hozircha faqat vibration - tovush keyingi versiyada
  vibrate(type);
}
