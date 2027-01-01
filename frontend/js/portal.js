'use strict';
(() => {
  const el = (id) => document.getElementById(id);
  const say = (text) => { el('msg').textContent = text; };
  const time = (value) => value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  let session = JSON.parse(sessionStorage.getItem('session') || 'null');

  async function api(path, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (session) headers.Authorization = `Token ${session.token}`;
    const response = await fetch(`${window.API_URL}${path}`, {
      method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body)
    });
    if (response.status === 401) end();
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(data ? Object.values(data).flat().join(' ') : `Error ${response.status}`);
    return data;
  }

  async function run(action, success = '') {
    try { await action(); say(success); }
    catch (error) { say(error.message); }
  }

  function fill(id, rows) {
    el(id).replaceChildren(...rows.map((values) => {
      const tr = document.createElement('tr');
      values.forEach((value) => tr.insertCell().append(value));
      return tr;
    }));
  }

  function decideButtons(leave) {
    const box = document.createElement('span');
    ['Approved', 'Rejected'].forEach((status) => {
      const button = document.createElement('button');
      button.className = 'btn line';
      button.textContent = status === 'Approved' ? 'Approve' : 'Reject';
      button.addEventListener('click', () => run(async () => {
        await api(`/leaves/${leave.id}/decide/`, { status });
        await refresh();
      }, `Request ${status.toLowerCase()}.`));
      box.append(button);
    });
    return box;
  }

  async function refresh() {
    const days = await api('/attendance/');
    fill('days', days.map((d) => [d.employee, d.date, time(d.check_in), time(d.check_out)]));
    const leaves = await api('/leaves/');
    fill('requests', leaves.map((l) => [l.employee, l.type, l.from_date, l.to_date, l.reason,
      session.is_admin && l.status === 'Pending' ? decideButtons(l) : l.status]));
    if (session.is_admin) {
      fill('people', (await api('/employees/')).map((p) => [p.username, p.email]));
      fill('inbox', (await api('/enquiries/')).map((q) => [q.kind, q.name, q.email,
        Object.entries(q.details).map(([k, v]) => `${k}: ${v}`).join('; ')]));
    }
  }

  async function show() {
    el('login').hidden = true;
    el('who').textContent = `${session.name} (${session.is_admin ? 'Admin' : 'Employee'})`;
    el('employee').hidden = session.is_admin;
    el('admin').hidden = !session.is_admin;
    await refresh();
    el('app').hidden = false;
  }

  function end() {
    session = null;
    sessionStorage.removeItem('session');
    el('app').hidden = true;
    el('login').hidden = false;
  }

  function onSubmit(id, handler) {
    el(id).addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      run(async () => {
        const message = await handler(Object.fromEntries(new FormData(form)));
        form.reset();
        if (message) setTimeout(() => say(message));
      });
    });
  }

  onSubmit('login', async (data) => {
    session = null;
    session = await api('/login/', data);
    sessionStorage.setItem('session', JSON.stringify(session));
    await show();
  });
  onSubmit('leave', async (data) => { await api('/leaves/', data); await refresh(); return 'Leave request sent.'; });
  onSubmit('hire', async (data) => { await api('/employees/', data); await refresh(); return 'Employee added.'; });

  el('in').addEventListener('click', () => run(async () => { await api('/attendance/check_in/', {}); await refresh(); }, 'Checked in.'));
  el('out').addEventListener('click', () => run(async () => { await api('/attendance/check_out/', {}); await refresh(); }, 'Checked out.'));
  el('logout').addEventListener('click', async () => { await run(() => api('/logout/', {})); end(); });

  if (session) run(show);
})();