import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { STUDENTS as S0, CLASSES as C0 } from './data.js';

const KEY = 'lumen.data.v2';
const COLORS = ['#FF9F1C', '#4ECDC4', '#7AE582', '#B9A8E8'];
const TONES = ['#FFF3DF', '#E8FAF8', '#F0F7FF', '#E8FCEB', '#F1ECFF'];
const FOCUS = ['speech', 'attention', 'counting', 'memory'];
const pad = (n) => String(n).padStart(2, '0');
export const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

function seedActivity() {
  const tasks = [24, 31, 19, 36, 27, 12]; const out = [];
  tasks.forEach((n, i) => { const d = new Date(); d.setDate(d.getDate() - (i + 1)); out.push({ id: uid(), date: dkey(d), tasks: n, correct: Math.round(n * 0.78), total: n, stars: Math.round(n / 4), studentId: null }); });
  return out;
}
const seed = () => ({ classes: C0.map((c) => ({ ...c })), students: S0.map((s, i) => ({ ...s, classId: C0[i % 3].id })), events: [], activity: seedActivity(), savedLessons: [] });
const valid = (d) => d && Array.isArray(d.classes) && Array.isArray(d.students);
const norm = (d) => ({ events: [], activity: [], savedLessons: [], ...d, classes: d.classes.map((c) => ({ days: [0, 2, 4], ...c })) });
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) return norm(d); } catch {} return seed(); };

export const classLabel = (c, t) => (c ? c.name || t(c.key) : '');

// последние 7 дней: [{date, tasks, stars}] (сегодня — последний)
export function weekActivity(activity) {
  const out = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dkey(d); const day = activity.filter((a) => a.date === k); out.push({ date: d, key: k, tasks: day.reduce((n, a) => n + a.tasks, 0), stars: day.reduce((n, a) => n + a.stars, 0) }); }
  return out;
}

// CSV / вставка из Excel: , ; или таб
export function parseList(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const first = lines[0];
  const delim = ['\t', ';', ','].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const split = (l) => l.split(delim).map((c) => c.trim().replace(/^"|"$/g, ''));
  const rows = lines.map(split);
  const isHead = rows[0].some((c) => /^(name|ism|fio|имя|фио|ф\.и\.о\.?|ученик|age|yosh|возраст|class|sinf|класс|focus)/i.test(c));
  let idx = { name: 0, age: 1, class: 2, focus: 3 };
  if (isHead) {
    const h = rows.shift().map((c) => c.toLowerCase());
    const find = (re, d) => { const i = h.findIndex((c) => re.test(c)); return i < 0 ? d : i; };
    idx = { name: find(/name|ism|fio|имя|фио|ф\.и|ученик/, 0), age: find(/age|yosh|возраст/, 1), class: find(/class|sinf|класс/, 2), focus: find(/focus|yo.?nalish|направ/, 3) };
  }
  return rows.map((r) => ({ name: r[idx.name] || '', age: parseInt(r[idx.age]) || 6, class: r[idx.class] || '', focus: (r[idx.focus] || '').toLowerCase() })).filter((r) => r.name.length > 1);
}

