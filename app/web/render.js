/* Desenha a projeção: fundos animados (os mesmos do LetraMotion), letra animada, mídia, aviso e sorteio.
   A mesma função serve a janela do projetor, as prévias do operador e as telas pela rede. */
(function () {
  'use strict';
  var W = 1920, H = 1080;
  var PAL = {
    midnight: ['radial-gradient(ellipse at 50% 45%, #252344 0%, #17182a 44%, #101116 100%)', 'rgba(116,91,255,.15)', 'rgba(52,133,200,.12)'],
    aurora: ['linear-gradient(145deg,#061624,#10284a 48%,#170e36)', 'rgba(49,235,200,.24)', 'rgba(147,75,255,.23)'],
    ocean: ['linear-gradient(155deg,#03111f,#06466a 55%,#07152e)', 'rgba(21,187,217,.3)', 'rgba(29,106,255,.24)'],
    ember: ['linear-gradient(145deg,#160e16,#422018 53%,#120d15)', 'rgba(255,104,37,.25)', 'rgba(239,42,83,.2)'],
    starlight: ['radial-gradient(ellipse at 50% 40%,#202039,#0a0b18 72%)', 'rgba(159,178,255,.25)', 'rgba(113,95,222,.22)'],
    lavender: ['linear-gradient(135deg,#231c41,#352758 52%,#111323)', 'rgba(197,131,255,.25)', 'rgba(93,158,255,.2)'],
    sunrise: ['linear-gradient(155deg,#28162a,#613246 48%,#f0a764)', 'rgba(255,190,97,.3)', 'rgba(231,88,117,.24)'],
    prism: ['linear-gradient(135deg,#102738,#45316c 36%,#963e78 67%,#da854f)', 'rgba(120,212,255,.27)', 'rgba(238,91,199,.28)'],
    forest: ['linear-gradient(150deg,#061c1a,#123c34 50%,#142b27)', 'rgba(82,210,159,.22)', 'rgba(178,205,106,.18)'],
    gold: ['radial-gradient(ellipse at 50% 46%,#493719,#231d16 55%,#100f11)', 'rgba(255,195,84,.26)', 'rgba(244,131,46,.19)'],
    nebula: ['linear-gradient(145deg,#170e2a,#2b1d5a 52%,#081e36)', 'rgba(150,105,255,.3)', 'rgba(41,173,221,.22)'],
    rain: ['linear-gradient(155deg,#06111c,#10253a 48%,#13152e)', 'rgba(96,184,255,.22)', 'rgba(88,112,255,.23)'],
  };
  var BACKGROUNDS = [['midnight', 'Noite'], ['aurora', 'Aurora'], ['ocean', 'Oceano'], ['ember', 'Brasa'], ['starlight', 'Estrelas'], ['lavender', 'Lavanda'], ['sunrise', 'Amanhecer'], ['prism', 'Prisma'], ['forest', 'Floresta'], ['gold', 'Dourado'], ['nebula', 'Nebulosa'], ['rain', 'Chuva de luz']];
  var ANIMS = null; // montada a partir de ENTRY
  var HLS = [['color', 'Só a cor'], ['pop', 'Salta'], ['glow', 'Brilho pulsando'], ['float', 'Flutua'], ['shine', 'Reflexo passando'], ['under', 'Sublinhado que se desenha'], ['marker', 'Marca-texto'], ['shake', 'Treme']];
  function bare(w) { return String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  var FONTS = ['Montserrat', 'Poppins', 'Inter', 'DM Sans', 'Nunito Sans', 'Raleway', 'Oswald', 'Bebas Neue', 'Barlow Condensed', 'Archivo Black', 'Lora', 'Playfair Display', 'Merriweather', 'Roboto Slab', 'Cinzel', 'Dancing Script', 'Anton', 'League Gothic', 'Abril Fatface', 'DM Serif Display', 'Righteous', 'Pirata One', 'Kaushan Script', 'Great Vibes', 'Allura', 'Yellowtail', 'Permanent Marker', 'Caveat Brush', 'Tenor Sans', 'Marcellus', 'Josefin Sans', 'Urbanist', 'Italiana', 'Antonio', 'Big Shoulders', 'Gloock', 'Krona One', 'Unbounded', 'Syne', 'Dela Gothic One', 'Playfair Itálica', 'DM Serif Itálica', 'Instrument Itálica', 'Mr Dafoe', 'Yesteryear'];

  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function css(e, o) { for (var k in o) e.style[k] = o[k]; return e; }

  /* ---------- animação da letra (receitas do LetraMotion) ----------
     Cada efeito diz de onde a letra parte (`from`), em que pedaço se aplica, em que ordem e com que curva. Distâncias em `em`. */
  function rx(id, label, group, unit, curve, from, extra) { var r = { id: id, label: label, group: group, unit: unit, curve: curve, from: from, stagger: unit === 'block' ? 0 : 0.6, time: { block: 0.95, line: 1.1, word: 1.25, letter: 1.4 }[unit] }; for (var k in extra || {}) r[k] = extra[k]; return r; }
  var ENTRY = [
    rx('none', 'Sem animação', 'Suaves', 'block', 'linear', {}),
    rx('fade', 'Suave', 'Suaves', 'block', 'smooth', { opacity: 0 }, { time: 0.6 }),
    rx('fadeup', 'Aparece subindo', 'Suaves', 'block', 'smooth', { opacity: 0, y: 1.1 }),
    rx('rise', 'Sobe por linha', 'Suaves', 'line', 'smooth', { opacity: 0, y: 0.6 }, { stagger: 0.35 }),
    rx('words', 'Palavra por palavra', 'Suaves', 'word', 'smooth', { opacity: 0, y: 0.35 }, { stagger: 0.7 }),
    rx('zoom', 'Aproxima', 'Suaves', 'block', 'smooth', { opacity: 0, scale: 0.6 }),
    rx('left', 'Vem da esquerda', 'Suaves', 'block', 'smooth', { opacity: 0, x: -5.6 }),
    rx('wave', 'Palavras em onda', 'Suaves', 'word', 'smooth', { opacity: 0, y: 0.25 }, { stagger: 0.7, wave: true }),
    rx('mask', 'Surge de trás da linha', 'Máscara', 'line', 'firm', { wipe: 1, reveal: 'rise' }, { stagger: 0.4 }),
    rx('sweep', 'Cortina lateral', 'Máscara', 'block', 'smooth', { wipe: 1 }, { time: 1.2 }),
    rx('curtain', 'Cortina do centro', 'Máscara', 'block', 'smooth', { wipe: 1, reveal: 'center' }, { time: 1.1 }),
    rx('blinds', 'Persiana', 'Máscara', 'block', 'smooth', { wipe: 1, reveal: 'blinds' }, { time: 1.2 }),
    rx('brush', 'Pincelada', 'Máscara', 'line', 'smooth', { wipe: 1, reveal: 'brush' }, { stagger: 0.4, time: 1.5 }),
    rx('blur', 'Palavras em foco', 'Luz', 'word', 'smooth', { opacity: 0, blur: 0.45, scale: 1.3 }),
    rx('focus', 'Frase entra em foco', 'Luz', 'block', 'smooth', { opacity: 0, blur: 0.24 }),
    rx('beam', 'Feixe de luz', 'Luz', 'block', 'smooth', { wipe: 1 }, { fx: 'beam', time: 1.5 }),
    rx('backlight', 'Luz atrás da letra', 'Luz', 'block', 'smooth', { opacity: 0, scale: 0.94, blur: 0.08 }, { fx: 'backlight', time: 1.5 }),
    rx('dust', 'Poeira dourada', 'Luz', 'letter', 'smooth', { opacity: 0, blur: 0.2, y: -0.12 }, { fx: 'dust', stagger: 0.7, time: 1.9 }),
    rx('letters', 'Cascata de letras', 'Letras', 'letter', 'back', { opacity: 0, y: -1.1, rotate: 14 }, { stagger: 0.7 }),
    rx('lettersup', 'Letra por letra', 'Letras', 'letter', 'smooth', { opacity: 0, y: 0.3 }, { stagger: 0.75 }),
    rx('track', 'Letras que se juntam', 'Letras', 'letter', 'smooth', { opacity: 0, spread: 0.3 }, { stagger: 0, time: 1.1 }),
    rx('center', 'Do centro para fora', 'Letras', 'letter', 'back', { opacity: 0, scale: 0.2 }, { order: 'center' }),
    rx('random', 'Letras sorteadas', 'Letras', 'letter', 'smooth', { opacity: 0, blur: 0.12 }, { order: 'random', stagger: 0.75 }),
    rx('spin', 'Giro 3D', 'Letras', 'letter', 'smooth', { opacity: 0, rotateY: 115 }),
    rx('scatter', 'Letras que se reúnem', 'Letras', 'letter', 'firm', { opacity: 0, scatter: 3 }, { stagger: 0.3 }),
    rx('type', 'Máquina de escrever', 'Letras', 'letter', 'step', { opacity: 0 }, { stagger: 1 }),
    rx('pop', 'Impacto', 'Impacto', 'block', 'back', { opacity: 0, scale: 1.7, rotate: -7 }, { time: 0.7 }),
    rx('whip', 'Chicote com zoom', 'Impacto', 'block', 'back', { opacity: 0, x: -8, scale: 1.45 }, { time: 0.8 }),
    rx('drop', 'Cai e assenta', 'Impacto', 'block', 'back', { opacity: 0, y: -5.5, rotate: 5 }, { time: 0.8 }),
    rx('flip', 'Vira', 'Impacto', 'block', 'smooth', { opacity: 0, rotateX: 82, scale: 0.86 }),
    rx('orbit', 'Gira e chega', 'Impacto', 'block', 'smooth', { opacity: 0, rotate: -18, scale: 0.68, y: 1.3 }),
    rx('slam', 'Pancada por palavra', 'Impacto', 'word', 'firm', { opacity: 0, scale: 2.6, blur: 0.12 }, { stagger: 0.55, time: 1.3 }),
    rx('skew', 'Entra inclinada', 'Impacto', 'word', 'firm', { opacity: 0, x: -2.6, skew: 28 }, { stagger: 0.4, time: 1.1 }),
    rx('gather', 'Poeira que vira letra', 'Cinema', 'letter', 'smooth', { opacity: 0, bright: 1.6, blur: 0.05 }, { fx: 'gather', stagger: 0.62, time: 2.6 }),
    rx('sopro', 'Sopro', 'Cinema', 'letter', 'smooth', { opacity: 0, x: 0.45, y: -0.12, blur: 0.3, rotate: 5 }, { stagger: 0.6, time: 2.1 }),
    rx('ripple', 'Sai da água', 'Cinema', 'block', 'smooth', { opacity: 0, blur: 0.06 }, { fx: 'ripple', time: 1.9 }),
    rx('flare', 'Clarão', 'Cinema', 'block', 'smooth', { opacity: 0, bright: 5, blur: 0.14, scale: 1.05 }, { fx: 'flare', time: 1.6 }),
    rx('ignite', 'Acende', 'Cinema', 'letter', 'linear', {}, { flick: true, order: 'random', stagger: 0.6, time: 1.5 }),
    rx('grow', 'Cresce do chão', 'Cinema', 'letter', 'firm', { opacity: 0, scaleY: 0 }, { stagger: 0.45, time: 1.5, low: true }),
    rx('cutup', 'Letras que sobem do corte', 'Cinema', 'letter', 'firm', { wipe: 1, reveal: 'rise' }, { stagger: 0.55, time: 1.4 }),
    rx('karaoke', 'Acende acompanhando', 'Cinema', 'word', 'smooth', { opacity: 0.22 }, { stagger: 0.85, time: 3.2 }),
    rx('draw', 'Traço que escreve', 'Desenho', 'letter', 'linear', {}, { ink: 'draw', stagger: 0.5, time: 2.2 }),
    rx('outline', 'Contorno que se enche', 'Desenho', 'word', 'smooth', {}, { ink: 'fill', stagger: 0.5, time: 1.9 })
  ];
  var EXIT = [
    rx('', 'Some suave', '', 'block', 'smooth', { opacity: 0 }),
    rx('shrink', 'Encolhe', '', 'block', 'smooth', { opacity: 0, scale: 0.82 }),
    rx('down', 'Desce', '', 'block', 'smooth', { opacity: 0, y: 1.2 }),
    rx('left', 'Sai pela esquerda', '', 'block', 'smooth', { opacity: 0, x: -1.8 }),
    rx('right', 'Sai pela direita', '', 'block', 'smooth', { opacity: 0, x: 1.8 }),
    rx('blur', 'Perde o foco', '', 'block', 'smooth', { opacity: 0, blur: 0.19 }),
    rx('mask', 'Desce para trás da linha', '', 'line', 'smooth', { wipe: 1, reveal: 'rise' }, { stagger: 0.3 }),
    rx('curtain', 'Fecha a cortina', '', 'block', 'smooth', { wipe: 1, reveal: 'center' }),
    rx('blinds', 'Persiana', '', 'block', 'smooth', { wipe: 1, reveal: 'blinds' }),
    rx('scatter', 'Letras que se espalham', '', 'letter', 'smooth', { opacity: 0, scatter: 3 }, { stagger: 0.2 }),
    rx('dust', 'Vira poeira', '', 'letter', 'smooth', { opacity: 0 }, { fx: 'gather', stagger: 0.5, slow: 2.2 }),
    rx('cutup', 'Some no corte', '', 'letter', 'smooth', { wipe: 1, reveal: 'rise' }, { stagger: 0.4 }),
    rx('random', 'Letras sorteadas', '', 'letter', 'smooth', { opacity: 0, blur: 0.12 }, { order: 'random' }),
    rx('drop', 'Letras que caem', '', 'letter', 'smooth', { opacity: 0, y: 1.6, rotate: 20 }, { order: 'random', stagger: 0.5 })
  ];
  var STAYS = [['', 'Parada'], ['breath', 'Respira'], ['zoom', 'Aproxima devagar'], ['float', 'Flutua de leve'], ['shine', 'Brilho que passa'], ['pulse', 'Luz que pulsa'], ['depth', 'Profundidade'], ['sway', 'Balanço 3D']];
  /** Estilos prontos: fonte, montagem, acabamento, movimento e fundo de uma vez. */
  var LOOKS = [
    { n: 'Pó de estrelas', font: 'Tenor Sans', font2: 'Gloock', mount: 'hero', mat: 'foil', matKey: true, anim: 'sopro', keyAnim: 'gather', soft: 'caps', keyCase: 'lower', stay: 'breath', animOut: 'dust', bg: 'starlight', color: '#ffffff', hlColor: '#ffcf6b' },
    { n: 'Águas profundas', font: 'Tenor Sans', font2: 'League Gothic', mount: 'hero', mat: 'water', matKey: true, anim: 'fadeup', keyAnim: 'ripple', soft: 'caps', keyCase: '', stay: 'depth', animOut: 'blur', bg: 'ocean', color: '#ffffff', hlColor: '#9fe6ff' },
    { n: 'Fogo vivo', font: 'Josefin Sans', font2: 'Anton', mount: 'hero', mat: 'lava', matKey: true, anim: 'focus', keyAnim: 'ignite', soft: 'caps', keyCase: '', stay: 'pulse', animOut: 'blur', bg: 'ember', color: '#fff3e2', hlColor: '#ff8a2a' },
    { n: 'Sopro', font: 'Tenor Sans', font2: 'Instrument Itálica', mount: 'hero', mat: 'glow', matKey: true, anim: 'sopro', keyAnim: 'sopro', soft: 'caps', keyCase: 'asis', stay: 'float', animOut: 'blur', bg: 'gold', color: '#fff7e6', hlColor: '#ffd890' },
    { n: 'Silêncio', font: 'Anton', font2: 'Playfair Itálica', mount: 'over', mat: '', matKey: false, anim: 'cutup', keyAnim: 'sopro', soft: '', keyCase: 'lower', stay: 'depth', animOut: 'cutup', bg: 'midnight', color: '#ffffff', hlColor: '#ffd9a8' },
    { n: 'Clarão', font: 'Urbanist', font2: 'Unbounded', mount: 'hero', mat: 'glow', matKey: true, anim: 'rise', keyAnim: 'flare', soft: '', keyCase: 'asis', stay: 'pulse', animOut: 'blur', bg: 'gold', color: '#ffffff', hlColor: '#ffd27a' },
    { n: 'Ele vive', font: 'Montserrat', font2: 'DM Serif Itálica', mount: 'under', mat: '', matKey: false, anim: 'fadeup', keyAnim: 'mask', soft: 'caps', keyCase: 'lower', stay: 'breath', animOut: 'mask', bg: 'ember', color: '#ffffff', hlColor: '#ffe3b8' },
    { n: 'Metal líquido', font: 'Mr Dafoe', font2: 'Unbounded', mount: 'hero', mat: 'liquid', matKey: true, anim: 'words', keyAnim: 'ripple', soft: '', keyCase: '', stay: 'sway', animOut: 'curtain', bg: 'midnight', color: '#e8eefb', hlColor: '#b9ccff' },
    { n: 'Furta-cor', font: 'Urbanist', font2: 'Syne', mount: 'hero', mat: 'holo', matKey: true, anim: 'fadeup', keyAnim: 'cutup', soft: 'caps', keyCase: '', stay: 'sway', animOut: 'cutup', bg: 'prism', color: '#ffffff', hlColor: '#ffd6ff' },
    { n: 'Cravejado', font: 'Marcellus', font2: 'Gloock', mount: 'hero', mat: 'gems', matKey: true, anim: 'focus', keyAnim: 'random', soft: 'caps', keyCase: '', stay: 'shine', animOut: 'dust', bg: 'starlight', color: '#eef6ff', hlColor: '#cfe6ff' },
    { n: 'Painel de LED', font: 'Urbanist', font2: 'Antonio', mount: 'hero', mat: 'led', matKey: true, anim: 'type', keyAnim: 'ignite', soft: 'caps', keyCase: '', stay: '', animOut: 'random', bg: 'midnight', color: '#ffffff', hlColor: '#5dffb0' },
    { n: 'À mão', font: 'Caveat Brush', font2: 'Antonio', mount: 'circle', mat: '', matKey: false, anim: 'words', keyAnim: 'grow', soft: '', keyCase: '', stay: '', animOut: 'shrink', bg: 'sunrise', color: '#ffffff', hlColor: '#ffe25a' },
    { n: 'Em camadas', font: 'Urbanist', font2: 'Big Shoulders', mount: 'repeat', mat: '', matKey: false, anim: 'fadeup', keyAnim: 'slam', soft: 'caps', keyCase: '', stay: 'depth', animOut: 'blur', bg: 'lavender', color: '#ffffff', hlColor: '#ffffff' },
    { n: 'Mármore', font: 'Italiana', font2: 'Marcellus', mount: 'hero', mat: 'marble', matKey: true, anim: 'focus', keyAnim: 'grow', soft: 'caps', keyCase: '', stay: 'breath', animOut: 'blur', bg: 'gold', color: '#fff8ea', hlColor: '#f2e6cf' },
    { n: 'Acompanha', font: 'Montserrat', font2: 'Anton', mount: '', mat: '', matKey: false, anim: 'karaoke', keyAnim: '', soft: '', keyCase: '', stay: '', animOut: 'down', bg: 'aurora', color: '#ffffff', hlColor: '#ffd24a' },
    { n: 'Juventude', font: 'Yesteryear', font2: 'Dela Gothic One', mount: 'side', mat: 'extrude', matKey: true, anim: 'skew', keyAnim: 'slam', soft: '', keyCase: '', stay: '', animOut: 'right', bg: 'prism', color: '#ffffff', hlColor: '#ff4fa3' },
    { n: 'Conferência', font: 'Kaushan Script', font2: 'Anton', mount: 'side', mat: '', matKey: false, anim: 'words', stay: 'breath', animOut: 'blur', bg: 'midnight', color: '#ffffff', hlColor: '#ffc233' },
    { n: 'Ouro nobre', font: 'Montserrat', font2: 'Abril Fatface', mount: 'hero', mat: 'gold', matKey: true, anim: 'dust', stay: 'breath', animOut: 'blur', bg: 'gold', color: '#fff6df', hlColor: '#ffcf5a' },
    { n: 'Cinema', font: 'Cinzel', font2: 'Cinzel', mount: '', mat: 'glow', matKey: false, anim: 'beam', stay: 'zoom', animOut: 'blur', bg: 'midnight', color: '#ffffff', hlColor: '#ffd98a', upper: true },
    { n: 'Cartaz', font: 'Anton', font2: 'Anton', mount: 'poster', mat: '', matKey: false, anim: 'brush', stay: '', animOut: 'mask', bg: 'ember', color: '#fff8ec', hlColor: '#ffb52e', upper: true },
    { n: 'Metal', font: 'Montserrat', font2: 'Archivo Black', mount: 'hero', mat: 'chrome', matKey: true, anim: 'sweep', stay: 'shine', animOut: 'curtain', bg: 'midnight', color: '#dfe7f2', hlColor: '#9fc4ff' },
    { n: 'Em chamas', font: 'Oswald', font2: 'Anton', mount: 'hero', mat: 'ember', matKey: true, anim: 'backlight', stay: 'breath', animOut: 'blur', bg: 'ember', color: '#fff1df', hlColor: '#ff7a1f' },
    { n: 'Neon', font: 'Righteous', font2: 'Righteous', mount: '', mat: 'neon', matKey: false, anim: 'type', stay: '', animOut: '', bg: 'prism', color: '#ffffff', hlColor: '#ff3fb4' },
    { n: 'Delicado', font: 'Allura', font2: 'DM Serif Display', mount: 'hero', mat: 'pearl', matKey: true, anim: 'blur', stay: 'float', animOut: 'blur', bg: 'lavender', color: '#fff4fb', hlColor: '#ffd6ee' },
    { n: 'Recortes', font: 'Montserrat', font2: 'Anton', mount: '', mat: 'paper', matKey: false, anim: 'drop', stay: '', animOut: 'drop', bg: 'sunrise', color: '#ffffff', hlColor: '#f2b632' },
    { n: 'Eco', font: 'Montserrat', font2: 'Anton', mount: 'echo', mat: '', matKey: false, anim: 'rise', stay: '', animOut: 'down', bg: 'ocean', color: '#ffffff', hlColor: '#7fe3ff' },
    { n: 'Cheio e contorno', font: 'Anton', font2: 'Anton', mount: 'alt', mat: '', matKey: false, anim: 'mask', stay: '', animOut: 'mask', bg: 'aurora', color: '#ffffff', hlColor: '#9dffcf', upper: true },
    { n: 'Carimbo', font: 'Permanent Marker', font2: 'Anton', mount: 'hero', mat: 'stamp', matKey: true, anim: 'pop', stay: '', animOut: 'shrink', bg: 'ember', color: '#fff6e6', hlColor: '#ff5a3c' },
    { n: 'Gelo', font: 'Raleway', font2: 'League Gothic', mount: 'side', mat: 'ice', matKey: true, anim: 'focus', stay: 'shine', animOut: 'blur', bg: 'ocean', color: '#eaf8ff', hlColor: '#8fdcff' },
    { n: 'Catedral', font: 'Cinzel', font2: 'Cinzel', mount: 'hero', mat: 'gold', matKey: true, anim: 'backlight', stay: 'zoom', animOut: '', bg: 'starlight', color: '#f5e9c8', hlColor: '#e8b64a' },
    { n: 'Jovem', font: 'Caveat Brush', font2: 'Archivo Black', mount: 'side', mat: 'split', matKey: true, anim: 'whip', stay: '', animOut: 'left', bg: 'prism', color: '#ffffff', hlColor: '#ffe94d' },
    { n: 'Manuscrito', font: 'Great Vibes', font2: 'Great Vibes', mount: '', mat: '', matKey: false, anim: 'draw', stay: 'float', animOut: '', bg: 'starlight', color: '#fff3d6', hlColor: '#ffd98a' },
    { n: 'Relevo', font: 'Poppins', font2: 'Archivo Black', mount: 'hero', mat: 'extrude', matKey: true, anim: 'pop', stay: '', animOut: 'drop', bg: 'aurora', color: '#ffffff', hlColor: '#ffc233' },
    { n: 'Simples', font: 'Montserrat', font2: 'Anton', mount: '', mat: '', matKey: false, anim: 'fade', stay: '', animOut: '', bg: 'aurora', color: '#ffffff', hlColor: '#ffd24a' }
  ];
  function units(parent, text, cls) { var u = el('span', 'st-u' + (cls ? ' ' + cls : ''), parent); u.textContent = text; return u; }
  /* ---------- composição da letra (montagem) e acabamento ---------- */
  var MOUNTS = [['', 'Normal'], ['hero', 'Palavra gigante'], ['side', 'Palavra ao lado'], ['poster', 'Bloco de cartaz'], ['echo', 'Eco ao fundo'], ['alt', 'Cheio e contorno'], ['over', 'Sobreposta'], ['under', 'Sublinhada à mão'], ['circle', 'Circulada à mão'], ['repeat', 'Palavra em camadas']];
  var MATS = [['', 'Liso'], ['gold', 'Ouro'], ['rose', 'Ouro rosé'], ['chrome', 'Metal'], ['ember', 'Brasa'], ['ice', 'Gelo'], ['pearl', 'Pérola'], ['duo', 'Duas cores'], ['neon', 'Neon'], ['glow', 'Luz suave'], ['hollow', 'Só contorno'], ['extrude', 'Relevo'], ['split', 'Cores separadas'], ['stamp', 'Carimbo'], ['paper', 'Recortes de papel'], ['water', 'Água viva'], ['lava', 'Fogo vivo'], ['foil', 'Folha de ouro'], ['liquid', 'Metal líquido'], ['holo', 'Furta-cor'], ['marble', 'Mármore'], ['gems', 'Cravejado'], ['led', 'Painel de LED']];
  /** Fontes muito estreitas ou muito largas: a palavra forte muda de tamanho para pesar igual na tela. */
  var KEYSCALE = { 'Antonio': 1.25, 'Big Shoulders': 1.3, 'League Gothic': 1.55, 'Krona One': 0.74, 'Unbounded': 0.74, 'Syne': 0.86, 'Dela Gothic One': 0.84, 'Archivo Black': 0.92, 'Instrument Itálica': 1.3, 'Playfair Itálica': 1.12, 'DM Serif Itálica': 1.15, 'Gloock': 1.1, 'Mr Dafoe': 1.3, 'Yesteryear': 1.2, 'Great Vibes': 1.35, 'Allura': 1.4 };
  var SCRIPTS = ['Dancing Script', 'Kaushan Script', 'Great Vibes', 'Allura', 'Yellowtail', 'Caveat Brush', 'Mr Dafoe', 'Yesteryear'];
  var PAPERS = [['#f6eedb', '#1c1c1c'], ['#d9412b', '#fff6e6'], ['#f2b632', '#1c1c1c'], ['#1f3f63', '#fdf3dc'], ['#1a1a1a', '#f6eedb'], ['#2c8a7d', '#fff6e6']], CUTFONTS = ['Anton', 'Abril Fatface', 'DM Serif Display', 'Permanent Marker', 'Archivo Black'];
  var WEAK = ' a o as os e é de da do das dos em no na nos nas um uma uns umas que se me te lhe nos vos meu minha meus minhas teu tua teus tuas seu sua seus suas ao aos à às por pelo pela para pra com sem mais mas ou eu tu ele ela eles elas não nao sim já ja só so foi ser são sao está esta este isso isto quando onde como porque pois até ate sobre entre tudo todo toda quem nem '.replace(/ +/g, ' ');
  var STRONG = ' deus jesus cristo senhor santo santa espírito espirito graça graca amor cruz glória gloria rei reino aleluia salvador cordeiro céu ceu sangue luz vida paz fé fe poder louvor fogo altar leão leao pai hosana emanuel jeová jeova vitória vitoria perdão perdao ';
  /** Qual palavra da frase é a forte: a marcada como destaque; senão uma de peso; senão a mais comprida. */
  function strongest(words, hl) {
    var best = 0, top = -1;
    words.forEach(function (w, i) { var b = bare(w), low = ' ' + w.toLowerCase().replace(/[^\p{L}]/gu, '') + ' ', v = b.length + (hl && hl.indexOf(b) >= 0 ? 200 : 0) + (STRONG.indexOf(low) >= 0 ? 60 : 0) - (WEAK.indexOf(low) >= 0 ? 40 : 0) + i * 0.01; if (v > top) { top = v; best = i; } });
    return best;
  }
  /** Quebra em linhas parecidas, com até `max` letras, respeitando a ordem. */
  function wrapEven(words, max) {
    var total = words.join(' ').length, n = Math.max(1, Math.ceil(total / max)), goal = total / n, out = [], cur = '';
    words.forEach(function (w) { if (cur && (cur + ' ' + w).length > max || cur && out.length < n - 1 && cur.length + (w.length + 1) / 2 > goal) { out.push(cur); cur = w; } else cur += (cur ? ' ' : '') + w; }); if (cur) out.push(cur); return out;
  }
  /** Divide o slide em blocos de montagem. Nulo: texto comprido demais, sai na montagem normal. */
  function compose(text, mount, hl) {
    var lines = text.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), size = text.replace(/\s/g, '').length;
    if (!mount || !lines.length || lines.length > 4 || size > 120) return null;
    if (mount === 'echo') return [{ kind: 'plain', lines: lines }];
    if (mount === 'poster') {
      var words = lines.join(' ').split(/\s+/), pick = null, gap = 9;
      [8, 11, 14, 18, 23, 30].forEach(function (m) { var rows = wrapEven(words, m), high = rows.reduce(function (a, x) { return a + Math.min(2.4, 1 / Math.max(3, x.length) * 11) * 0.095; }, 0), off = Math.abs(high - 0.5); if (off < gap) { gap = off; pick = rows; } });
      return [{ kind: 'poster', lines: pick }];
    }
    if (mount === 'alt') return [{ kind: 'alt', lines: lines.length > 1 ? lines : wrapEven(lines[0].split(/\s+/), Math.max(9, Math.ceil(lines[0].length / 2) + 2)) }];
    var out = []; for (var i = 0; i < lines.length; i += 2) {
      var pair = lines.slice(i, i + 2), all = pair.join(' ').split(/\s+/), first = pair[0].split(/\s+/).length, k = strongest(all, hl), cut = mount === 'side' ? 20 : 28, part = function (a, b, m) { return a < first && b > first ? wrapEven(all.slice(a, first), m).concat(wrapEven(all.slice(first, b), m)) : wrapEven(all.slice(a, b), m); };
      out.push({ kind: mount, before: k ? part(0, k, cut) : [], key: all[k], after: k < all.length - 1 ? part(k + 1, all.length, mount === 'side' && !k ? 20 : 28) : [] });
    }
    return out;
  }
  function findRx(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function chance(seed) { var n = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  function unit01(v) { return Math.min(1, Math.max(0, v)); }
  var CURVES = {
    smooth: function (t) { return 1 - Math.pow(1 - t, 3); }, firm: function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    back: function (t) { var s = 1.9, u = t - 1; return u * u * ((s + 1) * u + s) + 1; }, linear: function (t) { return t; }, step: function (t) { return t > 0 ? 1 : 0; }
  };
  /** Lugar da unidade na fila, de 0 (primeira) a 1 (última). O sorteio é fixo: todas as telas mostram igual. */
  function rank(i, n, order) {
    if (n <= 1) return 0;
    if (order === 'center') { var mid = (n - 1) / 2, near = n % 2 ? 0 : 0.5; return mid === near ? 0 : (Math.abs(i - mid) - near) / (mid - near); }
    if (order === 'random') { var own = chance(i + 1 + n), pos = 0; for (var k = 0; k < n; k++) { var o = chance(k + 1 + n); if (o < own || o === own && k < i) pos++; } return pos / (n - 1); }
    return i / (n - 1);
  }
  /** Um instante da animação como estilo. `amount` 1 = todo no ponto de partida; 0 = no lugar. */
  function frameOf(f, amount, fade, offset, seed) {
    var out = {}, to = function (v, rest) { return v === undefined ? rest : rest + (v - rest) * amount; }, thrown = (f.scatter || 0) * amount, move = [], hide = f.wipe ? unit01(amount) : 0, e;
    if (f.x || f.y || f.spread || f.scatter) move.push('translate(' + (to(f.x, 0) + (f.spread || 0) * offset * amount + thrown * (chance(seed + 1) - 0.5) * 2).toFixed(4) + 'em,' + (to(f.y, 0) + thrown * (chance(seed + 71) - 0.5) * 1.4).toFixed(4) + 'em)');
    if (f.wipe && f.reveal === 'rise') move.push('translateY(' + (120 * hide).toFixed(2) + '%)');
    if (f.rotateX) move.push('rotateX(' + to(f.rotateX, 0).toFixed(2) + 'deg)'); if (f.rotateY) move.push('rotateY(' + to(f.rotateY, 0).toFixed(2) + 'deg)');
    if (f.rotate || f.scatter) move.push('rotate(' + (to(f.rotate, 0) + thrown * (chance(seed + 131) - 0.5) * 60).toFixed(2) + 'deg)');
    if (f.skew) move.push('skewX(' + to(f.skew, 0).toFixed(2) + 'deg)'); if (f.scaleY !== undefined) move.push('scaleY(' + Math.max(0, to(f.scaleY, 1)).toFixed(4) + ')');
    if (f.scale !== undefined) move.push('scale(' + Math.max(0, to(f.scale, 1)).toFixed(4) + ')');
    if (move.length) out.transform = (f.rotateX || f.rotateY ? 'perspective(1100px) ' : '') + move.join(' ');
    if (f.opacity !== undefined) out.opacity = unit01(1 + (f.opacity - 1) * fade);
    if (f.blur || f.bright) out.filter = (f.bright ? 'brightness(' + Math.max(0, to(f.bright, 1)).toFixed(3) + ') ' : '') + (f.blur ? 'blur(' + Math.max(0, f.blur * amount).toFixed(4) + 'em)' : '');
    if (f.wipe) {
      if (f.reveal === 'rise') out.clipPath = 'inset(-20% -10% ' + (120 * hide - 20).toFixed(2) + '% -10%)';
      else if (f.reveal === 'center') out.clipPath = 'inset(-40% ' + (-10 + 60 * hide).toFixed(2) + '%)';
      else if (f.reveal === 'blinds') { e = ((1 - hide) * 0.3).toFixed(4); out.maskImage = hide < 0.001 ? 'none' : 'repeating-linear-gradient(180deg,#000 0 ' + e + 'em,transparent ' + e + 'em .3em)'; }
      else if (f.reveal === 'brush') {
        var im = [], at = []; for (var b = 0; b < 9; b++) { e = -12 + 124 * unit01((1 - hide) * 1.35 - chance(b + 5) * 0.35); im.push('linear-gradient(94deg,#000 ' + e.toFixed(2) + '%,transparent ' + (e + 9).toFixed(2) + '%)'); at.push('0 ' + (b / 8 * 100).toFixed(2) + '%'); }
        out.maskImage = hide < 0.001 ? 'none' : im.join(','); out.maskPosition = at.join(','); out.maskSize = '100% 11.95%'; out.maskRepeat = 'no-repeat';
      } else out.clipPath = 'inset(-40% ' + (-10 + 110 * hide).toFixed(2) + '% -40% -10%)';
    }
    return out;
  }
  function run(node, frames, ms, delay, resume, fill) { var a = node.animate(frames, { duration: Math.max(1, ms), delay: delay, fill: fill || 'backwards', easing: 'linear' }); if (resume) a.currentTime = resume; return a; }
  /** Anima as unidades (linhas, palavras, letras ou a frase). Tempos em ms; `resume` retoma do ponto em que estava. */
  /** Efeito de luz da receita e a entrada das unidades, juntos. */
  function enterWith(box, units, r, color, total, delay, resume) {
    if (r.fx === 'gather') dustText(box, units, r, total, delay, resume); else if (r.fx === 'ripple') rippleFx(units, total, delay, resume); else if (r.fx) glowFx(box, r.fx, color, total, delay, resume);
    playUnits(units, r, total, delay, resume);
  }
  function playUnits(units, r, total, delay, resume, leaving) {
    var n = units.length, share = n > 1 ? r.stagger : 0, each = total * (1 - share), K = r.from.reveal === 'brush' || r.from.reveal === 'blinds' ? 40 : 18;
    units.forEach(function (u, i) {
      var at = delay + rank(i, n, r.order) * share * total, frames = [], k, t;
      if (r.curve === 'step') { run(u.node, [{ opacity: 0 }, { opacity: 0 }], 1, at, resume); return; }
      if (r.flick) { run(u.node, [0, 0.75, 0.15, 0.9, 0.5, 1].map(function (o, q) { return { opacity: o, filter: 'brightness(' + (q === 5 ? 1 : 1 + o) + ')', offset: [0, 0.18, 0.34, 0.52, 0.68, 1][q] }; }), each, at, resume); return; }
      if (r.low) u.node.style.transformOrigin = '50% 84%';
      if (r.ink) { ink(u.node, r.ink, each, at, resume); return; }
      if (r.wave) run(u.node, [{ translate: '0 0' }, { translate: '0 -.07em', offset: 0.25 }, { translate: '0 0', offset: 0.5 }, { translate: '0 .07em', offset: 0.75 }, { translate: '0 0' }].map(function (x) { x.easing = 'ease-in-out'; return x; }), 3600, at + i * 90, resume).effect.updateTiming({ iterations: Infinity });
      for (k = 0; k <= K; k++) { t = k / K; frames.push(leaving ? frameOf(r.from, t * t, t, u.offset, i + 40) : frameOf(r.from, 1 - CURVES[r.curve](t), 1 - CURVES.smooth(t), u.offset, i)); }
      if (Object.keys(frames[0]).length) run(u.node, frames, each, at, resume, leaving ? 'both' : 'backwards');
    });
  }
  /** Contorno por cima da própria letra: escreve e preenche (`draw`) ou enche de baixo para cima (`fill`). */
  function ink(node, kind, ms, delay, resume) {
    var text = node.textContent, body = el('span', '', null), ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), line = document.createElementNS(ns, 'text');
    body.style.display = 'inline-block'; while (node.firstChild) body.appendChild(node.firstChild);
    svg.setAttribute('width', 1); svg.setAttribute('height', 1); svg.style.cssText = 'display:inline-block;width:1px;height:1px;margin-right:-1px;overflow:visible;vertical-align:baseline';
    line.setAttribute('y', 1); line.style.cssText = 'fill:none;stroke:currentColor;stroke-width:.026em;stroke-linecap:round;stroke-linejoin:round;opacity:0;-webkit-text-stroke:0;text-shadow:none'; line.textContent = text; svg.appendChild(line); node.appendChild(svg); node.appendChild(body);
    if (kind === 'draw') {
      run(line, [{ strokeDasharray: '5em', strokeDashoffset: '5em', opacity: 1 }, { strokeDasharray: '5em', strokeDashoffset: '0em', opacity: 1, offset: 0.75 }, { strokeDasharray: '5em', strokeDashoffset: '0em', opacity: 0 }], ms, delay, resume);
      run(body, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], ms, delay, resume);
    } else {
      run(line, [{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], ms, delay, resume);
      run(body, [{ clipPath: 'inset(105% -10% -20%)' }, { clipPath: 'inset(105% -10% -20%)', offset: 0.2 }, { clipPath: 'inset(-12% -10% -20%)' }], ms, delay, resume);
    }
  }
  /** Poeira que se junta e vira letra (ou, na saída, letra que vira poeira). Os pontos saem do próprio desenho de cada letra. */
  function dustText(hold, nodes, r, ms, delay, resume, leaving) {
    var base = hold.getBoundingClientRect(), k = base.width / (hold.offsetWidth || 1) || 1, n = nodes.length, share = r.stagger, each = ms * (1 - share), pad = 300, q = 0.6, pts = [], probe = document.createElement('canvas'), px = probe.getContext('2d', { willReadFrequently: true }), budget = Math.min(3600, n * 220) / Math.max(1, n);
    nodes.forEach(function (u, i) {
      var node = u.node, text = node.textContent, b = node.getBoundingClientRect(), leafs = node.querySelector('.st-m') || node, cs = getComputedStyle(leafs), fs = parseFloat(cs.fontSize), w = Math.ceil(b.width / k), h = Math.ceil(b.height / k); if (!w || !h || !text.trim()) return;
      if (cs.textTransform === 'uppercase') text = text.toUpperCase(); else if (cs.textTransform === 'lowercase') text = text.toLowerCase();
      var z = Math.min(1, 46 / h); probe.width = Math.ceil(w * z) + 2; probe.height = Math.ceil(h * z) + 2; px.scale(z, z); px.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily; px.fillStyle = '#fff'; var mt = px.measureText(text); px.fillText(text, 0, (h - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent);
      var im = px.getImageData(0, 0, probe.width, probe.height).data, on = []; for (var p = 3; p < im.length; p += 4) if (im[p] > 120) on.push((p - 3) / 4); if (!on.length) return;
      var left = (b.left - base.left) / k, top = (b.top - base.top) / k, t0 = delay + rank(i, n, r.order) * share * ms, many = Math.min(on.length * 2, budget);
      for (var j = 0; j < many; j++) { var s = i * 997 + j, c = on[Math.floor(chance(s) * on.length)], a = chance(s + 0.31), v = chance(s + 0.57); pts.push({ x: left + (c % probe.width + chance(s + 0.11)) / z, y: top + (Math.floor(c / probe.width) + chance(s + 0.23)) / z, dx: (0.5 + a * 3.2) * fs * 0.9, dy: (v - 0.62) * fs * 1.9, t: t0 + (chance(s + 0.77) - 0.55) * each * 0.5, w: (chance(s + 0.9) - 0.5) * 5, s: Math.max(1.2, fs * (0.007 + a * 0.013)), c: Math.floor(v * 3) }); }
    });
    if (!pts.length) return; var W = hold.offsetWidth + pad * 2, H = hold.offsetHeight + pad * 2, cv = css(el('canvas', 'st-dustcv', hold), { position: 'absolute', left: -pad + 'px', top: -pad + 'px', width: W + 'px', height: H + 'px', zIndex: 2, pointerEvents: 'none' }), g = cv.getContext('2d'), start = performance.now() - (resume || 0), tones = ['#fff3c4', '#ffcf6b', '#ff9f2e'], end = delay + ms + each * 0.4;
    cv.width = W * q; cv.height = H * q;
    tones = tones.map(function (c) { var d = document.createElement('canvas'), x = d.getContext('2d'), f = x.createRadialGradient(8, 8, 0, 8, 8, 8); d.width = d.height = 16; f.addColorStop(0, '#fff'); f.addColorStop(0.3, c); f.addColorStop(1, 'rgba(255,150,40,0)'); x.fillStyle = f; x.fillRect(0, 0, 16, 16); return d; });
    (function frame(now) {
      if (!cv.isConnected) return; var at = now - start; if (at > end) { cv.remove(); return; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter'; g.setTransform(q, 0, 0, q, pad * q, pad * q);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], t = (at - p.t) / (each * 0.95); if (t <= 0 || t >= 1) continue; var far = leaving ? t * t : Math.pow(1 - t, 2.2), swirl = Math.sin(far * 3 + p.w) * far * p.dx * 0.28;
        g.globalAlpha = leaving ? (1 - t) * 0.95 : Math.min(1, t * 4) * (t > 0.75 ? (1 - t) * 4 : 1); g.drawImage(tones[p.c], p.x + p.dx * far - p.s, p.y + p.dy * far + swirl - p.s, p.s * 2.6, p.s * 2.6);
      }
      requestAnimationFrame(frame);
    })(performance.now());
  }
  var waterId = 0;
  /** Letra que se acalma como reflexo na água: o deslocamento começa forte e termina em zero. */
  function rippleFx(nodes, ms, delay, resume) {
    nodes.forEach(function (u) {
      var id = 'st-w' + ++waterId, box = document.createElement('div'), start = performance.now() - (resume || 0); box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      box.innerHTML = '<svg width="0" height="0"><filter id="' + id + '" x="-10%" y="-40%" width="120%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".007 .03" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
      var old = u.node.parentNode, map = box.querySelector('feDisplacementMap'), parent; if (!old) return; parent = old; if (old.classList.contains('st-key')) { parent = el('span', '', null); parent.style.display = 'inline-block'; old.insertBefore(parent, u.node); parent.appendChild(u.node); } parent.appendChild(box); parent.style.filter = 'url(#' + id + ')';
      (function frame(now) { if (!box.isConnected) return; var t = unit01((now - start - delay) / ms); if (t >= 1) { parent.style.filter = ''; box.remove(); return; } map.setAttribute('scale', (Math.pow(1 - t, 1.7) * 150).toFixed(1)); requestAnimationFrame(frame); })(performance.now());
    });
  }
  /* ---------- texturas vivas dentro da letra ----------
     Desenhadas por conta uma única vez, na primeira vez que são usadas; emendam nos quatro lados. */
  var TEX = {}, TEXTURED = ['water', 'lava', 'foil', 'liquid', 'holo', 'marble', 'gems'];
  function watchLoad() {
    var last = performance.now(), n = 0, sum = 0, bad = 0;
    requestAnimationFrame(function step(now) { var d = now - last; last = now; if (d < 400) { sum += d; n++; } if (sum > 3000) { bad = sum / n > 42 ? bad + 1 : 0; sum = n = 0; if (bad >= 2) { document.documentElement.classList.add('st-lite'); return; } } requestAnimationFrame(step); });
  }
  function useTexture(name) {
    if (TEX[name]) return; if (!TEX.on) { TEX.on = 1; watchLoad(); } TEX[name] = 1; var N = 256, cv = document.createElement('canvas'), g = cv.getContext('2d'), im, x, y; cv.width = cv.height = N; im = g.createImageData(N, N);
    function grid(f, seed) { var v = new Float32Array(f * f); for (var i = 0; i < f * f; i++) v[i] = chance(i + seed * 313); return function (x, y) { x = x * f; y = y * f; var a = Math.floor(x), b = Math.floor(y), u = x - a, w = y - b; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); a = (a % f + f) % f; b = (b % f + f) % f; var c = (a + 1) % f, d = (b + 1) % f; return (v[b * f + a] * (1 - u) + v[b * f + c] * u) * (1 - w) + (v[d * f + a] * (1 - u) + v[d * f + c] * u) * w; }; }
    var A = grid(4, 1), B = grid(8, 2), C = grid(16, 3), D = grid(32, 4), E = grid(5, 5), F2 = grid(5, 6);
    var fbm = function (x, y) { return A(x, y) * 0.5 + B(x, y) * 0.27 + C(x, y) * 0.15 + D(x, y) * 0.08; }, warp = function (x, y, k) { return fbm(x + (E(x, y) - 0.5) * k, y + (F2(x, y) - 0.5) * k); };
    var ramp = function (list, t) { t = unit01(t) * (list.length - 1); var i = Math.min(list.length - 2, Math.floor(t)), f = t - i, a = list[i], b = list[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
    var GOLD = [[92, 52, 8], [176, 118, 26], [240, 190, 84], [255, 244, 196], [222, 164, 60], [140, 86, 16]], CHROME = [[84, 100, 128], [168, 186, 212], [232, 240, 250], [255, 255, 255], [255, 255, 255], [196, 210, 232]], cells = []; for (x = 0; x < 196; x++) cells.push([(x % 14 + chance(x + 9)) / 14, (Math.floor(x / 14) + chance(x + 399)) / 14, chance(x + 777)]);
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var u = x / N, w = y / N, c, n, v;
      if (name === 'water') { n = warp(u, w, 0.5); v = Math.pow(1 - Math.abs(n * 2 - 1), 9) + Math.pow(1 - Math.abs(B(u, w) * 2 - 1), 7) * 0.5; c = ramp([[58, 140, 176], [128, 206, 230], [214, 246, 255], [255, 255, 255]], v * 0.9 + n * 0.25); }
      else if (name === 'lava') { n = warp(u, w, 0.6); v = Math.pow(1 - Math.abs(n * 2 - 1), 6); c = ramp([[214, 52, 6], [255, 112, 14], [255, 186, 46], [255, 246, 190]], v * 0.95 + C(u, w) * 0.2); }
      else if (name === 'foil') { n = warp(u, w, 0.35); v = n * 5.2 % 1; c = ramp(GOLD.concat([GOLD[0]]), v * 0.8 + D(u, w) * 0.2); }
      else if (name === 'liquid') { n = warp(u, w, 0.9); v = Math.sin(n * 13) * 0.5 + 0.5; c = ramp(CHROME, v); }
      else if (name === 'holo') { n = warp(u, w, 0.8) * 9; v = Math.sin(n * 2.1) * 26; c = [206 + 49 * Math.sin(n) + v, 200 + 55 * Math.sin(n + 2.1) + v, 226 + 29 * Math.sin(n + 4.2) + v]; }
      else if (name === 'marble') { n = warp(u, w, 0.9); v = Math.pow(Math.abs(n * 2 - 1), 0.42); c = ramp([[120, 104, 84], [214, 204, 190], [250, 247, 242], [255, 255, 255]], v * 1.1); }
      else { var d1 = 9, d2 = 9, id = 0; for (var i = 0; i < 196; i++) { var ax = Math.abs(u - cells[i][0]), ay = Math.abs(w - cells[i][1]); if (ax > 0.5) ax = 1 - ax; if (ay > 0.5) ay = 1 - ay; if (ax > 0.16 || ay > 0.16) continue; var q = ax * ax + ay * ay; if (q < d1) { d2 = d1; d1 = q; id = i; } else if (q < d2) d2 = q; } v = cells[id][2]; n = Math.sqrt(d2) - Math.sqrt(d1); c = ramp([[120, 150, 190], [190, 214, 240], [240, 248, 255], [255, 255, 255]], v * 0.85 + n * 4); if (n < 0.006) c = [70, 92, 130]; }
      var o = (y * N + x) * 4; im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0); var raw = atob(cv.toDataURL('image/png').split(',')[1]), by = new Uint8Array(raw.length); for (x = 0; x < raw.length; x++) by[x] = raw.charCodeAt(x);
    // Endereço curto: a imagem inteira dentro do estilo fazia o telão engasgar a cada letra.
    document.documentElement.style.setProperty('--tx-' + name, 'url(' + URL.createObjectURL(new Blob([by], { type: 'image/png' })) + ')');
  }
  /** Luz e poeira em volta da frase durante a entrada. */
  function glowFx(box, kind, color, ms, delay, resume) {
    var mix = function (p) { return 'color-mix(in srgb,' + color + ' ' + p + '%,transparent)'; }, d, i, frames, k, t;
    if (kind === 'beam') {
      d = css(el('div', '', box), { position: 'absolute', zIndex: 1, top: '-90%', height: '280%', width: '5em', mixBlendMode: 'screen', opacity: '0', transform: 'translateX(-50%) rotate(8deg)', pointerEvents: 'none', background: 'radial-gradient(ellipse 50% 50%,#fff 0%,' + mix(75) + ' 14%,' + mix(25) + ' 42%,transparent 70%)' });
      frames = []; for (k = 0; k <= 18; k++) { t = k / 18; frames.push({ left: 110 * CURVES.smooth(t) + '%', opacity: Math.sin(Math.PI * t) * 0.95 }); } run(d, frames, ms, delay, resume);
    } else if (kind === 'flare') {
      d = css(el('div', '', box), { position: 'absolute', zIndex: 2, left: '-60%', right: '-60%', top: '50%', height: '.9em', marginTop: '-.45em', mixBlendMode: 'screen', opacity: '0', pointerEvents: 'none', background: 'radial-gradient(ellipse 50% 9% at 50% 50%,#fff 0%,' + mix(80) + ' 35%,transparent 72%),radial-gradient(ellipse 16% 50% at 50% 50%,' + mix(70) + ',transparent 70%)' });
      run(d, [{ opacity: 0, transform: 'translateX(-22%) scaleX(.1)' }, { opacity: 1, transform: 'translateX(-4%) scaleX(1)', offset: 0.28 }, { opacity: 0.5, transform: 'translateX(8%) scaleX(.9)', offset: 0.6 }, { opacity: 0, transform: 'translateX(26%) scaleX(.3)' }], ms * 1.15, delay, resume);
    } else if (kind === 'backlight') {
      d = css(el('div', '', null), { position: 'absolute', zIndex: -1, left: '-22%', right: '-22%', top: '-150%', bottom: '-150%', opacity: '.38', pointerEvents: 'none', background: 'radial-gradient(ellipse 50% 50%,' + mix(62) + ' 0%,' + mix(34) + ' 24%,' + mix(12) + ' 50%,transparent 70%)' }); box.insertBefore(d, box.firstChild);
      run(d, [{ opacity: 0, transform: 'scale(.35)' }, { opacity: 1, transform: 'scale(1)', offset: 0.55 }, { opacity: 0.38, transform: 'scale(1)' }], ms, delay, resume);
    } else {
      d = css(el('div', '', box), { position: 'absolute', inset: '0', zIndex: 1, pointerEvents: 'none' });
      for (i = 0; i < 60; i++) {
        var x = chance(i + 1), y = chance(i + 211), size = 3 + chance(i + 401) * 6, p = css(el('i', '', d), { position: 'absolute', left: x * 100 + '%', top: 10 + y * 80 + '%', width: size + 'px', height: size + 'px', borderRadius: '50%', background: '#ffe2a0', boxShadow: '0 0 ' + size * 2.4 + 'px #ffb84d', opacity: '0' });
        run(p, [{ opacity: 0, transform: 'translate(' + (chance(i + 611) - 0.25) * 5 + 'em,' + (chance(i + 811) - 0.7) * 3.4 + 'em)' }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: 'none' }], ms * 0.38, delay + x * 0.62 * ms, resume);
      }
    }
  }
  ANIMS = ENTRY.map(function (x) { return [x.id, x.label, x.group]; });

  /* ---------- animações do sorteio: cada uma monta a cena e devolve a função que desenha o instante pedido.
     Tudo sai do tempo decorrido, então todas as telas ligadas mostram a mesma coisa ao mesmo tempo. ---------- */
  var RAFFLE_NAMES = [['roll', 'Nomes passando'], ['slot', 'Coluna girando'], ['wheel', 'Roda de nomes'], ['letters', 'Letra por letra'], ['out', 'Eliminação'], ['count', 'Contagem 3, 2, 1'], ['any', '🎁 Surpresa']];
  function seeded(text) { var h = 2166136261; for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return function () { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  function brief(name, max) { name = String(name); if (name.length <= max) return name; var w = name.split(/\s+/), two = w[0] + (w.length > 1 ? ' ' + w[w.length - 1] : ''); return two.length <= max ? two : two.slice(0, max - 1) + '…'; }
  var RAFFLE = {
    // Coluna girando: a coluna de nomes corre, freia e para com o sorteado no centro.
    slot: function (box, r) {
      var step = 170, cast = r.cast || r.sample, n = Math.max(24, Math.round(r.dur / 1000 * 9)), stop = n - 4, longest = 1, reel = el('div', 'rf-reel', el('div', 'rf-slot', box)), rnd = seeded(r.id), last = '';
      for (var i = 0; i < n; i++) { var name = i === stop ? r.winner : cast[Math.floor(rnd() * cast.length)]; if (name === last && cast.length > 1) name = cast[(cast.indexOf(name) + 1) % cast.length]; if (i === stop) name = r.winner; last = name; longest = Math.max(longest, brief(name, 26).length); el('div', '', reel).textContent = brief(name, 26); }
      reel.style.fontSize = Math.min(110, 1900 / longest) + 'px'; el('div', 'rf-mark', box);
      return function (e) { var t = Math.min(1, e / (r.dur - 500)), p = 1 - Math.pow(1 - t, 3.2); reel.style.transform = 'translateY(' + (-(p * (stop - 2)) * step) + 'px)'; };
    },
    // Roda: gira e para com a fatia do sorteado debaixo do ponteiro.
    wheel: function (box, r) {
      var cast = (r.cast || r.sample).slice(), at = cast.indexOf(r.winner), base = cast.slice(); if (cast.length > 16) { var from = Math.min(at, cast.length - 16); cast = cast.slice(from, from + 16); at -= from; base = cast.slice(); }
      while (cast.length < 6) cast = cast.concat(base);
      var n = cast.length, seg = Math.PI * 2 / n, R = 400, c = el('canvas', 'rf-wheel', box), g = c.getContext('2d'), COL = ['#5b4bd6', '#e0a526', '#0f8f8c', '#c2437e', '#2f6fd0', '#d2622a']; c.width = c.height = R * 2 + 20;
      g.translate(R + 10, R + 10);
      cast.forEach(function (name, i) {
        var a = i * seg - Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a, a + seg); g.closePath(); g.fillStyle = COL[i % COL.length === 0 && i === n - 1 && n > 1 ? 1 : i % COL.length]; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
        g.save(); g.rotate(a + seg / 2); g.fillStyle = '#fff'; g.textAlign = 'right'; g.textBaseline = 'middle'; var text = brief(name, 16), size = Math.min(46, R * seg * 0.55); g.font = '700 ' + size + 'px Montserrat,system-ui,sans-serif'; var w = g.measureText(text).width; if (w > R - 110) g.font = '700 ' + size * (R - 110) / w + 'px Montserrat,system-ui,sans-serif'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 6; g.fillText(text, R - 26, 0); g.restore();
      });
      g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.lineWidth = 12; g.strokeStyle = '#ffd56b'; g.stroke(); g.beginPath(); g.arc(0, 0, 52, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 10; g.stroke();
      el('div', 'rf-pin', box);
      var off = (seeded(r.id)() - 0.5) * seg * 0.6, end = Math.PI * 2 * Math.max(3, Math.round(r.dur / 1100)) - (at + 0.5) * seg + off;
      return function (e) { var t = Math.min(1, e / (r.dur - 700)), p = 1 - Math.pow(1 - t, 3.4); c.style.transform = 'rotate(' + p * end + 'rad)'; };
    },
    // Letra por letra: tudo embaralhado, e as letras certas vão travando.
    letters: function (box, r) {
      var line = el('div', 'rf-letters', box), chars = Array.from(String(r.winner)), set = /^\d+$/.test(r.winner) ? '0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', spans = [], order, rnd = seeded(r.id), row = null;
      line.style.fontSize = Math.max(80, Math.min(240, 2100 / Math.max(4, chars.length))) + 'px';
      chars.forEach(function (ch) { if (/\s/.test(ch)) { row = null; el('i', 'gap', line); return; } if (!row) row = el('i', 'w', line); var s = el('b', '', row); s._c = ch; spans.push(s); });
      order = spans.map(function (_, i) { return i; }); for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = order[i]; order[i] = order[j]; order[j] = x; }
      return function (e) {
        var t = e / (r.dur - 400), beat = Math.floor(e / 70);
        order.forEach(function (which, k) { var s = spans[which], ok = t >= 0.25 + 0.75 * (k + 1) / order.length, text = ok ? s._c : set[(Math.imul(beat + 7, 2654435761) + which * 40503 >>> 8) % set.length]; if (s.textContent !== text) s.textContent = text; s.className = ok ? 'ok' : ''; });
      };
    },
    // Eliminação: os nomes vão saindo da tela, cada vez mais devagar, até sobrar um.
    out: function (box, r) {
      var cast = r.cast || r.sample, grid = el('div', 'rf-out', box), rnd = seeded(r.id), cells = cast.map(function (name) { var c = el('span', '', grid); c.textContent = brief(name, 22); return c; }), keep = cast.indexOf(r.winner), order = cells.map(function (_, i) { return i; }).filter(function (i) { return i !== keep; });
      grid.style.fontSize = (cast.length <= 6 ? 76 : cast.length <= 12 ? 60 : 46) + 'px';
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = order[i]; order[i] = order[j]; order[j] = x; }
      return function (e) { var t = Math.min(1, e / (r.dur - 600)), gone = Math.floor(order.length * (1 - Math.pow(1 - t, 2)) + 1e-6); order.forEach(function (which, k) { cells[which].className = k < gone ? 'gone' : k === gone ? 'hot' : ''; }); cells[keep].className = gone >= order.length ? 'ok' : ''; };
    },
    // Contagem regressiva com o anel fechando, e então o nome.
    count: function (box, r) {
      var c = el('div', 'rf-count', box), b = el('b', '', c), label = el('div', 'rf-say', box); label.textContent = r.numbers ? 'E o número é…' : 'E o nome é…';
      return function (e) { var left = Math.max(0, r.dur - e), s = Math.ceil(left / 1000), f = 1 - (left % 1000) / 1000; if (b.textContent !== String(s || '')) b.textContent = s || ''; b.style.transform = 'scale(' + (1.25 - f * 0.3) + ')'; b.style.opacity = String(1 - Math.max(0, f - 0.75) * 2.4); c.style.setProperty('--p', (1 - left / r.dur) * 100 + '%'); };
    },
  };
  /* Disco de luz desfocado feito só com gradiente (mesma conta do LetraMotion). */
  function glow(parent, color, radius, blur, pos, second) {
    var reach = radius + blur * 2.2;
    var stops = [[-2.2, 100], [-1.4, 92], [-0.7, 76], [0, 50], [0.7, 24], [1.4, 8], [2.2, 0]].map(function (s) { return 'color-mix(in srgb, ' + color + ' ' + s[1] + '%, transparent) ' + (((radius + s[0] * blur) / reach) * 100).toFixed(1) + '%'; });
    var e = el('div', 'st-glow' + (second ? ' b' : ''), parent);
    css(e, { width: reach * 2 + 'px', height: reach * 2 + 'px', margin: (radius - reach) + 'px', background: 'radial-gradient(circle closest-side, ' + stops.join(', ') + ')' });
    return css(e, pos);
  }
  function animated(layer, id) {
    var p = PAL[id] || PAL.midnight, i, e;
    layer.style.background = p[0];
    glow(layer, p[1], 442, 110, { top: '8%', left: '12%' });
    glow(layer, p[2], 461, 125, { bottom: '-5%', right: '8%' }, true);
    if (id === 'aurora' || id === 'nebula' || id === 'prism') for (i = 0; i < 5; i++) css(el('div', 'st-band', layer), { left: (-18 + i * 24) + '%', top: (4 + i * 14) + '%', width: '70%', height: (10 + i * 3) + '%', background: 'radial-gradient(ellipse 50% 50%,' + (i % 2 ? p[2] : p[1]) + ',transparent)', rotate: (-20 + i * 7) + 'deg', animationDuration: (13 + i * 3) + 's', animationDelay: (-i * 2.7) + 's' });
    if (id === 'sunrise') el('div', 'st-sun', layer);
    if (id === 'ocean') for (i = 0; i < 5; i++) css(el('div', 'st-ring', layer), { border: '2px solid ' + (i % 2 ? 'rgba(92,221,255,.12)' : 'rgba(83,157,255,.12)'), bottom: (-18 + i * 7) + '%', animationDuration: (7 + i * 1.3) + 's', animationDelay: (-i * 1.9) + 's' });
    if (id === 'rain') {
      for (i = 0; i < 54; i++) css(el('span', 'st-drop', layer), { left: ((i * 37 + 9) % 100) + '%', height: (24 + i % 5 * 8) + 'px', opacity: 0.2 + (i % 5) * 0.06, animationDuration: (1.6 + (i % 4) * 0.7) + 's', animationDelay: (-((i * 61) % 100) / 100 * 4) + 's' });
    } else {
      var tint = id === 'gold' || id === 'sunrise' || id === 'ember' ? '#ffd996' : id === 'forest' ? '#a9f2c8' : '#dce3ff';
      var count = id === 'starlight' ? 58 : id === 'gold' ? 36 : 24;
      for (i = 0; i < count; i++) {
        var size = 2 + i % (id === 'gold' ? 4 : 3);
        e = css(el('span', 'st-dot', layer), { left: (4 + (i * 67 + 11) % 92) + '%', top: (4 + (i * 43 + 7) % 92) + '%', width: size + 'px', height: size + 'px', background: tint, boxShadow: '0 0 ' + (id === 'starlight' ? 8 : 12) + 'px ' + tint, animationDuration: (3 + (i % 17) * 0.35) + 's', animationDelay: (-(i * 1.7) % 9) + 's' });
        if (id === 'prism' && i % 4 === 0) e.style.borderRadius = '0';
      }
    }
    el('div', 'st-vig', layer);
  }
  function swatch(bg) {
    if (!bg || bg.type === 'none') return 'repeating-conic-gradient(#2a2c38 0% 25%, #1d1f29 0% 50%) 50% / 16px 16px';
    if (bg.type === 'color') return bg.color || '#000';
    if (bg.type === 'image' && bg.media) return '#000 url(/media/' + bg.media + ') center/cover';
    if (bg.type === 'video') return 'linear-gradient(135deg,#222,#444)';
    return (PAL[bg.id] || PAL.midnight)[0];
  }

  /** Reduz a letra até caber na caixa. */
  function fit(node, boxW, boxH, max, min) {
    var size = max;
    node.style.fontSize = size + 'px';
    for (var guard = 0; guard < 40 && size > min && (node.scrollHeight > boxH + 1 || node.scrollWidth > boxW + 1); guard++) { size = Math.max(min, Math.floor(size * 0.94)); node.style.fontSize = size + 'px'; }
    return size;
  }

  function Stage(host, opts) {
    opts = opts || {};
    host.classList.add('st-host'); if (opts.clear) host.classList.add('clear');
    var W = 1920, tight = false; // imagem larga (projetores unidos): ver size()
    var st = el('div', 'st', host), bgs = el('div', 'st-bgs', st), medias = el('div', 'st-medias', st), texts = el('div', 'st-texts', st), countEl = el('div', 'st-count', st), raffleEl = el('div', 'st-raffle', st), alertEl = el('div', 'st-alert', st), black = el('div', 'st-black', st);
    var countText = el('div', 'ct', countEl), countTime = el('div', 'cn', countEl);
    var alertSpan = el('span', '', alertEl), raffleTitle = el('h2', '', raffleEl), raffleFx = el('div', 'fx', raffleEl), raffleDraw = null, raffleLoop = 0, raffleName = el('div', 'name', raffleEl), raffleSub = el('div', 'sub', raffleEl);
    var keys = { bg: null, media: null, text: null, raffle: null }, view = null, video = null, tube = null, timer = null;

    function resize() { var w = host.clientWidth, h = host.clientHeight, k = Math.min(w / W, h / H) || 0.001; st.style.transform = 'translate(' + (-W * k / 2) + 'px,' + (-H * k / 2) + 'px) scale(' + k + ')'; }
    /** Projetores unidos: o palco fica mais largo que 16:9 e os vídeos andam colados no relógio, para não aparecer fantasma na emenda. */
    function size(width, strict) { width = Math.round(width || 1920); if (width === W && tight === !!strict) return; W = width; tight = !!strict; st.style.width = W + 'px'; keys = { bg: null, media: null, text: null, raffle: null }; resize(); if (view) { var v = view; update(v); } }
    /** Aproxima o vídeo do ponto certo mudando de leve a velocidade; só pula quando está longe. */
    function follow(v, target, loop) {
      var len = v.duration, off; if (!isFinite(len) || !(len > 0) || v.readyState < 2 || v.seeking) return;
      off = target - v.currentTime; if (loop) { if (off > len / 2) off -= len; else if (off < -len / 2) off += len; }
      if (Math.abs(off) > 0.35) { v.playbackRate = 1; try { v.currentTime = Math.max(0, Math.min(len - 0.05, target + 0.06)); } catch (e) { /* ainda carregando */ } return; }
      var max = opts.audio && !v.muted ? 0.02 : 0.1, rate = Math.abs(off) < 0.008 ? 1 : 1 + Math.max(-max, Math.min(max, off)); if (Math.abs(v.playbackRate - rate) > 0.002) v.playbackRate = rate;
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);

    /** Transição em vigor: a do tema que está no ar, quando ele define uma; senão, a geral das Configurações. */
    function transOf() {
      var g = view && view.trans || {}, th = view && view.theme || {};
      return { style: th.transStyle || g.style, time: th.transStyle ? th.transTime : g.time, text: th.transText || g.text, textTime: th.transText ? th.transTextTime : g.textTime };
    }
    /** O som do vídeo (ou áudio) que está saindo abaixa junto com a imagem, em vez de cortar no fim. */
    function fadeSound(layer, seconds) {
      var players = layer.querySelectorAll('video,audio'), frame = layer.querySelector('iframe'), steps = Math.max(1, Math.round(seconds * 20)), n = 0;
      if (!opts.audio || (!players.length && !frame) || !(seconds > 0)) return;
      var start = Array.prototype.map.call(players, function (p) { return p.volume; }), tubeStart = tube && tube.frame === frame && tube.volume >= 0 ? tube.volume : 100;
      var timer = setInterval(function () {
        n++; var k = Math.max(0, 1 - n / steps);
        Array.prototype.forEach.call(players, function (p, i) { try { p.volume = start[i] * k; } catch (e) { /* já removido */ } });
        if (frame && frame.contentWindow) { try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [Math.round(tubeStart * k)] }), 'https://www.youtube.com'); } catch (e) { /* já removido */ } }
        if (n >= steps) clearInterval(timer);
      }, 50);
    }
    /** Tira a camada e solta o vídeo na hora. Só remover da página deixava o arquivo aberto e o decodificador ocupado:
     *  trocando rápido, as conexões acabavam e tudo travava. */
    function bye(old) { free(old); if (old.parentNode) old.remove(); }
    function free(node) { Array.prototype.forEach.call(node.querySelectorAll('video,audio'), function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* já solto */ } }); }
    /** Cross fade de verdade: a tela nova aparece por cima da antiga, que só sai no fim. Assim não escurece no meio da troca.
     *  how: 'under' = outra camada está saindo por cima (aparece já pronta, embaixo); 'cover' = outra camada está entrando por cima (espera ela cobrir). */
    function dissolve(container, build, how, d) {
      var olds = Array.prototype.slice.call(container.children), trans = 'opacity ' + d + 's linear';
      // Trocas em sequência: o que nem chegou a aparecer sai já, e ficam no máximo as duas camadas de cima para dissolver.
      olds = olds.filter(function (old) { if (old.classList.contains('on')) return true; bye(old); return false; });
      while (olds.length > 2) bye(olds.shift());
      olds.forEach(function (old) { if (!old.dataset.gone) { old.dataset.gone = '1'; fadeSound(old, d); } });
      var drop = function (ms) { setTimeout(function () { olds.forEach(bye); }, ms); };
      if (!build) { if (how !== 'cover') olds.forEach(function (old) { old.style.transition = trans; old.style.opacity = '0'; }); drop(how === 'cover' ? d * 1000 + 1500 : d * 1000 + 80); return null; }
      var layer = el('div', '', container); build(layer); layer.style.transition = how === 'under' ? 'none' : trans;
      var begun = false, begin = function () {
        if (begun) return; begun = true;
        if (layer.dataset.gone || !layer.parentNode) return;
        void layer.offsetWidth; layer.classList.add('on'); drop(d * 1000 + 80);
      };
      // Espera a imagem ou o primeiro quadro do vídeo carregar, para não dissolver para uma tela preta.
      var pic = how === 'under' ? null : layer.querySelector('img,video');
      if (!pic || (pic.tagName === 'IMG' ? pic.complete : pic.readyState >= 2)) begin();
      else { pic.addEventListener(pic.tagName === 'IMG' ? 'load' : 'loadeddata', begin); pic.addEventListener('error', begin); setTimeout(begin, 1200); }
      return layer;
    }
    /** Troca de tela (fundo ou mídia) no estilo escolhido: corte, cross fade, fade (sai e depois entra), deslizar ou zoom. */
    function swap(container, build, how) {
      var t = transOf(), style = opts.still ? 'cut' : t.style || 'cross', d = style === 'cut' ? 0 : t.time == null ? 0.6 : Number(t.time), half = d / 2;
      var ease = 's cubic-bezier(.4,0,.2,1) ';
      if (style === 'cross' && d > 0) return dissolve(container, build, how, d);
      var before = Array.prototype.slice.call(container.children); while (before.length > 2) bye(before.shift());
      before.forEach(function (old) {
        if (old.dataset.gone) return;
        old.dataset.gone = '1'; old.style.zIndex = '1';
        if (style === 'fade') old.style.transition = 'opacity ' + half + ease + '0s';
        else if (style === 'slide') { old.style.transition = 'transform ' + d + ease + '0s'; old.style.transform = 'translateX(-100%)'; }
        else if (style === 'zoom') { old.style.transition = 'opacity ' + d + ease + '0s, transform ' + d + ease + '0s'; old.style.transform = 'scale(.88)'; }
        else old.style.transition = 'opacity ' + d + ease + '0s';
        if (style !== 'slide') old.style.opacity = '0';
        fadeSound(old, d);
        setTimeout(function () { bye(old); }, d * 1000 + 80);
      });
      if (!build) return null;
      var layer = el('div', '', container); layer.style.zIndex = '2'; build(layer);
      if (style === 'cut') { layer.style.transition = 'none'; layer.classList.add('on'); return layer; }
      if (style === 'slide') { layer.style.opacity = '1'; layer.style.transform = 'translateX(100%)'; layer.style.transition = 'transform ' + d + ease + '0s'; }
      else if (style === 'zoom') { layer.style.transform = 'scale(1.14)'; layer.style.transition = 'opacity ' + d + ease + '0s, transform ' + d + ease + '0s'; }
      else if (style === 'fade') layer.style.transition = 'opacity ' + half + ease + half + 's';
      else layer.style.transition = 'opacity ' + d + ease + '0s';
      void layer.offsetWidth; layer.classList.add('on'); layer.style.transform = 'none';
      return layer;
    }
    /** Repetição sem corte seco: perto do fim, o vídeo dissolve no próprio começo (cross) ou apaga e acende (fade). */
    function softLoop(first, style, want) {
      var box = first.parentNode, now = first, other = null, veil = null, busy = false;
      first.loop = false;
      var start = function (v) { try { v.currentTime = 0; } catch (e) { /* ainda sem dados */ } var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      if (style === 'fade') { veil = el('div', '', box); css(veil, { position: 'absolute', inset: '0', background: '#000', opacity: '0', zIndex: '3' }); }
      var timer = setInterval(function () {
        if (!box.isConnected) { clearInterval(timer); return; }
        var len = now.duration; if (!isFinite(len) || !(len > 0)) return;
        var d = Math.min(want, len / 3), left = len - now.currentTime;
        if (style === 'fade') {
          if (!busy && (left <= d / 2 || now.ended)) {
            busy = true; veil.style.transition = 'opacity ' + d / 2 + 's linear'; veil.style.opacity = '1';
            setTimeout(function () { start(now); veil.style.opacity = '0'; setTimeout(function () { busy = false; }, d * 500 + 200); }, Math.max(d * 500, left * 1000));
          }
          return;
        }
        // O segundo player só é criado perto da primeira emenda, para não pesar antes da hora.
        if (!other && left < d + 4) { other = el('video', '', box); other.muted = true; other.playsInline = true; other.preload = 'auto'; other.style.opacity = '0'; other.src = first.src; }
        if (busy || !other || !(left <= d || now.ended)) return;
        if (other.readyState < 2) { if (now.ended) start(now); return; }
        busy = true; var next = other, old = now;
        next.style.zIndex = '2'; old.style.zIndex = '1'; next.style.transition = 'none'; next.style.opacity = '0'; start(next); void next.offsetWidth;
        next.style.transition = 'opacity ' + d + 's linear'; next.style.opacity = '1'; now = next; other = old;
        setTimeout(function () { old.pause(); old.style.transition = 'none'; old.style.opacity = '0'; try { old.currentTime = 0; } catch (e) { /* ok */ } busy = false; }, d * 1000 + 120);
      }, 60);
      box.seam = function () { if (isFinite(now.duration) && !busy) now.currentTime = Math.max(0, now.duration - Math.min(want, now.duration / 3) - 1.2); };
    }
    function setBackground(bg, how) {
      swap(bgs, !bg || bg.type === 'none' ? null : function (layer) {
        if (bg.type === 'color') layer.style.background = bg.color || '#000';
        else if (bg.type === 'image' && bg.media) { layer.style.background = '#000'; var img = el('img', '', el('div', 'st-bgfill', layer)); img.src = '/media/' + bg.media; }
        else if (bg.type === 'video' && bg.media) { layer.style.background = '#000'; var v = el('video', '', el('div', 'st-bgfill', layer)); v.muted = true; v.loop = bg.loop !== false; if (tight) v.dataset.tight = '1'; else if (v.loop && (bg.loopStyle === 'cross' || bg.loopStyle === 'fade')) softLoop(v, bg.loopStyle, Number(bg.loopTime) || 1); v.autoplay = true; v.playsInline = true; v.src = '/media/' + bg.media; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else animated(layer, bg.id);
        el('div', 'st-dim', layer).style.opacity = Math.min(0.9, bg.dim || 0);
      }, how);
    }
    function setMedia(media) {
      video = null; tube = null;
      swap(medias, !media ? null : function (layer) {
        if (media.kind === 'youtube') {
          var yt = media.yt || {};
          if (opts.thumb) { layer.style.background = yt.v ? '#000 url(https://i.ytimg.com/vi/' + yt.v + '/hqdefault.jpg) center/contain no-repeat' : '#000'; var tag = el('div', 'st-audio', layer); tag.style.cssText = 'background:rgba(0,0,0,.6);padding:20px 40px;border-radius:20px;font-size:54px'; tag.textContent = '▶ YouTube · ' + (media.name || ''); return; }
          var v = view.video || {}, startAt = v.playing ? Math.max(0, Math.floor((window.DS ? DS.now() : Date.now()) / 1000 - v.t0 / 1000)) : Math.floor(v.pos || 0);
          var frame = el('iframe', '', layer); frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; frame.referrerPolicy = 'strict-origin-when-cross-origin'; // sem o Referer o YouTube recusa (erro 153)
          frame.style.cssText = 'width:100%;height:100%;border:0';
          frame.src = 'https://www.youtube.com/embed/' + (yt.v || '') + '?autoplay=1&controls=0&rel=0&playsinline=1&enablejsapi=1&iv_load_policy=3&mute=' + (opts.audio ? 0 : 1) + (startAt > 1 && !yt.list && !yt.live ? '&start=' + startAt : '') + (yt.list ? '&listType=playlist&list=' + encodeURIComponent(yt.list) : '') + (v.loop && yt.v && !yt.list && !yt.live ? '&loop=1&playlist=' + yt.v : '') + '&origin=' + encodeURIComponent(location.origin);
          tube = { frame: frame, playing: true, t0: v.t0, volume: -1, ready: false, live: !!yt.live, hint: !!yt.live, startAt: startAt };
          frame.addEventListener('load', function () { if (tube && tube.frame === frame) { tube.ready = true; tube.playing = null; listen(tube); } });
        }
        else if (media.kind === 'image') el('img', '', layer).src = '/media/' + media.id;
        else if (media.kind === 'video' || media.kind === 'audio') {
          if (media.kind === 'audio') { var box = el('div', 'st-audio', layer); el('b', '', box).textContent = '♪'; el('span', '', box).textContent = media.name || ''; }
          video = el(media.kind, '', layer); video.playsInline = true; video.preload = 'auto'; video.muted = !opts.audio; video.src = '/media/' + media.id;
        }
      });
      syncVideo();
    }
    function tubeSend(func, args) { try { tube.frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), 'https://www.youtube.com'); } catch (e) { /* ainda carregando */ } }
    /** Pede ao player que conte o que está acontecendo: se é ao vivo, se tocou e se deu erro. */
    function listen(t) {
      var n = 0, ask = setInterval(function () { if (tube !== t || t.heard || n++ > 20) { clearInterval(ask); return; } try { t.frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com'); } catch (e) { /* ainda carregando */ } tubeSend('addEventListener', ['onError']); tubeSend('addEventListener', ['onStateChange']); }, 400);
    }
    function tubeNews(e) {
      if (!tube || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || e.source !== tube.frame.contentWindow) return;
      var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
      if (!d) return; tube.heard = true;
      if (d.event === 'onError') { tube.error = Number(d.info) || 1; if (opts.onTube) opts.onTube({ error: tube.error }); return; }
      var info = d.info && typeof d.info === 'object' ? d.info : null; if (!info) return;
      if (info.videoData && typeof info.videoData.isLive === 'boolean') {
        var was = tube.live; tube.live = info.videoData.isLive;
        // Link de transmissão que já terminou é um vídeo comum: entra no ponto certo.
        if (was && !tube.live && tube.hint && tube.startAt > 3) tubeSend('seekTo', [tube.startAt, true]);
        if (!was && tube.live && tube.startAt > 1) tubeSend('seekTo', [1e9, true]);
        tube.hint = false; tube.startAt = 0;
      }
      if (info.playerState !== undefined && info.playerState !== tube.state) { tube.state = info.playerState; if (info.playerState === 1) tube.error = 0; if (opts.onTube) opts.onTube({ state: tube.state, live: tube.live }); }
    }
    window.addEventListener('message', tubeNews);
    function syncTube() {
      var v = view.video || {}, playing = !!v.playing && view.mode !== 'black' && view.mode !== 'hide';
      if (!tube.ready) return;
      if (tube.t0 !== v.t0 && v.playing) { tube.t0 = v.t0; tubeSend('seekTo', [tube.live ? 1e9 : Math.max(0, (window.DS ? DS.now() : Date.now()) / 1000 - v.t0 / 1000), true]); }
      if (tube.playing !== playing) { tube.playing = playing; tubeSend(playing ? 'playVideo' : 'pauseVideo'); }
      var volume = Math.round((v.volume == null ? 1 : v.volume) * 100);
      if (opts.audio && tube.volume !== volume) { tube.volume = volume; tubeSend('setVolume', [volume]); }
    }
    function syncVideo() {
      if (tube && view) { syncTube(); return; }
      if (!video || !view) return;
      var v = view.video || {}, target = v.playing ? (tight ? Date.now() : window.DS ? DS.now() : Date.now()) / 1000 - v.t0 / 1000 : v.pos || 0, duration = video.duration;
      video.loop = !!v.loop; if (opts.audio) video.volume = v.volume == null ? 1 : v.volume;
      if (isFinite(duration) && duration > 0) { if (v.loop) target = target % duration; else if (target > duration) target = duration; }
      var playing = v.playing && view.mode !== 'black' && view.mode !== 'hide' && !(isFinite(duration) && !v.loop && target >= duration);
      if (tight && playing && !video.paused) { follow(video, target, !!v.loop); return; }
      if (Math.abs(video.currentTime - target) > (playing ? 0.6 : 0.05) && (video.readyState > 0)) { try { video.currentTime = Math.max(0, target); } catch (e) { /* ainda carregando */ } }
      if (playing && video.paused) { var now = video, p = now.play(); if (p && p.catch) p.catch(function () { if (video !== now) return; now.muted = true; var q = now.play(); if (q && q.catch) q.catch(function () {}); }); }
      if (!playing && !video.paused) video.pause();
    }

    var refitting = false;
    /** Escreve o texto separando as palavras em destaque, cada uma com o efeito e a cor do tema. */
    function fill(parent, text, slide, theme, delay) {
      if (!slide.hl || !slide.hl.length) { parent.textContent = text; return; }
      text.split(/(\s+)/).forEach(function (part) {
        if (!part || /^\s+$/.test(part) || slide.hl.indexOf(bare(part)) < 0) { parent.appendChild(document.createTextNode(part)); return; }
        var m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(part);
        // A pontuação fica colada na palavra, sem poder cair sozinha na linha de baixo.
        var whole = el('span', '', parent); whole.style.whiteSpace = 'nowrap';
        if (m[1]) whole.appendChild(document.createTextNode(m[1]));
        mark(el('span', '', whole), theme, delay).textContent = m[2];
        if (m[3]) whole.appendChild(document.createTextNode(m[3]));
      });
    }
    function mark(node, theme, delay) {
      node.className += ' st-hl st-hl-' + (theme.hlStyle || 'pop') + (opts.still && !refitting ? ' still' : '');
      // A palavra cresce e troca de fonte de verdade: o ajuste de tamanho da letra já conta com ela maior.
      var size = theme.hlSize == null ? 160 : theme.hlSize, font = theme.hlFont == null ? 'Bebas Neue' : theme.hlFont;
      if (size > 100) { node.style.fontSize = size / 100 + 'em'; node.style.lineHeight = '1.02'; }
      if (font) { node.style.fontFamily = '"' + font + '",system-ui,sans-serif'; if (font === 'Bebas Neue' || font === 'Archivo Black') node.style.fontWeight = '400'; }
      node.style.setProperty('--hc', theme.hlColor || '#ffd24a'); node.style.setProperty('--ht', theme.hlTime || 1); node.style.setProperty('--hd', (refitting ? 0 : delay + hlCount++ * 180 * (theme.hlTime || 1) - Math.max(0, resume)) + 'ms');
      return node;
    }
    var hlCount = 0, resume = -1, textAt = 0, textWait = 0;
    function setText(slide, theme) {
      hlCount = 0;
      var tr = transOf(), tStyle = opts.still || resume >= 0 ? 'cut' : tr.text || 'cross', tTime = tStyle === 'cut' ? 0 : tr.textTime == null ? 0.3 : Number(tr.textTime), outTime = tStyle === 'fade' ? tTime / 2 : tTime, wait = tStyle === 'fade' ? tTime / 2 : 0;
var leaveMs = 0;
      Array.prototype.slice.call(texts.children).forEach(function (old) {
        if (resume >= 0) { old.remove(); return; } if (old.classList.contains('out') && old.going) return;
        // Saída escolhida no tema: a letra antiga sai com o efeito dela e a nova espera um pouco.
        var bye = !opts.still && old.leave ? old.leave() : 0;
        if (bye) { old.going = true; leaveMs = Math.max(leaveMs, bye); setTimeout(function () { old.remove(); }, bye + 40); return; }
        old.style.transition = 'opacity ' + outTime + 's ease'; old.classList.add('out'); setTimeout(function () { if (old.parentNode) old.remove(); }, outTime * 1000 + 60);
      });
      if (leaveMs) wait = leaveMs / 1000 * 0.6;
      if (resume < 0) { textAt = performance.now(); textWait = wait; } else wait = textWait;
      if (!slide || !slide.text || !theme) return;
      var layer = el('div', '', texts), anim = opts.still ? 'none' : theme.anim, lower = theme.layout === 'lower';
      if (tStyle !== 'cut' && tTime > 0) { layer.style.opacity = '0'; layer.style.transition = 'opacity ' + (leaveMs ? 0.2 : Math.max(0, tTime - wait)) + 's ease ' + wait + 's'; requestAnimationFrame(function () { requestAnimationFrame(function () { layer.style.opacity = '1'; }); }); }
      var color = slide.chorus && theme.chorusOn ? theme.chorusColor : theme.color, box, txt, txt2 = null, boxW, boxH, max = theme.size;
      if (lower) {
        box = el('div', 'st-lower' + (anim === 'none' ? '' : ' in'), layer); box.style.setProperty('--st-accent', theme.chorusColor);
        if (theme.footer && slide.footer) el('div', 'st-ref', box).textContent = slide.footer;
        txt = el('div', 'st-txt', box); boxW = W * 0.92 - 96; boxH = 250; max = Math.min(max, 62); anim = 'none';
      } else {
        var mx = W * theme.margin / 100, my = H * (theme.marginY == null ? theme.margin : theme.marginY) / 100, footH = theme.footer && slide.footer ? Math.max(34, Math.min(50, theme.size * 0.42)) * 1.9 * (theme.refSize || 100) / 100 : 0, footTop = theme.refPos === 'top';
        box = css(el('div', 'st-box', layer), { transform: 'translate(' + (W * (theme.posX || 0) / 100) + 'px,' + (H * (theme.posY || 0) / 100) + 'px)', left: mx + 'px', right: mx + 'px', top: (my + (footTop ? footH : 0)) + 'px', bottom: (my + (footTop ? 0 : footH)) + 'px', justifyContent: theme.valign === 'top' ? 'flex-start' : theme.valign === 'bottom' ? 'flex-end' : 'center' });
        txt = el('div', 'st-txt', box); boxW = W - mx * 2; boxH = H - my * 2 - footH;
        if (slide.text2) { box.style.flexDirection = 'row'; box.style.alignItems = theme.valign === 'top' ? 'flex-start' : theme.valign === 'bottom' ? 'flex-end' : 'center'; box.style.gap = '70px'; txt2 = el('div', 'st-txt', box); boxW = (boxW - 70) / 2; txt.style.flex = txt2.style.flex = '0 0 calc(50% - 35px)'; txt.style.minWidth = txt2.style.minWidth = '0'; }
        if (footH) css(el('div', 'st-foot', layer), footTop ? { top: my + 'px', fontSize: footH / 1.9 + 'px', color: theme.chorusColor, fontFamily: '"' + theme.font + '",system-ui,sans-serif', textShadow: '0 2px 10px rgba(0,0,0,.6)' } : { bottom: my + 'px', fontSize: footH / 1.9 + 'px', color: theme.chorusColor, fontFamily: '"' + theme.font + '",system-ui,sans-serif', textShadow: '0 2px 10px rgba(0,0,0,.6)' }).textContent = slide.footer;
      }
      css(txt, { fontFamily: '"' + theme.font + '",system-ui,sans-serif', fontWeight: theme.bold ? '700' : '500', color: color, textAlign: lower ? 'left' : theme.align, lineHeight: String(theme.lineHeight), textTransform: theme.upper ? 'uppercase' : 'none', whiteSpace: slide.nowrap ? 'nowrap' : '', textShadow: theme.shadow ? '0 4px 18px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.65)' : 'none' });
      if (theme.outline > 0) { txt.style.webkitTextStroke = theme.outline + 'px ' + theme.outlineColor; txt.style.paintOrder = 'stroke fill'; }
      var slow = theme.animTime || 1, enter = findRx(ENTRY, anim) || findRx(ENTRY, 'fade'), frozen = opts.still && !refitting, exit = lower || frozen || txt2 ? null : findRx(EXIT, theme.animOut || ''), stay = lower || frozen || txt2 ? '' : theme.stay || '', past = Math.max(0, resume);
      var count = slide.text.replace(/\s/g, '').length, unit = enter.unit; if (unit === 'letter' && count > 170) unit = 'word'; // texto comprido: por palavra, para não pesar
      var outUnit = exit && exit.id ? exit.unit === 'letter' && count > 170 ? 'word' : exit.unit : 'block', fine = unit === 'letter' || outUnit === 'letter', total = enter.time * slow * 1000, hlDelay = wait * 1000 + (enter.id === 'none' ? 150 : total * 0.75);
      if (txt2) {
        // Duas versões lado a lado: mesmo estilo e mesmo tamanho de letra nas duas.
        slide.text.split('\n').forEach(function (line) { fill(el('div', 'st-line', txt), line || ' ', slide, theme, hlDelay); });
        txt2.style.cssText = txt.style.cssText; fill(txt2, slide.text2, slide, theme, hlDelay); txt2.style.borderLeft = '3px solid ' + theme.chorusColor; txt2.style.paddingLeft = '50px'; txt.style.boxSizing = txt2.style.boxSizing = 'border-box'; txt.style.textAlign = txt2.style.textAlign = 'left';
        var size = Math.min(fit(txt, boxW, boxH, max, 22), fit(txt2, boxW, boxH, max, 22)); txt.style.fontSize = txt2.style.fontSize = size + 'px';
        if (enter.id !== 'none') playUnits([{ node: txt, offset: 0 }, { node: txt2, offset: 0 }], findRx(ENTRY, 'fade'), 600 * slow, wait * 1000, past);
        return;
      }
      var hold = el('div', 'st-hold', txt), whole = el('div', 'st-whole', hold), U = { block: [{ node: whole, offset: 0 }], line: [], word: [], letter: [] };
      var script = SCRIPTS.indexOf(theme.font) >= 0, plan = lower ? null : compose(slide.text, theme.mount, slide.hl), mat = lower ? '' : theme.mat || '', cut = 0, accent = theme.hlColor || '#ffd24a';
      // A palavra forte pode entrar com um efeito só dela, um pouco depois do texto de apoio.
      var enterK = plan && theme.keyAnim && /^(hero|side|over|under|circle|repeat)$/.test(theme.mount) ? findRx(ENTRY, theme.keyAnim) : null, UK = { line: [], word: [], letter: [] }, totalK = enterK ? enterK.time * slow * 1000 : 0, delayK = wait * 1000 + (enter.id === 'none' ? 0 : total * 0.45), done = enterK ? Math.max(total, delayK - wait * 1000 + totalK) : enter.id === 'none' ? 0 : total, caps = plan && theme.soft === 'caps', keyCase = { lower: 'lowercase', asis: 'none' }[theme.keyCase] || 'uppercase';
      if (enterK && enterK.unit === 'letter') fine = true; var wordy = unit === 'word' || outUnit === 'word' || enterK && enterK.unit === 'word';
      if (mat === 'paper') { fine = count <= 110; if (unit === 'word' && fine) unit = 'word'; }
      // Fonte cursiva só serve de apoio à palavra forte: o texto comprido sai na fonte da palavra forte, que se lê de longe.
      if (theme.mount && !plan && script && theme.font2) { txt.style.fontFamily = '"' + theme.font2 + '",system-ui,sans-serif'; }
      txt.style.setProperty('--ma', accent); txt.style.setProperty('--mc', color); if (mat) { if (theme.shadow) txt.style.textShadow = '0 3px 9px rgba(0,0,0,.5)'; }
      /** Pedaço de texto com o acabamento. */
      function leaf(parent, text, role) {
        var use = role === 'hollow' ? 'hollow' : mat && (!theme.matKey || role === 'key' || !plan) ? mat : '';
        if (!use) { parent.appendChild(document.createTextNode(text)); return; }
        var m = el('span', 'st-m st-m-' + use, parent); m.textContent = text; m.dataset.t = text;
        if (TEXTURED.indexOf(use) >= 0) { useTexture(use); m.style.setProperty('--tx', 'var(--tx-' + use + ')'); var tx = chance(++cut) * 2.4, ty = chance(cut + 50) * 2.4, tw = { gems: [1.3, 1.3], liquid: [3.4, 1.9], foil: [3, 3] }[use] || [2.4, 2.4]; m.style.setProperty('--tp', tx.toFixed(2) + 'em ' + ty.toFixed(2) + 'em'); m.style.setProperty('--te', (tx + tw[0]).toFixed(2) + 'em ' + (ty + tw[1]).toFixed(2) + 'em'); if (!frozen && count <= 90) m.classList.add('live'); }
        if (use === 'paper') { var p = PAPERS[Math.floor(chance(++cut) * PAPERS.length)]; css(m, { background: p[0], color: p[1], transform: 'rotate(' + ((chance(cut + 90) - 0.5) * 11).toFixed(1) + 'deg)', fontFamily: '"' + CUTFONTS[Math.floor(chance(cut + 180) * CUTFONTS.length)] + '",sans-serif' }); }
      }
      function putLine(row, line, role) {
        var inner = el('span', 'st-in', row), words = [], glyphs = [], L = role === 'key' && enterK ? UK : U; L.line.push({ node: inner, offset: 0 });
        var marked = !plan && slide.hl && slide.hl.length;
        if (!fine && !wordy && (!marked || !mat)) { if (marked) fill(inner, line || ' ', slide, theme, hlDelay); else leaf(inner, line || ' ', role); return; }
        if (!line.trim()) inner.textContent = ' ';
        line.split(/(\s+)/).forEach(function (part) {
          if (!part) return; if (/^\s+$/.test(part)) { inner.appendChild(document.createTextNode(' ')); return; }
          var word = el('span', 'st-u', inner), m = marked && slide.hl.indexOf(bare(part)) >= 0 && /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(part); words.push({ node: word });
          if (!fine) { if (m) fill(word, part, slide, theme, hlDelay); else leaf(word, part, role); return; }
          (m ? [[m[1]], [m[2], 1], [m[3]]] : [[part]]).forEach(function (bit) { if (!bit[0]) return; var into = bit[1] ? mark(el('span', '', word), theme, hlDelay) : word; Array.from(bit[0]).forEach(function (ch) { var u = units(into, ''); if (bit[1]) u.textContent = ch; else leaf(u, ch, role); glyphs.push({ node: u }); }); });
        });
        words.forEach(function (w, i) { w.offset = i - (words.length - 1) / 2; L.word.push(w); }); glyphs.forEach(function (g, i) { g.offset = i - (glyphs.length - 1) / 2; L.letter.push(g); });
      }
      function keyRow(parent, text) {
        var f2 = theme.font2 || theme.font, k = el('div', 'st-line st-key' + (SCRIPTS.indexOf(f2) >= 0 ? ' script' : ''), parent); text = text.replace(/[,.;:]+$/, '') || text;
        css(k, { fontFamily: '"' + f2 + '",system-ui,sans-serif', fontSize: (2.5 * (KEYSCALE[f2] || 1)).toFixed(2) + 'em' }); if ((keyCase === 'uppercase' ? /ç/i : /[çgjpqy]/i).test(text)) k.classList.add('tail'); if (SCRIPTS.indexOf(f2) < 0) k.style.textTransform = keyCase; if (!mat) k.style.color = accent; putLine(k, text, 'key');
        if (theme.mount === 'repeat') [-1, 1].forEach(function (side) { var g = el('div', 'st-again', k); g.style[side < 0 ? 'bottom' : 'top'] = '82%'; g.textContent = text; if (!opts.still) run(g, [{ opacity: 0, transform: 'translateY(' + -side * 45 + '%)' }, { opacity: 0.55, transform: 'none' }], 900 * slow, wait * 1000 + done * 0.7, past); });
        if (theme.mount === 'under' || theme.mount === 'circle') {
          var ring = theme.mount === 'circle', ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', ring ? '0 0 400 160' : '0 0 400 40'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', ring ? 'st-ring' : 'st-stroke');
          (ring ? ['M52 96C28 40 150 8 236 12c96 4 150 34 142 78-9 44-112 62-206 56C80 140 14 112 30 66 44 30 130 10 214 6'] : ['M6 20C90 8 210 6 392 13', 'M58 33C150 24 240 23 330 28']).forEach(function (p, i) { var line = document.createElementNS(ns, 'path'); line.setAttribute('d', p); line.setAttribute('pathLength', 1); svg.appendChild(line); if (!opts.still) run(line, [{ strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 }, { strokeDasharray: '1 1', strokeDashoffset: 0.96, opacity: 1, offset: 0.04 }, { strokeDasharray: '1 1', strokeDashoffset: 0, opacity: 1 }], (ring ? 900 : 480) * slow, wait * 1000 + done * 0.75 + i * 260, past); });
          k.appendChild(svg);
        }
        return k;
      }
      function softRows(parent, lines) { lines.forEach(function (x) { putLine(el('div', 'st-line', parent), x, ''); }); }
      if (!plan && !lower && /^(Great Vibes|Allura)$/.test(theme.font)) max = Math.round(max * 1.5); // letra miúda por natureza
      if (!plan) slide.text.split('\n').forEach(function (line) { putLine(el('div', 'st-line', whole), line, ''); });
      else {
        whole.classList.add('st-plan', 'al-' + theme.align); if (caps) whole.classList.add('soft-caps'); else if (script) whole.classList.add('soft-script');
        plan.forEach(function (g) {
          if (g.kind === 'plain') { softRows(whole, g.lines); return; }
          if (g.kind === 'alt') { g.lines.forEach(function (x, i) { var row = el('div', 'st-line st-altl', whole); row.style.fontFamily = '"' + (theme.font2 || theme.font) + '",system-ui,sans-serif'; putLine(row, x, i % 2 ? 'hollow' : 'key'); }); return; }
          if (g.kind === 'poster') {
            var rows = g.lines.map(function (x) { var row = el('div', 'st-line st-post', whole); row.style.fontFamily = '"' + (theme.font2 || theme.font) + '",system-ui,sans-serif'; putLine(row, x, 'key'); return row; });
            txt.style.fontSize = '100px'; var wide = rows.map(function (x) { return x.firstChild.offsetWidth || 1; }), most = Math.max.apply(null, wide);
            rows.forEach(function (x, i) { x.style.fontSize = Math.min(2.6, most / wide[i]).toFixed(3) + 'em'; if (rows.length > 1 && i % 2 && !mat) x.style.color = accent; }); return;
          }
          var bx = el('div', 'st-' + g.kind, whole), soft, right;
          if (g.kind === 'over') { var o1 = el('div', 'st-o1', bx); softRows(o1, g.before); keyRow(bx, g.key); var o2 = el('div', 'st-o2', bx); softRows(o2, g.after); return; }
          if (g.kind !== 'side') { bx.classList.add('st-hero'); softRows(bx, g.before); keyRow(bx, g.key); softRows(bx, g.after); return; }
          if (g.before.length) { soft = el('div', 'st-aside', bx); softRows(soft, g.before); right = el('div', 'st-main', bx); keyRow(right, g.key); softRows(right, g.after); }
          else { right = el('div', 'st-main', bx); keyRow(right, g.key); if (g.after.length) { soft = el('div', 'st-aside', bx); softRows(soft, g.after); } }
        });
        max = Math.round(max * ({ hero: 1.15, under: 1.1, circle: 1, repeat: 1, over: 1.15, side: 1.2, poster: 1.7, alt: 1.6 }[theme.mount] || 1));
      }
      fit(txt, boxW, boxH, max, 22);
      if (plan && theme.mount === 'echo') {
        var words = slide.text.trim().split(/\s+/), big = words[strongest(words, slide.hl)].replace(/[^\p{L}\p{N}]/gu, ''), ghost = el('div', 'st-echo', layer); layer.insertBefore(ghost, box);
        css(ghost, { fontFamily: '"' + (theme.font2 || theme.font) + '",system-ui,sans-serif', color: accent, fontSize: Math.min(H * 0.86, W * 1.15 / Math.max(3, big.length) * 1.5) + 'px' }); var ghostIn = el('span', '', ghost); ghostIn.textContent = big; ghostIn.style.animationDelay = -past + 'ms';
        if (!opts.still) run(ghost, [{ opacity: 0 }, { opacity: 1 }], 1400 * slow, wait * 1000, past);
      }
      if (!opts.still) {
        var first = unit === 'block' && enterK ? U.line : U[unit];
        if (enter.id !== 'none') enterWith(hold, first, enter, accent, total, wait * 1000, past);
        if (enterK && enterK.id !== 'none') { if (enterK.fx && enterK.fx !== 'gather' && enterK.fx !== 'ripple') UK.line.forEach(function (x) { glowFx(x.node.parentNode, enterK.fx, accent, totalK, delayK, past); }); else if (enterK.fx) (enterK.fx === 'gather' ? dustText(hold, UK.letter, enterK, totalK, delayK, past) : rippleFx(UK.line, totalK, delayK, past)); playUnits(UK[enterK.unit === 'block' ? 'line' : enterK.unit], enterK, totalK, delayK, past); }
      }
      if (stay) { hold.classList.add('st-stay-' + stay); hold.style.setProperty('--sd', (refitting ? 0 : wait * 1000 + done - past) + 'ms'); hold.style.animationDelay = (refitting ? 0 : wait * 1000 + done - past) + 'ms';
        if (stay === 'shine') { var copy = whole.cloneNode(true); copy.className = 'st-shine'; Array.prototype.forEach.call(copy.querySelectorAll('.st-hl'), function (x) { x.className = ''; }); Array.prototype.forEach.call(copy.querySelectorAll('svg,.st-again,canvas'), function (x) { x.remove(); }); copy.style.animationDelay = hold.style.animationDelay; hold.appendChild(copy); } }
      if (exit && exit.id) layer.leave = function () { var ms = 480 * (exit.slow || 1) * Math.min(1.6, Math.max(0.6, slow)), all = outUnit === 'block' ? U.block : U[outUnit].concat(UK[outUnit]); if (exit.fx === 'gather') dustText(hold, all, exit, ms, 0, 0, true); playUnits(all, exit, ms, 0, 0, true); Array.prototype.forEach.call(hold.querySelectorAll(':scope > :not(.st-whole):not(canvas), .st-again, .st-ring, .st-stroke'), function (x) { x.animate([{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: ms * 0.7, fill: 'forwards' }); }); return ms; };
    }

    function tick() {
      syncVideo();
      if (tight) Array.prototype.forEach.call(bgs.querySelectorAll('video[data-tight]'), function (v) { if (v.loop && v.duration > 0 && !v.paused) follow(v, Date.now() / 1000 % v.duration, true); });
      var cd = view && view.countdown;
      if (cd) { var left = Math.max(0, Math.ceil((cd.end - (window.DS ? DS.now() : Date.now())) / 1000)), hh = Math.floor(left / 3600), mm = Math.floor(left % 3600 / 60), ss = left % 60, shown = (hh ? hh + ':' + ('0' + mm).slice(-2) : ('0' + mm).slice(-2)) + ':' + ('0' + ss).slice(-2); if (countTime.textContent !== shown) countTime.textContent = shown; }
      var r = view && view.raffle;
      if (!r) return;
      var elapsed = (window.DS ? DS.now() : Date.now()) - r.t0;
      if (elapsed >= r.dur) {
        if (!raffleEl.classList.contains('won')) {
          if (raffleDraw) raffleDraw(r.dur); raffleName.textContent = r.winner; sizeRaffle(r.winner); raffleEl.classList.add('won');
          raffleSub.textContent = r.numbers ? 'Número sorteado' : 'Parabéns!';
          if (!opts.still && elapsed < r.dur + 4000) for (var i = 0; i < 70; i++) css(el('span', 'st-conf', raffleEl), { left: (i * 53 % 100) + '%', background: ['#ffd56b', '#ff6b8b', '#6bd5ff', '#9dff8a', '#c9a0ff'][i % 5], animationDelay: (i % 14) * 0.09 + 's', animationDuration: (2.4 + (i % 7) * 0.3) + 's' });
        }
        return;
      }
      if (raffleDraw) { raffleDraw(Math.max(0, elapsed)); return; }
      var t = elapsed / r.dur, p = 1 - Math.pow(1 - t, 3), name = r.sample[Math.floor(p * 9 * r.dur / 1000) % r.sample.length];
      if (raffleName.textContent !== name) { raffleName.textContent = name; sizeRaffle(name); }
    }
    function clockNow() { return window.DS ? DS.now() : Date.now(); }
    function sizeRaffle(name) { raffleName.style.fontSize = Math.max(90, Math.min(300, 2600 / Math.max(4, name.length))) + 'px'; }

    function animKey(t) { return [t.anim, t.keyAnim || '', t.animOut || '', t.stay || ''].join(); }
    function update(next) {
      view = next || {};
      var mode = view.mode || 'show', slide = view.slide, theme = view.theme, hidden = mode === 'hide', media = !hidden && slide && slide.media ? slide.media : null;
      var bg = hidden || !slide || media ? null : theme && theme.bg;
      if (bg && theme.layout === 'lower' && opts.clear && bg.type !== 'none' && view.overPpt) bg = null;
      // Escurecer e cor de fundo mudam no lugar, sem trocar a tela inteira (dá para arrastar o controle com a letra no ar).
      var bgKey = JSON.stringify(bg ? Object.assign({}, bg, { dim: 0, color: bg.type === 'color' ? 0 : bg.color }) : 0), mediaKey = media ? media.kind + media.id + (media.kind === 'youtube' && view.video && view.video.loop ? 'L' : '') : '';
      // O tempo do fundo muda só a velocidade: o fundo não recomeça nem pisca.
      var pace = bg && bg.type === 'anim' ? bg.speed || 1 : 1; bgKey = bgKey && bgKey.replace(/,?"speed":[\d.]+/, '');
      if (bgKey !== keys.bg) { keys.bg = bgKey; keys.pace = 1; setBackground(bg, bg && keys.media && !mediaKey ? 'under' : !bg && mediaKey && !keys.media ? 'cover' : ''); }
      else if (bg) { var now = bgs.querySelector(':scope > div:not([data-gone])'); if (now) { if (bg.type === 'color') now.style.background = bg.color || '#000'; var dimEl = now.querySelector('.st-dim'); if (dimEl) dimEl.style.opacity = Math.min(0.9, bg.dim || 0); } }
      if (pace !== keys.pace) { keys.pace = pace; if (bgs.getAnimations) bgs.getAnimations({ subtree: true }).forEach(function (a) { if (a.animationName) a.updatePlaybackRate(1 / pace); }); }
      if (mediaKey !== keys.media) { keys.media = mediaKey; setMedia(media); }
      // Caber, preencher ou esticar: muda na hora, sem recomeçar o vídeo.
      if (media && media.kind !== 'youtube') Array.prototype.forEach.call(medias.querySelectorAll(':scope > div:not([data-gone]) > img, :scope > div:not([data-gone]) > video'), function (node) { node.style.objectFit = media.fit || 'contain'; });
      var showText = !hidden && slide && !media;
      // Tirar e voltar a letra é um fade suave, sem refazer a animação de entrada.
      texts.style.transition = 'opacity ' + (view.fade == null ? 0.6 : view.fade) + 's ease'; texts.style.opacity = mode === 'clear' || view.countdown ? '0' : '1';
      var textKey = showText ? JSON.stringify([view.key, slide.text, slide.text2, slide.footer, slide.chorus, slide.hl, theme && [slide.hl && theme.hlStyle, slide.hl && theme.hlColor, slide.hl && theme.hlSize, slide.hl && theme.hlFont, theme.mount && [theme.mount, theme.font2, theme.hlColor], theme.mat && [theme.mat, theme.matKey, theme.hlColor], [theme.keyAnim, theme.soft, theme.keyCase], theme.stay || '', theme.animOut || '', theme.font, theme.bold, theme.size, theme.color, theme.chorusColor, theme.chorusOn, theme.refPos, theme.refSize, theme.align, theme.valign, theme.upper, theme.shadow, theme.outline, theme.outlineColor, theme.anim, theme.lineHeight, theme.margin, theme.marginY, theme.footer, theme.layout, theme.posX, theme.posY]]) : '';
      if (textKey !== keys.text) {
        // Mesma letra, só o visual mudou (ajuste ao vivo): troca no lugar, sem repetir a animação de entrada.
        var sameText = showText ? JSON.stringify([view.key, slide.text, slide.text2]) : '', adjust = sameText && sameText === keys.same && !opts.still && theme && animKey(theme) === keys.anim;
        keys.text = textKey; keys.same = sameText; keys.anim = theme && animKey(theme);
        if (adjust) { refitting = true; opts.still = true; }
        setText(showText ? slide : null, theme);
        if (adjust) { refitting = false; opts.still = false; }
      }
      var tr = transOf(); black.style.transition = 'opacity ' + (opts.still || tr.style === 'cut' ? 0 : tr.time == null ? 0.6 : Number(tr.time)) + 's ease'; black.classList.toggle('on', mode === 'black');
      // O aviso aparece sempre: na tela do culto, com a projeção escondida (só a barra, por cima do que estiver atrás) e na tela preta.
      var alert = view.alert || '';
      if (alertSpan.textContent !== alert) { alertSpan.textContent = alert; alertEl.classList.toggle('short', alert.length < 60); }
      alertEl.classList.toggle('on', !!alert); alertEl.classList.toggle('bottom', view.alertPos !== 'top'); st.classList.toggle('alb', !!alert && mode !== 'black' && view.alertPos !== 'top');
      var cdOn = !!view.countdown && !hidden && mode !== 'black';
      countEl.classList.toggle('on', cdOn); if (cdOn && countText.textContent !== view.countdown.text) countText.textContent = view.countdown.text;
      var raffle = view.raffle, raffleKey = raffle ? raffle.id : '';
      if (raffleKey !== keys.raffle) {
        keys.raffle = raffleKey; raffleEl.classList.remove('won'); raffleEl.classList.toggle('on', !!raffle);
        Array.prototype.slice.call(raffleEl.querySelectorAll('.st-conf')).forEach(function (c) { c.remove(); });
        if (raffle) { raffleTitle.textContent = raffle.title || 'Sorteio'; raffleName.textContent = ''; }
        raffleFx.innerHTML = ''; raffleDraw = raffle && RAFFLE[raffle.anim] ? RAFFLE[raffle.anim](raffleFx, raffle) : null;
        cancelAnimationFrame(raffleLoop); if (raffleDraw) (function turn() { if (!view || !view.raffle || view.raffle.id !== raffleKey) return; var e = clockNow() - view.raffle.t0; if (e >= view.raffle.dur) return; raffleDraw(Math.max(0, e)); raffleLoop = requestAnimationFrame(turn); })();
      }
      if (!timer) timer = setInterval(tick, 60);
      tick();
    }
    // Quando uma fonte termina de carregar (inclusive as baixadas depois), o texto é medido de novo.
    function refit() {
      if (!view || !keys.text) return; var gone = performance.now() - textAt;
      // No meio da entrada: refaz as medidas e continua a animação do ponto em que estava, em vez de cortar.
      if (!opts.still && view.theme && gone < (textWait + 4.4 * (view.theme.animTime || 1)) * 1000) { resume = gone; keys.text = keys.same = null; update(view); resume = -1; return; }
      var still = opts.still; refitting = !still; opts.still = true; keys.text = null; update(view); opts.still = still; refitting = false;
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    if (document.fonts && document.fonts.addEventListener) { var refitTimer = null; document.fonts.addEventListener('loadingdone', function () { clearTimeout(refitTimer); refitTimer = setTimeout(refit, 150); }); }
    return { update: update, resize: resize, size: size, seam: function () { var box = bgs.querySelector(':scope > div:not([data-gone]) .st-bgfill'), v = box && box.querySelector('video'); if (box && box.seam) box.seam(); else if (v && isFinite(v.duration)) v.currentTime = Math.max(0, v.duration - 1.5); }, destroy: function () { window.removeEventListener('message', tubeNews); clearInterval(timer); free(host); host.innerHTML = ''; } };
  }
  /** O que mostrar a partir do estado ao vivo; `which` = 0 para o slide atual, 1 para o próximo. */
  // Páginas vizinhas do PDF já ficam carregadas, para a troca ser imediata.
  var ahead = {};
  function preload(deck, index) {
    var keep = {}; [index + 1, index + 2, index - 1].forEach(function (i) { var s = deck.slides[i]; if (!s || !s.media) return; var url = '/media/' + s.media.id; keep[url] = ahead[url]; if (!keep[url]) { keep[url] = new Image(); keep[url].src = url; } }); ahead = keep;
  }
  Stage.view = function (state, which) {
    if (!which && state.deck && state.deck.type === 'pdf') preload(state.deck, state.index);
    var deck = state.deck, index = state.index + (which || 0), slide = deck && deck.slides[index] || null, theme = slide && slide.theme || deck && deck.theme, intro = !which && deck && state.intro, wall = !slide && !which && !intro && state.wall;
    // Abertura: só o fundo do primeiro slide, sem letra.
    if (intro) { var first = deck.slides[intro.at]; slide = { text: '', label: '' }; theme = first && first.theme || deck.theme; }
    else if (which && deck && state.intro) { slide = deck.slides[state.intro.at + which - 1] || null; theme = slide && slide.theme || deck.theme; index = state.intro.at + which - 1; }
    if (wall) { slide = { text: wall.text || ' ', label: '' }; theme = wall.theme; }
    return { mode: which ? 'show' : state.mode, slide: slide, theme: theme, key: wall ? 'tela-do-culto' : deck ? deck.id + '#' + (intro ? 'abertura' : index) : '', fade: state.fade, trans: state.trans, countdown: which ? null : state.countdown, alertPos: state.alertPos, alert: which ? '' : state.alert, raffle: which ? null : state.raffle, video: state.video, overPpt: state.ppt && state.ppt.active };
  };
  Stage.fit = fit; Stage.swatch = swatch; Stage.BACKGROUNDS = BACKGROUNDS; Stage.ANIMS = ANIMS; Stage.EXITS = EXIT.map(function (x) { return [x.id, x.label]; }); Stage.STAYS = STAYS; Stage.LOOKS = LOOKS; Stage.MOUNTS = MOUNTS; Stage.MATS = MATS;
  /** Amostra pequena de um efeito, para a galeria. */
  Stage.sample = function (node, id, text, color) {
    var e = findRx(ENTRY, id) || ENTRY[0], list = { block: [], line: [], word: [], letter: [] }; node.innerHTML = '';
    var hold = el('div', 'st-hold', node), whole = el('div', 'st-whole', hold); list.block.push({ node: whole, offset: 0 });
    var row = el('span', '', whole); row.style.display = 'block'; list.line.push({ node: row, offset: 0 });
    text.split(' ').forEach(function (w, i, all) { if (i) row.appendChild(document.createTextNode(' ')); var word = el('span', 'st-u', row); list.word.push({ node: word, offset: i - (all.length - 1) / 2 }); if (e.unit === 'letter') Array.from(w).forEach(function (c) { list.letter.push({ node: units(word, c), offset: 0 }); }); else word.textContent = w; });
    list.letter.forEach(function (g, i) { g.offset = i - (list.letter.length - 1) / 2; });
    if (e.id === 'none') return; enterWith(hold, list[e.unit], e, color || '#ffd24a', e.time * 1000, 0, 0);
  };
  Stage.RAFFLES = RAFFLE_NAMES; Stage.HLS = HLS; Stage.bare = bare; Stage.FONTS = FONTS;
  window.Stage = Stage;
})();
