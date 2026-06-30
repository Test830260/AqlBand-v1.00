import { Vibration } from 'react-native';

export const selectionAsync = () => { try { Vibration.vibrate(10); } catch {} };
export const impactAsync = () => { try { Vibration.vibrate(20); } catch {} };
export const notificationAsync = (type) => {
  try {
    if (type === 'error') Vibration.vibrate([0,30,20,30]);
    else Vibration.vibrate(25);
  } catch {}
};
export const ImpactFeedbackStyle = { Light:'light', Medium:'medium', Heavy:'heavy' };
export const NotificationFeedbackType = { Success:'success', Warning:'warning', Error:'error' };
