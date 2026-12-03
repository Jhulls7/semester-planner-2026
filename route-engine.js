(() => {
  'use strict';

  const root = globalThis;
  const catalog = () => root.AcademicCatalog;
  const SEED_IDS = ['vac-2027','reg-2027-I','exo-2027-I','bridge-2027','reg-2027-II','exo-2027-II','unique-closure'];
  const DEFAULT_AVAILABILITY = {
    'IS-388':'apertura-por-gestionar','IS-480':'apertura-por-gestionar','IS-385':'apertura-por-gestionar',
    'IS-589':'apertura-por-gestionar','IS-885':'apertura-por-gestionar','IS-584':'pendiente-verificar','IS-586':'pendiente-verificar'
  };
  const SEED_COURSES = {
    'vac-2027':['IS-482','IS-387'],
    'reg-2027-I':['IS-581','IS-381','IS-388','IS-485','IS-487','IS-480'],
    'exo-2027-I':['FI-181','CS-182','AD-285'],
    'bridge-2027':['IS-582','IS-883'],
    'reg-2027-II':['IS-382','IS-385','IS-486','IS-488','IS-589','IS-588','IS-885'],
    'exo-2027-II':['IS-583','IS-584','IS-586'],
    'unique-closure':['LE-182','IS-580','IS-585']
  };
  function seedPlacements(route) {
    const placements=JSON.parse(JSON.stringify(SEED_COURSES));
    const fastUnique=['IS-385','IS-580','IS-585'];
    const fastRoute=route.modalityPreferences?.['LE-182']==='regular' && fastUnique.every(code=>route.modalityPreferences?.[code]==='unique');
    if(fastRoute) {
      placements['reg-2027-II']=placements['reg-2027-II'].filter(code=>code!=='IS-385');
      if(!placements['reg-2027-II'].includes('LE-182')) placements['reg-2027-II'].push('LE-182');
      placements['unique-closure']=fastUnique;
    }
    return placements;
  }
  const BASE_HISTORY = [...catalog().courses.filter(c => ['LE-181','MA-181','MD-181','AD-182','HI-182','IS-182','FS-281','IS-281','IS-283','MA-281','MA-283','ES-282','FS-282','IS-282','MA-282','MA-284','ES-381','IS-383','IS-389','DE-481','IS-483','IS-489','IS-484','IS-587','IS-882'].includes(c.code)).map(c=>c.code), 'IS-181'];

  function defaultScenario() {
    const history = Object.fromEntries(BASE_HISTORY.filter(code=>code!=='IS-181').map(code=>[code,{status:'approved',evidence:'reported-history'}]));
    return {
      schemaVersion: 1,
      exoFailureAffectsInvicto: true,
      allowFailedExoUnique: false,
      results: { ...history, 'IS-181':{status:'approved',grade:11,evidence:'reported'}, 'BI-181':{status:'assumed-approved',evidence:'planning-assumption'}, 'LE-182':{status:'failed-exo',evidence:'exo',ordinaryExonerationBlocked:true}, 'PS-182':{status:'in-progress'}, 'IS-286':{status:'in-progress'}, 'IS-384':{status:'in-progress'}, 'IS-380':{status:'in-progress'}, 'IS-386':{status:'in-progress'}, 'IS-481':{status:'in-progress'} },
      assumeCurrentRegularApproved: true,
      academicIndex: { '2026-II':'unknown', '2027-I':'unknown', '2027-II':'unknown' },
      courseAvailability: {...DEFAULT_AVAILABILITY},
      modalityPreferences: {'LE-182':'regular'},
      unavailableCourses: [],
      selectedElectives: ['IS-883','IS-885'],
      vacationLimit: 2,
      uniqueWindow: { status:'unknown', term:'2027-II', notesPosted:false },
      simaFuture: { 'IS-584':true, 'IS-586':true },
      simaCurrent: ['IS-181','BI-181','FI-181','LE-182','CS-182','AD-285','IS-381','IS-385','IS-481','IS-487','IS-583'],
      fixedPlacements: {},
      undo: null
    };
  }
  function recommendedScenario() {
    const scenario=defaultScenario();
    scenario.uniqueWindow={status:'authorized',term:'2028-I',notesPosted:true};
    scenario.modalityPreferences={...scenario.modalityPreferences,'LE-182':'regular','IS-385':'unique','IS-580':'unique','IS-585':'unique'};
    return scenario;
  }
  function defaultState() { const scenario=defaultScenario(); return {schemaVersion:1,base:JSON.parse(JSON.stringify(scenario)),scenario,undo:[]}; }
  const codeMap = () => new Map(catalog().courses.map(c=>[c.code,c]));
  const credits = codes => codes.reduce((sum,code)=>sum+(codeMap().get(code)?.credits||0),0);
  const periodLabel = (id) => ({'vac-2027':'Vacacional 2027-0','reg-2027-I':'Regular 2027-I','exo-2027-I':'Exoneraciones 2027-I','bridge-2027':'Vacacional puente 2027','reg-2027-II':'Regular 2027-II','exo-2027-II':'Exoneraciones 2027-II','unique-closure':'Cursos únicos · primera ventana viable'})[id] || id;
  const periodMode = id => id.startsWith('vac')||id==='bridge-2027'?'vacation':id.startsWith('reg')?'regular':id.startsWith('exo')?'exoneration':'unique';
  function makePeriod(id, term) { return {id,term,label:periodLabel(id),mode:periodMode(id), courses:[], credits:0, cap:null, conditional:[], notices:[]}; }
  function prerequisitesReady(course, approved) { return course.prerequisites.every(code=>approved.has(code)); }
  function periodOrdinal(term){const m=String(term||'').match(/^(\d{4})-(0|1|I|II)$/);if(!m)return 0;return Number(m[1])*10+({'0':0,'I':1,'1':2,'II':3}[m[2]]);}
  function priorIndexTerm(term){const m=String(term||'').match(/^(\d{4})-(I|II)$/);if(!m)return '2026-II';return m[2]==='I'?`${Number(m[1])-1}-II`:`${m[1]}-I`;}
  function cycleOrder(a,b) { const x=codeMap().get(a),y=codeMap().get(b); return (x?.cycle||99)-(y?.cycle||99) || a.localeCompare(b); }
  function eligibleForMode(course, mode, route, term, approved, taken, isUniqueWindow) {
    const code=course.code;
    if (route.unavailableCourses.includes(code) || taken.has(code)) return false;
    const pref=route.modalityPreferences[code];
    if (pref && pref!==mode) return false;
    if (!prerequisitesReady(course,approved)) return false;
    const availability=route.courseAvailability[code]||'habitual';
    if (availability==='no-disponible') return false;
    const result=route.results[code];
    if (mode==='exoneration') {
      if (result && ['failed','failed-exo','failed-unique','approved','withdrawn','in-progress','enrolled'].includes(result.status)) return false;
      if (route.academicIndex[priorIndexTerm(term)]==='ineligible') return false;
      if (route.simaCurrent.includes(code) || route.simaFuture?.[code]===true) return true;
      return false;
    }
    if (mode==='unique') return isUniqueWindow && !catalog().nonExonerable.includes(code) && availability!=='no-disponible' && (result?.status!=='failed-exo'||route.allowFailedExoUnique) && !(result?.status==='failed'&&result?.evidence==='unique');
    if(result?.evidence==='exo'&&['failed','failed-exo'].includes(result.status)) return mode==='regular'&&(!result.term||periodOrdinal(term)>periodOrdinal(result.term));
    if(result?.evidence==='unique'&&result.status==='failed') return mode==='regular'&&(!result.term||periodOrdinal(term)>periodOrdinal(result.term));
    if(result?.status==='failed-unique'&&mode!=='unique') return false;
    if(result?.term&&['failed','failed-exo','failed-unique'].includes(result.status)&&periodOrdinal(term)<=periodOrdinal(result.term)) return false;
    if(result?.status==='failed-exo'&&mode!=='regular') return false;
    if (mode==='vacation') return true;
    const parity=Number(code.match(/(\d+)$/)?.[1]||0)%2;
    const expected=term.endsWith('-I')?1:0;
    return parity===expected || availability==='apertura-por-gestionar' || availability==='confirmado-abierto';
  }
  function seedPlan(route) {
    const approved=new Set(BASE_HISTORY.filter(code=>!route.results[code]||['approved','assumed-approved'].includes(route.results[code].status)));
    Object.entries(route.results).forEach(([code,result])=>{if(result.status==='approved'||result.status==='assumed-approved')approved.add(code);});
    if(route.assumeCurrentRegularApproved) ['PS-182','IS-286','IS-384','IS-380','IS-386','IS-481'].forEach(code=>{if(route.results[code]?.status==='in-progress' || !route.results[code])approved.add(code);});
    const currentFailed=Object.entries(route.results).filter(([,r])=>r.status==='failed').map(([c])=>c);
    currentFailed.forEach(code=>approved.delete(code));
    // Include remaining required electives until three 3-credit options are completed.
    const chosen=new Set(route.selectedElectives||[]);
    const completedElectives=catalog().electiveOptions.filter(code=>approved.has(code));
    while(new Set([...completedElectives,...chosen]).size<catalog().electiveCoursesRequired) {
      const next=catalog().electiveOptions.find(code=>!completedElectives.includes(code)&&!chosen.has(code));
      if(!next) break; chosen.add(next);
    }
    const obligations=new Set(catalog().courses.map(c=>c.code).filter(code=>!catalog().excluded.includes(code) && (!catalog().electiveOptions.includes(code)||chosen.has(code))));
    approved.forEach(code=>obligations.delete(code));
    // Failed LE-182 remains owed; current regular courses are only a projection, never real approvals.
    currentFailed.forEach(code=>obligations.add(code));
    return {approved, obligations, chosenElectives:[...chosen], currentFailed};
  }
  function validateSeed(route) {
    const p=seedPlan(route), approved=new Set(p.approved), seen=new Set(), errors=[], rows=[], conditions=[], semesterSnapshots=new Map();
    const placements=seedPlacements(route);
    for(const id of SEED_IDS) {
      const mode=periodMode(id), term=id==='vac-2027'?'2027-0':id==='bridge-2027'?'2027-1':id==='reg-2027-II'||id==='exo-2027-II'?'2027-II':id==='unique-closure'?(route.uniqueWindow.term||'2027-II'):'2027-I';
      if((mode==='regular'||mode==='exoneration')&&!semesterSnapshots.has(term))semesterSnapshots.set(term,new Set(approved));
      const start=new Set((mode==='regular'||mode==='exoneration')?semesterSnapshots.get(term):approved);
      let list=placements[id].filter(code=>p.obligations.has(code));
      if(id==='unique-closure' && (route.uniqueWindow.status!=='authorized'||!route.uniqueWindow.notesPosted||periodOrdinal(route.uniqueWindow.term||'2027-II')>periodOrdinal(term))) conditions.push('La etapa de cursos únicos depende de autorización y publicación de notas.');
      for(const code of list) {
        const c=codeMap().get(code); if(!c) {errors.push(`Curso ausente del catálogo: ${code}`);continue;}
        if(route.unavailableCourses.includes(code)||(route.courseAvailability[code]==='no-disponible')) errors.push(`${code} ya no está disponible en el escenario; la semilla requiere sustitución.`);
        if(mode==='unique'&&code==='LE-182'&&route.results[code]?.evidence==='exo'&&!route.allowFailedExoUnique) errors.push('LE-182 figura desaprobado en exoneración; el art. 33 indica que debe llevarse regularmente. El uso como único requiere confirmación de la Escuela.');
        if(mode==='exoneration'&&route.academicIndex[priorIndexTerm(term)]==='ineligible') errors.push(`Índice previo no elegible para exonerar en ${term}.`);
        if(mode==='exoneration'&&!route.simaCurrent.includes(code)&&route.simaFuture?.[code]!==true) errors.push(`${code} no está habilitado como candidato para exoneración futura.`);
        if(seen.has(code)) errors.push(`Curso duplicado en ruta: ${code}`);
        if(!prerequisitesReady(c,start)) errors.push(`Prerrequisito previo no cumplido para ${code}.`);
        if(mode==='unique'&&catalog().nonExonerable.includes(code)) errors.push(`${code} no puede ir a curso único.`);
        seen.add(code); p.obligations.delete(code); approved.add(code);
      }
      const creditsHere=credits(list);
      rows.push({...makePeriod(id,term),courses:list,credits:creditsHere,cap:mode==='regular'?(id==='reg-2027-I'?(route.exoFailureAffectsInvicto?22:26):26):mode==='exoneration'?3:mode==='vacation'?route.vacationLimit:null});
      if(mode==='regular') {
        const cap=id==='reg-2027-I'?(route.exoFailureAffectsInvicto?22:26):26;
        if(creditsHere>cap) errors.push(`${id} supera el tope de ${cap} créditos.`);
      }
      if(mode==='vacation'&&list.length>route.vacationLimit) errors.push(`${id} supera el tope de cursos vacacionales.`);
      if(mode==='exoneration'&&list.length>3) errors.push(`${id} supera el máximo de exoneraciones.`);
    }
    const electives=[...new Set([...p.chosenElectives,...catalog().electiveOptions.filter(code=>p.approved.has(code))])];
    if(electives.length!==3) errors.push(`La ruta requiere 3 electivos; solo hay ${electives.length}.`);
    if([...p.obligations].length) errors.push(`Faltan ${p.obligations.size} cursos al terminar la semilla.`);
    return {valid:errors.length===0, errors, conditions, rows, electives, pending:[...p.obligations]};
  }
  function optimize(route) {
    const seed=seedPlan(route), placements=seedPlacements(route), approved=new Set(seed.approved), obligations=new Set(seed.obligations), taken=new Set(), periods=[], notes=[];
    // Respect actual statuses first; only the user's explicit planning assumption adds current regular courses.
    const regularCurrent=['PS-182','IS-286','IS-384','IS-380','IS-386','IS-481'];
    const currentPassed=regularCurrent.filter(code=>route.assumeCurrentRegularApproved && !seed.currentFailed.includes(code));
    if(route.assumeCurrentRegularApproved) currentPassed.forEach(code=>approved.add(code));
    seed.currentFailed.forEach(code=>{approved.delete(code); obligations.add(code);});
    if(route.results['BI-181']?.status==='assumed-approved') approved.add('BI-181');
    const realCodes=new Set([...BASE_HISTORY.filter(code=>!route.results[code]||route.results[code].status==='approved'),...Object.entries(route.results).filter(([code,r])=>code!=='BI-181'&&r.status==='approved').map(([c])=>c)]);
    const actualCredits=credits([...realCodes]);
    const assumedCodes=new Set([...approved].filter(code=>!realCodes.has(code)));
    const assumedCredits=credits([...assumedCodes]);
    const currentCreds=currentPassed.reduce((s,code)=>s+(codeMap().get(code)?.credits||0),0);
    // Seed placements are preferences. If blocked, the full pending dependency chain is reconsidered in later terms.
    const slots=[
      {id:'vac-2027',term:'2027-0',mode:'vacation',want:placements['vac-2027']},
      {id:'reg-2027-I',term:'2027-I',mode:'regular',want:placements['reg-2027-I']},
      {id:'exo-2027-I',term:'2027-I',mode:'exoneration',want:placements['exo-2027-I']},
      {id:'bridge-2027',term:'2027-1',mode:'vacation',want:placements['bridge-2027']},
      {id:'reg-2027-II',term:'2027-II',mode:'regular',want:placements['reg-2027-II']},
      {id:'exo-2027-II',term:'2027-II',mode:'exoneration',want:placements['exo-2027-II']},
      {id:'unique-closure',term:route.uniqueWindow.term||'2027-II',mode:'unique',want:placements['unique-closure']}
    ];
    // After the witness horizon, keep extending until all requirements have a valid place or the search bound is reached.
    for(let cycle=0;cycle<5;cycle++) {
      const y=2028+Math.floor(cycle/2), suffix=cycle%2===0?'I':'II';
      slots.push({id:`vac-${y}-${suffix}`,term:`${y}-0`,mode:'vacation',want:[]},{id:`reg-${y}-${suffix}`,term:`${y}-${suffix}`,mode:'regular',want:[]},{id:`exo-${y}-${suffix}`,term:`${y}-${suffix}`,mode:'exoneration',want:[]},{id:`unique-${y}-${suffix}`,term:`${y}-${suffix}`,mode:'unique',want:[]});
    }
    const semesterSnapshots=new Map();
    for(const slot of slots) {
      if(!obligations.size) break;
      const stage=makePeriod(slot.id,slot.term), mode=slot.mode, yearTerm=/^\d{4}-I{1,2}$/.test(slot.term)?slot.term:'2027-I';
      if((mode==='regular'||mode==='exoneration')&&!semesterSnapshots.has(yearTerm))semesterSnapshots.set(yearTerm,new Set(approved));
      const start=new Set((mode==='regular'||mode==='exoneration')?semesterSnapshots.get(yearTerm):approved);
      const previousRegularFailure=Object.values(route.results).some(result=>result.evidence==='simulation'&&result.status==='failed'&&result.failureMode==='regular'&&result.term==='2027-I');
      const priorRegularFailure=['PS-182','IS-286','IS-384','IS-380','IS-386','IS-481'].some(code=>['failed','withdrawn'].includes(route.results[code]?.status));
      const cap=mode==='regular'?(yearTerm==='2027-I'?(route.exoFailureAffectsInvicto||priorRegularFailure?22:26):yearTerm==='2027-II'&&previousRegularFailure?22:26):mode==='exoneration'?3:mode==='vacation'?route.vacationLimit:null;
      stage.cap=cap;
      if(mode==='exoneration'&&route.academicIndex[priorIndexTerm(yearTerm)]==='ineligible') stage.notices.push('Omitida: el índice del semestre previo no supera 10.50.');
      const uniqueGate=mode==='unique'&&route.uniqueWindow.status==='authorized'&&route.uniqueWindow.notesPosted&&(route.uniqueWindow.term||'2027-II')<=slot.term;
      if(mode==='unique'&&start.size>=0) {
        if(slot.term<(route.uniqueWindow.term||'2027-II')) stage.notices.push(`Ventana 2027-II no disponible; primera ventana indicada: ${route.uniqueWindow.term||'por definir'}.`);
        else {
          const candidates=[...obligations].filter(code=>{const c=codeMap().get(code);return c&&!catalog().nonExonerable.includes(code)&&prerequisitesReady(c,start)&&!route.unavailableCourses.includes(code)&&(!route.modalityPreferences[code]||route.modalityPreferences[code]==='unique')&&(code!=='LE-182'||route.allowFailedExoUnique);}).sort(cycleOrder);
          if(candidates.length===3&&obligations.size===3) stage.prospective=candidates.map(code=>({code,name:codeMap().get(code).name,credits:codeMap().get(code).credits}));
          else if(obligations.size<=3) stage.notices.push('La regla exige que sean exactamente las tres últimas asignaturas; LE-182 queda en modalidad regular según el art. 33.');
          if(!uniqueGate) stage.notices.push('Pendiente: autorización de la ventana y publicación de notas finales.');
        }
      }
      const wanted=slot.want.filter(code=>obligations.has(code));
      const ordered=[...wanted,...[...obligations].filter(code=>!wanted.includes(code)).sort(cycleOrder)];
      let selected=[];
      const earnedBeforeStage=actualCredits+assumedCredits+periods.reduce((sum,p)=>sum+p.credits,0);
      for(const code of ordered) {
        const course=codeMap().get(code); if(!course) continue;
        if(!eligibleForMode(course,mode,route,slot.term,start,taken,mode==='unique')) continue;
        if(code==='IS-589'&&earnedBeforeStage+credits(selected)<160) { stage.notices.push('IS-589 se posterga: umbral histórico de 160 créditos pendiente de verificar.'); continue; }
        if(mode==='vacation'&&selected.length>=route.vacationLimit) continue;
        if(mode==='regular') {
          const next=credits(selected)+course.credits;
          if(next>cap) continue;
          const pref=route.modalityPreferences[code]; if(pref && pref!=='regular') continue;
        }
        if(mode==='exoneration'&&selected.length>=3) continue;
        if(mode==='unique') {
          if(!uniqueGate) continue;
          const outstanding=[...obligations].filter(c=>!selected.includes(c));
          if(outstanding.length>3 || catalog().nonExonerable.includes(code)) continue;
        }
        selected.push(code);
      }
      if(mode==='unique' && selected.length && obligations.size>3) selected=[];
      stage.courses=selected.map(code=>({code,course:codeMap().get(code),availability:route.courseAvailability[code]||'habitual',conditional:route.courseAvailability[code]==='apertura-por-gestionar'||route.courseAvailability[code]==='pendiente-verificar'||(mode==='exoneration'&&route.academicIndex[priorIndexTerm(yearTerm)]==='unknown')||code==='IS-589',preference:route.modalityPreferences[code]||null}));
      stage.credits=credits(selected);
      if(mode==='regular'&&yearTerm==='2027-I'&&!route.exoFailureAffectsInvicto) stage.notices.push('Tope 26 supuesto: validar invicto del último semestre estudiado.');
      if(mode==='exoneration'&&route.academicIndex[priorIndexTerm(yearTerm)]==='unknown'&&selected.length) stage.notices.push(`Condicionada a índice académico >10.50 del semestre ${priorIndexTerm(yearTerm)} y convocatoria; la fórmula/nota institucional no está verificada.`);
      if(mode==='vacation'&&selected.length) stage.notices.push(`${selected.length}/${route.vacationLimit} cursos; apertura vacacional por gestionar.`);
      if(mode==='unique'&&selected.length) stage.notices.push('Supuesto de simulación: autorización de ventana y registro de notas; confirmar fechas con el calendario oficial.');
      if(selected.includes('IS-589')) stage.notices.push('IS-589 cumple el umbral histórico citado de 160 créditos en esta proyección; requisito aún pendiente de cotejo oficial.');
      if(selected.length || stage.notices.length || stage.prospective?.length) {
        periods.push(stage);
        selected.forEach(code=>{obligations.delete(code);taken.add(code);approved.add(code);});
      }
      if(mode==='unique'&&stage.prospective?.length&&(uniqueGate||slot.term>=(route.uniqueWindow.term||'2027-II'))) break;
    }
    const missing=[...obligations].sort(cycleOrder);
    const missingDetails=missing.map(code=>{const c=codeMap().get(code),pref=route.modalityPreferences[code],blocked=c?.prerequisites.filter(pre=>!approved.has(pre))||[];const reason=route.unavailableCourses.includes(code)||route.courseAvailability[code]==='no-disponible'?'No disponible en el escenario':blocked.length?`Prerrequisito pendiente: ${blocked.join(', ')}`:pref?`Preferencia fijada: ${pref}`:modeForMissing(code,route,obligations);return {code,name:c?.name||code,credits:c?.credits||0,reason};});
    const seedCheck=validateSeed(route);
    const allScheduled=missing.length===0;
    const completion=periods.filter(p=>p.courses.length).at(-1);
    const nonRecordedAssumptions=[...assumedCodes].filter(code=>!regularCurrent.includes(code));
    const totalCredits=actualCredits+assumedCredits+periods.reduce((sum,p)=>sum+p.credits,0);
    const failedExo=Object.entries(route.results).some(([,r])=>['failed','failed-exo'].includes(r.status)&&(r.evidence==='exo'||r.evidence==='simulation'));
    return {
      seedCheck,
      actualCredits,
      actualWithAssumptions:actualCredits+credits(nonRecordedAssumptions),
      projectedAfterCurrent:actualCredits+credits(nonRecordedAssumptions)+currentCreds,
      remainingAfterProjection:catalog().expectedAcademicTotal-(actualCredits+credits(nonRecordedAssumptions)+currentCreds),
      projectedTotal:totalCredits,
      completedCourses:realCodes.size,
      currentProjected:currentPassed,
      periods,
      missing,
      missingDetails,
      allScheduled,
      search:{kind:'bounded-heuristic',label:'Búsqueda heurística acotada',horizon:'2030-I',doesNotProveImpossible:true},
      goal:{semester:completion?.term||'Por determinar',condition:allScheduled?'Sujeto a aprobaciones, ofertas, índice, ventanas y registro de notas':`Ubicación parcial hasta ${completion?.term||'un periodo por determinar'}; el resultado no prueba imposibilidad.`},
      exoIndexGate:route.academicIndex,
      notes:[...notes,...(route.academicIndex['2026-II']==='unknown'?['Exoneraciones 2027-I condicionadas al índice 2026-II >10.50.']:[]),...(route.academicIndex['2026-II']==='ineligible'?['No se habilitan exoneraciones 2027-I: índice previo no elegible.']:[]),...(route.academicIndex['2027-I']==='unknown'?['Exoneraciones 2027-II condicionadas al índice 2027-I >10.50.']:[]),...(route.academicIndex['2027-I']==='ineligible'?['No se habilitan exoneraciones 2027-II: índice previo no elegible.']:[]),...(failedExo?['Hay un examen de exoneración desaprobado; no se ofrece una segunda exoneración ordinaria del mismo curso.']:[])],
      assumptions:{currentRegular:route.assumeCurrentRegularApproved?'Cursada 2026-II proyectada aprobada por solicitud; aún no es acta.':'Cursada 2026-II no se cuenta como aprobada.', invicto:route.exoFailureAffectsInvicto?'Supuesto conservador: 22 créditos en 2027-I.':'Supuesto editable: hasta 26 si regular 2026-II termina invicto.',bi181:route.results['BI-181']?.status==='assumed-approved'?'BI-181 asumido aprobado, no confirmado.':null}
    };
  }
  function modeForMissing(code,route,obligations){if(route.modalityPreferences[code]==='unique')return obligations.size>3?'Curso único solo cuando queden como máximo tres pendientes':'Ventana, notas o calendario de únicos sin confirmar';if(code==='IS-589')return 'Umbral de 160 créditos o apertura pendiente de verificar';return 'Sin cupo compatible dentro del horizonte de búsqueda';}
  function validateCatalog() {
    const c=catalog(), codes=c.courses.map(x=>x.code), duplicates=codes.filter((x,i)=>codes.indexOf(x)!==i), errors=[];
    if(c.courses.length!==63) errors.push(`Se esperaban 63 cursos y hay ${c.courses.length}.`);
    if(credits(codes)!==221) errors.push(`La suma bruta debería ser 221, es ${credits(codes)}.`);
    if(duplicates.length) errors.push(`Códigos duplicados: ${duplicates.join(', ')}`);
    if(codeMap().get('IS-481')?.credits!==4) errors.push('IS-481 debe figurar con 4 créditos.');
    c.courses.forEach(course=>course.prerequisites.forEach(pre=>{if(!codeMap().has(pre))errors.push(`Prerrequisito no catalogado ${pre} para ${course.code}.`);}));
    const totalElectiveCredits=credits(c.electiveOptions);
    return {valid:errors.length===0,errors,courses:c.courses.length,rawCredits:credits(codes),electiveOptionsCredits:totalElectiveCredits,requiredTotal:c.expectedAcademicTotal,excluded:c.excluded};
  }
  root.AcademicRouteEngine={defaultState,recommendedScenario,optimize,validateCatalog,validateSeed};
})();
