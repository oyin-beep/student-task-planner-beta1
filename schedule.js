(() => {
  'use strict';
  const ROW = 52, START_H = 8, END_H = 24;
  const KEY = 'planner-schedule-v1';
  const TERMS = ['Fall 2026', 'Spring 2027', 'Summer I 2027', 'Summer II 2027'];
  const DAYS = ['Sun.', 'Mon.', 'Tue.', 'Wed.', 'Thu.', 'Fri.', 'Sat.'];
  const MON = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
  const MON_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const PALETTE = ['#ef7070', '#7b9cf5', '#f9ea7c', '#aaf5e1', '#cf9bf7', '#ee6a60', '#000000', '#f5cf55', '#dce8a0', '#6cc06c', '#d93021', '#5fd4b0'];

  const LANG = {
    en: {
      days: DAYS, letters: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], terms: TERMS,
      md: (m, d) => `${MON[m]} ${d}`,
      wk: (a, b) => `${MON[a.getMonth()]} ${a.getDate()} - ${a.getMonth() === b.getMonth() ? '' : MON[b.getMonth()] + ' '}${b.getDate()}`,
      until: s => `Until ${s}`, month: m => MON_FULL[m], ampm: ['AM', 'PM'],
      full: d => `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
      time: (h, m) => `${(h % 24) % 12 || 12}:${pad(m)} ${h % 24 < 12 ? 'AM' : 'PM'}`,
      ui: {
        nav: ['HOME', 'GROUPS', 'MAPS', 'EVENTS', 'SCHEDULE', 'CONNECTION', 'USER'],
        addSchedule: '+ add schedule', addSubject: '+ add subject', todoTitle: 'To-do List', due: 'Due Soon',
        dueEmpty: 'Nothing due. Add a due date to a to-do to see it here.', addItem: 'Click here to add', todoPh: 'Enter here',
        subjPh: 'Subject Name', name: 'Name', loc: 'Location', allDay: 'All-day', starts: 'Starts', ends: 'Ends', date: 'Date',
        repeat: 'Repeat', subject: 'Subject', memo: 'Memo', done: 'Done', recent: 'Recently Used', del: 'Delete schedule',
        ok: 'OK', addBtn: 'Done', saveBtn: 'Done',
        settings: 'Settings', onCheck: 'When I check a to-do', optAsk: 'Ask me before deleting it', optDelete: 'Delete it right away', optKeep: 'Just mark it as done',
        deleteAsk: 'Delete this to-do?', keep: 'Keep', deleteWord: 'Delete',
        deleteSubjectAsk: 'Delete this subject?', subjNote: n => `${n} - its to-dos and schedule entries will be deleted too.`,
        outside: "That time is outside the timetable (8:00 AM - 12:00 AM), so it can't be shown. Please pick a time within it."
      }
    },
    ko: {
      days: ['일', '월', '화', '수', '목', '금', '토'], letters: ['일', '월', '화', '수', '목', '금', '토'],
      terms: ['2026 가을학기', '2027 봄학기', '2027 여름 상반기', '2027 여름 하반기'],
      md: (m, d) => `${m + 1}월 ${d}일`,
      wk: (a, b) => `${a.getMonth() + 1}월 ${a.getDate()}일 - ${b.getMonth() + 1}월 ${b.getDate()}일`,
      until: s => `${s}까지`, month: m => `${m + 1}월`, ampm: ['오전', '오후'],
      full: d => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`,
      time: (h, m) => `${h % 24 < 12 ? '오전' : '오후'} ${(h % 24) % 12 || 12}:${pad(m)}`,
      ui: {
        nav: ['홈', '그룹 목록', '지도', '행사 목록', '시간표', '교류', '사용자 이름'],
        addSchedule: '+ 스케줄 추가', addSubject: '+ 과목 추가', todoTitle: '할 일 목록', due: '제출 임박',
        dueEmpty: '마감이 없어요. 할 일에 날짜를 넣으면 여기에 표시돼요.', addItem: '할 일 추가하기', todoPh: '할 일',
        subjPh: '과목', name: '이름', loc: '위치', allDay: '하루 종일', starts: '시작', ends: '종료', date: '날짜',
        repeat: '반복', subject: '과목', memo: '메모', done: '닫기', recent: '최근 사용', del: '스케줄 삭제',
        ok: '확인', addBtn: '추가', saveBtn: '저장',
        settings: '설정', onCheck: '할 일을 체크하면', optAsk: '삭제할지 물어보기', optDelete: '바로 삭제하기', optKeep: '체크만 하기 (삭제 안 함)',
        deleteAsk: '이 할 일을 삭제할까요?', keep: '남겨두기', deleteWord: '삭제',
        deleteSubjectAsk: '이 과목을 삭제할까요?', subjNote: n => `${n} - 이 과목의 할 일과 스케줄도 함께 삭제돼요.`,
        outside: '시간표 밖의 시간이라 표시할 수 없어요. 오전 8:00 ~ 오전 12:00 사이로 선택해 주세요.'
      }
    }
  };
  const T = () => LANG[S.lang === 'ko' ? 'ko' : 'en'];
  const $ = (s, r = document) => r.querySelector(s);
  document.documentElement.style.setProperty('--row', ROW + 'px');
  const uid = () => Math.random().toString(36).slice(2, 9);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const sunday = d => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -d.getDay());
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    kids.flat().forEach(c => el.append(c instanceof Node ? c : document.createTextNode(c ?? '')));
    return el;
  }

  /* ---------- state ---------- */
  const defaults = () => ({
    term: TERMS[0],
    subjects: [
      { id: 'engl', name: 'ENGL', color: '#ef7070', open: false },
      { id: 'math', name: 'MATH', color: '#f9ea7c', open: false },
      { id: 'hist', name: 'HIST', color: '#cf9bf7', open: false },
      { id: 'engr', name: 'ENGR', color: '#aaf5e1', open: true }
    ],
    schedules: {},
    todos: [],
    recent: [...PALETTE]
  });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || defaults(); } catch { S = defaults(); }
  S.lang = 'en'; // English is the main language; Korean is a toggle for the current visit
  S.settings = Object.assign({ onCheck: 'ask' }, S.settings);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
  let anchor = new Date();
  let editingSubject = null, editingTodo = null;
  const subj = id => S.subjects.find(s => s.id === id);

  function textOn(hex) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5 ? '#fff' : '#111';
  }

  /* ---------- timetable ---------- */
  function renderWeek() {
    const start = sunday(anchor), end = addDays(start, 6), today = new Date(), todayIso = iso(today);
    $('#weekLabel').textContent = T().wk(start, end);
    $('#termText').textContent = T().terms[TERMS.indexOf(S.term)] + ' ';
    $('#tzLabel').textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const head = $('#ttHead'); head.replaceChildren(h('div', { style: 'border:0' }));
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, i);
      head.append(h('div', { class: iso(d) === todayIso ? 'today' : '' }, T().days[i], h('small', {}, `(${d.getMonth() + 1}.${pad(d.getDate())})`)));
    }

    const body = $('#ttBody'); body.replaceChildren();
    const hours = h('div', { class: 'hours' });
    for (let hr = START_H; hr <= END_H; hr++) hours.append(h('div', {}, hr));
    body.append(hours);
    const total = (END_H - START_H + 1) * ROW;

    for (let i = 0; i < 7; i++) {
      const d = addDays(start, i), dIso = iso(d), isToday = dIso === todayIso;
      const col = h('div', { class: 'col' + (isToday ? ' today' : ''), style: `height:${total}px` });
      col.addEventListener('click', e => {
        if (e.target.closest('.ev')) return;
        const hr = START_H + Math.floor((e.clientY - col.getBoundingClientRect().top) / ROW);
        openSchedule(null, { date: dIso, hour: Math.min(END_H, Math.max(START_H, hr)) });
      });
      (S.schedules[S.term] || []).forEach(ev => {
        const hit = ev.repeat.length ? ev.repeat.includes(i) : ev.date === dIso;
        if (!hit) return;
        const sj = subj(ev.subject) || { color: '#ccc', name: '' };
        let top = 0, height = ROW;
        if (!ev.allDay) {
          top = (toMin(ev.start) / 60 - START_H) * ROW;
          height = Math.max(18, (toMin(ev.end) - toMin(ev.start)) / 60 * ROW);
        }
        col.append(h('button', {
          class: 'ev', type: 'button', title: ev.memo || '',
          style: `top:${top}px;height:${height}px;background:${sj.color};color:${textOn(sj.color)}`,
          onclick: () => openSchedule(ev)
        }, ev.name || sj.name, ev.location ? h('small', {}, ev.location) : ''));
      });
      if (isToday) {
        const hrs = today.getHours() + today.getMinutes() / 60;
        if (hrs >= START_H && hrs <= END_H + 1) col.append(h('div', { class: 'now', style: `top:${(hrs - START_H) * ROW}px` }));
      }
      body.append(col);
    }
  }

  /* ---------- subjects / todos ---------- */
  function renderSubjects() {
    const box = $('#subjects'); box.replaceChildren();
    S.subjects.forEach(sj => {
      const bar = h('button', { class: 'bar', type: 'button', style: `background:${sj.color}`, 'aria-label': `Change ${sj.name} color`, onclick: e => { e.stopPropagation(); openWheel(sj, e.currentTarget); } });
      let nameEl;
      if (editingSubject === sj.id) {
        nameEl = h('input', { class: 'subj-name edit', type: 'text', placeholder: T().ui.subjPh, 'aria-label': T().ui.subjPh, value: sj.name, style: 'border:0;background:none;font:inherit;font-weight:800;font-size:24px;min-width:0;flex:1' });
        let finished = false;
        const commit = ok => {
          if (finished) return; finished = true;
          if (ok && nameEl.value.trim()) sj.name = nameEl.value.trim(); else if (!sj.name) sj.name = T().ui.subjPh;
          editingSubject = null; save(); renderAll();
        };
        nameEl.addEventListener('keydown', e => { if (e.key === 'Enter') commit(true); if (e.key === 'Escape') commit(false); });
        nameEl.addEventListener('blur', () => commit(true));
        setTimeout(() => { nameEl.focus(); nameEl.select(); }, 0);
      } else {
        nameEl = h('span', { class: 'subj-name', ondblclick: () => { editingSubject = sj.id; renderSubjects(); } }, sj.name);
      }
      const items = h('div', { class: 'items' });
      S.todos.filter(t => t.subject === sj.id).forEach(t => {
        if (editingTodo === t.id) { // double-clicked: edit text and date in place
          const txt = h('input', { type: 'text', value: t.text, 'aria-label': T().ui.todoPh }), date = h('input', { type: 'date', value: t.due, 'aria-label': 'Due date' });
          const row = h('div', { class: 'add-row' }, h('span', { class: 'chk', 'aria-hidden': 'true' }), txt, date);
          let finished = false;
          const commit = ok => {
            if (finished) return; finished = true;
            if (ok && txt.value.trim()) { t.text = txt.value.trim(); t.due = date.value; save(); }
            editingTodo = null; renderSubjects(); renderDue();
          };
          txt.addEventListener('keydown', ev => { if (ev.key === 'Enter') commit(true); if (ev.key === 'Escape') commit(false); });
          row.addEventListener('focusout', () => setTimeout(() => { if (!row.contains(document.activeElement)) commit(true); }, 0));
          items.append(row); setTimeout(() => { txt.focus(); txt.select(); }, 0);
          return;
        }
        items.append(todoRow(t));
      });
      items.append(addRow(sj));
      const row = h('div', { class: 'subj-row' }, bar, nameEl, h('button', { class: 'arrow', type: 'button', 'aria-label': 'Toggle ' + sj.name, 'aria-expanded': String(!!sj.open), onclick: () => { sj.open = !sj.open; save(); renderSubjects(); } }, '▼'));
      const card = h('div', { class: 'subj' + (sj.open ? ' open' : '') }, row, items);
      const wrap = h('div', { class: 'item-wrap subj-wrap' }, h('div', { class: 'swipe-bg', 'aria-hidden': 'true' }, T().ui.deleteWord), card);
      if (editingSubject !== sj.id) swipeToDelete(wrap, card, () => deleteSubject(sj), { handle: row, confirm: () => subjectHasData(sj) });
      box.append(wrap);
    });
  }

  function addRow(sj) {
    const wrap = h('div');
    const btn = h('button', { class: 'add-item', type: 'button' }, '+', ' ' + T().ui.addItem);
    btn.onclick = () => {
      const txt = h('input', { type: 'text', placeholder: T().ui.todoPh }), date = h('input', { type: 'date', 'aria-label': 'Due date' });
      const commit = () => {
        const v = txt.value.trim();
        if (v) { S.todos.push({ id: uid(), subject: sj.id, text: v, due: date.value || '', done: false }); save(); }
        renderSubjects(); renderDue();
      };
      txt.addEventListener('keydown', e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') renderSubjects(); });
      date.addEventListener('change', () => { if (txt.value.trim()) commit(); });
      wrap.replaceChildren(h('div', { class: 'add-row' }, h('span', { class: 'chk', 'aria-hidden': 'true' }), txt, date));
      txt.focus();
    };
    wrap.append(btn);
    return wrap;
  }

  function renderDue() {
    const box = $('#dueList'); box.replaceChildren();
    const list = S.todos.filter(t => !t.done && t.due).sort((a, b) => a.due.localeCompare(b.due));
    if (!list.length) { box.append(h('p', { class: 'empty' }, T().ui.dueEmpty)); return; }
    let last = '';
    list.slice(0, 10).forEach(t => {
      if (t.due !== last) { const d = parse(t.due); box.append(h('div', { class: 'due-date' }, T().md(d.getMonth(), d.getDate()))); last = t.due; }
      const sj = subj(t.subject);
      box.append(h('div', { class: 'due-item' }, h('span', { class: 'dot', style: `background:${sj ? sj.color : '#ccc'}` }), `${sj ? sj.name : ''} - ${t.text}`));
    });
  }

  /* to-do rows: check -> delete prompt, swipe left to delete */
  const removeTodo = t => { S.todos = S.todos.filter(x => x.id !== t.id); save(); renderSubjects(); renderDue(); };

  function toggleTodo(t) {
    t.done = !t.done; save(); renderSubjects(); renderDue();
    if (!t.done) return;
    const mode = S.settings.onCheck; // 'ask' | 'delete' | 'keep'
    if (mode === 'delete') removeTodo(t);
    else if (mode === 'ask') confirmDelete(t);
  }

  function confirmPop(msg, detail, onYes) {
    const u = T().ui;
    openPop(h('div', { class: 'pop notice', role: 'alertdialog', 'aria-label': msg },
      h('p', {}, msg), detail ? h('p', { class: 'what' }, detail) : '',
      h('div', { class: 'btns' },
        h('button', { type: 'button', class: 'ghost', onclick: closePop }, u.keep),
        h('button', { type: 'button', class: 'ok', onclick: () => { closePop(); onYes(); } }, u.deleteWord))));
  }
  const confirmDelete = t => confirmPop(T().ui.deleteAsk, t.text, () => removeTodo(t));

  // swiping a subject away also removes its to-dos and schedule entries, so ask first when it has any
  const subjectHasData = sj => S.todos.some(t => t.subject === sj.id) || Object.values(S.schedules).some(l => l.some(ev => ev.subject === sj.id));
  function deleteSubject(sj) {
    const run = () => {
      S.subjects = S.subjects.filter(s => s.id !== sj.id);
      S.todos = S.todos.filter(t => t.subject !== sj.id);
      Object.keys(S.schedules).forEach(k => { S.schedules[k] = S.schedules[k].filter(ev => ev.subject !== sj.id); });
      save(); renderAll();
    };
    if (subjectHasData(sj)) confirmPop(T().ui.deleteSubjectAsk, T().ui.subjNote(sj.name), run); else run();
  }

  function todoRow(t) {
    const item = h('div', { class: 'item' + (t.done ? ' done' : ''), ondblclick: ev => { if (ev.target.closest('.chk')) return; editingTodo = t.id; renderSubjects(); } },
      h('button', { class: 'chk', type: 'button', 'aria-label': `Toggle ${t.text}`, onclick: () => toggleTodo(t) }, t.done ? '✓' : ''),
      h('span', { class: 't' }, t.text),
      t.due ? h('time', { datetime: t.due }, T().until(T().md(parse(t.due).getMonth(), parse(t.due).getDate()))) : '');
    const wrap = h('div', { class: 'item-wrap' }, h('div', { class: 'swipe-bg', 'aria-hidden': 'true' }, T().ui.deleteWord), item);
    swipeToDelete(wrap, item, () => removeTodo(t));
    return wrap;
  }

  // drag (mouse / touch) or two-finger trackpad swipe to the left; far enough = delete
  // opts.handle: element that listens for the gesture (default: the moving item)
  // opts.confirm(): when true the item snaps back and onDelete asks before deleting
  function swipeToDelete(wrap, item, onDelete, opts = {}) {
    const LIMIT = 90, MAX = 140, handle = opts.handle || item;
    const settle = amount => {
      item.style.transition = 'transform .15s';
      const far = amount >= LIMIT, ask = far && opts.confirm && opts.confirm();
      if (far && !ask) { item.style.transform = 'translateX(-110%)'; setTimeout(onDelete, 150); return; }
      item.style.transform = ''; setTimeout(() => wrap.classList.remove('swiping'), 150);
      if (ask) onDelete();
    };
    const move = amount => { wrap.classList.add('swiping'); item.style.transition = 'none'; item.style.transform = `translateX(${-amount}px)`; };
    let x0 = null, y0 = 0, amount = 0, dragging = false, pid;
    handle.addEventListener('pointerdown', e => { if (e.button > 0) return; x0 = e.clientX; y0 = e.clientY; amount = 0; dragging = false; pid = e.pointerId; });
    handle.addEventListener('pointermove', e => {
      if (x0 === null || e.pointerId !== pid) return;
      const dx = e.clientX - x0;
      if (!dragging) {
        if (Math.abs(e.clientY - y0) > Math.abs(dx)) { x0 = null; return; } // vertical scroll
        if (dx > -8) return;
        dragging = true; if (handle.setPointerCapture) handle.setPointerCapture(pid);
      }
      amount = Math.min(MAX, -dx); move(amount);
    });
    const end = () => { if (x0 === null) return; const was = dragging; x0 = null; dragging = false; if (was) settle(amount); };
    handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    let acc = 0, timer;
    handle.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const dx = e.webkitDirectionInvertedFromDevice === false ? -e.deltaX : e.deltaX; // + = swipe left
      acc = Math.max(0, Math.min(MAX, acc + dx)); move(acc);
      clearTimeout(timer); timer = setTimeout(() => { const a = acc; acc = 0; settle(a); }, 160);
    }, { passive: false });
  }

  /* settings: what happens when a to-do is checked */
  $('#settingsBtn').onclick = e => {
    const u = T().ui, pop = h('div', { class: 'pop settings', role: 'dialog', 'aria-label': u.settings });
    pop.append(doneBtn(closePop), h('h4', {}, u.settings), h('p', { class: 'q' }, u.onCheck),
      ...[['ask', u.optAsk], ['delete', u.optDelete], ['keep', u.optKeep]].map(([v, label]) =>
        h('label', { class: 'opt' }, h('input', { type: 'radio', name: 'onCheck', value: v, checked: S.settings.onCheck === v, onchange: () => { S.settings.onCheck = v; save(); } }), label)));
    openPop(pop, e.currentTarget);
  };

  function renderAll() { renderWeek(); renderSubjects(); renderDue(); }

  /* ---------- popups ---------- */
  const layer = $('#layer');
  function openPop(pop, anchorEl, opts = {}) {
    layer.replaceChildren(pop); layer.hidden = false;
    if (anchorEl) {
      const r = anchorEl.getBoundingClientRect();
      pop.style.left = Math.max(8, Math.min(r.left + (opts.dx || 0), innerWidth - pop.offsetWidth - 8)) + 'px';
      pop.style.top = Math.max(8, Math.min(r.bottom + 8, innerHeight - pop.offsetHeight - 8)) + 'px';
    } else {
      pop.style.left = Math.max(8, (innerWidth - pop.offsetWidth) / 2) + 'px';
      pop.style.top = Math.max(8, (innerHeight - pop.offsetHeight) / 2) + 'px';
    }
  }
  const closePop = () => { layer.hidden = true; layer.replaceChildren(); };
  layer.addEventListener('pointerdown', e => { if (e.target === layer) closePop(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (layer.querySelector('.sub-layer')) closeSub(); else closePop(); } });
  const doneBtn = (fn, label) => h('button', { class: 'done', type: 'button', onclick: fn || closePop }, label || T().ui.done);

  /* term picker */
  $('#termBtn').onclick = e => {
    const pop = h('div', { class: 'pop terms', role: 'menu' }, TERMS.map(t =>
      h('button', { type: 'button', class: t === S.term ? 'sel' : '', onclick: () => { S.term = t; save(); closePop(); renderWeek(); } }, T().terms[TERMS.indexOf(t)])));
    openPop(pop, e.currentTarget);
  };

  /* calendar (shared by the header icon and the schedule form) */
  function calendarPop(sel, onPick, close) {
    let y = sel.getFullYear(), m = sel.getMonth();
    const pop = h('div', { class: 'pop cal' });
    const draw = () => {
      const first = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate(), a = iso(sel);
      const grid = h('div', { class: 'cal-grid' }, T().days.map(d => h('div', { class: 'dn' }, d.replace('.', ''))));
      for (let i = 0; i < first; i++) grid.append(h('span'));
      for (let d = 1; d <= count; d++) {
        const dt = new Date(y, m, d);
        grid.append(h('button', { type: 'button', class: iso(dt) === a ? 'sel' : '', onclick: () => onPick(dt) }, d));
      }
      pop.replaceChildren(doneBtn(close),
        h('div', { class: 'cal-top' },
          h('button', { type: 'button', 'aria-label': 'Previous month', onclick: () => { m--; if (m < 0) { m = 11; y--; } draw(); } }, '<'),
          h('b', {}, T().month(m)),
          h('button', { type: 'button', 'aria-label': 'Next month', onclick: () => { m++; if (m > 11) { m = 0; y++; } draw(); } }, '>'),
          h('span', {}, y)),
        grid);
    };
    draw(); return pop;
  }
  $('#calBtn').onclick = e => openPop(calendarPop(anchor, dt => { anchor = dt; closePop(); renderWeek(); }, closePop), e.currentTarget);

  /* a popup stacked on top of another popup (e.g. the calendar inside the schedule form) */
  const closeSub = () => { const s = layer.querySelector('.sub-layer'); if (s) s.remove(); };
  function openSub(pop, anchorEl) {
    closeSub();
    const sub = h('div', { class: 'sub-layer' }, pop);
    sub.addEventListener('pointerdown', ev => { if (ev.target === sub) closeSub(); });
    layer.append(sub);
    if (anchorEl) {
      const r = anchorEl.getBoundingClientRect();
      pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px';
      pop.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - pop.offsetHeight - 8)) + 'px';
    } else {
      sub.style.background = 'rgba(0,0,0,.18)';
      pop.style.left = Math.max(8, (innerWidth - pop.offsetWidth) / 2) + 'px';
      pop.style.top = Math.max(8, (innerHeight - pop.offsetHeight) / 2) + 'px';
    }
  }
  function notice(msg) {
    openSub(h('div', { class: 'pop notice', role: 'alertdialog', 'aria-label': msg },
      h('p', {}, msg), h('button', { type: 'button', class: 'ok', onclick: closeSub }, T().ui.ok)));
    const ok = layer.querySelector('.notice .ok'); if (ok) ok.focus();
  }

  $('#prevWeek').onclick = () => { anchor = addDays(anchor, -7); renderWeek(); };
  $('#nextWeek').onclick = () => { anchor = addDays(anchor, 7); renderWeek(); };

  /* add / edit schedule */
  $('#addSchedule').onclick = () => openSchedule();
    const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

  // subject dropdown with the subject's color dot
  function subjectPicker(id, onChange) {
    const wrap = h('div', { class: 'sp-wrap' });
    let open = false;
    const draw = () => {
      const cur = subj(id) || S.subjects[0];
      wrap.replaceChildren(h('button', { type: 'button', class: 'sp-btn', 'aria-haspopup': 'listbox', 'aria-expanded': String(open), onclick: () => { open = !open; draw(); } },
        h('span', { class: 'sdot', style: `background:${cur ? cur.color : '#ccc'}` }), cur ? cur.name : '', ' ▾'));
      if (open) wrap.append(h('div', { class: 'sp-menu', role: 'listbox' }, S.subjects.map(s =>
        h('button', { type: 'button', role: 'option', onclick: () => { id = s.id; open = false; onChange(id); draw(); } }, h('span', { class: 'sdot', style: `background:${s.color}` }), s.name))));
    };
    draw(); return wrap;
  }

  function openSchedule(ev, preset = {}) {
    const u = T().ui, now = new Date();
    const hr = preset.hour ?? Math.max(START_H, Math.min(END_H, now.getHours()));
    const e = ev || { id: uid(), name: '', location: '', allDay: false, start: hhmm(hr * 60), end: hhmm((hr + 1) * 60), repeat: [], date: preset.date || iso(anchor), subject: S.subjects[0] && S.subjects[0].id, memo: '' };
    let dateVal = e.date, subjId = e.subject;
    const sMin = Math.min(1439, Math.max(START_H * 60, toMin(e.start)));
    const eMin = Math.min(1440, Math.max(sMin + 1, toMin(e.end)));
    const name = h('input', { class: 'f dash', placeholder: u.name, 'aria-label': u.name, value: e.name });
    const loc = h('input', { class: 'f', placeholder: u.loc, 'aria-label': u.loc, value: e.location });
    const all = h('input', { type: 'checkbox', checked: e.allDay });
    // native time inputs (hour / minute / AM-PM are edited separately); only the timetable's hours are accepted
    const endText = m => m >= 1440 ? '00:00' : hhmm(m); // 12:00 AM as an end time = midnight (24:00)
    const st = h('input', { type: 'time', value: hhmm(sMin), min: '08:00', max: '23:59', 'aria-label': u.starts });
    const en = h('input', { type: 'time', value: endText(eMin), min: '08:01', max: '23:59', 'aria-label': u.ends });
    const endMin = () => en.value === '00:00' ? 1440 : toMin(en.value);
    const fixTimes = () => { // returns true when a time outside the timetable had to be corrected
      let bad = false, s = st.value ? toMin(st.value) : sMin;
      if (s < START_H * 60) { bad = true; s = START_H * 60; }
      let t = en.value ? endMin() : eMin;
      if (en.value && en.value !== '00:00' && t < START_H * 60) bad = true;
      if (t <= s || t > 1440) t = Math.min(1440, s + 60);
      st.value = hhmm(s); en.value = endText(t);
      if (bad) notice(T().ui.outside);
      return bad;
    };
    st.onchange = en.onchange = fixTimes;
    const dateBtn = h('button', { type: 'button', class: 'datebtn', 'aria-label': u.date }, T().full(parse(dateVal)));
    dateBtn.onclick = () => openSub(calendarPop(parse(dateVal), dt => { dateVal = iso(dt); dateBtn.textContent = T().full(dt); closeSub(); }, closeSub), dateBtn);
    const boxes = T().days.map((d, i) => h('input', { type: 'checkbox', checked: e.repeat.includes(i) }));
    const memo = h('textarea', { class: 'f', placeholder: u.memo, 'aria-label': u.memo }); memo.value = e.memo;
    const toggle = () => { st.disabled = en.disabled = all.checked; };
    all.onchange = toggle; toggle();
    const commit = () => {
      if (fixTimes()) return;
      const o = { id: e.id, name: name.value.trim(), location: loc.value.trim(), allDay: all.checked, start: st.value, end: hhmm(endMin()), repeat: boxes.flatMap((b, i) => b.checked ? [i] : []), date: dateVal || iso(anchor), subject: subjId, memo: memo.value };
      const list = S.schedules[S.term] = S.schedules[S.term] || [];
      const i = list.findIndex(x => x.id === o.id);
      i >= 0 ? list[i] = o : list.push(o);
      save(); closePop(); renderWeek();
    };
    const pop = h('div', { class: 'pop sched', role: 'dialog', 'aria-label': u.addSchedule },
      doneBtn(commit, ev ? u.saveBtn : u.addBtn),
      h('div', { style: 'height:14px' }), name, loc,
      h('label', { class: 'sec' }, all, u.allDay),
      h('div', { class: 'sec times' }, u.starts, st, u.ends, en),
      h('div', { class: 'sec' }, h('span', { class: 'lbl' }, u.date), dateBtn),
      h('div', { style: 'padding-top:10px;font-weight:700' }, u.repeat),
      h('div', { class: 'days' }, T().letters.map((d, i) => h('label', {}, boxes[i], d))),
      h('div', { class: 'subjrow' }, u.subject, subjectPicker(subjId, id => { subjId = id; })), memo,
      ev ? h('button', { class: 'del', type: 'button', onclick: () => { S.schedules[S.term] = S.schedules[S.term].filter(x => x.id !== e.id); save(); closePop(); renderWeek(); } }, u.del) : '');
    openPop(pop); name.focus();
  }

  /* add subject */
  $('#addSubject').onclick = () => {
    const id = uid();
    S.subjects.push({ id, name: '', color: S.recent[S.subjects.length % 6] || '#ccc', open: true });
    editingSubject = id; save(); renderSubjects();
  };

  /* color circle */
  function openWheel(sj, anchorEl) {
    let [hh, ss, vv] = hexToHsv(sj.color);
    const ring = h('div', { class: 'ring' }), sv = h('div', { class: 'sv' });
    const k1 = h('div', { class: 'knob' }), k2 = h('div', { class: 'knob' });
    const wrap = h('div', { class: 'wheel-wrap' }, ring, sv, k1, k2);
    const sw = h('div', { class: 'swatches' });
    const apply = (commit) => {
      const hex = hsvToHex(hh, ss, vv);
      sv.style.background = `linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,hsl(${hh},100%,50%))`;
      const a = ((360 - hh) % 360) * Math.PI / 180, R = 87.5;
      k1.style.left = 104 + R * Math.cos(a) + 'px'; k1.style.top = 104 + R * Math.sin(a) + 'px'; k1.style.background = `hsl(${hh},100%,50%)`;
      k2.style.left = 50 + ss * 108 - 54 + 54 + 'px'; k2.style.top = 104 - 54 + (1 - vv) * 108 + 'px'; k2.style.background = hex;
      sj.color = hex; save();
      document.querySelectorAll('.bar').forEach(b => { if (b.getAttribute('aria-label') === `Change ${sj.name} color`) b.style.background = hex; });
      renderWeek(); renderDue();
    };
    const drag = (el, fn) => {
      el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); fn(e); const mv = ev => fn(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); });
    };
    drag(ring, e => {
      const r = wrap.getBoundingClientRect(), dx = e.clientX - r.left - 104, dy = e.clientY - r.top - 104;
      hh = (360 - ((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360)) % 360; apply();
    });
    drag(sv, e => {
      const r = sv.getBoundingClientRect();
      ss = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); vv = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); apply();
    });
    const drawSw = () => { sw.replaceChildren(...S.recent.slice(0, 12).map(c => h('button', { type: 'button', style: `background:${c}`, 'aria-label': c, onclick: () => { [hh, ss, vv] = hexToHsv(c); apply(); } }))); };
    drawSw();
    const finish = () => { S.recent = [sj.color, ...S.recent.filter(c => c !== sj.color)].slice(0, 12); save(); closePop(); renderAll(); };
    const pop = h('div', { class: 'pop wheel' }, doneBtn(finish), wrap, h('div', { class: 'recent-t' }, T().ui.recent), sw);
    openPop(pop, anchorEl); apply();
  }
  function hsvToHex(h, s, v) {
    const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return '#' + [f(5), f(3), f(1)].map(x => pad(Math.round(x * 255).toString(16))).join('');
  }
  function hexToHsv(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hh = 0;
    if (d) hh = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [hh * 60, mx ? d / mx : 0, mx];
  }

  /* language toggle */
  function applyLang() {
    const u = T().ui;
    document.documentElement.lang = S.lang === 'ko' ? 'ko' : 'en';
    document.querySelectorAll('[data-nav]').forEach((a, i) => { a.textContent = u.nav[i]; });
    $('#addSchedule').textContent = u.addSchedule; $('#addSubject').textContent = u.addSubject;
    $('#todoTitle').textContent = u.todoTitle; $('#settingsBtn').setAttribute('aria-label', u.settings); $('#settingsBtn').title = u.settings; $('#dueTitle').textContent = u.due;
    document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === (S.lang === 'ko' ? 'ko' : 'en')));
  }
  document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { S.lang = b.dataset.lang; save(); closePop(); applyLang(); renderAll(); });

  /* keep the clock in the user's local time zone */
  applyLang();
  renderAll();
  setInterval(renderWeek, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renderWeek(); });
})();