const Ctx = createContext(null);
export function StoreProvider({ children }) {
  const [data, setData] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }, [data]);
  const up = (fn) => setData((d) => fn(d));

  const addClass = useCallback(({ name, emoji = '⭐', time = '09:00', days = [0, 2, 4] }) => {
    const c = { id: uid(), name: name.trim(), emoji, time, days, tone: TONES[Math.floor(Math.random() * TONES.length)] };
    up((d) => ({ ...d, classes: [...d.classes, c] })); return c;
  }, []);
  const removeClass = useCallback((id) => up((d) => ({ ...d, classes: d.classes.filter((c) => c.id !== id), students: d.students.map((s) => (s.classId === id ? { ...s, classId: null } : s)) })), []);
  const addStudent = useCallback(({ name, age = 6, classId = null, focus = 'speech' }) => up((d) => ({ ...d, students: [...d.students, { id: uid(), name: name.trim(), age, focus: FOCUS.includes(focus) ? focus : 'speech', stars: 0, progress: 0, color: COLORS[d.students.length % 4], status: 'working', classId }] })), []);
  const removeStudent = useCallback((id) => up((d) => ({ ...d, students: d.students.filter((s) => s.id !== id) })), []);
  const moveStudent = useCallback((id, classId) => up((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? { ...s, classId } : s)) })), []);
  const importRows = useCallback((rows, t) => {
    up((d) => {
      const classes = [...d.classes]; const students = [...d.students];
      for (const r of rows) {
        let cid = null;
        if (r.class) {
          const ql = r.class.toLowerCase();
          let c = classes.find((x) => classLabel(x, t).toLowerCase() === ql) || classes.find((x) => classLabel(x, t).toLowerCase().includes(ql));
          if (!c) { c = { id: uid(), name: r.class, emoji: '⭐', time: '09:00', days: [0, 2, 4], tone: TONES[classes.length % TONES.length] }; classes.push(c); }
          cid = c.id;
        }
        students.push({ id: uid(), name: r.name, age: r.age, focus: FOCUS.includes(r.focus) ? r.focus : 'speech', stars: 0, progress: 0, color: COLORS[students.length % 4], status: 'working', classId: cid });
      }
      return { ...d, classes, students };
    });
    return rows.length;
  }, []);
  const addEvent = useCallback(({ date, title, time = '10:00' }) => up((d) => ({ ...d, events: [...d.events, { id: uid(), date, title: title.trim(), time }] })), []);
  const removeEvent = useCallback((id) => up((d) => ({ ...d, events: d.events.filter((e) => e.id !== id) })), []);
  const saveLesson = useCallback(({ name, items }) => up((d) => ({ ...d, savedLessons: [...d.savedLessons, { id: uid(), name: name.trim(), items }] })), []);
  const removeLesson = useCallback((id) => up((d) => ({ ...d, savedLessons: d.savedLessons.filter((l) => l.id !== id) })), []);
  // итог урока: звёзды ученику + запись в активность недели
  const recordSession = useCallback(({ studentId = null, correct, total, stars, tasks }) => up((d) => ({
    ...d,
    students: d.students.map((s) => s.id === studentId ? { ...s, stars: s.stars + stars, progress: Math.min(100, Math.round(s.progress * 0.6 + (total ? (correct / total) * 100 : 0) * 0.4)) } : s),
    activity: [...d.activity, { id: uid(), date: dkey(new Date()), tasks: tasks ?? total, correct, total, stars, studentId }].slice(-400),
  })), []);
  const replaceAll = useCallback((obj) => { if (!valid(obj)) return false; setData(norm(obj)); return true; }, []);
  const reset = useCallback(() => setData(seed()), []);
  const getData = useCallback(() => data, [data]);

  const value = useMemo(() => ({ ...data, addClass, removeClass, addStudent, removeStudent, moveStudent, importRows, addEvent, removeEvent, saveLesson, removeLesson, recordSession, replaceAll, reset, getData }), [data, addClass, removeClass, addStudent, removeStudent, moveStudent, importRows, addEvent, removeEvent, saveLesson, removeLesson, recordSession, replaceAll, reset, getData]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);

export function exportCSV(students, classes, t) {
  const cn = (id) => classLabel(classes.find((c) => c.id === id), t);
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  download('lumen-students.csv', '﻿' + ['name,age,class,focus', ...students.map((s) => [s.name, s.age, cn(s.classId), s.focus].map(q).join(','))].join('\n'), 'text/csv');
}
export function templateCSV() { download('lumen-template.csv', '﻿name,age,class,focus\nAziz Karimov,6,Quyosh,speech\nMadina Aliyeva,5,Yulduz,attention\n', 'text/csv'); }
export function download(name, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
