// Демо-данные (имена нейтральные; в uz-Cyrl автоматически транслитерируются)
export const STUDENTS = [
  { id: 1, name: 'Aziz Karimov', age: 6, focus: 'speech', stars: 42, progress: 78, color: '#FF9F1C', status: 'working' },
  { id: 2, name: 'Madina Aliyeva', age: 5, focus: 'attention', stars: 37, progress: 64, color: '#4ECDC4', status: 'working' },
  { id: 3, name: 'Samandar Yusupov', age: 7, focus: 'counting', stars: 51, progress: 88, color: '#7AE582', status: 'done' },
  { id: 4, name: 'Zilola Rahimova', age: 6, focus: 'memory', stars: 29, progress: 52, color: '#B9A8E8', status: 'help' },
  { id: 5, name: 'Bobur Tursunov', age: 8, focus: 'attention', stars: 46, progress: 81, color: '#FF9F1C', status: 'working' },
  { id: 6, name: 'Dilnoza Ergasheva', age: 5, focus: 'speech', stars: 24, progress: 47, color: '#4ECDC4', status: 'working' },
  { id: 7, name: 'Javohir Nazarov', age: 7, focus: 'counting', stars: 39, progress: 70, color: '#7AE582', status: 'done' },
  { id: 8, name: 'Ominabonu Saidova', age: 6, focus: 'memory', stars: 33, progress: 60, color: '#B9A8E8', status: 'working' },
];
export const LESSONS = [
  { id: 1, key: 'l.1', cat: 'speech', min: 6, tasks: 8, emoji: '🔤', tone: '#FFF3DF' },
  { id: 2, key: 'l.2', cat: 'math', min: 5, tasks: 6, emoji: '🍎', tone: '#E8FCEB' },
  { id: 3, key: 'l.3', cat: 'attention', min: 7, tasks: 8, emoji: '🔺', tone: '#E8FAF8' },
  { id: 4, key: 'l.4', cat: 'logic', min: 6, tasks: 6, emoji: '🧩', tone: '#F1ECFF' },
  { id: 5, key: 'l.5', cat: 'logic', min: 8, tasks: 7, emoji: '🔷', tone: '#F0F7FF' },
  { id: 6, key: 'l.6', cat: 'motor', min: 5, tasks: 5, emoji: '✋', tone: '#FFF3DF' },
];
export const CLASSES = [
  { id: 'a', key: 'cls.a', n: 8, time: '09:00', emoji: '☀️', tone: '#FFF3DF', days: [0, 2, 4] },
  { id: 'b', key: 'cls.b', n: 7, time: '10:30', emoji: '⭐', tone: '#E8FAF8', days: [1, 3] },
  { id: 'c', key: 'cls.c', n: 6, time: '14:00', emoji: '☁️', tone: '#F0F7FF', days: [0, 2, 4] },
];
export const WEEK = [62, 78, 70, 91, 84, 40, 22];

// Упражнения ученика по языкам: счёт, первый звук, больше/меньше
const WORDS = {
  uz: [{ e: '🐱', w: 'Mushuk', a: 'M', o: ['M', 'T', 'Q'] }, { e: '☀️', w: 'Quyosh', a: 'Q', o: ['S', 'Q', 'B'] }, { e: '🦊', w: 'Tulki', a: 'T', o: ['T', 'L', 'M'] }],
  ru: [{ e: '🐱', w: 'Кот', a: 'К', o: ['К', 'Т', 'М'] }, { e: '☀️', w: 'Солнце', a: 'С', o: ['С', 'З', 'Б'] }, { e: '🦊', w: 'Лиса', a: 'Л', o: ['Л', 'Р', 'М'] }],
  en: [{ e: '🐱', w: 'Cat', a: 'C', o: ['C', 'T', 'M'] }, { e: '☀️', w: 'Sun', a: 'S', o: ['S', 'Z', 'B'] }, { e: '🦊', w: 'Fox', a: 'F', o: ['F', 'L', 'M'] }],
  kk: [{ e: '🐱', w: 'Мысық', a: 'М', o: ['М', 'Т', 'Қ'] }, { e: '☀️', w: 'Күн', a: 'К', o: ['К', 'Г', 'Б'] }, { e: '🦊', w: 'Түлкі', a: 'Т', o: ['Т', 'Л', 'М'] }],
  tr: [{ e: '🐱', w: 'Kedi', a: 'K', o: ['K', 'T', 'M'] }, { e: '☀️', w: 'Güneş', a: 'G', o: ['G', 'S', 'B'] }, { e: '🦊', w: 'Tilki', a: 'T', o: ['T', 'L', 'M'] }],
};
export function buildExercises(base) {
  const w = WORDS[base] || WORDS.en;
  return [
    { type: 'count', q: 'st.question', emoji: '🍎', n: 3, opts: [2, 3, 4] },
    { type: 'sound', q: 'st.sound', emoji: w[0].e, word: w[0].w, ans: w[0].a, opts: w[0].o },
    { type: 'count', q: 'st.stars', emoji: '⭐', n: 5, opts: [4, 5, 6] },
    { type: 'sound', q: 'st.sound', emoji: w[1].e, word: w[1].w, ans: w[1].a, opts: w[1].o },
    { type: 'bigger', q: 'st.bigger', opts: [4, 7], ans: 7 },
    { type: 'sound', q: 'st.sound', emoji: w[2].e, word: w[2].w, ans: w[2].a, opts: w[2].o },
  ];
}
