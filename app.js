const clockEl = document.getElementById("clock");
const alarmInput = document.getElementById("alarmTime");
const setBtn = document.getElementById("setBtn");
const alarmList = document.getElementById("alarmList");
const statusEl = document.getElementById("status");
const modal = document.getElementById("modal");
const stopBtn = document.getElementById("stopBtn");

let alarms = JSON.parse(localStorage.getItem("alarms") || "[]");
let triggered = null;
let beepInterval = null;
let audioCtx = null;

function pad(n) {
  return String(n).padStart(2, "0");
}

function nowHHMM() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function updateClock() {
  const d = new Date();
  clockEl.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  checkAlarms(d);
}

function save() {
  localStorage.setItem("alarms", JSON.stringify(alarms));
}

function render() {
  alarmList.innerHTML = "";
  alarms.forEach((time, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${time}</span>`;
    const btn = document.createElement("button");
    btn.textContent = "削除";
    btn.onclick = () => {
      alarms.splice(i, 1);
      save();
      render();
      updateStatus();
    };
    li.appendChild(btn);
    alarmList.appendChild(li);
  });
  updateStatus();
}

function updateStatus() {
  statusEl.textContent = alarms.length === 0
    ? "アラームをセットしてください"
    : `${alarms.length}件のアラームがセットされています`;
}

function checkAlarms(d) {
  if (triggered) return;
  const current = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const sec = d.getSeconds();
  if (sec !== 0) return;
  const hit = alarms.find(t => t === current);
  if (hit) trigger(hit);
}

function beep() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = 880;
  osc.type = "sine";
  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.4);
}

function trigger(time) {
  triggered = time;
  modal.hidden = false;
  beep();
  beepInterval = setInterval(beep, 600);
}

stopBtn.onclick = () => {
  modal.hidden = true;
  clearInterval(beepInterval);
  beepInterval = null;
  if (triggered) {
    alarms = alarms.filter(t => t !== triggered);
    save();
    render();
  }
  triggered = null;
};

setBtn.onclick = () => {
  const v = alarmInput.value;
  if (!v) return;
  const hhmm = v.slice(0, 5);
  if (alarms.includes(hhmm)) return;
  alarms.push(hhmm);
  alarms.sort();
  save();
  render();
  alarmInput.value = "";
};

alarmInput.value = nowHHMM();
render();
updateClock();
setInterval(updateClock, 1000);
