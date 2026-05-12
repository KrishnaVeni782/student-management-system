// ─────────────────────────────────────────────
//  EduTrack – Student Management System
//  app.js  (frontend – talks to server.js API)
// ─────────────────────────────────────────────

const API = 'http://localhost:3000/api';

// ── Navigation ───────────────────────────────
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.nav-item')[['dashboard','add','list','search'].indexOf(id)].classList.add('active');

  const titles = { dashboard:'Dashboard', add:'Add Student', list:'All Students', search:'Search Students' };
  document.getElementById('page-title').textContent = titles[id];

  if (id === 'dashboard') loadDashboard();
  if (id === 'list') loadStudents();
}

// ── Clock ─────────────────────────────────────
function updateClock() {
  const el = document.getElementById('datetime');
  if (el) el.textContent = new Date().toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' });
}
updateClock();
setInterval(updateClock, 60000);

// ── Helpers ───────────────────────────────────
function gradeBadge(g) {
  const n = parseFloat(g);
  if (isNaN(n)) return `<span class="grade-badge grade-mid">N/A</span>`;
  const cls = n >= 8 ? 'grade-high' : n >= 6 ? 'grade-mid' : 'grade-low';
  return `<span class="grade-badge ${cls}">${n.toFixed(1)}</span>`;
}

function showMsg(elId, text, type='success') {
  const el = document.getElementById(elId);
  el.textContent = text;
  el.className = type;
  setTimeout(() => el.textContent = '', 4000);
}

// ── Dashboard ─────────────────────────────────
async function loadDashboard() {
  const res  = await fetch(`${API}/students`).then(r=>r.json()).catch(()=>[]);
  const list = Array.isArray(res) ? res : [];

  document.getElementById('total-students').textContent = list.length;
  const courses = new Set(list.map(s => s.course).filter(Boolean));
  document.getElementById('total-courses').textContent = courses.size;

  const grades = list.map(s => parseFloat(s.grade)).filter(g => !isNaN(g));
  const avg = grades.length ? (grades.reduce((a,b)=>a+b,0)/grades.length).toFixed(2) : 'N/A';
  document.getElementById('avg-grade').textContent = avg;

  let top = list.reduce((best, s) => parseFloat(s.grade||0) > parseFloat(best.grade||0) ? s : best, { grade: -1 });
  document.getElementById('top-student').textContent = top.first_name ? `${top.first_name}` : '—';

  const recent = list.slice(-5).reverse();
  const tbody = document.getElementById('recent-tbody');
  tbody.innerHTML = recent.length
    ? recent.map(s => `<tr>
        <td>${s.first_name} ${s.last_name}</td>
        <td>${s.course||'—'}</td>
        <td>${s.email||'—'}</td>
        <td>${gradeBadge(s.grade)}</td>
      </tr>`).join('')
    : '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:24px">No students yet</td></tr>';
}

// ── Add Student ───────────────────────────────
async function addStudent() {
  const body = {
    first_name: document.getElementById('fname').value.trim(),
    last_name:  document.getElementById('lname').value.trim(),
    email:      document.getElementById('email').value.trim(),
    phone:      document.getElementById('phone').value.trim(),
    course:     document.getElementById('course').value,
    year:       document.getElementById('year').value,
    grade:      document.getElementById('grade').value,
    dob:        document.getElementById('dob').value,
  };

  if (!body.first_name || !body.last_name || !body.email || !body.course) {
    return showMsg('form-msg', '⚠️ Please fill in all required fields.', 'error');
  }

  const res = await fetch(`${API}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (res.ok) {
    showMsg('form-msg', '✅ Student added successfully!');
    ['fname','lname','email','phone','grade','dob'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('course').value = '';
    document.getElementById('year').value = '';
  } else {
    const err = await res.json();
    showMsg('form-msg', `❌ Error: ${err.message || 'Could not add student'}`, 'error');
  }
}

// ── All Students ──────────────────────────────
async function loadStudents() {
  const list = await fetch(`${API}/students`).then(r=>r.json()).catch(()=>[]);
  const tbody = document.getElementById('students-tbody');
  tbody.innerHTML = list.length
    ? list.map((s,i) => `<tr>
        <td>${i+1}</td>
        <td><strong>${s.first_name} ${s.last_name}</strong></td>
        <td>${s.email||'—'}</td>
        <td>${s.course||'—'}</td>
        <td>${s.year||'—'}</td>
        <td>${gradeBadge(s.grade)}</td>
        <td>
          <button class="btn-edit" onclick="openEdit(${s.id})">✏️ Edit</button>
          <button class="btn-delete" onclick="deleteStudent(${s.id})">🗑️ Delete</button>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:32px">No students found. Add one first!</td></tr>';
}

// ── Delete ────────────────────────────────────
async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  const res = await fetch(`${API}/students/${id}`, { method: 'DELETE' });
  if (res.ok) loadStudents();
  else alert('Error deleting student.');
}

// ── Edit Modal ────────────────────────────────
async function openEdit(id) {
  const s = await fetch(`${API}/students/${id}`).then(r=>r.json());
  document.getElementById('edit-id').value    = s.id;
  document.getElementById('edit-fname').value = s.first_name;
  document.getElementById('edit-lname').value = s.last_name;
  document.getElementById('edit-email').value = s.email;
  document.getElementById('edit-phone').value = s.phone;
  document.getElementById('edit-course').value= s.course;
  document.getElementById('edit-year').value  = s.year;
  document.getElementById('edit-grade').value = s.grade;
  document.getElementById('edit-modal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('edit-modal').style.display = 'none';
}

async function updateStudent() {
  const id = document.getElementById('edit-id').value;
  const body = {
    first_name: document.getElementById('edit-fname').value,
    last_name:  document.getElementById('edit-lname').value,
    email:      document.getElementById('edit-email').value,
    phone:      document.getElementById('edit-phone').value,
    course:     document.getElementById('edit-course').value,
    year:       document.getElementById('edit-year').value,
    grade:      document.getElementById('edit-grade').value,
  };
  const res = await fetch(`${API}/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (res.ok) { closeModal(); loadStudents(); }
  else alert('Error updating student.');
}

// ── Search ────────────────────────────────────
async function searchStudents() {
  const q = document.getElementById('search-input').value.trim();
  if (!q) return;
  const list = await fetch(`${API}/students/search?q=${encodeURIComponent(q)}`).then(r=>r.json()).catch(()=>[]);
  const tbody = document.getElementById('search-tbody');
  tbody.innerHTML = list.length
    ? list.map((s,i) => `<tr>
        <td>${i+1}</td>
        <td>${s.first_name} ${s.last_name}</td>
        <td>${s.email||'—'}</td>
        <td>${s.course||'—'}</td>
        <td>${s.year||'—'}</td>
        <td>${gradeBadge(s.grade)}</td>
      </tr>`).join('')
    : '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px">No results found.</td></tr>';
}

// ── Search on Enter key ───────────────────────
document.getElementById('search-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') searchStudents();
});

// ── Initial load ──────────────────────────────
loadDashboard();
