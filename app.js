// --- Theme & Dynamic Backgrounds ---
const body = document.getElementById('app-body');
const themeButtons = document.querySelectorAll('.theme-btn');
const bgImgBtn = document.getElementById('bg-img-btn');

themeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    document.documentElement.setAttribute('data-theme', btn.getAttribute('data-theme'));
  });
});

const randomImages = [
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1920&q=80'
];

bgImgBtn.addEventListener('click', () => {
  const randomBg = randomImages[Math.floor(Math.random() * randomImages.length)];
  body.style.setProperty('--bg-image', `url('${randomBg}')`);
});

// --- Study Timer Logic ---
let timerInterval = null;
let totalSeconds = 25 * 60;
const minutesSpan = document.getElementById('minutes');
const secondsSpan = document.getElementById('seconds');
const customMinInput = document.getElementById('custom-min');

function updateTimerDisplay() {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  minutesSpan.textContent = String(m).padStart(2, '0');
  secondsSpan.textContent = String(s).padStart(2, '0');
}

document.getElementById('start-timer').addEventListener('click', () => {
  if (timerInterval) return;
  const customMins = parseInt(customMinInput.value) || 25;
  if (totalSeconds === 25 * 60) {
    totalSeconds = customMins * 60;
  }
  timerInterval = setInterval(() => {
    if (totalSeconds > 0) {
      totalSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert('Study session completed! Take a break.');
    }
  }, 1000);
});

document.getElementById('pause-timer').addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

document.getElementById('reset-timer').addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  totalSeconds = (parseInt(customMinInput.value) || 25) * 60;
  updateTimerDisplay();
});

customMinInput.addEventListener('change', () => {
  if (!timerInterval) {
    totalSeconds = parseInt(customMinInput.value) * 60;
    updateTimerDisplay();
  }
});

// --- Alarm & Custom Audio & History ---
const alarmTimeInput = document.getElementById('alarm-time-input');
const audioFileInput = document.getElementById('audio-file-input');
const setAlarmBtn = document.getElementById('set-alarm-btn');
const alarmHistoryList = document.getElementById('alarm-history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

let alarmHistory = JSON.parse(localStorage.getItem('nedia_alarms')) || [];
let customAudioUrl = null;

audioFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    customAudioUrl = URL.createObjectURL(file);
    alert('Custom audio loaded successfully!');
  }
});

function renderHistory() {
  alarmHistoryList.innerHTML = '';
  alarmHistory.forEach((time, index) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>⏰ ${time}</span> <button onclick="removeAlarm(${index})" style="background:none; color:#ef4444; border:none; cursor:pointer;">❌</button>`;
    alarmHistoryList.appendChild(li);
  });
}

window.removeAlarm = function(index) {
  alarmHistory.splice(index, 1);
  localStorage.setItem('nedia_alarms', JSON.stringify(alarmHistory));
  renderHistory();
};

setAlarmBtn.addEventListener('click', () => {
  const val = alarmTimeInput.value;
  if (!val) {
    alert('Please pick a valid time!');
    return;
  }
  if (!alarmHistory.includes(val)) {
    alarmHistory.push(val);
    localStorage.setItem('nedia_alarms', JSON.stringify(alarmHistory));
    renderHistory();
    alert(`Alarm set for ${val}!`);
  }
});

clearHistoryBtn.addEventListener('click', () => {
  alarmHistory = [];
  localStorage.removeItem('nedia_alarms');
  renderHistory();
});

renderHistory();

// Alarm checker loop
setInterval(() => {
  const now = new Date();
  const currentTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if (alarmHistory.includes(currentTime) && now.getSeconds() === 0) {
    const ringAudio = new Audio(customAudioUrl || 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg');
    ringAudio.loop = true;
    ringAudio.play().catch(err => console.log('Audio play blocked:', err));
    if (confirm(`Alarm ringing for ${currentTime}! Click OK to stop.`)) {
      ringAudio.pause();
      ringAudio.currentTime = 0;
    }
  }
}, 1000);

// --- PWA Install Prompt ---
let deferredPrompt;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = 'block';
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    installBtn.style.display = 'none';
  }
  deferredPrompt = null;
});
