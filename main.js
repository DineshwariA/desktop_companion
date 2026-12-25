const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const VISIT_EVERY = 5 * 60 * 1000; // how often he pops up
const SCALE = 0.65;               // smaller number = smaller girl
const W = Math.round(260 * SCALE), H = Math.round(300 * SCALE);

let pet, button, placed = false;

// Gemini chat. The key stays in key.txt on this laptop, never in the page
async function ask(history) {
  let key;
  try { key = fs.readFileSync(path.join(__dirname, 'key.txt'), 'utf8').trim(); }
  catch { return { error: 'add your key in key.txt first 🔑' }; }
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'You are a small pixel desktop companion. Answer the question clearly and briefly, under 60 words, plain text, friendly. Only write spoken words. Never describe actions or use asterisks. Start every reply with one mood tag: [happy], [love], [excited], [sad], [surprised] or [thinking], matching how you feel about what was said.' }] },
        contents: history
      })
    });
    const data = await res.json();
    if (!res.ok) { console.log(data.error); return { error: 'api error ' + res.status + ', check the terminal' }; }
    return { text: data.candidates[0].content.parts.map((p) => p.text || '').join('') };
  } catch (err) { console.log(err); return { error: 'i couldn\'t connect. check your internet?' }; }
}

function makeWindow(file, width, height, zoomFactor = 1) {
  const win = new BrowserWindow({
    width, height, frame: false, transparent: true, resizable: false,
    alwaysOnTop: true, skipTaskbar: true, hasShadow: false, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), zoomFactor }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.loadFile(file);
  return win;
}

// she sits in the bottom-right corner and stays there
function visit() {
  const a = screen.getPrimaryDisplay().workArea;
  if (!placed) pet.setPosition(a.x + a.width - W - 80, a.y + a.height - H);
  placed = true; // after this, only dragging moves her
  pet.showInactive();
  pet.webContents.send('visit');
}

function leave() { pet.hide(); }

app.whenReady().then(() => {
  const a = screen.getPrimaryDisplay().workArea;
  pet = makeWindow('pet.html', W, H, SCALE);
  button = makeWindow('button.html', 64, 64);
  button.setPosition(a.x + a.width - 72, a.y + a.height - 72);
  button.once('ready-to-show', () => button.showInactive());
  pet.webContents.once('did-finish-load', visit);
  setInterval(visit, VISIT_EVERY);

  ipcMain.on('call', visit);
  ipcMain.on('bye', leave);
  ipcMain.handle('ask', (e, history) => ask(history));
  ipcMain.on('quit', () => app.quit());
});
