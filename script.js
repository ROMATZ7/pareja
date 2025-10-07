// ====== Config y tiempos ======
const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const restartBtn = document.getElementById('restart');

const winModal = document.getElementById('winModal');
const playAgain = document.getElementById('playAgain');
const closeModal = document.getElementById('closeModal');

// Pares de cumpleaños (8 pares -> 16 cartas)
const PAIRS = ['🎂','🎁','🎈','🎉','🥳','🕯️','🧁','🎊'];
const COLS = 4;

// ⏱️ Tiempos
const FLIP_MS  = 650;   // giro
const LOOK_MS  = 1200;  // tiempo visibles
const SWAP_MS  = 700;   // intercambio

// reflejamos el tiempo de giro en CSS
document.documentElement.style.setProperty('--flip-ms', `${FLIP_MS}ms`);

// Estado
let cards = [];
let first = null;
let second = null;
let lock = false;
let moves = 0;
let matches = 0;

// ====== Util ======
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

function setCols(n){ board.style.setProperty('--cols', n); }

function createCard(symbol, id) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.setAttribute('aria-label', 'Carta oculta');
  card.dataset.id = id;
  card.dataset.symbol = symbol;

  // NUEVO: wrapper de recorte
  const clip = document.createElement('div');
  clip.className = 'clip';

  const inner = document.createElement('div');
  inner.className = 'card-inner';

  const front = document.createElement('div');
  front.className = 'face front';
  front.innerHTML = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2l3 6 6 .9-4.5 4.2L18 20l-6-3.2L6 20l1.5-6.9L3 8.9 9 8l3-6z" stroke="#00e6ff" stroke-width="1.2" fill="none" opacity=".8"/></svg>';

  const back = document.createElement('div');
  back.className = 'face back';
  back.textContent = symbol;

  inner.append(front, back);
  clip.appendChild(inner);
  card.appendChild(clip);
  return card;
}

function flipUp(card){
  card.classList.add('is-flipped');
  card.setAttribute('aria-label', `Carta: ${card.dataset.symbol}`);
}
function flipDown(card){
  card.classList.remove('is-flipped');
  card.setAttribute('aria-label', 'Carta oculta');
}

function updateMoves(){ movesEl.textContent = moves; }

function showWin(){ winModal.classList.add('show'); }
function hideWin(){ winModal.classList.remove('show'); }

// Intercambio animado
function swapCards(a, b, duration = SWAP_MS){
  const aRect1 = a.getBoundingClientRect();
  const bRect1 = b.getBoundingClientRect();

  const parent = a.parentNode;
  const place = document.createElement('div');
  parent.insertBefore(place, a);
  parent.replaceChild(a, b);
  parent.replaceChild(b, place);
  place.remove();

  const aRect2 = a.getBoundingClientRect();
  const bRect2 = b.getBoundingClientRect();

  const aDx = aRect1.left - aRect2.left;
  const aDy = aRect1.top  - aRect2.top;
  const bDx = bRect1.left - bRect2.left;
  const bDy = bRect1.top  - bRect2.top;

  const animA = a.animate(
    [{ transform: `translate(${aDx}px, ${aDy}px)` }, { transform: 'translate(0,0)' }],
    { duration, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
  const animB = b.animate(
    [{ transform: `translate(${bDx}px, ${bDy}px)` }, { transform: 'translate(0,0)' }],
    { duration, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );

  return Promise.allSettled([animA.finished, animB.finished]);
}

function onCardClick(e){
  const card = e.currentTarget;
  if (lock) return;
  if (card === first) return;
  if (card.classList.contains('is-matched')) return;

  flipUp(card);

  if (!first) { first = card; return; }

  second = card;
  lock = true;
  moves++;
  updateMoves();

  const isMatch = first.dataset.id === second.dataset.id;

  setTimeout(async () => {
    if (isMatch) {
      first.classList.add('is-matched');
      second.classList.add('is-matched');
      first.style.pointerEvents = 'none';
      second.style.pointerEvents = 'none';
      first = null; second = null; lock = false;
      matches++;
      if (matches === PAIRS.length) setTimeout(showWin, 450);
    } else {
      first.classList.add('mismatch');
      second.classList.add('mismatch');

      await swapCards(first, second);

      setTimeout(() => {
        flipDown(first);
        flipDown(second);
        first.classList.remove('mismatch');
        second.classList.remove('mismatch');
        first = null; second = null; lock = false;
      }, 250);
    }
  }, 1200); // LOOK_MS
}

// ====== Setup / Reinicio ======
function setup(){
  cards = [];
  first = second = null;
  lock = false;
  moves = 0;
  matches = 0;
  updateMoves();
  hideWin();

  const deck = shuffle(PAIRS.flatMap(sym => [sym, sym]));
  board.innerHTML = '';
  setCols(COLS);

  deck.forEach((sym) => {
    const c = createCard(sym, sym);
    c.addEventListener('click', onCardClick);
    board.appendChild(c);
    cards.push(c);
  });
}

restartBtn.addEventListener('click', setup);
playAgain.addEventListener('click', setup);
closeModal.addEventListener('click', hideWin);
winModal.addEventListener('click', (e) => { if (e.target === winModal) hideWin(); });

setup();