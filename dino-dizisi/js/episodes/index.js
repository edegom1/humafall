// Bölüm kaydı. Yeni bölüm eklemek için: episodes/ep2.js oluşturun, buraya import edip listeye ekleyin.
import ep1 from './ep1.js';
import ep2 from './ep2.js';
export const episodes = [ep1, ep2];
export const byId = (id) => episodes.find((e) => e.id === id) || episodes[0];
