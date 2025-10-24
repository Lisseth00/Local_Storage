// LocalStorage key for tasks
const TASKS_KEY = 'mi_app_tareas_v1';
const FILTER_KEY = 'mi_app_filtro_v1';

// Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const filterSelect = document.getElementById('filterSelect');

// Utility: load/save tasks from LocalStorage
function loadTasks(){
  try{
    const raw = localStorage.getItem(TASKS_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.error('Error leyendo tareas:', e);
    return [];
  }
}

function saveTasks(tasks){
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

// Load/save filter in SessionStorage
function loadFilter(){
  return sessionStorage.getItem(FILTER_KEY) || 'todas';
}
function saveFilter(value){
  sessionStorage.setItem(FILTER_KEY, value);
}

// Render tasks according to filter
function render(){
  const tasks = loadTasks();
  const filter = loadFilter();

  // clear
  taskList.innerHTML = '';

  const filtered = tasks.filter(t => {
    if(filter === 'todas') return true;
    if(filter === 'completadas') return t.completada === true;
    if(filter === 'pendientes') return t.completada === false;
  });

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completada ? ' completed' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!task.completada;
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    const span = document.createElement('span');
    span.className = 'text';
    span.textContent = task.texto;

    const small = document.createElement('small');
    small.className = 'small';
    small.textContent = '';

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'Eliminar';
    removeBtn.addEventListener('click', () => removeTask(task.id));

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(removeBtn);

    taskList.appendChild(li);
  });
}

// Add task
function addTask(){
  const text = taskInput.value && taskInput.value.trim();
  if(!text) return;

  const tasks = loadTasks();
  const newTask = { id: Date.now().toString(), texto: text, completada: false };
  // requirement: agregar tareas (texto y estado "completada") => default completada=true per request
  tasks.push(newTask);
  saveTasks(tasks);
  taskInput.value = '';
  render();
}

// Toggle complete
function toggleComplete(id){
  const tasks = loadTasks();
  const idx = tasks.findIndex(t => t.id === id);
  if(idx === -1) return;
  tasks[idx].completada = !tasks[idx].completada;
  saveTasks(tasks);
  render();
}

// Remove task
function removeTask(id){
  let tasks = loadTasks();
  tasks = tasks.filter(t => t.id !== id);
  saveTasks(tasks);
  render();
}

// Events
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') addTask(); });
filterSelect.addEventListener('change', () => { saveFilter(filterSelect.value); render(); });

// Initialize
(function init(){
  // restore filter from session
  filterSelect.value = loadFilter();
  render();
})();
