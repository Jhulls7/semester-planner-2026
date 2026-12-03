const test = require('node:test');
const assert = require('node:assert/strict');
require('../academic-catalog.js');
require('../route-engine.js');

const engine = globalThis.AcademicRouteEngine;
const base = engine.defaultState().scenario;
const period = (result, id) => result.periods.find(item => item.id === id);
const scheduledCodes = result => result.periods.flatMap(item => item.courses.map(course => course.code));

test('catálogo concuerda en cantidad, créditos, electivos e IS-481', () => {
  const result = engine.validateCatalog();
  assert.equal(result.valid, true);
  assert.equal(result.courses, 63);
  assert.equal(result.rawCredits, 221);
  assert.equal(result.requiredTotal, 217);
  assert.equal(globalThis.AcademicCatalog.courses.find(course => course.code === 'IS-481').credits, 4);
});

test('semilla mantiene los créditos por etapa y todas las materias electivas requeridas', () => {
  const witness={...base,allowFailedExoUnique:true,modalityPreferences:{...base.modalityPreferences,'LE-182':'unique','IS-580':'unique','IS-585':'unique'}};
  const validation = engine.validateSeed(witness);
  const result = engine.optimize(base);
  assert.equal(validation.valid, true);
  assert.deepEqual(validation.electives.sort(), ['IS-882','IS-883','IS-885']);
  assert.deepEqual(['vac-2027','reg-2027-I','exo-2027-I','bridge-2027','reg-2027-II','exo-2027-II'].map(id => period(result,id).credits), [8,22,10,6,26,12]);
  assert.equal(result.actualCredits, 89);
  assert.equal(result.actualWithAssumptions, 94);
  assert.equal(result.projectedAfterCurrent, 116);
  assert.equal(result.seedCheck.valid,false);
  assert.ok(result.seedCheck.errors.some(error=>error.includes('art. 33')));
  const witnessResult=engine.optimize({...witness,uniqueWindow:{status:'authorized',term:'2027-II',notesPosted:true}});
  assert.equal(witnessResult.projectedTotal,211);
  assert.deepEqual(period(witnessResult,'unique-closure').courses.map(item=>item.code).sort(), ['IS-580','IS-585','LE-182']);
});

test('la ruta propuesta calcula una secuencia rápida separada con tres últimos cursos únicos', () => {
  const proposed=engine.optimize(engine.recommendedScenario());
  assert.equal(proposed.allScheduled,true);
  assert.equal(proposed.projectedTotal,211);
  assert.equal(proposed.goal.semester,'2028-I');
  assert.equal(proposed.missing.length,0);
  assert.deepEqual(['vac-2027','reg-2027-I','exo-2027-I','bridge-2027','reg-2027-II','exo-2027-II'].map(id=>period(proposed,id).credits),[8,22,10,6,26,12]);
  assert.ok(period(proposed,'reg-2027-II').courses.some(item=>item.code==='LE-182'));
  assert.ok(!period(proposed,'reg-2027-II').courses.some(item=>item.code==='IS-385'));
  assert.deepEqual(period(proposed,'unique-closure').courses.map(item=>item.code).sort(),['IS-385','IS-580','IS-585']);
  assert.equal(period(proposed,'unique-closure').term,'2028-I');
  assert.ok(proposed.notes.some(note=>note.includes('2026-II >10.50')));
  assert.ok(period(proposed,'exo-2027-I').courses.every(item=>item.conditional));
});

test('el índice para exonerar en 2027-II se toma del semestre previo 2027-I', () => {
  const route={...engine.recommendedScenario(),academicIndex:{...engine.recommendedScenario().academicIndex,'2027-I':'ineligible'}};
  const result=engine.optimize(route);
  assert.ok(!period(result,'exo-2027-II').courses.some(item=>item.code==='IS-583'));
});

test('sin confirmación legal de LE-182 no se asigna ningún crédito a cursos únicos', () => {
  const blocked = engine.optimize(base);
  assert.equal(period(blocked,'unique-closure').credits, 0);
  assert.ok(!period(blocked,'unique-closure').courses.length);
  assert.equal(blocked.projectedTotal, 211);
  assert.ok(blocked.periods.some(p=>p.mode==='regular'&&p.courses.some(c=>c.code==='LE-182')));
  const witness={...base,allowFailedExoUnique:true,modalityPreferences:{...base.modalityPreferences,'LE-182':'unique','IS-580':'unique','IS-585':'unique'}};
  const allowed = engine.optimize({...witness, uniqueWindow:{status:'authorized',term:'2027-II',notesPosted:true}});
  assert.equal(allowed.projectedTotal, 211);
  assert.deepEqual(period(allowed,'unique-closure').courses.map(item=>item.code).sort(), ['IS-580','IS-585','LE-182']);
  assert.equal(allowed.missing.length, 0);
});

test('índice previo no apto quita exoneraciones y las reubica en otras modalidades', () => {
  const result = engine.optimize({...base, academicIndex:{...base.academicIndex,'2026-II':'ineligible'}});
  assert.ok(!period(result,'exo-2027-I').courses.length);
  assert.ok(result.periods.some(p=>p.mode!=='exoneration'&&p.courses.some(c=>c.code==='FI-181')));
  assert.equal(result.projectedAfterCurrent, 116);
});

test('la casilla de invicto cambia el tope 2027-I sin alterar la semilla de 22', () => {
  assert.equal(period(engine.optimize(base),'reg-2027-I').cap, 22);
  assert.equal(period(engine.optimize({...base,exoFailureAffectsInvicto:false}),'reg-2027-I').cap, 26);
});

test('al quitar IS-387 se bloquea IS-388 y se conserva toda la cadena como pendiente', () => {
  const result = engine.optimize({...base,courseAvailability:{...base.courseAvailability,'IS-387':'no-disponible'}});
  assert.ok(!scheduledCodes(result).includes('IS-388'));
  assert.ok(result.missing.includes('IS-387'));
  assert.ok(result.missing.includes('IS-388'));
});

test('IS-584 e IS-586 se muestran como candidatos, no exoneraciones confirmadas', () => {
  const scenario={...base,simaFuture:{'IS-584':false,'IS-586':false}};
  const result=engine.optimize(scenario);
  assert.ok(!period(result,'exo-2027-II').courses.some(c=>['IS-584','IS-586'].includes(c.code)));
  assert.ok(engine.validateSeed(scenario).errors.some(error=>error.includes('IS-584')));
});

test('una desaprobación exonerada fuerza regular y bloquea exoneración repetida', () => {
  const scenario={...base,results:{...base.results,'IS-381':{status:'failed-exo',evidence:'exo',term:'2027-I'}}};
  const result=engine.optimize(scenario);
  assert.ok(!result.periods.some(p=>p.mode==='exoneration'&&p.courses.some(c=>c.code==='IS-381')));
  assert.ok(result.periods.some(p=>p.mode==='regular'&&p.term>'2027-I'&&p.courses.some(c=>c.code==='IS-381')));
});

test('la ruta no duplica cursos en los periodos proyectados', () => {
  const codes=scheduledCodes(engine.optimize({...base,uniqueWindow:{status:'authorized',term:'2027-II',notesPosted:true}}));
  assert.equal(new Set(codes).size,codes.length);
});
