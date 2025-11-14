const form = document.getElementById('form');
const taskName = document.getElementById('taskName');
const taskDate = document.getElementById('taskDate');
const addBtn = document.getElementById('addBtn');
const error = document.getElementById('error');
const filter = document.getElementById('filter');
const search = document.getElementById('search');
const listBody = document.getElementById('listBody');
const empty = document.getElementById('empty');
const deleteAll = document.getElementById('deleteAll');

const STORAGE_KEY = 'mini_todo_data_v1';
let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString();
}

function validate(name, date) {
  if (!name || name.trim() === '') return 'Nama kegiatan wajib diisi.';
  if (!date) return 'Tanggal wajib dipilih.';
  return '';
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = taskName.value;
  const date = taskDate.value;
  const msg = validate(name, date);
  if (msg) {
    error.textContent = msg;
    return;
  }
  error.textContent = '';

  todos.push({ id: Date.now(), name: name.trim(), date });
  save();
  render();
  form.reset();
});

function removeTask(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

deleteAll.addEventListener('click', () => {
  if (!confirm('Delete all tasks?')) return;
  todos = [];
  save();
  render();
});

function render() {
  const f = filter.value;
  const q = (search.value || '').toLowerCase();
  const today = new Date(); today.setHours(0,0,0,0);

  let filtered = todos.filter(t => {
    if (q && !t.name.toLowerCase().includes(q)) return false;
    if (f === 'all') return true;
    const td = new Date(t.date + 'T00:00:00');
    td.setHours(0,0,0,0);
    if (f === 'today') return td.getTime() === today.getTime();
    if (f === 'upcoming') return td.getTime() > today.getTime();
    if (f === 'past') return td.getTime() < today.getTime();
    return true;
  });

  listBody.innerHTML = '';
  if (filtered.length === 0) {
    empty.style.display = 'block';
    return;
  } else {
    empty.style.display = 'none';
  }

  filtered.sort((a,b) => new Date(a.date) - new Date(b.date));

  filtered.forEach(item => {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    tdName.textContent = item.name;
    const tdDate = document.createElement('td');
    tdDate.textContent = fmtDate(item.date);
    const tdAction = document.createElement('td');
    const btn = document.createElement('button');
    btn.className = 'btn-del';
    btn.textContent = 'Hapus';
    btn.onclick = () => removeTask(item.id);
    tdAction.appendChild(btn);

    tr.appendChild(tdName);
    tr.appendChild(tdDate);
    tr.appendChild(tdAction);

    listBody.appendChild(tr);
  });
}

filter.addEventListener('change', render);
search.addEventListener('input', render);
render();
