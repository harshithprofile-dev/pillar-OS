const weeklySchedule = {
    0: { p: "Rest", s: "Reading", k: "Plan" }, 1: { p: "Physics", s: "Chem", k: "Code" },
    2: { p: "Math", s: "Physics", k: "Robo" }, 3: { p: "Physics", s: "Chem", k: "Code" },
    4: { p: "Math", s: "Physics", k: "Robo" }, 5: { p: "Chem", s: "Math", k: "Build" },
    6: { p: "Mock", s: "Backlog", k: "Port" }
};

let state = JSON.parse(localStorage.getItem('pillarOS_Final')) || {
    lastDate: new Date().toLocaleDateString(),
    completed: [],
    history: [],
    customTasks: [],
    bodyTasks: ["Skincare AM", "15m Strength", "PM Cleanse", "PM Treatment", "Moisturize"],
    theme: 'theme-focus'
};

let timerInterval, totalSecs, chart;

function init() {
    if (state.lastDate !== new Date().toLocaleDateString()) {
        state.history.push({ date: state.lastDate, score: state.completed.length });
        state.completed = []; state.customTasks = [];
        state.lastDate = new Date().toLocaleDateString();
    }
    document.body.className = state.theme;
    renderAll(); setupTimer(); setupTabs();
}

function renderAll() {
    const d = new Date().getDay();
    const today = weeklySchedule[d];
    document.getElementById('day-display').textContent = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d];
    
    const studyList = [today.p, today.s, today.k, "Record Work", ...state.customTasks];
    renderList('study-tasks', studyList);
    renderList('selfcare-tasks', state.bodyTasks);
    
    renderTable(d); renderHistory(); updateProgress();
}

function renderList(id, list) {
    document.getElementById(id).innerHTML = list.map(t => `
        <div class="task-item"><span>${t}</span>
        <input type="checkbox" ${state.completed.includes(t) ? 'checked' : ''} onchange="toggle('${t}')"></div>
    `).join('');
}

function toggle(t) {
    state.completed.includes(t) ? state.completed = state.completed.filter(x => x !== t) : state.completed.push(t);
    save(); updateProgress();
}

function addNewTask() {
    const val = prompt("Enter new task:");
    if (val) { state.customTasks.push(val); save(); renderAll(); }
}

function addBodyTask() {
    const val = prompt("Enter new health task:");
    if (val) { state.bodyTasks.push(val); save(); renderAll(); }
}

function setupTimer() {
    const btn = document.getElementById('timer-toggle');
    const mInput = document.getElementById('mins'), sInput = document.getElementById('secs');

    btn.onclick = () => {
        if (timerInterval) {
            clearInterval(timerInterval); timerInterval = null; btn.textContent = "Start";
        } else {
            totalSecs = totalSecs || (parseInt(mInput.value)*60 + parseInt(sInput.value));
            btn.textContent = "Pause";
            timerInterval = setInterval(() => {
                totalSecs--;
                mInput.value = Math.floor(totalSecs/60);
                sInput.value = (totalSecs%60).toString().padStart(2,'0');
                if (totalSecs <= 0) { clearInterval(timerInterval); alert("Done!"); resetTimer(); }
            }, 1000);
        }
    };
    document.getElementById('timer-reset').onclick = resetTimer;
    function resetTimer() { clearInterval(timerInterval); timerInterval = null; totalSecs = 0; mInput.value = 45; sInput.value = "00"; btn.textContent = "Start"; }
}

function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(b => b.onclick = () => {
        document.querySelectorAll('.tab-btn, .tab-content').forEach(el => el.classList.remove('active'));
        b.classList.add('active'); document.getElementById(b.dataset.target).classList.add('active');
        if(b.dataset.target === 'stats') initChart();
    });
}

function initChart() {
    const ctx = document.getElementById('performanceChart');
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: state.history.slice(-7).map(h => h.date),
            datasets: [{ data: state.history.slice(-7).map(h => h.score), borderColor: '#58a6ff', tension: 0.3 }]
        },
        options: { plugins: { legend: { display: false } } }
    });
}

document.getElementById('mode-toggle').onclick = () => {
    state.theme = state.theme === 'theme-focus' ? 'theme-deep' : 'theme-focus';
    document.body.className = state.theme; save();
};

function updateProgress() { 
    const total = document.querySelectorAll('input[type="checkbox"]').length;
    document.getElementById('progress-fill').style.width = ((state.completed.length / total) * 100) + '%';
}
function save() { localStorage.setItem('pillarOS_Final', JSON.stringify(state)); }
function renderTable(idx) {
    document.getElementById('full-schedule-body').innerHTML = Object.keys(weeklySchedule).map(i => `
        <tr class="${i == idx ? 'current-day-highlight' : ''}"><td>${i}</td><td>${weeklySchedule[i].p}</td><td>${weeklySchedule[i].s}</td><td>${weeklySchedule[i].k}</td></tr>
    `).join('');
}
function renderHistory() {
    document.getElementById('history-list').innerHTML = state.history.map(h => `<div class="task-item"><span>${h.date}</span><span>Score: ${h.score}</span></div>`).reverse().join('');
}
function clearHistory() { if(confirm("Clear?")) { localStorage.clear(); location.reload(); } }

init();