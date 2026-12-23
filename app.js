(()=>{'use strict';
const $=id=>document.getElementById(id),KEY='aulanotas_profiles_v2',ACTIVE='aulanotas_active_profile_v2';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let profiles=JSON.parse(localStorage.getItem(KEY)||'null')||[{id:uid(),name:'Mi perfil docente',pin:'',data:{courses:[]}}],active=localStorage.getItem(ACTIVE)||profiles[0].id,db,course=null,editStudent=null,editEval=null,editCourse=null,duplicateCourse=null,duplicateMode='full',pendingDuplicate=null;
const cats={class:'Actividades de aula',monthly:'Examen mensual',bimonthly:'Examen bimestral',notebook:'Cuaderno',behavior:'Comportamiento',project:'Trabajos y proyectos',practice:'Práctica',responsibility:'Hábitos y responsabilidad',other:'Otros'};
const weights=s=>s.toLowerCase().includes('arte')?{project:65,practice:20,notebook:10,behavior:5}:s.toLowerCase().includes('educación física')?{practice:60,class:25,responsibility:10,behavior:5}:{class:50,monthly:15,bimonthly:25,notebook:5,behavior:5};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const literalGrade=v=>{if(v===''||v==null||v==='NP'||v==='I'||!Number.isFinite(Number(v)))return '';const n=Number(v);return n>=18?'AD':n>=14?'A':n>=11?'B':'C'};
const gradeLabel=v=>{const l=literalGrade(v);return l?'<span class="literal-grade '+(Number(v)<11?'grade-fail':'')+'">'+l+'</span>':''};
const averageLabel=a=>a?'<span class="average-result '+(a.v<11?'grade-fail':'')+'">'+a.v.toFixed(2)+' '+literalGrade(a.v)+'</span>':'—';

const THEME='aulanotas_theme';function applyTheme(){document.documentElement.dataset.theme=localStorage.getItem(THEME)||'light';let b=$('themeToggle');if(b)b.textContent=document.documentElement.dataset.theme==='dark'?'Usar tema claro':'Usar tema oscuro'}
function persist(){let p=profiles.find(x=>x.id===active);if(!p)return;p.data=db;localStorage.setItem(KEY,JSON.stringify(profiles));localStorage.setItem(ACTIVE,active);localStorage.setItem('aulanotas_local_updated_v2',new Date().toISOString());render();if(window.AulaNotasCloud)window.AulaNotasCloud.scheduleSave(db)}
function seed(){if(db._seeded||db.courses.length){db._seeded=true;return;}const mk=(grade,assess,students)=>{let c={id:uid(),grade,section:'',subject:'Inglés',period:'Bimestre IV',year:2026,weights:weights('Inglés'),npPolicy:'zero',iPolicy:'exclude',assessments:[],students:[]};let ids={};assess.forEach(([k,d,m,title,cat='class'])=>{let a={id:uid(),date:'2026-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'),title,type:cat==='monthly'?'Examen mensual':'Actividad',category:cat,max:20};c.assessments.push(a);ids[k]=a.id});students.forEach(([name,g])=>{let grades={};Object.entries(g).forEach(([k,v])=>grades[ids[k]]=v);c.students.push({id:uid(),name,grades})});db.courses.push(c)};
mk('5.º Primaria',[['d21',21,10,'Actividad'],['d28',28,10,'Actividad'],['d03',3,11,'Actividad'],['d11',11,11,'Actividad'],['em',17,11,'Examen mensual','monthly'],['d18',18,11,'Actividad'],['task',18,11,'Tarea adicional'],['d25',25,11,'Actividad'],['a1',2,12,'Actividad 1'],['a2',2,12,'Actividad 2']],[['Thiago',{d28:17,d18:7,d25:5,a1:9,a2:11}],['Liam',{d28:19,d11:15,em:9,d18:7}],['Elías',{d28:9,d03:'I',d11:15,em:16,d18:11,task:14,d25:11,a1:10}],['Joshua',{d28:20,d03:'I',d11:20,em:11,d18:11,d25:13,a1:11,a2:11}],['Williams',{d28:17,d03:'I',d11:8,d18:7,d25:10,a1:9,a2:11}],['Caela',{d28:7,d03:'I',d11:7,em:8,d18:8,d25:8,a1:8,a2:9}]]);
mk('6.º Primaria',[['d21',21,10,'Actividad'],['d28',28,10,'Actividad'],['d03',3,11,'Actividad'],['d11',11,11,'Actividad'],['em',17,11,'Examen mensual','monthly'],['d18',18,11,'Will / Going to'],['d25',25,11,'Will / Going to'],['a1',2,12,'Dictado'],['a2',2,12,'Práctica']],[['Eyal',{d28:15,d11:14,em:'NP',d18:14,d25:11,a1:15,a2:16}],['Mónica',{d28:20,d03:'I',d11:7,em:'NP',d18:'I',d25:10,a1:10,a2:18}],['Kaori',{d28:9,d03:'I',d11:8,em:'NP',d18:5,d25:7,a1:6,a2:6}],['Joaquín',{d28:16,d11:14,em:'NP',d18:12,d25:15,a1:12,a2:13}]]);
db._seeded=true;mk('3.º Secundaria',[['d19',19,10,'Actividad'],['d26',26,10,'Actividad'],['ex',13,11,'Examen mensual','monthly'],['d16',16,11,'Actividad'],['d23',23,11,'Actividad'],['d30',30,11,'Actividad'],['a1',7,12,'Actividad 1'],['a2',7,12,'Actividad 2']],[['Kelsy',{d19:12,d26:17,ex:'NP',d16:'NP',d23:7,d30:'NP',a1:'NP'}],['Copi',{d19:7,d26:6,ex:'NP',d23:5,d30:7,a1:8,a2:7}],['Sol',{d19:19,d26:17,ex:15,d23:18,d30:17,a1:19,a2:13}],['Thiago',{d19:15,d26:15,ex:9,d16:'NP',d23:5,d30:11,a1:11,a2:5}],['Isabel',{d19:19,d26:18,ex:9,d23:18,d30:'NP',a1:14,a2:16}],['José Orlando',{d19:'NP',d26:5,ex:'NP',d23:14,d30:12,a1:12,a2:13}],['Neymar',{d19:19,d26:18,ex:'NP',d23:17,d30:'NP',a1:11,a2:12}],['Sebastián',{d19:'NP',d26:17,ex:'NP',d16:'NP',d23:17,d30:10,a1:10,a2:10}],['Berenice',{d19:18,d26:7,ex:9,d23:8,d30:10,a1:8,a2:8}]]);
}
function migrateComputacion(){
  const plans=[
    {grade:'5.º Primaria',days:[['2026-10-20','Teoría','class'],['2026-10-27','Práctica','practice'],['2026-11-03','Teoría','class'],['2026-11-10','Teoría (virtual)','class'],['2026-11-17','Práctica','practice'],['2026-11-24','Teoría','class'],['2026-12-01','Práctica','practice'],['2026-12-15','Práctica','practice']]},
    {grade:'6.º Primaria',days:[['2026-10-22','Teoría','class'],['2026-10-29','Práctica','practice'],['2026-11-05','Teoría','class'],['2026-11-12','Práctica','practice'],['2026-11-19','Teoría','class'],['2026-11-26','Práctica','practice'],['2026-12-03','Práctica','practice']]}
  ];
  plans.forEach(plan=>{
    if(db.courses.some(c=>c.grade===plan.grade&&c.subject==='Computación'&&c.period==='Bimestre IV'&&c.year===2026))return;
    const source=db.courses.find(c=>c.grade===plan.grade&&c.subject==='Inglés');
    if(!source)return;
    const c={id:uid(),grade:plan.grade,section:source.section||'',subject:'Computación',period:'Bimestre IV',year:2026,weights:weights('Computación'),npPolicy:'zero',iPolicy:'exclude',assessments:[],students:[]};
    plan.days.forEach(([date,title,category])=>c.assessments.push({id:uid(),date,title,type:category==='practice'?'Práctica':'Teoría',category,max:20}));
    c.students=source.students.map(st=>({id:uid(),name:st.name,grades:{}}));
    if(plan.grade==='5.º Primaria'){
      const thiago=c.students.find(st=>st.name.toLowerCase()==='thiago');
      const absent=c.assessments.find(a=>a.date==='2026-11-24');
      if(thiago&&absent)thiago.grades[absent.id]='I';
    }
    db.courses.push(c);
  });
}
function migrateSecondaryComputacion(){
  const plans=[
    {grade:'2.º Secundaria'},
    {grade:'3.º Secundaria'}
  ];
  const days=[
    ['2026-10-20','Teoría','class'],
    ['2026-10-27','Teoría','class'],
    ['2026-11-03','Práctica','practice'],
    ['2026-11-10','Práctica','practice'],
    ['2026-11-17','Práctica','practice'],
    ['2026-11-24','Práctica','practice'],
    ['2026-12-01','Práctica','practice'],
    ['2026-12-08','Práctica','practice'],
    ['2026-12-17','Examen bimestral','bimonthly']
  ];
  plans.forEach(plan=>{
    let c=db.courses.find(x=>x.grade===plan.grade&&x.subject==='Computación'&&x.period==='Bimestre IV'&&x.year===2026);
    if(!c){
      const source=db.courses.find(x=>x.grade===plan.grade&&x.subject==='Inglés');
      c={id:uid(),grade:plan.grade,section:source?.section||'',subject:'Computación',period:'Bimestre IV',year:2026,weights:weights('Computación'),npPolicy:'zero',iPolicy:'exclude',assessments:[],students:source?source.students.map(st=>({id:uid(),name:st.name,grades:{}})):[]};
      db.courses.push(c);
    }
    days.forEach(([date,title,category])=>{
      if(!c.assessments.some(a=>a.date===date)){
        c.assessments.push({id:uid(),date,title,type:category==='bimonthly'?'Examen bimestral':title,category,max:20});
      }
    });
    c.assessments=c.assessments.filter(a=>{
      if(a.date!=='2026-12-15')return true;
      c.students.forEach(st=>{delete st.grades[a.id]});
      return false;
    });
  });
}
function reconcileComputacion(){
  ['5.º Primaria','6.º Primaria'].forEach(grade=>{
    const c=db.courses.find(x=>x.grade===grade&&x.subject==='Computación'&&x.period==='Bimestre IV'&&x.year===2026);
    if(!c)return;
    const today='2026-12-15';
    const existing=c.assessments.find(a=>a.date===today&&a.category==='bimonthly');
    c.assessments=c.assessments.filter(a=>{
      if(a.date!==today||a===existing)return true;
      c.students.forEach(st=>{delete st.grades[a.id]});
      return false;
    });
    if(existing){
      existing.title='Examen bimestral';existing.type='Examen bimestral';existing.category='bimonthly';existing.max=20;
    }else{
      c.assessments.push({id:uid(),date:today,title:'Examen bimestral',type:'Examen bimestral',category:'bimonthly',max:20});
    }
    if(grade==='6.º Primaria'){
      const eyal=c.students.find(st=>st.name.trim().toLowerCase()==='eyal');
      const nov5=c.assessments.find(a=>a.date==='2026-11-05');
      if(eyal&&nov5)eyal.grades[nov5.id]='I';
    }
  });
}
function reconcileHolidayDec8(){
  const grades=['5.º Primaria','2.º Secundaria','3.º Secundaria'];
  grades.forEach(grade=>{
    const c=db.courses.find(x=>x.grade===grade&&x.subject==='Computación'&&x.period==='Bimestre IV'&&x.year===2026);
    if(!c)return;
    let holiday=c.assessments.find(x=>x.date==='2026-12-08');
    if(!holiday){
      holiday={id:uid(),date:'2026-12-08',title:'Feriado',type:'Feriado',category:'other',max:20};
      c.assessments.push(holiday);
    }else{
      c.students.forEach(st=>{delete st.grades[holiday.id]});
      holiday.title='Feriado';holiday.type='Feriado';holiday.category='other';holiday.max=20;
    }
  });
}
function registerBimontlyComputacion(){
  if(db._computacionExamMarksInitialized)return;
  const records=[
    {grade:'5.º Primaria',marks:{'Thiago':8,'Joshua':14,'Liam':8,'Elías':15,'Williams':12,'Caela':12}},
    {grade:'6.º Primaria',marks:{'Mónica':10,'Kaori':7,'Josué':7,'Eyal':13,'Joaquín':14}}
  ];
  records.forEach(({grade,marks})=>{
    const c=db.courses.find(x=>x.grade===grade&&x.subject==='Computación'&&x.period==='Bimestre IV'&&x.year===2026);
    if(!c)return;
    const exam=c.assessments.find(a=>a.date==='2026-12-15'&&a.category==='bimonthly');
    if(!exam)return;
    Object.entries(marks).forEach(([name,score])=>{
      let st=c.students.find(x=>x.name.trim().toLocaleLowerCase('es')===name.toLocaleLowerCase('es'));
      if(!st){st={id:uid(),name,grades:{}};c.students.push(st)}
      if(st.grades[exam.id]===undefined)st.grades[exam.id]=score;
    });
  });
  db._computacionExamMarksInitialized=true;
}
function avg(c,s){let sums={},n={};c.assessments.forEach(a=>{let v=s.grades[a.id];if(v==='NP')v=c.npPolicy==='zero'?0:null;if(v==='I')v=c.iPolicy==='zero'?0:null;if(v!==''&&v!=null&&Number.isFinite(Number(v))){sums[a.category]=(sums[a.category]||0)+Number(v)/(Number(a.max)>0?Number(a.max):20)*20;n[a.category]=(n[a.category]||0)+1}});let total=0,w=0;Object.keys(n).forEach(k=>{let z=Number(c.weights[k]||0);total+=sums[k]/n[k]*z;w+=z});return w?{v:total/w,w}:null}
function nav(id){document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.screen===id));if(id==='grades')search()}
function dlg(id){$(id).showModal()}function close(id){$(id).close()}
function uniqueSorted(values){return [...new Set(values.map(v=>String(v??'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es',{sensitivity:'base'}))}
function fillCourseSelect(select,values,selected,placeholder,createLabel){select.innerHTML='<option value="">'+placeholder+'</option>'+uniqueSorted(values).map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'<option value="__new__">'+createLabel+'</option>';if(selected&&uniqueSorted(values).includes(String(selected)))select.value=String(selected)}
function toggleNewField(select,input){const fresh=select.value==='__new__';input.hidden=!fresh;input.required=fresh;if(fresh)input.focus();else input.value=''}
function refreshCourseFormOptions(){
 const f=$('courseForm').elements,grade=$('courseGrade'),section=$('courseSection'),subject=$('courseSubject'),year=Number(f.year.value)||new Date().getFullYear();
 const previousGrade=grade.value,previousSection=section.value,previousSubject=subject.value;
 const grades=uniqueSorted(db.courses.filter(c=>Number(c.year)===year).map(c=>canonicalGrade(c.grade)));
 fillCourseSelect(grade,grades,grade.dataset.current||'','Selecciona un grado','＋ Crear nuevo grado…');
 if(previousGrade==='__new__'||grades.includes(previousGrade))grade.value=previousGrade;
 const g=grade.value==='__new__'?(f.newGrade.value||''):grade.value;
 const same=db.courses.filter(c=>Number(c.year)===year&&canonicalGrade(c.grade)===canonicalGrade(g));
 fillCourseSelect(section,same.map(c=>c.section||'').filter(Boolean),section.dataset.current||'','Sin sección','＋ Crear nueva sección…');
 if(previousSection==='__new__'||uniqueSorted(same.map(c=>c.section||'').filter(Boolean)).includes(previousSection))section.value=previousSection;
 fillCourseSelect(subject,same.map(c=>c.subject),subject.dataset.current||'','Selecciona asignatura','＋ Crear nueva asignatura…');
 if(previousSubject==='__new__'||uniqueSorted(same.map(c=>c.subject)).includes(previousSubject))subject.value=previousSubject;
 toggleNewField(grade,f.newGrade);toggleNewField(section,f.newSection);toggleNewField(subject,f.newSubject);
}
function setupCourseForm(existing){
 const f=$('courseForm').elements;['newGrade','newSection','newSubject'].forEach(n=>{f[n].value='';f[n].hidden=true;f[n].required=false});
 f.grade.dataset.current=existing?.grade||'';f.section.dataset.current=existing?.section||'';f.subject.dataset.current=existing?.subject||'';
 f.year.value=existing?.year||2026;refreshCourseFormOptions();
 const choose=(sel,inp)=>{toggleNewField(sel,inp);if(sel===f.grade){refreshCourseFormOptions();if(sel.value==='__new__')toggleNewField(sel,inp)}};
 f.grade.onchange=()=>{f.grade.dataset.current='';f.section.dataset.current='';f.subject.dataset.current='';toggleNewField(f.grade,f.newGrade);refreshCourseFormOptions()};
 f.section.onchange=()=>toggleNewField(f.section,f.newSection);
 f.subject.onchange=()=>toggleNewField(f.subject,f.newSubject);
 f.year.onchange=()=>{f.grade.dataset.current='';f.section.dataset.current='';f.subject.dataset.current='';refreshCourseFormOptions()};
}
function courseFormValue(f,key){const value=f[key].value;const fresh=f['new'+key[0].toUpperCase()+key.slice(1)];return value==='__new__'?String(fresh.value||'').trim():String(value||'').trim()}
function render(){
$('profileBadge').textContent=profiles.find(p=>p.id===active)?.name||'Docente';
const years=[...new Set(db.courses.map(c=>c.year))].sort((x,y)=>y-x);
const html=years.map(year=>{const courses=db.courses.filter(c=>c.year===year);const grades=[...new Set(courses.map(c=>c.grade))].sort((x,y)=>x.localeCompare(y,'es'));return '<section class="year-group"><h2 class="section-title">Año '+year+'</h2>'+grades.map(grade=>{const list=courses.filter(c=>c.grade===grade);return '<article class="card grade-group"><div class="grade-group-head"><div><h3>'+esc(grade)+'</h3><span class="year-tag">Año '+year+'</span> <span class="smalltext">'+list.length+' cursos</span></div><div class="grade-group-tools"><button class="small secondary" data-grade-report="'+esc(grade)+'" data-year="'+year+'">Consolidado del grado</button><button class="small" data-addcourse-grade="'+esc(grade)+'" data-year="'+year+'">＋ Agregar curso</button></div></div>'+list.map(c=>'<div class="course-line"><div><b>'+esc(c.subject)+'</b><div class="smalltext">'+esc(c.period)+' · '+c.students.length+' estudiantes · '+c.assessments.length+' evaluaciones</div></div><div class="course-actions"><button class="small" data-open="'+c.id+'">Abrir</button><button class="small secondary" data-duplicate="'+c.id+'">Duplicar</button><button class="small secondary" data-editcourse="'+c.id+'">Editar</button><button class="icon-delete" data-coursedel="'+c.id+'" aria-label="Eliminar curso" title="Eliminar curso">×</button></div></div>').join('')+'</article>'}).join('')+'</section>'}).join('')||'<div class="card empty">Aún no tienes cursos. Crea tu primer curso para comenzar.</div>';
$('homeCourses').innerHTML=html;$('courseList').innerHTML=html;
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openCourse(b.dataset.open));
document.querySelectorAll('[data-duplicate]').forEach(b=>b.onclick=()=>{
 const source=db.courses.find(x=>x.id===b.dataset.duplicate);if(!source)return;
 const choice=prompt('¿Cómo deseas duplicar este curso?\\n1 = Copiar alumnos, evaluaciones y TODAS las notas.\\n2 = Copiar alumnos y evaluaciones, dejando las notas vacías.\\n\\nEscribe 1 o 2:','1');
 if(choice===null)return;if(choice!=='1'&&choice!=='2'){alert('Opción no válida.');return}
 duplicateCourse=source;duplicateMode=choice==='1'?'full':'structure';editCourse=null;
 const f=$('courseForm');f.reset();setupCourseForm(source);f.elements.period.value=source.period;
 $('courseDialogTitle').textContent=duplicateMode==='full'?'Duplicar curso con notas':'Duplicar curso sin notas';dlg('courseDialog');
});
document.querySelectorAll('[data-editcourse]').forEach(b=>b.onclick=()=>{
 const source=db.courses.find(x=>x.id===b.dataset.editcourse);if(!source)return;
 course=source;editCourse=source.id;duplicateCourse=null;const f=$('courseForm');f.reset();setupCourseForm(source);f.elements.period.value=source.period;$('courseDialogTitle').textContent='Editar curso';dlg('courseDialog');
});
document.querySelectorAll('[data-addcourse-grade]').forEach(b=>b.onclick=()=>{editCourse=null;const f=$('courseForm');f.reset();f.elements.period.value='IV';setupCourseForm({grade:b.dataset.addcourseGrade,year:Number(b.dataset.year)});dlg('courseDialog')});
document.querySelectorAll('[data-grade-report]').forEach(b=>b.onclick=()=>{nav('grades');search();$('reportGrade').value=b.dataset.grade;$('reportYear').value=b.dataset.year;refreshStudentOptions();renderGradeWideReport()});
document.querySelectorAll('[data-coursedel]').forEach(b=>b.onclick=()=>{const c=db.courses.find(x=>x.id===b.dataset.coursedel);if(c&&confirm('¿Eliminar '+c.grade+' · '+c.subject+'? Se borrarán sus estudiantes, evaluaciones y notas. Esta acción no se puede deshacer.')){db.courses=db.courses.filter(x=>x.id!==c.id);persist()}});
$('profileSelect').innerHTML=profiles.map(p=>'<option value="'+p.id+'" '+(p.id===active?'selected':'')+'>'+esc(p.name)+'</option>').join('');
}function openCourse(id){course=db.courses.find(c=>c.id===id);nav('grades');renderCourse()}
function renderCourse(){let c=course;if(!c)return;let cols=c.assessments.map(a=>`<th>${esc(a.title)}<br><small>${a.date.slice(8,10)}/${a.date.slice(5,7)}</small><br><button class="eval-edit-btn" data-evaledit="${a.id}" title="Editar nombre, fecha, tipo y puntaje" aria-label="Editar actividad">✎</button> <button class="icon-delete" data-evaldel="${a.id}" title="Eliminar evaluación" aria-label="Eliminar evaluación">×</button></th>`).join('');let rows=c.students.map(s=>`<tr><td><b>${esc(s.name)}</b><br><button class="small secondary" data-stedit="${s.id}">Editar</button> <button class="icon-delete" data-stdel="${s.id}" aria-label="Eliminar alumno" title="Eliminar alumno">×</button></td>${c.assessments.map(a=>{let v=s.grades[a.id]??'';return `<td><div class="gradecell"><input type="number" min="0" max="${a.max}" step="0.5" inputmode="decimal" data-grade="${s.id}" data-assess="${a.id}" value="${typeof v==='number'?v:''}" aria-label="Nota"><span class="literal-grade-wrap">${gradeLabel(v)}</span><select data-status="${s.id}" data-assess="${a.id}"><option value="" ${v===''?'selected':''}>—</option><option value="NP" ${v==='NP'?'selected':''}>NP</option><option value="I" ${v==='I'?'selected':''}>I</option></select></div></td>`}).join('')}<td><b>${averageLabel(avg(c,s))}</b></td></tr>`).join('');let mobileCards=c.students.map(s=>`<article class="student-card"><div class="student-head"><div><div class="student-name">${esc(s.name)}</div><div class="student-meta">${esc(c.grade)} · ${esc(c.subject)} · ${c.period}</div></div><div class="student-average"><span>Promedio</span><strong>${averageLabel(avg(c,s))}</strong></div></div><div class="student-tools"><button class="small secondary" data-stedit="${s.id}">Editar alumno</button><button class="icon-delete" data-stdel="${s.id}" aria-label="Eliminar alumno" title="Eliminar alumno">×</button></div><div class="assessment-list">${c.assessments.map(a=>{let v=s.grades[a.id]??'';return `<div class="assessment-row"><div class="assessment-info"><div class="assessment-label">${esc(a.title)}</div><div class="assessment-date">${a.date.slice(8,10)}/${a.date.slice(5,7)} · ${esc(cats[a.category]||a.category)}</div><div class="assessment-actions"><button class="eval-edit-btn" data-evaledit="${a.id}" title="Editar nombre, fecha, tipo y puntaje" aria-label="Editar actividad">✎</button><button class="icon-delete" data-evaldel="${a.id}" title="Eliminar evaluación" aria-label="Eliminar evaluación">×</button></div></div><div class="assessment-inputs"><input type="number" min="0" max="${a.max}" data-grade="${s.id}" data-assess="${a.id}" value="${typeof v==='number'?v:''}" aria-label="Nota de ${esc(a.title)}"><span class="literal-grade-wrap">${gradeLabel(v)}</span><select data-status="${s.id}" data-assess="${a.id}"><option value="" ${v===''?'selected':''}>—</option><option value="NP" ${v==='NP'?'selected':''}>NP</option><option value="I" ${v==='I'?'selected':''}>I</option></select></div></div>`}).join('')}</div></article>`).join('');$('gradeContent').innerHTML=`<div class="backline"><button class="secondary small" id="backCourses">← Cursos</button><h1 class="section-title">${esc(c.grade)} · ${esc(c.subject)}</h1></div><div class="card"><div class="row"><strong>${c.period} · ${c.year}</strong><span class="pill">${c.students.length} estudiantes</span></div><div class="actions"><button id="addStudent">＋ Estudiante</button><button id="addEval">＋ Evaluación</button><button class="secondary" id="editCourse">Editar curso</button><button class="secondary" id="showConsolidated">☷ Consolidado</button></div></div><div class="notice">Registra notas de 0 a 20. Usa NP para no presentó e I para inasistencia. Los cambios se guardan automáticamente.</div><div class="tablewrap desktop-roster"><table><thead><tr><th>Estudiante</th>${cols}<th>Promedio</th></tr></thead><tbody>${rows}</tbody></table></div><div class="mobile-roster">${mobileCards||'<div class="card empty">Aún no hay estudiantes en este curso.</div>'}</div><div class="card"><strong>Ponderaciones (%)</strong><div class="formgrid">${Object.entries(cats).map(([k,v])=>`<div class="field"><label>${v}</label><input type="number" min="0" max="100" data-weight="${k}" value="${c.weights[k]||0}"></div>`).join('')}</div><div class="formgrid"><div class="field"><label>NP</label><select id="npPolicy"><option value="zero" ${c.npPolicy==='zero'?'selected':''}>Cuenta 0</option><option value="exclude" ${c.npPolicy==='exclude'?'selected':''}>Excluir</option></select></div><div class="field"><label>I</label><select id="iPolicy"><option value="zero" ${c.iPolicy==='zero'?'selected':''}>Cuenta 0</option><option value="exclude" ${c.iPolicy==='exclude'?'selected':''}>Excluir</option></select></div></div><button id="saveWeights" class="secondary">Guardar ponderaciones</button></div>`;
$('showConsolidated').onclick=()=>renderConsolidated(c);$('backCourses').onclick=()=>{course=null;nav('courses')};$('addStudent').onclick=()=>{editStudent=null;$('studentForm').reset();dlg('studentDialog')};$('addEval').onclick=()=>{editEval=null;$('evalForm').reset();$('evalForm').elements.date.value=new Date().toISOString().slice(0,10);dlg('evalDialog')};$('editCourse').onclick=()=>{editCourse=c.id;let f=$('courseForm');f.elements.period.value=c.period;setupCourseForm(c);dlg('courseDialog')};
document.querySelectorAll('[data-grade]').forEach(i=>i.onchange=()=>{let s=c.students.find(x=>x.id===i.dataset.grade),a=c.assessments.find(x=>x.id===i.dataset.assess),v=i.value;if(v==='' )delete s.grades[a.id];else if(Number.isFinite(+v)&&+v>=0&&+v<=a.max)s.grades[a.id]=+v;else{alert('La nota debe estar entre 0 y '+a.max+'.');renderCourse();return}persist();renderCourse()});
document.querySelectorAll('[data-status]').forEach(i=>i.onchange=()=>{let s=c.students.find(x=>x.id===i.dataset.status);if(i.value)s.grades[i.dataset.assess]=i.value;else delete s.grades[i.dataset.assess];persist();renderCourse()});
document.querySelectorAll('[data-stedit]').forEach(b=>b.onclick=()=>{editStudent=b.dataset.stedit;$('studentForm').elements.name.value=c.students.find(s=>s.id===editStudent).name;dlg('studentDialog')});document.querySelectorAll('[data-stdel]').forEach(b=>b.onclick=()=>{if(confirm('¿Eliminar estudiante?')){c.students=c.students.filter(s=>s.id!==b.dataset.stdel);persist();renderCourse()}});
document.querySelectorAll('[data-evaledit]').forEach(b=>b.onclick=()=>{const a=c.assessments.find(x=>x.id===b.dataset.evaledit);if(!a)return;editEval=a.id;const f=$('evalForm');f.reset();f.elements.date.value=a.date;f.elements.category.value=a.category;f.elements.type.value=a.type;f.elements.max.value=a.max;f.elements.title.value=a.title;$('evalDialogTitle').textContent='Editar actividad';dlg('evalDialog')});
document.querySelectorAll('[data-evaldel]').forEach(b=>b.onclick=()=>{const a=c.assessments.find(x=>x.id===b.dataset.evaldel);if(!a)return;if(confirm('¿Eliminar "'+a.title+'" del '+a.date.slice(8,10)+'/'+a.date.slice(5,7)+'? También se borrarán todas las notas de esta evaluación.')){c.students.forEach(st=>{delete st.grades[a.id]});c.assessments=c.assessments.filter(x=>x.id!==a.id);persist();renderCourse()}});
document.querySelectorAll('[data-weight]').forEach(i=>i.onchange=()=>{c.weights[i.dataset.weight]=Math.max(0,Math.min(100,Number(i.value)||0))});$('saveWeights').onclick=()=>{const total=Object.values(c.weights).reduce((n,v)=>n+(Number(v)||0),0);if(total!==100){alert('Las ponderaciones deben sumar exactamente 100%. Actualmente suman '+total+'%.');return}c.npPolicy=$('npPolicy').value;c.iPolicy=$('iPolicy').value;persist();renderCourse()}}
function renderConsolidated(c){
 const report=document.createElement('section');report.id='consolidatedReport';
 const headers=c.assessments.map((ev,i)=>'<th><span>'+esc(ev.title)+'</span><small>'+ev.date.slice(8,10)+'/'+ev.date.slice(5,7)+'</small></th>').join('');
 const rows=c.students.map((st,i)=>'<tr><td class="report-name">'+(i+1)+'. '+esc(st.name)+'</td>'+c.assessments.map(ev=>{const v=st.grades[ev.id]??'';return '<td class="report-grade">'+(v===''?'—':v==='NP'?'NP':v==='I'?'I':esc(v)+' '+literalGrade(v))+'</td>'}).join('')+'<td class="report-average">'+(avg(c,st)?.v.toFixed(2)||'—')+'</td></tr>').join('');
 const mobile=c.students.map((st,i)=>'<article class="report-student"><div class="row"><b>'+(i+1)+'. '+esc(st.name)+'</b><strong>Definitiva: '+(avg(c,st)?.v.toFixed(2)||'—')+'</strong></div><div class="report-grades">'+c.assessments.map((ev,j)=>{const v=st.grades[ev.id]??'';return '<span><small>'+(j+1)+'. '+esc(ev.title)+' · '+ev.date.slice(8,10)+'/'+ev.date.slice(5,7)+'</small><b>'+(v===''?'—':reportScore(v))+'</b></span>'}).join('')+'</div></article>').join('');
 const csv=[['Grado','Año','Bimestre','Asignatura','Estudiante',...c.assessments.map(ev=>ev.title+' ('+ev.date+')'),'Nota definitiva'],...c.students.map(st=>[c.grade,c.year,c.period,c.subject,st.name,...c.assessments.map(ev=>st.grades[ev.id]??''),avg(c,st)?.v.toFixed(2)??''])];
 report.innerHTML='<div class="report-head"><div><h1>Desempeño bimestral</h1><p>'+esc(c.grade)+' · '+esc(c.subject)+' · '+esc(c.period)+' · '+c.year+'</p><p class="smalltext">Registro de todas las actividades y nota definitiva por estudiante.</p></div><div class="report-actions no-print"><button class="secondary" id="exportCourseDetail">Exportar Excel / CSV</button><button class="secondary" id="backFromReport">← Volver</button><button id="printConsolidated">Imprimir / PDF</button></div></div><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Estudiante</th>'+headers+'<th>Definitiva</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="report-mobile">'+mobile+'</div><p class="report-foot">Escala 0–20 · NP: no presentó · I: inasistencia · Las notas vacías están pendientes. La definitiva aplica las ponderaciones configuradas para esta asignatura.</p>';
 const old=document.getElementById('consolidatedReport');if(old)old.remove();$('gradeContent').appendChild(report);
 $('backFromReport').onclick=()=>report.remove();$('printConsolidated').onclick=()=>window.print();
 $('exportCourseDetail').onclick=()=>dl('AulaNotas_desempeno_'+c.grade.replace(/[^a-z0-9]/gi,'_')+'_'+c.subject.replace(/[^a-z0-9]/gi,'_')+'.csv','\ufeff'+csv.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');
 report.scrollIntoView({behavior:'smooth',block:'start'});
}
function search(){let g=$('gradeContent');const grades=[...new Set(db.courses.map(c=>canonicalGrade(c.grade)))].sort((a,b)=>a.localeCompare(b,'es'));const years=[...new Set(db.courses.map(c=>c.year))].sort((a,b)=>b-a);const periods=['Bimestre I','Bimestre II','Bimestre III','Bimestre IV'];g.innerHTML='<h1 class="section-title">Consultar calificaciones</h1><div class="card stack"><strong>Consolidados para tutoría</strong><div class="formgrid"><div class="field"><label>Grado</label><select id="reportGrade">'+grades.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><div class="field"><label>Año</label><select id="reportYear">'+years.map(x=>'<option>'+x+'</option>').join('')+'</select></div><div class="field wide"><label>Bimestre</label><select id="reportPeriod">'+periods.map(x=>'<option>'+x+'</option>').join('')+'</select></div></div><div class="field"><label>Alumno</label><select id="reportStudent"><option value="">Selecciona un alumno</option></select></div><div class="actions"><button id="gradeReportBtn">Resumen para entregar al tutor</button><button class="secondary" id="studentReportBtn">Desempeño bimestral del alumno</button><button class="secondary" id="batchStudentReportsBtn">Descargar reportes del grado (ZIP)</button></div><p class="smalltext">El resumen reúne las notas definitivas de tus asignaturas para entregar al tutor. El desempeño individual muestra cada actividad y la nota definitiva del bimestre.</p></div><div id="crossReport"></div><div class="card stack"><strong>Consulta de notas por curso</strong><div class="field"><label>Filtrar por grado / curso</label><select id="courseFilter"><option value="all">Todos los cursos</option>'+[...new Set(db.courses.map(c=>c.year))].sort((x,y)=>y-x).map(y=>'<optgroup label="Año '+y+'">'+[...new Set(db.courses.filter(c=>c.year===y).map(c=>c.grade))].sort((x,z)=>x.localeCompare(z,'es')).map(g=>'<option disabled>— '+esc(g)+' —</option>'+db.courses.filter(c=>Number(c.year)===Number(y)&&canonicalGrade(c.grade)===canonicalGrade(g)).map(c=>'<option value="'+c.id+'">　'+esc(c.subject)+' · '+esc(c.period)+'</option>').join('')).join('')+'</optgroup>').join('')+'</select></div><div class="field"><label>Buscar estudiante</label><input id="searchBox" placeholder="Nombre del estudiante"></div><div id="searchResults"></div></div>';$('searchBox').oninput=showSearch;$('courseFilter').onchange=showSearch;$('gradeReportBtn').onclick=renderGradeWideReport;$('studentReportBtn').onclick=renderAllCourseStudentReport;$('batchStudentReportsBtn').onclick=exportGradeStudentReports;$('reportGrade').onchange=refreshStudentOptions;$('reportYear').onchange=refreshStudentOptions;$('reportPeriod').onchange=refreshStudentOptions;refreshStudentOptions();showSearch()}
function reportScope(){return {grade:$('reportGrade').value,year:+$('reportYear').value,period:$('reportPeriod').value,courses:db.courses.filter(c=>canonicalGrade(c.grade)===canonicalGrade($('reportGrade').value)&&Number(c.year)===+$('reportYear').value&&c.period===$('reportPeriod').value)}}
function refreshStudentOptions(){const sel=$('reportStudent');if(!sel)return;const names=[...new Set(reportScope().courses.flatMap(c=>c.students.map(s=>s.name.trim())))].sort((a,b)=>a.localeCompare(b,'es'));const prev=sel.value;sel.innerHTML='<option value="">Selecciona un alumno</option>'+names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');if(names.includes(prev))sel.value=prev}
function canonicalGrade(value){return String(value??'').normalize('NFKC').replace(/\s+/g,' ').trim().replace(/(\d+)\s*\.?\s*[oO°º](?=\s|$)/g,'$1.º').replace(/\s+/g,' ')}
function normalizeCourseMetadata(){let changed=false;db.courses.forEach(c=>{const grade=canonicalGrade(c.grade);const year=Number(c.year);if(c.grade!==grade){c.grade=grade;changed=true}if(Number.isFinite(year)&&c.year!==year){c.year=year;changed=true}});return changed}
function deduplicateDuplicateCourses(){
  const keyOf=c=>[canonicalGrade(c.grade),Number(c.year),String(c.period||'').trim().toLocaleLowerCase('es'),String(c.subject||'').trim().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLocaleLowerCase('es'),String(c.section||'').trim().toLocaleLowerCase('es')].join('|');
  const groups=new Map();
  db.courses.forEach(c=>{const k=keyOf(c);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c)});
  let removed=0;
  groups.forEach(list=>{
    if(list.length<2)return;
    list.sort((a,b)=>(b.students?.length||0)-(a.students?.length||0)||(b.assessments?.length||0)-(a.assessments?.length||0));
    const main=list[0];main.students=Array.isArray(main.students)?main.students:[];main.assessments=Array.isArray(main.assessments)?main.assessments:[];
    const assessmentKey=a=>[a.date||'',String(a.title||'').trim().toLocaleLowerCase('es'),String(a.category||'').trim().toLowerCase(),String(a.type||'').trim().toLocaleLowerCase('es'),Number(a.max)||20].join('|');
    const assessments=new Map(main.assessments.map(a=>[assessmentKey(a),a]));
    list.slice(1).forEach(other=>{
      const idMap=new Map();
      (other.assessments||[]).forEach(a=>{
        const k=assessmentKey(a);let target=assessments.get(k);
        if(!target){target={...a,id:a.id||uid()};main.assessments.push(target);assessments.set(k,target)}
        idMap.set(a.id,target.id);
      });
      (other.students||[]).forEach(st=>{
        let target=main.students.find(x=>normStudent(x.name)===normStudent(st.name));
        if(!target){target={...st,id:uid(),grades:{}};main.students.push(target)}
        if(!target.grades||typeof target.grades!=='object')target.grades={};
        Object.entries(st.grades||{}).forEach(([oldId,value])=>{
          const newId=idMap.get(oldId)||oldId;
          if(value!==''&&value!==null&&value!==undefined&&(target.grades[newId]===''||target.grades[newId]===null||target.grades[newId]===undefined))target.grades[newId]=value;
        });
      });
      removed++;
    });
  });
  if(removed)db.courses=db.courses.filter(c=>!groups.get(keyOf(c))||groups.get(keyOf(c))[0]===c);
  return removed;
}
function normStudent(n){return String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('es').replace(/\s+/g,' ')}
function reportScore(v){return v===''||v==null?'—':v==='NP'||v==='I'?v:String(v)+' '+literalGrade(v)}
function reportAverage(c,name){const st=c.students.find(x=>normStudent(x.name)===normStudent(name));return st?avg(c,st):null}
async function printReportInNewTab(){
 const source=$('crossReport')?.querySelector('.cross-report');
 if(!source){alert('Primero genera el consolidado.');return}
 if(!window.html2pdf){alert('No se pudo cargar el generador PDF. Revisa tu conexión y vuelve a intentarlo. También puedes usar Imprimir / PDF.');return}
 const report=source.cloneNode(true);
 report.querySelectorAll('.no-print,button').forEach(x=>x.remove());
 const wrap=document.createElement('div');
 wrap.style.cssText='background:#fff;color:#172b3a;padding:10mm;font:12px Arial,sans-serif;width:277mm;box-sizing:border-box';
 wrap.innerHTML='<style>h2{font-size:18px;margin:0 0 5px}p{font-size:11px;margin:0 0 14px}.report-head{margin-bottom:12px}.report-table-wrap{display:block!important;overflow:visible!important}.report-table{display:table!important;width:100%!important;border-collapse:collapse!important;font-size:9px!important;min-width:0!important}.report-table th,.report-table td{border:1px solid #9aa8b2;padding:5px 4px;text-align:center;white-space:normal}.report-table th:first-child,.report-table td:first-child{text-align:left}.report-mobile{display:none!important}.report-foot{font-size:9px;margin-top:12px}</style>';
 wrap.appendChild(report);
 const filename='AulaNotas_consolidado_'+(report.querySelector('.report-head p')?.textContent||'grado').replace(/[^a-z0-9]+/gi,'_')+'.pdf';
 try{
  statusPdf('Preparando PDF…');
  await window.html2pdf().set({margin:0,filename,image:{type:'jpeg',quality:0.98},html2canvas:{scale:2,useCORS:true,backgroundColor:'#ffffff',scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'landscape'},pagebreak:{mode:['css','legacy']}}).from(wrap).save();
  statusPdf('PDF generado. Revisa tus Descargas.');
 }catch(err){console.error(err);alert('No se pudo generar el PDF. Prueba nuevamente con conexión estable.')}
}
function statusPdf(message){const el=$('cloudSyncStatus');if(el){el.textContent=message;el.className='notice'}}
function renderGradeWideReport(){const {grade,year,period,courses}=reportScope(),host=$('crossReport');if(!courses.length){host.innerHTML='<div class="notice">No hay cursos registrados para este grado, año y bimestre.</div>';return}const subjects=courses.map((c,i)=>({id:c.id,label:courses.filter(x=>x.subject===c.subject).length>1?c.subject+(c.section?' · '+c.section:' · Curso '+(courses.filter(x=>x.subject===c.subject).indexOf(c)+1)):c.subject}));const names=[...new Set(courses.flatMap(c=>c.students.map(s=>s.name.trim())))].sort((a,b)=>a.localeCompare(b,'es'));const rows=names.map((name,i)=>'<tr><td class="report-name">'+(i+1)+'. '+esc(name)+'</td>'+subjects.map(col=>{const c=courses.find(x=>x.id===col.id),a=c&&reportAverage(c,name);return '<td class="report-grade">'+(a!==null&&a!==undefined?esc(a.v.toFixed(2))+' '+literalGrade(a.v):'—')+'</td>'}).join('')+'</tr>').join('');const csv=[['Grado','Año','Bimestre','Alumno',...subjects.map(x=>x.label)],...names.map(name=>[grade,year,period,name,...subjects.map(col=>{const c=courses.find(x=>x.id===col.id),a=c&&reportAverage(c,name);return a!==null&&a!==undefined?a.v.toFixed(2)+' '+literalGrade(a.v):''})])];host.innerHTML='<section id="crossGradeReport" class="cross-report"><div class="report-head"><div><h2>Consolidado general por grado</h2><p>'+esc(grade)+' · '+period+' · '+year+'</p></div><div class="report-actions no-print"><button class="secondary" id="exportGradeCsv">Exportar Excel / CSV</button><button id="printCrossReport">Imprimir / PDF</button></div></div><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Alumno</th>'+subjects.map(x=>'<th>'+esc(x.label)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="report-mobile">'+names.map(name=>'<article class="report-student"><b>'+esc(name)+'</b><div class="report-grades">'+subjects.map(col=>{const c=courses.find(x=>x.id===col.id),a=c&&reportAverage(c,name);return '<span><small>'+esc(col.label)+'</small><b>'+(a!==null&&a!==undefined?esc(a.v.toFixed(2))+' '+literalGrade(a.v):'—')+'</b></span>'}).join('')+'</div></article>').join('')+'</div><p class="report-foot">Promedios por asignatura · AD: 18–20 · A: 14–17 · B: 11–13 · C: 0–10. “—” indica que el alumno no está registrado en ese curso o no tiene promedio calculable.</p></section>';const csvText='\ufeff'+csv.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n');$('exportGradeCsv').onclick=()=>dl('AulaNotas_consolidado_'+grade.replace(/[^a-z0-9]/gi,'_')+'_'+period.replace(/ /g,'_')+'.csv',csvText,'text/csv;charset=utf-8');$('printCrossReport').onclick=printReportInNewTab;host.scrollIntoView({behavior:'smooth',block:'start'})}
function buildIndividualReport(name,grade,year,period,courses){
 const entries=courses.map(c=>{const st=c.students.find(x=>normStudent(x.name)===normStudent(name));if(!st)return null;return {c,st,average:avg(c,st)}}).filter(Boolean);
 const overall=entries.length?entries.reduce((sum,x)=>sum+(x.average?.v??0),0)/entries.length:0;
 const summary=entries.map(x=>'<div class="ir-summary-item"><span>'+esc(x.c.subject)+'</span><b>'+(x.average?esc(x.average.v.toFixed(2))+' '+literalGrade(x.average.v):'—')+'</b></div>').join('');
 const sections=entries.map(({c,st,average})=>{
  const rows=(c.assessments||[]).map(ev=>{const v=st.grades?.[ev.id]??'';return '<tr><td class="ir-date">'+esc((ev.date||'').slice(8,10)+'/'+(ev.date||'').slice(5,7))+'</td><td><b>'+esc(ev.title||ev.type||'Evaluación')+'</b><small>'+esc(cats[ev.category]||ev.category||'')+'</small></td><td class="ir-score '+(v==='NP'?'is-np':v==='I'?'is-i':v!==''&&Number(v)<11?'is-low':'')+'">'+(v===''?'—':esc(reportScore(v)))+'</td></tr>'}).join('');
  return '<section class="ir-subject"><div class="ir-subject-head"><h3>'+esc(c.subject)+'</h3><div class="ir-average"><small>Promedio</small><strong>'+(average?esc(average.v.toFixed(2))+' '+literalGrade(average.v):'—')+'</strong></div></div><table class="ir-table"><thead><tr><th>Fecha</th><th>Actividad / evaluación</th><th>Nota</th></tr></thead><tbody>'+rows+'</tbody></table></section>';
 }).join('');
 return '<section id="crossStudentReport" class="ir-report"><header class="ir-header"><div class="ir-brand">AULANOTAS <span>INFORME ACADÉMICO</span></div><h2>Desempeño individual</h2><p>'+esc(name)+' · '+esc(grade)+' · '+esc(period)+' · '+year+'</p></header><section class="ir-overview"><div><small>PROMEDIO GENERAL DE ASIGNATURAS</small><strong>'+overall.toFixed(2)+'</strong></div><div class="ir-summary">'+summary+'</div></section>'+sections+'<footer class="ir-footer">Escala de calificación: AD (18–20) · A (14–17) · B (11–13) · C (0–10). NP: no presentó · I: inasistencia · —: sin calificación registrada.</footer></section>';
}
function individualPdfElement(){
 const source=$('crossReport')?.querySelector('#crossStudentReport');if(!source)return null;
 const wrap=document.createElement('div');wrap.className='ir-pdf-wrap';
 wrap.style.cssText='position:fixed;left:0;top:0;width:190mm;min-height:20mm;padding:0;margin:0;background:#fff;color:#18232c;font:11px Arial,sans-serif;z-index:2147483647;display:block;visibility:visible;opacity:1;pointer-events:none';
 const style=document.createElement('style');
 style.textContent='*{box-sizing:border-box}.ir-report{width:100%;background:#fff;color:#18232c;border:0;border-radius:0;padding:0;margin:0}.ir-header{border-bottom:2px solid #245875;padding-bottom:8px;margin-bottom:10px}.ir-brand{font-size:18px;font-weight:800;color:#245875}.ir-brand span{font-size:9px;letter-spacing:1px;color:#536575;margin-left:8px}.ir-header h2{font-size:17px;margin:8px 0 3px}.ir-header p{font-size:10px;color:#536575;margin:0}.ir-overview{display:flex;gap:12px;align-items:stretch;background:#f1f5f7;border:1px solid #d6e0e6;border-radius:6px;padding:9px;margin-bottom:12px}.ir-overview>div:first-child{width:34%;border-right:1px solid #cbd5dc;padding-right:10px}.ir-overview small,.ir-average small{display:block;font-size:8px;color:#5b6872}.ir-overview>div:first-child strong{font-size:23px;color:#245875}.ir-summary{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.ir-summary-item{display:flex;justify-content:space-between;gap:5px;font-size:9px}.ir-subject{margin:0 0 10px;break-inside:avoid;page-break-inside:avoid}.ir-subject-head{display:flex;align-items:center;justify-content:space-between;background:#eaf0f4;padding:5px 8px;border-left:3px solid #245875}.ir-subject-head h3{font-size:12px;margin:0}.ir-average{text-align:right}.ir-average strong{font-size:12px;color:#245875}.ir-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9.5px}.ir-table th{background:#f7f8f9;color:#52616b;font-size:8px;text-transform:uppercase;text-align:left}.ir-table th,.ir-table td{border-bottom:1px solid #dce2e6;padding:4px 7px;vertical-align:middle}.ir-table th:first-child,.ir-date{width:17%}.ir-table th:last-child,.ir-score{width:19%;text-align:center}.ir-table td:nth-child(2){width:64%}.ir-table td small{display:block;color:#66737c;font-size:8px;margin-top:1px}.ir-score{font-size:10px;font-weight:700}.ir-score.is-low{color:#b42318}.ir-score.is-np{color:#a15c00}.ir-score.is-i{color:#526a83}.ir-footer{border-top:1px solid #ccd5db;margin-top:8px;padding-top:6px;font-size:8px;color:#5d6871}.ir-subject{page-break-inside:avoid;break-inside:avoid}';
 wrap.appendChild(style);
 const report=source.cloneNode(true);report.querySelectorAll('.no-print,button').forEach(x=>x.remove());wrap.appendChild(report);
 return wrap;
}
async function exportIndividualPdf(share){
 const source=$('crossReport')?.querySelector('#crossStudentReport');
 if(!source){alert('Primero genera el informe individual.');return}
 const title=source.querySelector('.ir-header p')?.textContent||'AulaNotas';
 const filename='AulaNotas_Desempeno_'+title.replace(/[^a-z0-9]+/gi,'_')+'.pdf';
 /* Usar el motor de impresión del navegador evita el canvas vacío de html2pdf en Android. */
 const report=source.cloneNode(true);
 report.querySelectorAll('.no-print,button').forEach(x=>x.remove());
 const win=window.open('','_blank');
 if(!win){alert('El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para AulaNotas y vuelve a intentarlo.');return}
 const css=`
 @page{size:A4 portrait;margin:10mm}
 *{box-sizing:border-box}
 html,body{margin:0;padding:0;background:#fff;color:#18232c;font-family:Arial,sans-serif}
 body{font-size:11px}
 .ir-report{width:100%;max-width:100%;background:#fff;color:#18232c;border:0;border-radius:0;padding:0;margin:0}
 .ir-header{border-bottom:2px solid #245875;padding-bottom:8px;margin-bottom:10px}
 .ir-brand{font-size:18px;font-weight:800;color:#245875}
 .ir-brand span{font-size:9px;letter-spacing:1px;color:#536575;margin-left:8px}
 .ir-header h2{font-size:17px;margin:8px 0 3px}
 .ir-header p{font-size:10px;color:#536575;margin:0}
 .ir-overview{display:flex;gap:12px;align-items:stretch;background:#f1f5f7;border:1px solid #d6e0e6;border-radius:6px;padding:9px;margin-bottom:12px}
 .ir-overview>div:first-child{width:34%;border-right:1px solid #cbd5dc;padding-right:10px}
 .ir-overview small,.ir-average small{display:block;font-size:8px;color:#5b6872}
 .ir-overview>div:first-child strong{font-size:23px;color:#245875}
 .ir-summary{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}
 .ir-summary-item{display:flex;justify-content:space-between;gap:5px;font-size:9px}
 .ir-subject{margin:0 0 10px;break-inside:avoid;page-break-inside:avoid}
 .ir-subject-head{display:flex;align-items:center;justify-content:space-between;background:#eaf0f4;padding:5px 8px;border-left:3px solid #245875}
 .ir-subject-head h3{font-size:12px;margin:0}
 .ir-average{text-align:right}
 .ir-average strong{font-size:12px;color:#245875}
 .ir-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9.5px}
 .ir-table th{background:#f7f8f9;color:#52616b;font-size:8px;text-transform:uppercase;text-align:left}
 .ir-table th,.ir-table td{border-bottom:1px solid #dce2e6;padding:4px 7px;vertical-align:middle}
 .ir-table th:first-child,.ir-date{width:17%}
 .ir-table th:last-child,.ir-score{width:19%;text-align:center}
 .ir-table td:nth-child(2){width:64%}
 .ir-table td small{display:block;color:#66737c;font-size:8px;margin-top:1px}
 .ir-score{font-size:10px;font-weight:700}
 .ir-score.is-low{color:#b42318}.ir-score.is-np{color:#a15c00}.ir-score.is-i{color:#526a83}
 .ir-footer{border-top:1px solid #ccd5db;margin-top:8px;padding-top:6px;font-size:8px;color:#5d6871}
 .ir-subject{break-inside:avoid;page-break-inside:avoid}
 `;
 try{
  win.document.open();
  win.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+filename+'</title><style>'+css+'</style></head><body>'+report.outerHTML+'</body></html>');
  win.document.close();
  const doPrint=()=>{win.focus();setTimeout(()=>win.print(),350)};
  if(win.document.readyState==='complete')doPrint();else win.onload=doPrint;
  if(share)alert('Se abrirá la vista de impresión del navegador. Elige «Guardar como PDF» y luego podrás compartir el archivo.');
 }catch(err){try{win.close()}catch(_){}console.error(err);alert('No se pudo abrir la vista de impresión: '+(err?.message||'error desconocido'))}
}

async function exportGradeStudentReports(){
 const {grade,year,period,courses}=reportScope();
 if(!courses.length){alert('No hay cursos registrados para este grado y bimestre.');return}
 if(!window.JSZip||!window.html2pdf){alert('No se pudieron cargar los componentes de exportación. Comprueba tu conexión.');return}
 const names=[...new Set(courses.flatMap(c=>c.students.map(s=>String(s.name||'').trim())).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 if(!names.length){alert('No hay estudiantes registrados en este grado y periodo.');return}
 if(!confirm('Se generarán '+names.length+' reportes individuales de '+grade+' · '+period+' · '+year+'. El ZIP incluirá una carpeta del grado y un PDF por estudiante. ¿Continuar?'))return;
 const zip=new JSZip(),folderName=String(grade).replace(/[\\/:*?"<>|]/g,'-').trim()||'Grado',folder=zip.folder(folderName);
 const stage=document.createElement('div');stage.style.cssText='position:fixed;left:-10000px;top:0;width:190mm;background:#fff;color:#18232c;display:block;visibility:visible;z-index:-1';document.body.appendChild(stage);
 const css='*{box-sizing:border-box}.ir-report{width:100%;background:#fff;color:#18232c;padding:0;margin:0}.ir-header{border-bottom:2px solid #245875;padding-bottom:8px;margin-bottom:10px}.ir-brand{font-size:18px;font-weight:800;color:#245875}.ir-brand span{font-size:9px;letter-spacing:1px;color:#536575;margin-left:8px}.ir-header h2{font-size:17px;margin:8px 0 3px}.ir-header p{font-size:10px;color:#536575;margin:0}.ir-overview{display:flex;gap:12px;align-items:stretch;background:#f1f5f7;border:1px solid #d6e0e6;padding:9px;margin-bottom:12px}.ir-overview>div:first-child{width:34%;border-right:1px solid #cbd5dc;padding-right:10px}.ir-overview small,.ir-average small{display:block;font-size:8px;color:#5b6872}.ir-overview>div:first-child strong{font-size:23px;color:#245875}.ir-summary{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.ir-summary-item{display:flex;justify-content:space-between;gap:5px;font-size:9px}.ir-subject{margin:0 0 10px;break-inside:avoid;page-break-inside:avoid}.ir-subject-head{display:flex;align-items:center;justify-content:space-between;background:#eaf0f4;padding:5px 8px;border-left:3px solid #245875}.ir-subject-head h3{font-size:12px;margin:0}.ir-average{text-align:right}.ir-average strong{font-size:12px;color:#245875}.ir-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9.5px}.ir-table th{background:#f7f8f9;color:#52616b;font-size:8px;text-transform:uppercase;text-align:left}.ir-table th,.ir-table td{border-bottom:1px solid #dce2e6;padding:4px 7px;vertical-align:middle}.ir-table th:first-child,.ir-date{width:17%}.ir-table th:last-child,.ir-score{width:19%;text-align:center}.ir-table td:nth-child(2){width:64%}.ir-table td small{display:block;color:#66737c;font-size:8px;margin-top:1px}.ir-score{font-size:10px;font-weight:700}.ir-score.is-low{color:#b42318}.ir-score.is-np{color:#a15c00}.ir-score.is-i{color:#526a83}.ir-footer{border-top:1px solid #ccd5db;margin-top:8px;padding-top:6px;font-size:8px;color:#5d6871}';
 try{
  for(let i=0;i<names.length;i++){
   const name=names[i];stage.innerHTML='<style>'+css+'</style>'+buildIndividualReport(name,grade,year,period,courses);
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const node=stage.querySelector('#crossStudentReport');
   const blob=await window.html2pdf().set({margin:[9,10,10,10],image:{type:'jpeg',quality:.97},html2canvas:{scale:1.6,useCORS:true,backgroundColor:'#fff',scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy'],avoid:['.ir-subject']}}).from(node).outputPdf('blob');
   if(!(blob instanceof Blob)||blob.size<2500)throw new Error('El PDF de '+name+' quedó vacío o incompleto.');
   folder.file('Desempeno_'+name.replace(/[\\/:*?"<>|]/g,'-').replace(/\s+/g,' ').trim()+'.pdf',blob);
   statusPdf('Generando reportes '+(i+1)+' de '+names.length+' · '+name);
  }
  stage.remove();statusPdf('Comprimiendo '+names.length+' reportes…');
  const content=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
  const url=URL.createObjectURL(content),link=document.createElement('a');link.href=url;link.download='AulaNotas_'+folderName.replace(/\s+/g,'_')+'_Reportes_'+year+'_'+period.replace(/\s+/g,'_')+'.zip';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);
  statusPdf('ZIP generado: '+names.length+' reportes individuales.');
 }catch(err){stage.remove();console.error(err);alert('No se completó la descarga masiva. '+(err?.message||'Error desconocido'));statusPdf('La generación masiva no se completó.')}
}
function renderAllCourseStudentReport(){
 const {grade,year,period,courses}=reportScope(),host=$('crossReport'),name=$('reportStudent')?.value;
 if(!courses.length){host.innerHTML='<div class="notice">No hay cursos registrados para este grado, año y bimestre.</div>';return}
 if(!name){host.innerHTML='<div class="notice">Selecciona un alumno para consultar sus asignaturas.</div>';return}
 host.innerHTML=buildIndividualReport(name,grade,year,period,courses).replace('<header class="ir-header">','<header class="ir-header">').replace('</header>','</header><div class="report-actions no-print"><button id="downloadIndividualPdf">Descargar PDF</button><button class="secondary" id="shareIndividualPdf">Compartir PDF</button></div>');
 $('downloadIndividualPdf').onclick=()=>exportIndividualPdf(false);$('shareIndividualPdf').onclick=()=>exportIndividualPdf(true);
 host.scrollIntoView({behavior:'smooth',block:'start'});
}
function showSearch(){let q=$('searchBox').value.toLowerCase(),filter=$('courseFilter').value,groups=[];db.courses.filter(c=>filter==='all'||c.id===filter).forEach(c=>{let students=c.students.filter(s=>(s.name+' '+c.grade+' '+c.subject).toLowerCase().includes(q));if(students.length)groups.push({c,students})});$('searchResults').innerHTML=groups.map(({c,students})=>'<section class="result-group"><h2>'+esc(c.grade)+' · '+esc(c.subject)+'</h2>'+students.map(s=>'<article class="card result-student"><div class="student-head"><div><div class="student-name">'+esc(s.name)+'</div><div class="student-meta">'+esc(c.period)+' · '+c.year+'</div></div><div class="student-average"><span>Promedio</span><strong>'+ (avg(c,s)?.v.toFixed(2)||'—')+'</strong></div></div><div class="history-list">'+c.assessments.map(a=>{let v=s.grades[a.id]??'';return '<div class="history-row"><div><b>'+esc(a.title)+'</b><small>'+a.date.slice(8,10)+'/'+a.date.slice(5,7)+' · '+esc(cats[a.category]||a.category)+'</small><button class="small secondary" data-consult-eval="'+c.id+'" data-evalid="'+a.id+'">Editar actividad</button></div><strong class="'+(v==='NP'?'grade-np':v==='I'?'grade-i':'')+'">'+(v===''?'—':esc(v))+'</strong></div>'}).join('')+'</div><div class="actions"><button class="small" data-view="'+c.id+'">Editar notas del curso</button><button class="small secondary" data-consult-course="'+c.id+'">Editar curso</button></div></article>').join('')+'</section>').join('')||'<div class="empty">No hay resultados para ese filtro.</div>';document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>openCourse(b.dataset.view));document.querySelectorAll('[data-consult-eval]').forEach(b=>b.onclick=()=>{const c=db.courses.find(x=>x.id===b.dataset.consultEval),a=c?.assessments.find(x=>x.id===b.dataset.evalid);if(!c||!a)return;course=c;editEval=a.id;nav('grades');renderCourse();const f=$('evalForm');f.elements.date.value=a.date;f.elements.category.value=a.category;f.elements.type.value=a.type;f.elements.max.value=a.max;f.elements.title.value=a.title;dlg('evalDialog')});document.querySelectorAll('[data-consult-course]').forEach(b=>b.onclick=()=>{const c=db.courses.find(x=>x.id===b.dataset.consultCourse);if(!c)return;course=c;editCourse=c.id;duplicateCourse=null;const f=$('courseForm');f.reset();setupCourseForm(c);f.elements.period.value=c.period;$('courseDialogTitle').textContent='Editar curso';dlg('courseDialog')})}
function dl(name,txt,type){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([txt],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('newCourseBtn').onclick=$('homeNewCourse').onclick=()=>{editCourse=null;$('courseForm').reset();setupCourseForm(null);dlg('courseDialog')};$('homeFind').onclick=()=>nav('grades');
$('courseForm').onsubmit=e=>{e.preventDefault();let f=e.target.elements,grade=canonicalGrade(courseFormValue(f,'grade')),section=courseFormValue(f,'section'),subject=courseFormValue(f,'subject'),year=+f.year.value;if(!grade||!subject){alert('Selecciona o escribe un grado y una asignatura.');return}if(db.courses.some(c=>c.id!==editCourse&&Number(c.year)===year&&canonicalGrade(c.grade)===grade&&String(c.section||'').trim().toLowerCase()===section.toLowerCase()&&String(c.subject||'').trim().toLowerCase()===subject.toLowerCase()&&c.period===f.period.value)){alert('Ese curso ya existe para el grado, sección, año y bimestre seleccionados. Puedes abrirlo desde Mis cursos.');return}if(duplicateCourse){
 const source=duplicateCourse,copy=JSON.parse(JSON.stringify(source)),idMap=new Map();
 copy.id=uid();copy.grade=grade;copy.section=section;copy.subject=subject;copy.period=f.period.value;copy.year=year;
 copy.assessments=(copy.assessments||[]).map(a=>{const oldId=a.id,newId=uid();idMap.set(oldId,newId);return {...a,id:newId}});
 copy.students=(copy.students||[]).map(st=>{const grades={};if(duplicateMode==='full')Object.entries(st.grades||{}).forEach(([oldId,value])=>{const newId=idMap.get(oldId);if(newId!==undefined)grades[newId]=value});return {...JSON.parse(JSON.stringify(st)),id:uid(),grades}});
 if(duplicateMode==='structure')copy.students.forEach(st=>st.grades={});
 pendingDuplicate=copy;
 $('duplicateAssessmentFields').innerHTML=copy.assessments.map((a,i)=>'<div class="card stack"><strong>Actividad '+(i+1)+'</strong><div class="field"><label>Nombre / contenido</label><input name="title'+i+'" value="'+esc(a.title||'')+'" required></div><div class="field"><label>Fecha</label><input name="date'+i+'" type="date" value="'+esc(a.date||'')+'" required></div></div>').join('')||'<p>Este curso no tiene actividades configuradas.</p>';
 $('duplicateCourseSummary').textContent=grade+' · '+subject+' · '+f.period.value+' · '+year;
 duplicateCourse=null;close('courseDialog');dlg('duplicateAssessmentsDialog');return;
 }else if(editCourse){let c=db.courses.find(x=>x.id===editCourse);Object.assign(c,{grade,section,subject,period:f.period.value,year});editCourse=null}else db.courses.push({id:uid(),grade,section,subject,period:f.period.value,year,students:[],assessments:[],weights:weights(subject),npPolicy:'zero',iPolicy:'exclude'});close('courseDialog');persist();nav('courses')};
$('duplicateAssessmentsForm').onsubmit=e=>{e.preventDefault();if(!pendingDuplicate)return;pendingDuplicate.assessments.forEach((a,i)=>{const title=e.target.elements['title'+i],date=e.target.elements['date'+i];if(title)a.title=title.value.trim();if(date)a.date=date.value});db.courses.push(pendingDuplicate);pendingDuplicate=null;duplicateMode='full';close('duplicateAssessmentsDialog');persist();nav('courses')};
$('studentForm').onsubmit=e=>{e.preventDefault();let name=e.target.elements.name.value.trim();if(course.students.some(s=>s.id!==editStudent&&normStudent(s.name)===normStudent(name))){alert('Ya existe un alumno con ese nombre en este curso.');return}if(editStudent){course.students.find(s=>s.id===editStudent).name=name}else course.students.push({id:uid(),name,grades:{}});close('studentDialog');persist();renderCourse()};
$('evalForm').onsubmit=e=>{e.preventDefault();let f=e.target.elements,a={id:editEval||uid(),date:f.date.value,title:f.title.value,type:f.type.value,category:f.category.value,max:+f.max.value||20};if(editEval){const existing=course.assessments.find(x=>x.id===editEval);if(existing)Object.assign(existing,a)}else course.assessments.push(a);editEval=null;close('evalDialog');persist();renderCourse()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));
$('exportJson').onclick=()=>dl('AulaNotas_respaldo.json',JSON.stringify({app:'AulaNotas',version:2,data:db},null,2),'application/json');$('exportCsv').onclick=()=>{let rows=[['Curso','Estudiante','Evaluación','Fecha','Nota']];db.courses.forEach(c=>c.students.forEach(s=>c.assessments.forEach(a=>rows.push([c.grade+' '+c.subject,s.name,a.title,a.date,s.grades[a.id]??'']))));dl('AulaNotas_calificaciones.csv','\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8')};
$('importJson').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text()),candidate=o.data||o;if(!Array.isArray(candidate.courses)||candidate.courses.some(c=>!c||!Array.isArray(c.students)||!Array.isArray(c.assessments)||c.students.some(st=>!st||typeof st.name!=='string')))throw Error('Respaldo inválido o incompleto. No se modificaron tus datos.');candidate.courses.forEach(c=>{c.students.forEach(st=>{if(!st.grades||typeof st.grades!=='object'||Array.isArray(st.grades))st.grades={}});if(!c.weights||typeof c.weights!=='object')c.weights=weights(c.subject||'');if(!c.npPolicy)c.npPolicy='zero';if(!c.iPolicy)c.iPolicy='exclude'});if(!confirm('Importar este respaldo reemplazará todos los cursos y notas del perfil activo. ¿Deseas continuar?'))return;candidate._seeded=true;db=candidate;persist();nav('home');alert('Respaldo importado correctamente.')}catch(err){alert(err.message)}finally{e.target.value=''}};
$('clearAll').onclick=()=>{if(confirm('¿Borrar todos los datos de este perfil?')){db={courses:[],_seeded:true};persist();nav('home')}};
$('newProfile').onclick=()=>{let n=prompt('Nombre del docente');if(n){profiles.push({id:uid(),name:n,pin:'',data:{courses:[],_seeded:true}});active=profiles.at(-1).id;db={courses:[],_seeded:true};persist()}};
$('profileSelect').onchange=e=>{let p=profiles.find(x=>x.id===e.target.value);if(p.pin){let v=prompt('PIN del perfil');if(v!==p.pin){alert('PIN incorrecto');render();return}}active=p.id;db=p.data;course=null;render();nav('home')};
$('renameProfile').onclick=()=>{let p=profiles.find(x=>x.id===active),n=prompt('Nombre del perfil',p.name);if(n){p.name=n;persist()}};
$('setPin').onclick=()=>{let p=profiles.find(x=>x.id===active),v=prompt('PIN de 4 a 8 dígitos (vacío para quitar)');if(v!==null){if(v&&!/^\d{4,8}$/.test(v))return alert('PIN inválido');p.pin=v;persist()}};
$('removePin').onclick=()=>{let p=profiles.find(x=>x.id===active);p.pin='';persist()};
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{course=null;nav(b.dataset.screen)});
let activeProfile=profiles.find(p=>p.id===active);if(!activeProfile){activeProfile=profiles[0];active=activeProfile.id}db=activeProfile?.data||{courses:[]};if(!Array.isArray(db.courses))db.courses=[];normalizeCourseMetadata();seed();migrateComputacion();migrateSecondaryComputacion();reconcileComputacion();reconcileHolidayDec8();registerBimontlyComputacion();normalizeCourseMetadata();deduplicateDuplicateCourses();persist();render();applyTheme();$('themeToggle').onclick=()=>{localStorage.setItem(THEME,document.documentElement.dataset.theme==='dark'?'light':'dark');applyTheme()};
window.AulaNotasApp={getData:()=>db,setData:data=>{db=data;normalizeCourseMetadata();deduplicateDuplicateCourses();let p=profiles.find(x=>x.id===active);if(p)p.data=db;localStorage.setItem(KEY,JSON.stringify(profiles));render()},getActiveProfile:()=>active};
})();