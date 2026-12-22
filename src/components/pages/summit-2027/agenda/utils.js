import alanMaguire from './images/alan-maguire.webp';
import enzoVenturi from './images/enzo-venturi.webp';
import gabrielParmer from './images/gabriel-parmer.webp';
import garyBecigneul from './images/gary-becigneul.webp';
import kaanYagci from './images/kaan-yagci.webp';
import krunalJain from './images/krunal-jain.webp';
import maximSkokov from './images/maxim-skokov.webp';
import tuDoAnh from './images/tu-do-anh.webp';
import weiTingChiang from './images/wei-ting-chiang.webp';
import yunhengLiu from './images/yunheng-liu.webp';

export const photos = {
  'alan-maguire': alanMaguire,
  'enzo-venturi': enzoVenturi,
  'gabriel-parmer': gabrielParmer,
  'gary-becigneul': garyBecigneul,
  'kaan-yagci': kaanYagci,
  'krunal-jain': krunalJain,
  'maxim-skokov': maximSkokov,
  'tu-do-anh': tuDoAnh,
  'wei-ting-chiang': weiTingChiang,
  'yunheng-liu': yunhengLiu,
};

export const EVENT_TIME_ZONE = 'America/Los_Angeles';

export const typeLabels = {
  keynote: 'Keynote',
  session: 'Session',
  lightning: 'Lightning talk',
};

export const formatTime = (date, timeZone, withZone = false) =>
  new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
    ...(withZone && { timeZoneName: 'short' }),
  }).format(new Date(date));
