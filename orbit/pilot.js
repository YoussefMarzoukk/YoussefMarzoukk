// One character per pixel. The dark visor lets the ears read against bright stars.
const colors = {
  k: '#080f25',
  b: '#242840',
  s: '#49506b',
  m: '#818ba3',
  g: '#b7c5df',
  w: '#fff8e9',
  h: '#ffffff',
  y: '#ffdc8c',
  a: '#ff973d',
  r: '#bf5230',
  p: '#efa7a1',
  c: '#78efff',
  v: '#3c8abc',
  l: '#6bfca3',
};

const husky = [
  '.....kk..........kk.....',
  '....kyskk......kksbk....',
  '....kyssk......kssbk....',
  '...kywpsskkkkkksspsbk...',
  '...kywppssssssssppwbk...',
  '...kympsssssssssspwbk...',
  '...kyssssssssssssssbk...',
  '..kyssssssssssssssssbk..',
  '..kyswwwssssswwwssssbk..',
  '..ksswwwssssswwwssssbk..',
  '..kskkkkssssskkkksssbk..',
  '..kskhhksswsskhhksssbk..',
  '.kywkhkkwwwwwkhkkwsssbk.',
  '.kywkkkwwwwwwwkkkwwssbk.',
  '.kywwwwwkkkkkwwwwwwwsbk.',
  '.kywwwwwkmkkkwwwwwwwmbk.',
  '..kywwwwwkkkwwwwwwwgbk..',
  '...kwwwkwwkwwkwwwwgbk...',
  '....kgwwkkkkkwwwwgbk....',
  '.....kggwpppwwwggbk.....',
  '......kmgwwwwwggbk......',
  '.......kkmmggmmkk.......',
];

const suit = [
  '..kkkkkkkkkkkkkkkkkk..',
  '.kywwwwwwwwgggggggmmk.',
  'kywskbbbbbbbbbbbbsmmmk',
  'kywkaywwwwwwwwgrakgmsk',
  'kwgkaakkkkkkkkaarkkgsk',
  'kgwkkakbllllbkarkkggsk',
  'kmgwkrkbsssvbkrkwggmsk',
  '.kmwggkkkkkkkggwwgmsk.',
  '..ksmggwwwwwwgggmmsk..',
  '..kkkkbkkkkkkkkbkkkk..',
  '..kwggmkggggggkmggmk..',
  '..kywwggskkkksggwwgk..',
  '.kywwwggmk..kmggwwwgk.',
  '.kgggggmsk..ksmggggmk.',
  '.ksbbbbbbk..kbbbbbssk.',
  '..kkkkkkk....kkkkkkk..',
];

const paw = [
  '..kkkkk...',
  '.kywwggk..',
  'kywwgwwgk.',
  'kwwgwwggk.',
  'kwggwggmk.',
  '.kmgmmmk..',
  '..ksssbk..',
  '..kaarak..',
  '..kwwgmk..',
  '..kwggsk..',
  '...kggsk..',
  '....kkk...',
];

export function drawPilot(canvas, wave = false) {
  const size = 48;
  canvas.width = canvas.height = size * 3;
  const ctx = canvas.getContext('2d');
  ctx.scale(3, 3);
  function block(x, y, color, w = 1, h = 1) {
    ctx.fillStyle = colors[color] || color;
    ctx.fillRect(x, y, w, h);
  }
  function stamp(rows, x, y, flip = false) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '.') block(x + i, y + (flip ? rows.length - j - 1 : j), row[i]);
      }
    });
  }

  // Air pack, boots and sleeves sit behind the helmet's lower rim.
  block(14, 27, 'k', 23, 13);
  block(32, 28, 'm', 4, 11);
  block(34, 31, 'l', 1, 3);
  stamp(paw, 5, 29, true);
  if (wave) {
    stamp(paw, 38, 20);
    stamp(['....kkkkkk', '...kgwwwmk', '..kgwwggsk', '.kgwggmsk.', 'kggmskkk..', 'kkk......'], 31, 30);
  } else {
    stamp(paw, 31, 29, true);
  }
  stamp(suit, 11, 31);

  for (let y = 1; y <= 33; y++) {
    for (let x = 6; x <= 38; x++) {
      const d = Math.hypot(x - 22, y - 17);
      if (d > 16.4) continue;
      const lit = x + y < 30;
      let color = '#14254c';
      if (d > 15.5) color = lit ? 'y' : 'b';
      else if (d > 14.4) color = lit ? 'h' : 'g';
      else if (d > 13.5) color = lit ? 'v' : 's';
      else if (d > 11.9) color = '#204279';
      else if (y < 12) color = '#0c1736';
      block(x, y, color);
    }
  }
  stamp(husky, 10, 8);
  stamp(['..cc', '.ch.', 'ch..', 'c...'], 10, 7);
  stamp(['.v', '.c', 'cv', 'v.'], 33, 20);
  stamp(
    ['..kkkkkkkkkkkkkkk..', '.kywwwwwwwwwwgggmk.', 'kggmmmsklllkssmmmsk', '.kkkkkkkkkkkkkkkkk.'],
    13,
    29,
  );
  const x = wave ? 33 : 11;
  const y = wave ? 7 : 6;
  block(x - 2, y, 'w', 5, 1);
  block(x, y - 2, 'h', 1, 5);
}
