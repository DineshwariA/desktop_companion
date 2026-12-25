const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
document.querySelector('nav').insertAdjacentHTML('afterbegin',
  '<button id="studyBtn" title="study timer">⏱️</button><button id="drink" title="drank a glass">💧</button><button id="todoBtn" title="to-do">📝</button><button id="moon" title="sleep">🌙</button>');
document.body.insertAdjacentHTML('beforeend',
  '<div id="todo" hidden><form id="add"><input id="task" placeholder="new task + Enter" autocomplete="off"></form><div id="list"></div></div>');

// study timer
let end = 0;
$('studyBtn').onclick = () => {
  if (end) { end = 0; say('timer stopped'); return; }
  wake(); end = Date.now() + 25 * 60000; say('focus time 👩‍💻');
};
setInterval(() => {
  if (!end) return;
  const left = Math.ceil((end - Date.now()) / 1000);
  if (left > 0) {
    clearInterval(typing);
    $('bubble').textContent = '📚 ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  } else { end = 0; host.send('call'); say('yay!! take a 5 min break 🎉'); move('cheer'); hearts(12); }
}, 1000);

// water tracker, resets each day
$('drink').onclick = () => {
  const today = new Date().toDateString();
  const w = load('water', {});
  const n = w.day === today ? w.n + 1 : 1;
  save('water', { day: today, n });
  say(n >= 8 ? n + ' glasses!! goal done 💙' : 'glass ' + n + ' of 8 💧');
  move(n === 8 ? 'cheer' : 'wave');
};

// sleep mode: 11pm to 6am, or the moon button
let napping = false, awakeUntil = 0;
const night = () => new Date().getHours() >= 23 || new Date().getHours() < 6;
const sleeping = () => !end && (napping || (night() && Date.now() > awakeUntil));
function wake() { napping = false; awakeUntil = Date.now() + 5 * 60000; }
$('moon').onclick = () => { if (sleeping()) { wake(); say('good morning ☀️'); } else { end = 0; napping = true; } };
girl.addEventListener('click', () => { if (sleeping()) wake(); });
setInterval(() => { if (sleeping()) { clearInterval(typing); $('bubble').textContent = 'zzz 😴'; } }, 1000);
const PYJAMA = { '#bcd9ee': '#c9a7e8', '#93b8d6': '#a983d1', '#6d6d74': '#8f7ab8', '#55555c': '#776399', '#ffffff': '#ffe58a' };

// hooks used while drawing her
window.tint = (c) => (sleeping() && PYJAMA[c]) || c;
window.overlay = (rect) => {
  if (sleeping()) rect(11, 12, 10, 3, '#b97a58'), rect(11, 13, 3, 1, '#1d1416'), rect(18, 13, 3, 1, '#1d1416');
  if (!end) return;
  rect(9, 28, 14, 9, '#c9ccd4'); rect(15, 31, 2, 2, '#7a7f8c'); rect(8, 37, 16, 2, '#8d919c');
  rect(7, 34, 2, 3, '#b97a58'); rect(23, 34, 2, 3, '#b97a58');
};
const baseMove = move;
move = (a) => { if (!end && !sleeping()) baseMove(a); };

// to-do list
let tasks = load('tasks', []);
function render() {
  save('tasks', tasks);
  $('list').replaceChildren(...tasks.map((t, i) => {
    const row = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.onchange = () => { tasks.splice(i, 1); render(); say('done!! proud of you 🎉'); move('cheer'); hearts(10); };
    row.append(box, ' ' + t);
    return row;
  }));
}
$('todoBtn').onclick = () => { $('todo').hidden = !$('todo').hidden; };
$('add').onsubmit = (e) => {
  e.preventDefault();
  const t = $('task').value.trim();
  if (t) { tasks.push(t); $('task').value = ''; render(); }
};
render();

// touch her: jump with joy and hearts
girl.onclick = () => {
  if (end) return;
  move('cheer'); hearts(14); mood('happy', 2000); say('yayy 💗');
  girl.className = ''; void girl.offsetWidth; girl.className = 'hop';
};

// all options inside one drop menu
const nav = document.querySelector('nav');
const menu = document.createElement('div');
menu.id = 'menu'; menu.hidden = true;
const LABELS = { studyBtn: 'study', drink: 'water', todoBtn: 'to-do', moon: 'sleep', foodBtn: 'feed', chatBtn: 'chat', bye: 'bye' };
for (const [id, label] of Object.entries(LABELS)) { $(id).append(' ' + label); menu.append($(id)); }
const opener = document.createElement('button');
opener.textContent = '☰';
opener.onclick = () => { menu.hidden = !menu.hidden; $('todo').hidden = true; };
menu.onclick = () => { menu.hidden = true; };
nav.prepend(opener, menu);
