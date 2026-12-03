(() => {
  'use strict';

  const STORAGE_KEY = 'rumbo:encrypted-vault:v1';
  const TRUST_KEY = 'rumbo:trusted-browser';
  const DEVICE_KEY = 'rumbo:device-key';
  const PBKDF2_ITERATIONS = 160000;
  const MIN_PASS_GRADE = 10.5;
  const WEIGHT_SCHEMA_VERSION = 2;
  const FINAL_ACTIVITY_VERSION = 1;
  const ROUTE_SCHEMA_VERSION = 1;
  const SEMESTER = { start: '2026-08-31', end: '2026-12-23', weeks: 17 };

  const COURSES = [
    { id: 'is286', code: 'IS-286', name: 'Modelado y Análisis de Software', room: 'H-202', teacher: 'Por confirmar', section: 'A', credits: 4, color: '#22d3ee', hours: 6, source: 'Sistema de evaluación proporcionado para 2026-II', provisional: false, weights: [{ name: 'Examen parcial (EP)', weight: 20 }, { name: 'Examen final (EF)', weight: 20 }, { name: 'Promedio de talleres de salón (PT)', weight: 20 }, { name: 'Promedio de laboratorios (PL)', weight: 20 }, { name: 'Trabajo de investigación (TI)', weight: 20 }] },
    { id: 'is380', code: 'IS-380', name: 'Sistemas operativos', room: 'H-203', teacher: 'Jose Elías Yauri Vidalón', section: 'A', credits: 4, color: '#a3e635', hours: 5, source: 'Ponderaciones registradas en SIIGE para 2026-II', provisional: false, weights: [{ name: '1er examen', weight: 25 }, { name: '2do examen', weight: 25 }, { name: 'Promedio de prácticas en el salón', weight: 20 }, { name: 'Proyecto final del curso', weight: 10 }, { name: 'Promedio de laboratorio', weight: 20 }] },
    { id: 'is384', code: 'IS-384', name: 'Sistemas digitales y arquitectura de computadores', room: 'H-203', teacher: 'Mg. Lezama CHRISTIAN LEZAMA CUELLAR', section: 'B', credits: 4, color: '#f59e0b', hours: 6, source: 'Ponderaciones registradas en SIIGE para 2026-II', provisional: false, weights: [{ name: 'Examen parcial (EP)', weight: 20 }, { name: 'Examen final (EF)', weight: 30 }, { name: 'Promedio de prácticas (PP)', weight: 20 }, { name: 'Promedio de laboratorio (PL)', weight: 15 }, { name: 'Trabajos académicos (TA)', weight: 15 }] },
    { id: 'is386', code: 'IS-386', name: 'Innovación tecnológica, creatividad y emprendimiento', room: 'H-203', teacher: 'Dr. Manuel Lagos Barzola', section: 'B', credits: 3, color: '#fb7185', hours: 4, source: 'Ponderaciones registradas en SIIGE para 2026-II', provisional: false, weights: [{ name: '1er examen', weight: 20 }, { name: '2do examen', weight: 20 }, { name: 'Prácticas en salón', weight: 10 }, { name: 'Proyecto final', weight: 50 }] },
    { id: 'is481', code: 'IS-481', name: 'Metodología de la Investigación Científica', room: 'Por definir', teacher: 'Por definir', section: 'Por definir', credits: 4, color: '#38bdf8', hours: 0, source: 'Catálogo curricular entregado · ponderaciones SIIGE 2026-II', provisional: false, scheduleEnabled: false, weights: [{ name: '1er examen', weight: 20 }, { name: '2do examen', weight: 20 }, { name: 'Prácticas en salón', weight: 10 }, { name: 'Proyecto final', weight: 50 }] },
    { id: 'ps182', code: 'PS-182', name: 'Psicología y desarrollo humano', room: 'H-206', teacher: 'Dra. Olga Hurtado Ambrocio', section: 'B', credits: 3, color: '#c084fc', hours: 4, source: 'Sílabo PS-182 · 2026-II', provisional: false, weights: [{ name: 'Examen parcial', weight: 33 }, { name: 'Examen final', weight: 33 }, { name: 'Trabajos prácticos', weight: 34 }] }
  ];

  const SESSIONS = [
    { id: 'mon-is386', courseId: 'is386', day: 0, start: 7, end: 9, type: 'Teoría', status: 'confirmed', note: 'Horario indicado', teacher: 'Dr. Manuel Lagos Barzola' },
    { id: 'mon-is380', courseId: 'is380', day: 0, start: 9, end: 10, type: 'Teoría', teacher: 'Jose Elías Yauri Vidalón', status: 'confirmed', note: 'Horario indicado' },
    { id: 'mon-is286-lab', courseId: 'is286', day: 0, start: 16, end: 18, type: 'Laboratorio', room: 'LAB 02', computer: 'PC-04', teacher: 'Juan Carlos Carreño Gamarra', status: 'confirmed', note: 'Horario indicado' },
    { id: 'tue-is286', courseId: 'is286', day: 1, start: 9, end: 11, type: 'Teoría', status: 'confirmed', note: 'Horario indicado' },
    { id: 'tue-is380', courseId: 'is380', day: 1, start: 9, end: 11, type: 'Práctica', teacher: 'Jose Elías Yauri Vidalón', status: 'confirmed', note: 'Horario indicado' },
    { id: 'tue-ps182', courseId: 'ps182', day: 1, start: 14, end: 16, type: 'Teoría', status: 'confirmed', note: 'Horario indicado', teacher: 'Dra. Olga Hurtado Ambrocio' },
    { id: 'tue-is384', courseId: 'is384', day: 1, start: 16, end: 18, type: 'Teoría', status: 'confirmed', note: 'Horario indicado', teacher: 'Mg. Lezama CHRISTIAN LEZAMA CUELLAR' },
    { id: 'thu-is384-practice', courseId: 'is384', day: 3, start: 14, end: 16, type: 'Práctica', teacher: 'Fiorella Luque Mendieta', status: 'confirmed', note: 'Horario indicado' },
    { id: 'thu-is384-lab', courseId: 'is384', day: 3, start: 16, end: 18, type: 'Laboratorio', room: 'LAB 04', computer: 'PC-02', teacher: 'Fiorella Luque Mendieta', status: 'confirmed', note: 'Horario indicado' },
    { id: 'thu-is380-lab', courseId: 'is380', day: 3, start: 18, end: 20, type: 'Laboratorio', room: 'LAB 02', computer: 'PC-04', teacher: 'Jose Elías Yauri Vidalón', status: 'confirmed', note: 'Horario indicado' },
    { id: 'fri-is286-practice', courseId: 'is286', day: 4, start: 9, end: 11, type: 'Práctica', teacher: 'Pendiente', teacherPending: true, status: 'confirmed', note: 'Docente pendiente' },
    { id: 'fri-is386-lab', courseId: 'is386', day: 4, start: 16, end: 18, type: 'Laboratorio', room: 'H-212', computer: 'PC-03', teacher: 'Pendiente', teacherPending: true, status: 'confirmed', note: 'Docente pendiente' },
    { id: 'fri-ps182', courseId: 'ps182', day: 4, start: 18, end: 20, type: 'Práctica', teacher: 'Dra. Olga Hurtado Ambrocio', status: 'confirmed', note: 'Horario indicado' }
  ];
  const UNSCHEDULED = [];

  const ACADEMIC_DATES = [
    { date: '24 ago–04 sep', start: '2026-08-24', end: '2026-09-04', label: 'Sílabos y ponderaciones', detail: 'Registro de sílabos y ponderación de criterios de evaluación en el SIIGE.', tone: 'cyan' },
    { date: '31 ago', start: '2026-08-31', end: '2026-08-31', label: 'Inicio de clases', detail: 'Inicio del semestre académico 2026-II presencial.', tone: 'cyan', important: true },
    { date: '07 sep–30 oct', start: '2026-09-07', end: '2026-10-30', label: 'Exoneración de cursos', detail: 'Solicitudes, expedientes y administración de exámenes de exoneración.', tone: 'amber' },
    { date: '07 sep–30 oct', start: '2026-09-07', end: '2026-10-30', label: 'Cursos únicos', detail: 'Solicitudes, expedientes y administración de exámenes de cursos únicos.', tone: 'muted' },
    { date: '26 sep–04 oct', start: '2026-09-26', end: '2026-10-04', label: 'Olimpiadas deportivas interescuelas', detail: 'Actividad institucional programada por la universidad.', tone: 'muted' },
    { date: '26 oct–06 nov', start: '2026-10-26', end: '2026-11-06', label: 'Cuestionario de desempeño docente', detail: 'Llenado virtual del cuestionario en el SIIGE.', tone: 'muted' },
    { date: '18–20 nov', start: '2026-11-18', end: '2026-11-20', label: 'Desmatrícula', detail: 'Desmatrícula previa generación de esquela de pago en el SIIGE.', tone: 'muted' },
    { date: '16–17 dic', start: '2026-12-16', end: '2026-12-17', label: 'Programación de sustitutorios', detail: 'Docentes programan fecha, hora y lugar de los exámenes sustitutorios.', tone: 'amber', important: true },
    { date: '18 dic', start: '2026-12-18', end: '2026-12-18', label: 'Registro de notas', detail: 'Subida de notas al SIIGE, sin publicación de notas.', tone: 'amber', important: true },
    { date: '21–22 dic', start: '2026-12-21', end: '2026-12-22', label: 'Exámenes sustitutorios', detail: 'Administración de exámenes sustitutorios en las escuelas profesionales.', tone: 'amber', important: true },
    { date: '23 dic', start: '2026-12-23', end: '2026-12-23', label: 'Fin de clases y notas finales', detail: 'Finalización de clases y publicación de notas finales de cursos regulares en el SIIGE.', tone: 'cyan', important: true },
    { date: '24 dic', start: '2026-12-24', end: '2026-12-24', label: 'Programación de aplazados', detail: 'Programación de exámenes aplazados por los departamentos académicos.', tone: 'muted' },
    { date: '24–28 dic', start: '2026-12-24', end: '2026-12-28', label: 'Solicitud de cursos vacacionales 2027-0', detail: 'Periodo oficial para solicitar cursos vacacionales.', tone: 'muted' },
    { date: '28 dic', start: '2026-12-28', end: '2026-12-28', label: 'Matrícula para aplazados', detail: 'Matrícula y generación de esquelas de pago en el SIIGE.', tone: 'amber', important: true },
    { date: '29–30 dic', start: '2026-12-29', end: '2026-12-30', label: 'Exámenes aplazados', detail: 'Administración de exámenes aplazados.', tone: 'amber', important: true },
    { date: '30 dic', start: '2026-12-30', end: '2026-12-30', label: 'Entrega de registros', detail: 'Entrega de registros de evaluación y acción docente a los departamentos académicos.', tone: 'muted' }
  ];

  const FINAL_ACTIVITIES = [
    { id: 'final-is384-practical-exam-2026', title: 'Examen práctico · Luque', courseId: 'is384', date: '2026-12-03', kind: 'Examen', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is384-project-undated-2026', title: 'Entrega de trabajo final', courseId: 'is384', date: '', kind: 'Entrega', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is384-final-exam-2026', title: 'Examen final · Lezama', courseId: 'is384', date: '2026-12-08', kind: 'Examen', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is286-final-exam-2026', title: 'Examen final', courseId: 'is286', date: '2026-12-15', kind: 'Examen', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is286-project-2026', title: 'Entrega de trabajo final', courseId: 'is286', date: '2026-12-11', kind: 'Entrega', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is386-lab-project-2026', title: 'Entrega de trabajo final · laboratorio', courseId: 'is386', date: '2026-12-04', kind: 'Entrega en laboratorio', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is386-project-2026', title: 'Entrega de trabajo final', courseId: 'is386', date: '2026-12-07', kind: 'Entrega', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is380-final-exam-undated-2026', title: 'Examen final', courseId: 'is380', date: '', kind: 'Examen', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is380-lab-work-2026', title: 'Desarrollar trabajo de laboratorio', courseId: 'is380', date: '2026-12-03', kind: 'Laboratorio', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is380-project-undated-2026', title: 'Entrega de proyecto final · artículo de 8 páginas', courseId: 'is380', date: '', kind: 'Entrega', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is481-project-2026', title: 'Entrega de trabajo final', courseId: 'is481', date: '2026-12-05', kind: 'Entrega', priority: 'Alta', reminder: true, done: false },
    { id: 'final-is481-final-exam-tentative-2026', title: 'Examen final · fecha tentativa', courseId: 'is481', date: '2026-12-05', tentative: true, kind: 'Examen tentativo', priority: 'Alta', reminder: true, done: false }
  ];

  const DEFAULT_STATE = {
    grades: {},
    weightOverrides: {},
    weightSchemaVersion: WEIGHT_SCHEMA_VERSION,
    finalActivityVersion: FINAL_ACTIVITY_VERSION,
    routeSchemaVersion: ROUTE_SCHEMA_VERSION,
    academicRoute: AcademicRouteEngine.defaultState(),
    courseSupport: {},
    tasks: FINAL_ACTIVITIES,
    books: [],
    projects: []
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));
  let state = clone(DEFAULT_STATE);
  let vaultKey = null;
  let selectedWeekStart = null;
  let activeCourseId = null;
  let activeSessionId = null;
  let gradeSaveTimer = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const courseById = (id) => COURSES.find((course) => course.id === id);
  const sessionById = (id) => SESSIONS.find((session) => session.id === id);
  const courseName = (id) => courseById(id)?.code || (id === 'personal' ? 'Personal' : 'Sin curso');
  const sessionLocation = (course, session) => `${session.room || (session.type === 'Laboratorio' && session.status === 'pending' ? 'Aula por confirmar' : `Salón ${course.room}`)}${session.computer ? ` · ${session.computer}` : ''}`;
  const sessionTeacher = (course, session) => session.teacher || (session.type === 'Teoría' ? course.teacher : 'Por confirmar');
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  function bytesToBase64(bytes) { return btoa(String.fromCharCode(...new Uint8Array(bytes))); }
  function base64ToBytes(value) { return Uint8Array.from(atob(value), (char) => char.charCodeAt(0)); }
  function bufferToBase64(buffer) { return bytesToBase64(new Uint8Array(buffer)); }
  function localDate(iso) {
    if (!iso) return null;
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  function formatShortDate(iso) {
    const date = localDate(iso);
    if (!date) return 'Por definir';
    return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).replace('.', '');
  }
  function taskDateLabel(task) { return `${formatShortDate(task.date)}${task.tentative && task.date ? ' · Tentativa' : ''}`; }
  function taskDueCountdown(task, today = currentDate()) {
    const due = localDate(task.date);
    if (!due) return 'Fecha por definir';
    const delta = daysBetween(today, due);
    const label = delta === 0 ? 'Hoy' : delta === 1 ? 'Mañana' : delta > 0 ? `Faltan ${delta} días` : delta === -1 ? 'Venció ayer' : `Venció hace ${Math.abs(delta)} días`;
    return task.tentative ? `Tentativo · ${label.toLowerCase()}` : label;
  }
  function formatWeekDate(date) { return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).replace('.', ''); }
  function addDays(date, days) { const next = new Date(date); next.setDate(next.getDate() + days); return next; }
  function sameDay(first, second) { return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate(); }
  function currentDate() { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); }
  function startOfWeek(date) { const start = new Date(date); start.setDate(start.getDate() - dayIndexForDate(start)); return start; }
  function daysBetween(first, second) { return Math.round((second - first) / 86400000); }
  function dayIndexForDate(date) { return (date.getDay() + 6) % 7; }
  function formatTime(hour) { return `${String(hour).padStart(2, '0')}:00`; }
  function formatLongDate(date) { return date.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function isoDateKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
  function normalizeState(saved) {
    const base = clone(DEFAULT_STATE);
    saved = saved || {};
    const legacyTaskTitles = new Set(['Pedir confirmación de práctica IS-380', 'Guardar ponderaciones de cada sílabo', 'Revisar requisitos de exoneración']);
    const hasCurrentWeights = saved.weightSchemaVersion === WEIGHT_SCHEMA_VERSION;
    const grades = { ...(saved.grades || {}) };
    if (!hasCurrentWeights) ['is286', 'is384', 'is386'].forEach((courseId) => delete grades[courseId]);
    const tasksById = new Map();
    if ((saved.finalActivityVersion || 0) < FINAL_ACTIVITY_VERSION) FINAL_ACTIVITIES.forEach((task) => tasksById.set(task.id, task));
    (saved.tasks || []).filter((task) => !(String(task.id).match(/^t[1-3]$/) && legacyTaskTitles.has(task.title))).forEach((task) => tasksById.set(task.id, task));
    const tasks = [...tasksById.values()];
    const books = (saved.books || []).filter((book) => !['b1', 'b2'].includes(book.id));
    const projects = (saved.projects || []).filter((project) => !['p1', 'p2'].includes(project.id));
    const defaultRoute = base.academicRoute;
    const storedRoute = saved.routeSchemaVersion === ROUTE_SCHEMA_VERSION && saved.academicRoute ? saved.academicRoute : {};
    const mergeScenario = value => ({ ...clone(defaultRoute.scenario), ...(value || {}), results: { ...clone(defaultRoute.scenario.results), ...(value?.results || {}) }, academicIndex: { ...defaultRoute.scenario.academicIndex, ...(value?.academicIndex || {}) }, courseAvailability: { ...defaultRoute.scenario.courseAvailability, ...(value?.courseAvailability || {}) }, modalityPreferences: { ...(value?.modalityPreferences || {}) }, simaFuture: { ...defaultRoute.scenario.simaFuture, ...(value?.simaFuture || {}) }, uniqueWindow: { ...defaultRoute.scenario.uniqueWindow, ...(value?.uniqueWindow || {}) }, selectedElectives: Array.isArray(value?.selectedElectives) ? value.selectedElectives : [...defaultRoute.scenario.selectedElectives], unavailableCourses: Array.isArray(value?.unavailableCourses) ? value.unavailableCourses : [] });
    const academicRoute = { schemaVersion: ROUTE_SCHEMA_VERSION, base: mergeScenario(storedRoute.base || defaultRoute.base), scenario: mergeScenario(storedRoute.scenario || defaultRoute.scenario), undo: Array.isArray(storedRoute.undo) ? storedRoute.undo.slice(-10).map(mergeScenario) : [] };
    return { ...base, ...saved, weightSchemaVersion: WEIGHT_SCHEMA_VERSION, finalActivityVersion: FINAL_ACTIVITY_VERSION, routeSchemaVersion: ROUTE_SCHEMA_VERSION, academicRoute, grades, weightOverrides: hasCurrentWeights ? (saved.weightOverrides || {}) : {}, courseSupport: saved.courseSupport || {}, tasks, books, projects };
  }

  async function deriveKey(password, salt) {
    const encoded = new TextEncoder().encode(password);
    const baseKey = await crypto.subtle.importKey('raw', encoded, 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, baseKey, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  }
  async function deriveVerifier(password, salt) {
    const encoded = new TextEncoder().encode(password);
    const baseKey = await crypto.subtle.importKey('raw', encoded, 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, baseKey, 256);
    return bufferToBase64(bits);
  }
  async function encryptState(key, nextState) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const payload = new TextEncoder().encode(JSON.stringify(nextState));
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload);
    return JSON.stringify({ iv: bufferToBase64(iv), ciphertext: bufferToBase64(ciphertext) });
  }
  async function decryptState(key, vault) {
    const raw = JSON.parse(vault);
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64ToBytes(raw.iv) }, key, base64ToBytes(raw.ciphertext));
    return normalizeState(JSON.parse(new TextDecoder().decode(decrypted)));
  }
  async function saveVault() {
    if (!vaultKey) return;
    localStorage.setItem(STORAGE_KEY, await encryptState(vaultKey, state));
  }
  async function createVault(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    vaultKey = await deriveKey(password, salt);
    await saveVault();
    // The local vault is still encrypted so the planner data is not stored as plain JSON.
    localStorage.setItem(`${STORAGE_KEY}:meta`, JSON.stringify({ salt: bufferToBase64(salt), verifier: await deriveVerifier(password, salt) }));
  }
  async function importVault(password) {
    const metaRaw = localStorage.getItem(`${STORAGE_KEY}:meta`);
    if (metaRaw) {
      const meta = JSON.parse(metaRaw);
      const verifier = await deriveVerifier(password, base64ToBytes(meta.salt));
      if (verifier !== meta.verifier) throw new Error('Contraseña incorrecta');
      vaultKey = await deriveKey(password, base64ToBytes(meta.salt));
    } else {
      throw new Error('Este navegador aún no tiene una bóveda configurada');
    }
    const vault = localStorage.getItem(STORAGE_KEY);
    if (vault) { state = await decryptState(vaultKey, vault); await saveVault(); }
    else await saveVault();
  }
  async function tryTrustedUnlock() {
    const storedKey = localStorage.getItem(DEVICE_KEY);
    if (localStorage.getItem(TRUST_KEY) !== 'true' || !storedKey || !localStorage.getItem(STORAGE_KEY)) return false;
    try {
      vaultKey = await crypto.subtle.importKey('raw', base64ToBytes(storedKey), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
      state = await decryptState(vaultKey, localStorage.getItem(STORAGE_KEY));
      await saveVault();
      return true;
    } catch {
      localStorage.removeItem(TRUST_KEY);
      localStorage.removeItem(DEVICE_KEY);
      return false;
    }
  }
  async function rememberThisBrowser() {
    const exported = await crypto.subtle.exportKey('raw', vaultKey);
    localStorage.setItem(DEVICE_KEY, bufferToBase64(exported));
    localStorage.setItem(TRUST_KEY, 'true');
  }
  function forgetTrustedBrowser() { localStorage.removeItem(TRUST_KEY); localStorage.removeItem(DEVICE_KEY); }

  function openApp() {
    $('#lock-screen').classList.add('is-hidden');
    $('#app-shell').classList.remove('is-locked');
    $('#app-shell').setAttribute('aria-hidden', 'false');
    renderAll();
    window.setTimeout(showTaskAttention, 220);
  }
  function lockNow() {
    forgetTrustedBrowser();
    vaultKey = null;
    $('#app-shell').classList.add('is-locked');
    $('#app-shell').setAttribute('aria-hidden', 'true');
    $('#lock-screen').classList.remove('is-hidden');
    $('#auth-form').reset();
    configureAuthScreen(false);
    updatePinDisplay();
    $('#access-password').focus();
  }
  function configureAuthScreen(isReturning = false) {
    const hasLocalVault = Boolean(localStorage.getItem(STORAGE_KEY));
    $('#auth-button-label').textContent = 'Desbloquear';
    $('#auth-copy').textContent = hasLocalVault ? 'Ingresa el PIN de tu bóveda local. Este navegador se reconocerá solo si eliges recordarlo.' : 'Crea un PIN de 4 dígitos para cifrar los datos de este navegador.';
    $('#auth-footnote').textContent = hasLocalVault ? 'PIN comprobado con tu bóveda cifrada' : 'El PIN configura solo la bóveda local';
    if (isReturning) $('#access-password').placeholder = '••••';
  }
  async function handleAuth(event) {
    event.preventDefault();
    const password = $('#access-password').value;
    const error = $('#auth-error');
    error.textContent = '';
    try {
      if (!/^\d{4}$/.test(password)) throw new Error('Ingresa los 4 dígitos del PIN.');
      const hasVault = Boolean(localStorage.getItem(STORAGE_KEY));
      if (hasVault) await importVault(password); else await createVault(password);
      if ($('#remember-device').checked) await rememberThisBrowser(); else forgetTrustedBrowser();
      openApp();
    } catch (authError) {
      error.textContent = authError.message || 'No se pudo abrir el espacio.';
      $('#access-password').value = '';
      updatePinDisplay();
    }
  }

  function setPinValue(nextValue, submitWhenComplete = true) {
    const input = $('#access-password');
    input.value = String(nextValue).replace(/\D/g, '').slice(0, 4);
    updatePinDisplay();
    if (submitWhenComplete && input.value.length === 4) window.setTimeout(() => $('#auth-form').requestSubmit(), 110);
  }

  function showView(viewName) {
    $$('.view').forEach((view) => {
      const active = view.dataset.viewPanel === viewName;
      view.hidden = !active;
      view.classList.toggle('is-visible', active);
    });
    $$('.nav-item').forEach((item) => item.classList.toggle('is-active', item.dataset.view === viewName));
    if (viewName === 'horario') renderCalendar();
    if (viewName === 'notas') renderGrades();
    if (viewName === 'plan') renderPlan();
    if (viewName === 'fechas') renderDates();
    if (viewName === 'inicio') renderSemesterOverview();
    if (viewName === 'ruta') AcademicRouteView.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAll() {
    configureAuthScreen(true);
    populateCourseSelects();
    renderTodayAgenda();
    renderCalendar();
    renderGrades();
    renderPlan();
    renderDates();
    renderSemesterOverview();
    updateTaskMetric();
  }
  function populateCourseSelects() {
    const options = `<option value="personal">Personal</option>${COURSES.map((course) => `<option value="${course.id}">${course.code} · ${escapeHTML(course.name)}</option>`).join('')}`;
    ['task-course', 'book-course', 'project-course'].forEach((id) => { const select = $(`#${id}`); if (select) select.innerHTML = options; });
  }
  function updateTaskMetric() {
    const count = state.tasks.filter((task) => !task.done).length;
    const badge = $('#task-attention-count');
    if (badge) badge.textContent = String(count);
  }

  function milestoneCountdown(item, today = currentDate()) {
    const start = localDate(item.start);
    const end = localDate(item.end || item.start);
    if (today < start) {
      const days = daysBetween(today, start);
      return days === 1 ? 'Mañana' : `Faltan ${days} días`;
    }
    if (today <= end) {
      const days = daysBetween(today, end);
      return days === 0 ? 'Último día' : `En curso · quedan ${days} días`;
    }
    const days = daysBetween(end, today);
    return days === 1 ? 'Finalizó ayer' : `Finalizó hace ${days} días`;
  }

  function renderSemesterOverview() {
    const today = currentDate();
    const semesterStart = localDate(SEMESTER.start);
    const semesterEnd = localDate(SEMESTER.end);
    const totalDays = Math.max(1, daysBetween(semesterStart, semesterEnd));
    const elapsedDays = Math.min(totalDays, Math.max(0, daysBetween(semesterStart, today)));
    const week = Math.min(SEMESTER.weeks, Math.max(1, Math.floor(Math.max(0, daysBetween(semesterStart, today)) / 7) + 1));
    const progress = Math.round((elapsedDays / totalDays) * 100);
    const active = today >= semesterStart && today <= semesterEnd;
    $('#dashboard-date').textContent = `Hoy · ${formatLongDate(today)}`;
    $('#semester-week-title').textContent = `Semana ${week}`;
    $('#semester-week-title-card').textContent = `Semana ${week} de ${SEMESTER.weeks}`;
    $('#semester-week-range').textContent = `${formatLongDate(startOfWeek(today))} — ${formatLongDate(addDays(startOfWeek(today), 6))}`;
    $('#semester-week-status').textContent = active ? `Semana ${week} de ${SEMESTER.weeks} · ${daysBetween(today, semesterEnd)} días para el cierre de clases.` : (today < semesterStart ? 'El semestre aún no inicia.' : 'El periodo regular de clases ya concluyó.');
    $('#semester-progress').style.width = `${progress}%`;
    $('#semester-progress-label').textContent = `${progress}% del periodo de clases`;
    const courseCountdowns = pendingTasks().filter((task) => task.date).map((task) => ({
      dateValue: task.date,
      dateLabel: taskDateLabel(task),
      label: task.title,
      meta: `${courseName(task.courseId)} · ${task.kind || 'Actividad'}`,
      countdown: taskDueCountdown(task, today),
      tone: task.tentative ? 'amber' : 'cyan',
      personal: true
    }));
    const officialCountdowns = ACADEMIC_DATES.filter((item) => item.important && localDate(item.end || item.start) >= today).map((item) => ({
      dateValue: item.start,
      dateLabel: item.date,
      label: item.label,
      meta: 'Calendario oficial UNSCH',
      countdown: milestoneCountdown(item, today),
      tone: item.tone,
      personal: false
    }));
    const countdowns = [...courseCountdowns, ...officialCountdowns].sort((a, b) => localDate(a.dateValue) - localDate(b.dateValue)).slice(0, 4);
    const container = $('#dashboard-countdowns');
    container.innerHTML = countdowns.length ? countdowns.map((item) => `<article class="countdown-card ${item.tone} ${item.personal ? 'is-personal' : ''}"><span>${escapeHTML(item.dateLabel)}</span><strong>${escapeHTML(item.label)}</strong><small>${escapeHTML(item.meta)} · ${escapeHTML(item.countdown)}</small></article>`).join('') : '<div class="countdown-empty">No quedan actividades próximas en el calendario.</div>';
  }

  function getConflictPairs() {
    const pairs = [];
    for (let day = 0; day < 7; day += 1) {
      const sessions = SESSIONS.filter((session) => session.day === day).sort((a, b) => a.start - b.start);
      sessions.forEach((session, index) => sessions.slice(index + 1).forEach((other) => {
        if (session.start < other.end && session.end > other.start) pairs.push({ day, start: Math.max(session.start, other.start), end: Math.min(session.end, other.end), a: session, b: other });
      }));
    }
    return pairs;
  }

  function renderTodayAgenda() {
    const list = $('#today-agenda-list');
    if (!list) return;
    const today = currentDate();
    const todayDay = dayIndexForDate(today);
    const sessions = SESSIONS.filter((session) => session.day === todayDay).sort((a, b) => a.start - b.start);
    const tasks = state.tasks.filter((task) => task.date === isoDateKey(today)).sort((a, b) => Number(a.done) - Number(b.done) || (a.priority || '').localeCompare(b.priority || ''));
    const conflictPairs = getConflictPairs();
    const hasConflict = (session) => conflictPairs.some((pair) => pair.a.id === session.id || pair.b.id === session.id);
    const sessionMarkup = sessions.map((session) => {
      const course = courseById(session.courseId);
      return `<article class="today-agenda-item ${hasConflict(session) ? 'is-conflict' : ''}" data-open-session="${session.id}" role="button" tabindex="0" aria-label="Abrir información de ${escapeHTML(course.code)} ${escapeHTML(session.type)}" style="--course-color:${course.color}"><div class="today-agenda-time">${formatTime(session.start)}<small>${formatTime(session.end)}</small></div><div class="today-agenda-copy"><span class="course-kicker">${course.code} · ${escapeHTML(course.name)}</span><strong>${escapeHTML(session.type)}</strong><span>${escapeHTML(sessionLocation(course, session))} · ${session.status === 'pending' ? 'Pendiente · ' : ''}${escapeHTML(session.note)}</span></div>${hasConflict(session) ? '<span class="conflict-tag">Cruce</span>' : ''}</article>`;
    }).join('');
    const taskMarkup = tasks.map((task) => `<article class="today-agenda-item agenda-task ${task.done ? 'is-done' : ''}"><div class="today-agenda-time">Tarea<small>${task.done ? 'Lista' : 'Hoy'}</small></div><div class="today-agenda-copy"><span class="course-kicker">${courseName(task.courseId)}</span><strong>${escapeHTML(task.title)}</strong><span>${task.reminder ? 'Recordatorio activo' : 'Sin recordatorio'}</span></div><span class="priority priority-${String(task.priority).toLowerCase()}">${escapeHTML(task.priority)}</span></article>`).join('');
    list.innerHTML = sessionMarkup || taskMarkup ? `${sessionMarkup}${taskMarkup}` : '<div class="today-agenda-empty"><strong>No hay cursos ni tareas para hoy.</strong><span>Tu agenda está despejada.</span></div>';
    $('#dashboard-date').textContent = `Hoy · ${formatLongDate(today)}`;
    $('#today-agenda-count').textContent = `${sessions.length} curso${sessions.length === 1 ? '' : 's'} · ${tasks.length} tarea${tasks.length === 1 ? '' : 's'}`;
    $('#today-agenda-footer').textContent = tasks.length ? `${tasks.length} tarea${tasks.length === 1 ? '' : 's'} programada${tasks.length === 1 ? '' : 's'} para hoy.` : (sessions.length ? 'Cursos ordenados por hora · los cruces quedan señalados.' : 'Sin actividad académica registrada para hoy.');
  }

  function renderCalendar() {
    const grid = $('#calendar-grid');
    if (!grid) return;
    if (!selectedWeekStart) selectedWeekStart = startOfWeek(currentDate());
    const days = Array.from({ length: 7 }, (_, index) => addDays(selectedWeekStart, index));
    grid.innerHTML = '';
    const timeHeader = document.createElement('div');
    timeHeader.className = 'calendar-corner';
    timeHeader.textContent = 'Hora';
    grid.append(timeHeader);
    days.forEach((day, index) => {
      const header = document.createElement('div');
      header.className = `day-header ${sameDay(day, currentDate()) ? 'is-today' : ''}`;
      header.innerHTML = `<span>${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][index]}</span><strong>${day.getDate()}</strong><small>${day.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '')}</small>`;
      grid.append(header);
    });
    for (let hour = 7; hour < 20; hour += 1) {
      const time = document.createElement('div');
      time.className = 'time-label';
      time.style.gridRow = String(hour - 7 + 2);
      time.textContent = `${String(hour).padStart(2, '0')}:00`;
      grid.append(time);
      days.forEach((_, dayIndex) => {
        const cell = document.createElement('div');
        cell.className = 'calendar-cell';
        cell.style.gridColumn = String(dayIndex + 2);
        cell.style.gridRow = String(hour - 7 + 2);
        grid.append(cell);
      });
    }
    const byDay = Array.from({ length: 7 }, () => []);
    SESSIONS.forEach((session) => byDay[session.day].push(session));
    SESSIONS.forEach((session) => {
      const course = courseById(session.courseId);
      const overlapping = byDay[session.day].filter((other) => session.start < other.end && session.end > other.start).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
      const conflict = overlapping.length > 1;
      const conflictLane = conflict ? overlapping.findIndex((other) => other.id === session.id) : 0;
      const event = document.createElement('article');
      event.className = `schedule-event ${session.status === 'pending' ? 'is-pending' : ''} ${conflict ? 'is-conflict' : ''}`;
      event.dataset.openSession = session.id;
      event.setAttribute('role', 'button');
      event.tabIndex = 0;
      event.setAttribute('aria-label', `Abrir información de ${course.code}, ${session.type}, ${formatTime(session.start)} a ${formatTime(session.end)}`);
      event.style.gridColumn = String(session.day + 2);
      event.style.gridRow = `${session.start - 7 + 2} / span ${session.end - session.start}`;
      event.style.setProperty('--course-color', course.color);
      if (conflict) {
        event.style.width = `calc((100% - 16px) / ${overlapping.length})`;
        event.style.transform = `translateX(calc(${conflictLane} * (100% + 6px)))`;
      }
      event.innerHTML = `<div class="event-stripe"></div><div class="event-code">${course.code} ${conflict ? '<span class="conflict-tag">Cruce</span>' : ''}</div><strong>${escapeHTML(session.type)}</strong><span class="event-time">${formatTime(session.start)} – ${formatTime(session.end)}</span><span class="event-room">${escapeHTML(sessionLocation(course, session))}</span><span class="event-status">${session.status === 'pending' ? 'Pendiente · ' : ''}${escapeHTML(session.note)}</span>`;
      grid.append(event);
    });
    $('#week-current').textContent = `${formatWeekDate(days[0])} — ${formatWeekDate(days[6])}`;
    $('#schedule-week-label').textContent = `Semana del ${formatLongDate(days[0])}`;
    renderConflictPanel();
  }

  function renderConflictPanel() {
    const panel = $('#conflict-panel');
    if (!panel) return;
    const pairs = getConflictPairs();
    if (!pairs.length) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    panel.innerHTML = `<div class="conflict-panel-heading"><span class="conflict-alert-icon">!</span><div><span class="eyebrow">Atención inmediata</span><h2>${pairs.length} cruce${pairs.length === 1 ? '' : 's'} detectado${pairs.length === 1 ? '' : 's'}</h2><p>Los cursos enfrentados aparecen lado a lado en la cuadrícula para que no se oculten entre sí.</p></div></div><div class="conflict-list">${pairs.map((pair) => { const first = courseById(pair.a.courseId); const second = courseById(pair.b.courseId); return `<article class="conflict-item"><div><strong>${dayNames[pair.day]} · ${formatTime(pair.start)}–${formatTime(pair.end)}</strong><span>${first.code} · Salón ${first.room}</span></div><span class="conflict-vs">VS</span><div><strong>${second.code}</strong><span>Salón ${second.room}</span></div></article>`; }).join('')}</div>`;
  }

  function courseWeights(course) {
    return state.weightOverrides?.[course.id]?.length ? state.weightOverrides[course.id] : course.weights;
  }

  function courseAverage(course) {
    const entries = state.grades[course.id] || {};
    const weights = courseWeights(course);
    let knownWeight = 0;
    let contribution = 0;
    const pendingIndexes = [];
    weights.forEach((item, index) => {
      const note = Number(entries[index]);
      if (Number.isFinite(note) && note >= 0 && note <= 20) {
        knownWeight += item.weight;
        contribution += note * (item.weight / 100);
      } else pendingIndexes.push(index);
    });
    const remainingWeight = pendingIndexes.reduce((sum, index) => sum + weights[index].weight, 0);
    const projected = knownWeight ? contribution / (knownWeight / 100) : null;
    const final = pendingIndexes.length === 0 ? contribution : null;
    const guaranteed = contribution >= MIN_PASS_GRADE;
    const needed = remainingWeight > 0 && !guaranteed ? (MIN_PASS_GRADE - contribution) / (remainingWeight / 100) : 0;
    const unreachable = remainingWeight > 0 && !guaranteed && contribution + remainingWeight * 0.2 < MIN_PASS_GRADE;
    return { knownWeight, contribution, remainingWeight, pendingIndexes, projected, final, needed, guaranteed, unreachable };
  }
  function refreshGradeCard(course) {
    const card = $(`.grade-card[data-grade-course="${course.id}"]`);
    if (!card) return;
    const result = courseAverage(course);
    const weights = courseWeights(course);
    const entries = state.grades[course.id] || {};
    const score = card.querySelector('.course-score strong');
    score.textContent = result.final !== null ? result.final.toFixed(2) : result.projected !== null ? `${result.projected.toFixed(2)}*` : '—';
    const status = card.querySelector('.grade-status');
    status.textContent = result.final !== null ? (result.final >= MIN_PASS_GRADE ? 'Aprobado' : 'Requiere refuerzo') : result.guaranteed ? 'Aprobación asegurada' : result.unreachable ? 'Mínima inalcanzable' : result.knownWeight ? `${result.knownWeight}% cargado · fórmula parcial` : 'Aún sin evaluaciones';
    card.querySelectorAll('.grade-row').forEach((row, index) => {
      const input = row.querySelector('.grade-input');
      const saved = Number(entries[index]);
      const hasGrade = Number.isFinite(saved) && saved >= 0 && saved <= 20;
      const helper = row.querySelector('.grade-row-help');
      if (hasGrade) helper.textContent = `${weights[index].weight}% · aporta ${(saved * weights[index].weight / 100).toFixed(2)} pts`;
      else if (result.unreachable) helper.textContent = `${weights[index].weight}% · no alcanza ni con 20 en lo pendiente`;
      else if (result.guaranteed) helper.textContent = `${weights[index].weight}% · mínima necesaria: 0.0`;
      else helper.textContent = `${weights[index].weight}% · mínimo si mantienes ese promedio en lo pendiente`;
      input.placeholder = hasGrade ? '—' : result.unreachable ? '>20' : result.needed.toFixed(1);
      input.title = hasGrade ? `Aporte ponderado: ${(saved * weights[index].weight / 100).toFixed(2)} puntos` : result.unreachable ? 'No es posible alcanzar la nota aprobatoria con las evaluaciones pendientes.' : `Nota mínima aproximada: ${result.needed.toFixed(2)} si obtienes el mismo promedio en las evaluaciones pendientes.`;
    });
    const needed = result.unreachable ? 'Inalcanzable' : result.final !== null ? (result.final >= MIN_PASS_GRADE ? 'Aprobado' : 'No aprobó') : result.guaranteed ? 'Asegurada · 0.0 restante' : result.needed.toFixed(2);
    card.querySelector('.grade-card-foot').innerHTML = `<span>Aporte actual: <strong>${result.contribution.toFixed(2)} pts</strong> · mínimo ${MIN_PASS_GRADE}: <strong>${needed}${result.remainingWeight && !result.guaranteed && !result.unreachable ? ' en cada pendiente (promedio)' : ''}</strong></span><span class="grade-source">${escapeHTML(course.source)}</span>`;
  }
  function renderGrades() {
    const container = $('#course-grade-grid');
    if (!container) return;
    container.innerHTML = COURSES.map((course, courseIndex) => {
      const entries = state.grades[course.id] || {};
      const result = courseAverage(course);
      const scoreLabel = result.final !== null ? result.final.toFixed(2) : result.projected !== null ? `${result.projected.toFixed(2)}*` : '—';
      const note = result.final !== null ? (result.final >= MIN_PASS_GRADE ? 'Aprobado' : 'Requiere refuerzo') : result.guaranteed ? 'Aprobación asegurada' : result.unreachable ? 'Mínima inalcanzable' : result.knownWeight ? `${result.knownWeight}% cargado · fórmula parcial` : 'Aún sin evaluaciones';
      const fields = courseWeights(course).map((item, index) => {
        const value = Number(entries[index]);
        const hasGrade = Number.isFinite(value) && value >= 0 && value <= 20;
        const help = hasGrade ? `${item.weight}% · aporta ${(value * item.weight / 100).toFixed(2)} pts` : result.unreachable ? `${item.weight}% · no alcanza ni con 20 en lo pendiente` : result.guaranteed ? `${item.weight}% · mínima necesaria: 0.0` : `${item.weight}% · mínimo si mantienes ese promedio en lo pendiente`;
        const placeholder = hasGrade ? '—' : result.unreachable ? '>20' : result.needed.toFixed(1);
        return `<div class="grade-row"><div><strong>${escapeHTML(item.name)}</strong><span class="grade-row-help">${help}</span></div><input class="grade-input focus-glow" data-course="${course.id}" data-grade-index="${index}" type="number" min="0" max="20" step="0.1" inputmode="decimal" value="${entries[index] ?? ''}" placeholder="${placeholder}" aria-label="Nota de ${escapeHTML(item.name)}" title="${hasGrade ? `Aporte ponderado: ${(value * item.weight / 100).toFixed(2)} puntos` : 'El mínimo se actualiza al completar las demás notas.'}" /></div>`;
      }).join('');
      const needed = result.unreachable ? 'Inalcanzable' : result.final !== null ? (result.final >= MIN_PASS_GRADE ? 'Aprobado' : 'No aprobó') : result.guaranteed ? 'Asegurada · 0.0 restante' : result.needed.toFixed(2);
      const remainingCopy = result.remainingWeight && !result.guaranteed && !result.unreachable ? ' en cada pendiente (promedio)' : '';
      return `<article class="grade-card panel fade-up" data-grade-course="${course.id}" style="--delay:${courseIndex * 55}ms;--course-color:${course.color}"><div class="grade-card-head"><div><span class="course-kicker">${course.code}</span><h2>${escapeHTML(course.name)}</h2></div><div class="course-score"><strong>${scoreLabel}</strong><span>/ 20</span></div></div><div class="grade-badges"><span class="course-dot" style="background:${course.color}"></span><span>Ponderación oficial registrada</span><span class="grade-status">${note}</span></div><div class="grade-rows">${fields}</div><div class="grade-card-foot"><span>Aporte actual: <strong>${result.contribution.toFixed(2)} pts</strong> · mínimo ${MIN_PASS_GRADE}: <strong>${needed}${remainingCopy}</strong></span><span class="grade-source">${escapeHTML(course.source)}</span></div></article>`;
    }).join('');
    $$('.grade-input').forEach((input) => input.addEventListener('input', handleGradeChange));
    updateOverallGrade();
  }
  function handleGradeChange(event) {
    const input = event.currentTarget;
    const raw = input.value;
    let value = raw === '' ? null : Number(raw);
    if (value !== null && Number.isFinite(value)) {
      value = Math.max(0, Math.min(20, value));
      if (Number(input.value) !== value) input.value = String(value);
    }
    const courseId = input.dataset.course;
    const index = input.dataset.gradeIndex;
    state.grades[courseId] = state.grades[courseId] || {};
    if (value === null) delete state.grades[courseId][index]; else state.grades[courseId][index] = value;
    const course = courseById(courseId);
    if (course) refreshGradeCard(course);
    updateOverallGrade();
    clearTimeout(gradeSaveTimer);
    gradeSaveTimer = setTimeout(() => saveVault(), 350);
  }
  function updateOverallGrade() {
    const complete = COURSES.map(courseAverage).filter((result) => result.final !== null);
    const average = complete.length ? complete.reduce((sum, result) => sum + result.final, 0) / complete.length : null;
    $('#overall-average').textContent = average === null ? '—' : average.toFixed(2);
    $('#overall-status').textContent = average === null ? 'Completa las evaluaciones de un curso para ver el promedio.' : `${complete.length} de ${COURSES.length} cursos con ponderación completa.`;
    $('#overall-progress').style.width = `${average === null ? 0 : Math.min(100, average * 5)}%`;
  }

  function renderPlan() {
    const taskList = $('#task-list');
    const bookList = $('#book-list');
    const projectList = $('#project-list');
    if (!taskList || !bookList || !projectList) return;
    const tasks = [...state.tasks].sort((a, b) => Number(a.done) - Number(b.done) || (a.date || '9999').localeCompare(b.date || '9999'));
    taskList.innerHTML = tasks.length ? tasks.map((task) => `<article class="plan-item ${task.done ? 'is-done' : ''}"><label class="task-check"><input type="checkbox" data-task-toggle="${task.id}" ${task.done ? 'checked' : ''} /><span></span></label><div class="plan-item-copy"><strong>${escapeHTML(task.title)}</strong><span>${courseName(task.courseId)} · ${escapeHTML(task.kind || 'Tarea')} · ${taskDateLabel(task)}${task.reminder ? ' · recordatorio' : ''}</span></div><span class="priority priority-${task.priority.toLowerCase()}">${task.priority}</span><button class="item-delete" data-delete-type="task" data-delete-id="${task.id}" type="button" aria-label="Eliminar tarea">×</button></article>`).join('') : '<div class="empty-state"><span>✓</span><p>Todo despejado por aquí.</p></div>';
    bookList.innerHTML = state.books.length ? state.books.map((book) => `<article class="plan-item book-item"><div class="book-spine" style="background:${courseById(book.courseId)?.color || '#22d3ee'}"></div><div class="plan-item-copy"><strong>${escapeHTML(book.title)}</strong><span>${escapeHTML(book.author || 'Sin autor')} · ${courseName(book.courseId)}</span></div><span class="status-label">${escapeHTML(book.status)}</span><button class="item-delete" data-delete-type="book" data-delete-id="${book.id}" type="button" aria-label="Eliminar recurso">×</button></article>`).join('') : '<div class="empty-state"><span>＋</span><p>Añade tu primera referencia.</p></div>';
    projectList.innerHTML = state.projects.length ? state.projects.map((project) => `<article class="project-item"><div class="project-orbit" style="--course-color:${courseById(project.courseId)?.color || '#22d3ee'}"><span></span></div><div class="plan-item-copy"><strong>${escapeHTML(project.title)}</strong><span>${courseName(project.courseId)} · ${escapeHTML(project.note || 'Sin próximo entregable')}</span></div><span class="status-label status-${project.status.toLowerCase().replaceAll(' ', '-')}">${escapeHTML(project.status)}</span><button class="item-delete" data-delete-type="project" data-delete-id="${project.id}" type="button" aria-label="Eliminar proyecto">×</button></article>`).join('') : '<div class="empty-state"><span>＋</span><p>Empieza un proyecto pequeño.</p></div>';
    $$('[data-task-toggle]').forEach((input) => input.addEventListener('change', handleTaskToggle));
    $$('[data-delete-type]').forEach((button) => button.addEventListener('click', handleDeleteItem));
  }
  function pendingTasks() { return state.tasks.filter((task) => !task.done).sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31') || (a.priority || '').localeCompare(b.priority || '')); }
  function renderTaskAttention() {
    const list = $('#task-attention-list');
    if (!list) return;
    const tasks = pendingTasks();
    $('#task-attention-count').textContent = String(tasks.length);
    $('#task-attention-copy').textContent = tasks.length ? `Tienes ${tasks.length} tarea${tasks.length === 1 ? '' : 's'} pendiente${tasks.length === 1 ? '' : 's'} que requiere${tasks.length === 1 ? '' : 'n'} atención.` : 'No tienes tareas pendientes.';
    list.innerHTML = tasks.length ? tasks.map((task) => `<article class="attention-task"><label class="task-check"><input type="checkbox" data-attention-task-toggle="${task.id}" /><span></span></label><div><strong>${escapeHTML(task.title)}</strong><span>${escapeHTML(courseName(task.courseId))} · ${escapeHTML(task.kind || 'Tarea')} · ${taskDateLabel(task)} · ${escapeHTML(taskDueCountdown(task))}</span></div><button class="attention-complete" type="button" data-attention-task-complete="${task.id}">Completar</button></article>`).join('') : '<div class="attention-empty"><span>✓</span><strong>Todo cerrado por ahora.</strong></div>';
    $$('[data-attention-task-toggle]').forEach((input) => input.addEventListener('change', handleAttentionTaskToggle));
    $$('[data-attention-task-complete]').forEach((button) => button.addEventListener('click', handleAttentionTaskComplete));
  }
  function showTaskAttention() {
    const dialog = $('#task-attention-dialog');
    if (!dialog?.showModal || dialog.open || !pendingTasks().length) return;
    renderTaskAttention();
    dialog.showModal();
  }
  async function completeTask(taskId) {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    task.done = true;
    await saveVault();
    renderPlan();
    updateTaskMetric();
    renderTodayAgenda();
    renderTaskAttention();
  }
  async function handleTaskToggle(event) { const task = state.tasks.find((item) => item.id === event.currentTarget.dataset.taskToggle); if (task) { task.done = event.currentTarget.checked; await saveVault(); renderPlan(); updateTaskMetric(); renderTodayAgenda(); renderTaskAttention(); } }
  async function handleAttentionTaskToggle(event) { if (event.currentTarget.checked) await completeTask(event.currentTarget.dataset.attentionTaskToggle); }
  async function handleAttentionTaskComplete(event) { await completeTask(event.currentTarget.dataset.attentionTaskComplete); }
  async function handleDeleteItem(event) { const type = event.currentTarget.dataset.deleteType; const key = `${type}s`; state[key] = state[key].filter((item) => item.id !== event.currentTarget.dataset.deleteId); await saveVault(); renderPlan(); updateTaskMetric(); renderTodayAgenda(); renderTaskAttention(); }

  function renderDates() {
    const timeline = $('#date-timeline');
    if (!timeline) return;
    timeline.innerHTML = ACADEMIC_DATES.map((item) => `<article class="timeline-item ${item.important ? 'is-featured' : ''}"><div class="timeline-date ${item.tone}">${escapeHTML(item.date)}</div><div class="timeline-pin ${item.tone}"></div><div class="timeline-copy"><div class="timeline-title"><h3>${escapeHTML(item.label)}</h3>${item.important ? `<span class="timeline-countdown ${item.tone}">${escapeHTML(milestoneCountdown(item))}</span>` : ''}</div><p>${escapeHTML(item.detail)}</p></div></article>`).join('');
    const activityTimeline = $('#course-activity-timeline');
    if (activityTimeline) {
      const finalTasks = state.tasks.filter((task) => task.id.startsWith('final-')).sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31'));
      activityTimeline.innerHTML = finalTasks.length ? finalTasks.map((task) => `<article class="timeline-item ${task.done ? 'is-complete' : 'is-featured'}"><div class="timeline-date ${task.tentative ? 'amber' : 'cyan'}">${escapeHTML(taskDateLabel(task))}</div><div class="timeline-pin ${task.tentative ? 'amber' : 'cyan'}"></div><div class="timeline-copy"><div class="timeline-title"><h3>${escapeHTML(task.title)}</h3><span class="timeline-countdown ${task.tentative ? 'amber' : 'cyan'}">${task.done ? 'Completado' : escapeHTML(taskDueCountdown(task))}</span></div><p>${escapeHTML(courseName(task.courseId))} · ${escapeHTML(task.kind || 'Actividad académica')}${task.tentative ? ' · Fecha tentativa' : ''}</p></div></article>`).join('') : '<div class="timeline-empty">No hay actividades finales pendientes.</div>';
    }
  }

  function renderCourseSummary(course, session) {
    const dialog = $('#course-dialog');
    const selectedSession = session || sessionById(activeSessionId) || SESSIONS.find((item) => item.courseId === course.id);
    const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    if (dialog) dialog.style.setProperty('--course-color', course.color);
    $('#course-dialog-code').textContent = course.code;
    $('#course-dialog-title').textContent = course.name;
    $('#course-dialog-subtitle').textContent = selectedSession ? `${dayNames[selectedSession.day]} · ${selectedSession.type} · ${formatTime(selectedSession.start)}–${formatTime(selectedSession.end)}` : 'Bloque sin horario definido';
    $('#course-summary-teacher').textContent = selectedSession ? sessionTeacher(course, selectedSession) : 'Por confirmar';
    $('#course-summary-section').textContent = course.section || 'Por confirmar';
    $('#course-summary-room').textContent = selectedSession ? sessionLocation(course, selectedSession) : 'Aula por confirmar';
    $('#course-summary-credits').textContent = selectedSession?.type || '—';
    $('#course-summary-hours').textContent = selectedSession ? dayNames[selectedSession.day] : 'Por definir';
    $('#course-summary-support').textContent = selectedSession ? `${formatTime(selectedSession.start)}–${formatTime(selectedSession.end)}` : 'Por definir';
    $('#course-summary-schedule').innerHTML = selectedSession ? `<li class="course-schedule-row ${selectedSession.status === 'pending' ? 'is-pending' : ''}"><span class="course-schedule-time">Bloque seleccionado<strong>${dayNames[selectedSession.day]}</strong></span><span class="course-schedule-copy"><strong>${escapeHTML(selectedSession.type)}</strong><span>${escapeHTML(sessionLocation(course, selectedSession))} · ${selectedSession.status === 'pending' ? 'Pendiente · ' : ''}${escapeHTML(selectedSession.note)}</span><span>Docente: ${escapeHTML(sessionTeacher(course, selectedSession))}</span></span></li>` : '<li class="course-schedule-row"><span class="course-schedule-copy"><strong>Sin horario registrado</strong></span></li>';
    $('#course-summary-status').textContent = 'Este resumen corresponde únicamente al bloque seleccionado. Abre la información completa para revisar la asignatura y sus ponderaciones.';
  }

  function updateCourseWeightsTotal() {
    const inputs = $$('#course-weights-rows input[data-weight-index]');
    const total = inputs.reduce((sum, input) => sum + (Number(input.value) || 0), 0);
    const rounded = Math.round(total * 100) / 100;
    const totalElement = $('#course-weights-total');
    if (totalElement) {
      totalElement.textContent = `${rounded.toFixed(rounded % 1 ? 2 : 0)}%`;
      totalElement.classList.toggle('is-valid', rounded === 100);
      totalElement.classList.toggle('is-invalid', rounded !== 100);
    }
    return rounded;
  }

  function renderCourseRecovery(course) {
    const recovery = $('#course-recovery');
    if (!recovery) return;
    const result = courseAverage(course);
    recovery.className = 'course-recovery';
    if (result.final === null) {
      recovery.innerHTML = '<div class="course-recovery-heading"><span class="eyebrow">Sustitutoria y aplazados</span><strong>Aún no aplica</strong></div><p>Esta sección aparecerá cuando estén completas las notas oficiales del curso.</p>';
      return;
    }
    if (result.final < MIN_PASS_GRADE) {
      recovery.classList.add('is-ready');
      recovery.innerHTML = `<div class="course-recovery-heading"><span class="eyebrow">Recuperación disponible</span><strong>Nota oficial: ${result.final.toFixed(2)} / 20</strong></div><p>La nota oficial está por debajo de ${MIN_PASS_GRADE}. Registra aquí el resultado cuando la universidad publique la fecha o la calificación.</p><div class="course-recovery-options"><div><span>Sustitutoria</span><strong>Pendiente de registrar</strong></div><div><span>Aplazados</span><strong>Pendiente de registrar</strong></div></div>`;
      return;
    }
    recovery.classList.add('is-clear');
    recovery.innerHTML = `<div class="course-recovery-heading"><span class="eyebrow">Sustitutoria y aplazados</span><strong>No aplica</strong></div><p>La nota oficial es ${result.final.toFixed(2)} / 20 y alcanza la mínima aprobativa de ${MIN_PASS_GRADE}.</p>`;
  }

  function renderCourseDetail(course) {
    const weights = courseWeights(course);
    $('#course-detail-kicker').textContent = `${course.code} · Información completa`;
    $('#course-detail-source').textContent = `Fuente de referencia: ${course.source}`;
    $('#course-support-select').value = state.courseSupport?.[course.id] || '';
    $('#course-weights-rows').innerHTML = weights.map((item, index) => `<div class="course-weight-row"><div><strong>${escapeHTML(item.name)}</strong><span>Porcentaje de la nota final</span></div><label><input data-weight-index="${index}" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${item.weight}" aria-label="Porcentaje de ${escapeHTML(item.name)}" /><span>%</span></label></div>`).join('');
    $$('#course-weights-rows input[data-weight-index]').forEach((input) => input.addEventListener('input', updateCourseWeightsTotal));
    updateCourseWeightsTotal();
    $('#course-weights-status').textContent = '';
    $('#course-weights-error').textContent = '';
    renderCourseRecovery(course);
  }

  function setCourseDialogView(view) {
    $('#course-summary-view').hidden = view !== 'summary';
    $('#course-detail-view').hidden = view !== 'detail';
  }

  function openSessionDialog(sessionId, view = 'summary') {
    const session = sessionById(sessionId);
    const course = courseById(session?.courseId);
    const dialog = $('#course-dialog');
    if (!course || !dialog?.showModal) return;
    activeCourseId = course.id;
    activeSessionId = session.id;
    renderCourseSummary(course, session);
    renderCourseDetail(course);
    setCourseDialogView(view);
    dialog.showModal();
  }

  async function handleCourseWeightsSave(event) {
    event.preventDefault();
    const course = courseById(activeCourseId);
    if (!course) return;
    const inputs = $$('#course-weights-rows input[data-weight-index]');
    const values = inputs.map((input) => Math.max(0, Math.min(100, Number(input.value) || 0)));
    const total = Math.round(values.reduce((sum, value) => sum + value, 0) * 100) / 100;
    if (total !== 100) {
      $('#course-weights-error').textContent = `La suma debe ser exactamente 100%. Actualmente tienes ${total}%.`;
      return;
    }
    state.weightOverrides[course.id] = courseWeights(course).map((item, index) => ({ ...item, weight: values[index] }));
    const support = $('#course-support-select').value;
    if (support) state.courseSupport[course.id] = support; else delete state.courseSupport[course.id];
    await saveVault();
    renderGrades();
    renderCourseSummary(course, sessionById(activeSessionId));
    renderCourseDetail(course);
    $('#course-weights-status').textContent = 'Guardado';
  }

  function openDialog(id) { const dialog = $(`#${id}`); if (dialog?.showModal) dialog.showModal(); }
  function closeDialog(form) { form.closest('dialog')?.close(); form.reset(); }
  async function handleTaskForm(event) {
    event.preventDefault();
    if (event.submitter?.value === 'cancel') return closeDialog(event.currentTarget);
    const form = event.currentTarget;
    state.tasks.push({ id: uid('task'), title: $('#task-title').value.trim(), courseId: $('#task-course').value, kind: $('#task-kind').value || 'Tarea', date: $('#task-date').value, priority: $('#task-priority').value, reminder: $('#task-reminder').checked, done: false });
    await saveVault(); closeDialog(form); renderPlan(); updateTaskMetric(); renderTodayAgenda(); renderTaskAttention();
  }
  async function handleBookForm(event) {
    event.preventDefault();
    if (event.submitter?.value === 'cancel') return closeDialog(event.currentTarget);
    const form = event.currentTarget;
    state.books.push({ id: uid('book'), title: $('#book-title').value.trim(), author: $('#book-author').value.trim(), courseId: $('#book-course').value, status: 'Por leer' });
    await saveVault(); closeDialog(form); renderPlan();
  }
  async function handleProjectForm(event) {
    event.preventDefault();
    if (event.submitter?.value === 'cancel') return closeDialog(event.currentTarget);
    const form = event.currentTarget;
    state.projects.push({ id: uid('project'), title: $('#project-title').value.trim(), courseId: $('#project-course').value, status: $('#project-status').value, note: $('#project-note').value.trim() });
    await saveVault(); closeDialog(form); renderPlan();
  }
  function setupInteractions() {
    $('#auth-form').addEventListener('submit', handleAuth);
    AcademicRouteView.init({ get: () => state, set: next => { state = next; }, save: saveVault });
    $$('.pin-key[data-pin]').forEach((button) => button.addEventListener('click', () => {
      const input = $('#access-password');
      if (input.value.length >= 4) return;
      setPinValue(`${input.value}${button.dataset.pin}`);
    }));
    $('#pin-delete').addEventListener('click', () => {
      const input = $('#access-password');
      setPinValue(input.value.slice(0, -1), false);
      $('#auth-error').textContent = '';
    });
    $('#access-password').addEventListener('keydown', (event) => {
      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        setPinValue(`${event.currentTarget.value}${event.key}`);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        setPinValue(event.currentTarget.value.slice(0, -1), false);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        $('#auth-form').requestSubmit();
      }
    });
    $('#lock-now').addEventListener('click', lockNow);
    $('#profile-chip').addEventListener('click', lockNow);
    $('#main-nav').addEventListener('click', (event) => { const target = event.target.closest('[data-view]'); if (target) showView(target.dataset.view); });
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-view-target]'); if (target) showView(target.dataset.viewTarget);
      const sessionTarget = event.target.closest('[data-open-session]'); if (sessionTarget) openSessionDialog(sessionTarget.dataset.openSession);
      const dialogTarget = event.target.closest('[data-open-dialog]'); if (dialogTarget) openDialog(dialogTarget.dataset.openDialog);
    });
    document.addEventListener('keydown', (event) => {
      const sessionTarget = event.target.closest('[data-open-session]');
      if ((event.key === 'Enter' || event.key === ' ') && sessionTarget) {
        event.preventDefault();
        openSessionDialog(sessionTarget.dataset.openSession);
      }
    });
    $('#quick-add').addEventListener('click', () => openDialog('task-dialog'));
    $('#plan-add').addEventListener('click', () => openDialog('task-dialog'));
    $('#prev-week').addEventListener('click', () => { selectedWeekStart = addDays(selectedWeekStart, -7); renderCalendar(); });
    $('#next-week').addEventListener('click', () => { selectedWeekStart = addDays(selectedWeekStart, 7); renderCalendar(); });
    $('#week-current').addEventListener('click', () => { selectedWeekStart = startOfWeek(currentDate()); renderCalendar(); });
    $('#task-form').addEventListener('submit', handleTaskForm);
    $('#book-form').addEventListener('submit', handleBookForm);
    $('#project-form').addEventListener('submit', handleProjectForm);
    $('#task-attention-close').addEventListener('click', () => $('#task-attention-dialog').close());
    $('#course-dialog-close').addEventListener('click', () => $('#course-dialog').close());
    $('#course-detail-button').addEventListener('click', () => { const course = courseById(activeCourseId); if (course) { renderCourseDetail(course); setCourseDialogView('detail'); } });
    $('#course-summary-back').addEventListener('click', () => setCourseDialogView('summary'));
    $('#course-weights-form').addEventListener('submit', handleCourseWeightsSave);
    $('#reset-grades').addEventListener('click', async () => { state.grades = {}; await saveVault(); renderGrades(); });
    $('#enable-notifications').addEventListener('click', async (event) => {
      if (!('Notification' in window)) { event.currentTarget.textContent = 'No disponible'; return; }
      const permission = await Notification.requestPermission();
      event.currentTarget.textContent = permission === 'granted' ? 'Activado' : 'Bloqueado';
    });
  }
  function updatePinDisplay() {
    const value = $('#access-password').value;
    const display = $('#pin-display');
    display.setAttribute('aria-label', value.length ? `${value.length} de 4 dígitos ingresados` : 'Ningún dígito ingresado');
    $$('#pin-display .pin-dot').forEach((dot, index) => {
      const isFilled = index < value.length;
      dot.classList.toggle('is-filled', isFilled);
      dot.dataset.filled = isFilled ? 'true' : 'false';
    });
  }

  async function boot() {
    setupInteractions();
    configureAuthScreen();
    updatePinDisplay();
    if (await tryTrustedUnlock()) openApp();
    else $('#access-password').focus();
  }
  boot();
})();
