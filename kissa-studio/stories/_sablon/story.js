// Şablon: ../son-gorusme/story.js dosyasını örnek alın.
export const meta = { fps: 24, set: 'hastane', duration: 90, actors: {}, props: {} };
export function build(E) {
  const { T } = E; E.meta.duration = T.total + 2.4;
  // E.actor('ad').key(t, {...}); E.shot('s1', 0, 5, {...}); E.sfx(t, 'pour', {...}); E.overlay({...});
}
