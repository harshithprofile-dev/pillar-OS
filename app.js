// --- Persistence: Load Tasks from Storage ---
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];

function saveTasks() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    renderTasks();
}

function renderTasks() {
    const list = document.getElementById('task-list');
    list.innerHTML = tasks.map((t, i) => `<li>${t} <button onclick="deleteTask(${i})">x</button></li>`).join('');
}

function addTask() {
    const input = document.getElementById('task-input');
    if(input.value) {
        tasks.push(input.value);
        input.value = '';
        saveTasks();
    }
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
}

// --- Window Management: Dragging ---
function makeDraggable(el) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    el.querySelector('.window-header').onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        el.style.top = (el.offsetTop - pos2) + "px";
        el.style.left = (el.offsetLeft - pos1) + "px";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

// Initialize
document.querySelectorAll('.window').forEach(makeDraggable);
renderTasks();

function toggleWindow(id) {
    const win = document.getElementById(id);
    win.style.display = win.style.display === 'flex' ? 'none' : 'flex';
}