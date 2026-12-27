type Facing = 'left' | 'right' | 'up' | 'down';
const colors: Record<string, string> = {
  o: '#39284f',
  w: '#fff9eb',
  s: '#e5d3e3',
  p: '#efafca',
  v: '#8050dd',
  l: '#bca5d1',
  b: '#bd8759',
  a: '#8e5e46',
};
const rows = [
  '........................',
  '......oo....oo..........',
  '.....owwo..owwo.........',
  '.....owpo..owpo.........',
  '.....owpo..owpo.........',
  '.....owwo..owwo.........',
  '.....owwo..owwo.........',
  '......owooooow..........',
  '....ooowwwwwwooo........',
  '...owwwwwwwwwwwo........',
  '...owwwowwwwowwo........',
  '...owwwwwwwwwwwo........',
  '....owwwwpwwwwo.........',
  '.....olvvvvvloo.........',
  '....obovvvvowwo.........',
  '...obbowwwwowwo.........',
  '...obbowwwwswo..........',
  '....ooowwwswo...........',
  '......oswswo............',
  '......owoswo............',
  '.....oowooowoo..........',
  '.....oooo.oooo..........',
];

export function drawRabbit(canvas: HTMLCanvasElement, facing: Facing = 'down', step = 0) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 24, 24);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (colors[ch]) {
        ctx.fillStyle = colors[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    })
  );
  canvas.style.transform = facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)';
  if (facing === 'up') {
    ctx.fillStyle = colors.w;
    ctx.fillRect(7, 10, 10, 3);
    ctx.fillStyle = colors.s;
    ctx.fillRect(9, 12, 7, 1);
    ctx.fillStyle = colors.v;
    ctx.fillRect(7, 14, 10, 2);
    ctx.fillStyle = colors.b;
    ctx.fillRect(8, 16, 5, 3);
    ctx.fillStyle = colors.a;
    ctx.fillRect(8, 16, 1, 4);
  } else if (facing === 'left' || facing === 'right') {
    ctx.fillStyle = colors.w;
    ctx.fillRect(7, 10, 11, 1);
    ctx.fillStyle = colors.o;
    ctx.fillRect(14, 10, 1, 1);
    ctx.fillStyle = colors.p;
    ctx.fillRect(17, 11, 1, 1);
  }
  if (step) {
    ctx.clearRect(4, 20, 17, 4);
    ctx.fillStyle = colors.o;
    ctx.fillRect(6, 20 + (step === 1 ? 1 : 0), 5, 2);
    ctx.fillRect(13, 20 + (step === 2 ? 1 : 0), 5, 2);
    ctx.fillStyle = colors.w;
    ctx.fillRect(7, 20 + (step === 1 ? 1 : 0), 3, 1);
    ctx.fillRect(14, 20 + (step === 2 ? 1 : 0), 3, 1);
  }
}
