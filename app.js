(()=>{'use strict';
const $=id=>document.getElementById(id),KEY='aulanotas_profiles_v2',ACTIVE='aulanotas_active_profile_v2';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let profiles=JSON.parse(localStorage.getItem(KEY)||'null')||[{id:uid(),name:'Mi perfil docente',pin:'',data:{courses:[]}}],active=localStorage.getItem(ACTIVE)||profiles[0].id,db,course=null,editStudent=null,editEval=null,editCourse=null;
const cats={class:'Actividades de aula',monthly:'Examen mensual',bimonthly:'Examen bimestral',notebook:'Cuaderno',behavior:'Comportamiento',project:'Trabajos y proyectos',practice:'Práctica',responsibility:'Hábitos y responsabilidad',other:'Otros'};
const weights=s=>s.toLowerCase().includes('arte')?{project:65,practice:20,notebook:10,behavior:5}:s.toLowerCase().includes('educación física')?{practice:60,class:25,responsibility:10,behavior:5}:{class:50,monthly:15,bimonthly:25,notebook:5,behavior:5};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const literalGrade=v=>{if(v===''||v==null||v==='NP'||v==='I'||!Number.isFinite(Number(v)))return '';const n=Number(v);return n>=18?'AD':n>=14?'A':n>=11?'B':'C'};
const gradeLabel=v=>{const l=literalGrade(v);return l?'<span class="literal-grade '+(Number(v)<11?'grade-fail':'')+'">'+l+'</span>':''};
const averageLabel=a=>a?'<span class="average-result '+(a.v<11?'grade-fail':'')+'">'+a.v.toFixed(2)+' '+literalGrade(a.v)+'</span>':'—';

const THEME='aulanotas_theme';function applyTheme(){document.documentElement.dataset.theme=localStorage.getItem(THEME)||'light';let b=$('themeToggle');if(b)b.textContent=document.documentElement.dataset.theme==='dark'?'Usar tema claro':'Usar tema oscuro'}
function persist(){let p=profiles.find(x=>x.id===active);p.data=db;localStorage.setItem(KEY,JSON.stringify(profiles));localStorage.setItem(ACTIVE,active);render()}
function seed(){if(db.courses.length)return;const mk=(grade,assess,students)=>{let c={id:uid(),grade,section:'',subject:'Inglés',period:'Bimestre IV',year:2026,weights:weights('Inglés'),npPolicy:'zero',iPolicy:'exclude',assessments:[],students:[]};let ids={};assess.forEach(([k,d,m,title,cat='class'])=>{let a={id:uid(),date:'2026-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'),title,type:cat==='monthly'?'Examen mensual':'Actividad',category:cat,max:20};c.assessments.push(a);ids[k]=a.id});students.forEach(([name,g])=>{let grades={};Object.entries(g).forEach(([k,v])=>grades[ids[k]]=v);c.students.push({id:uid(),name,grades})});db.courses.push(c)};
mk('5.º Primaria',[['d21',21,10,'Actividad'],['d28',28,10,'Actividad'],['d03',3,11,'Actividad'],['d11',11,11,'Actividad'],['em',17,11,'Examen mensual','monthly'],['d18',18,11,'Actividad'],['task',18,11,'Tarea adicional'],['d25',25,11,'Actividad'],['a1',2,12,'Actividad 1'],['a2',2,12,'Actividad 2']],[['Thiago',{d28:17,d18:7,d25:5,a1:9,a2:11}],['Liam',{d28:19,d11:15,em:9,d18:7}],['Elías',{d28:9,d03:'I',d11:15,em:16,d18:11,task:14,d25:11,a1:10}],['Joshua',{d28:20,d03:'I',d11:20,em:11,d18:11,d25:13,a1:11,a2:11}],['Williams',{d28:17,d03:'I',d11:8,d18:7,d25:10,a1:9,a2:11}],['Caela',{d28:7,d03:'I',d11:7,em:8,d18:8,d25:8,a1:8,a2:9}]]);
mk('6.º Primaria',[['d21',21,10,'Actividad'],['d28',28,10,'Actividad'],['d03',3,11,'Actividad'],['d11',11,11,'Actividad'],['em',17,11,'Examen mensual','monthly'],['d18',18,11,'Will / Going to'],['d25',25,11,'Will / Going to'],['a1',2,12,'Dictado'],['a2',2,12,'Práctica']],[['Eyal',{d28:15,d11:14,em:'NP',d18:14,d25:11,a1:15,a2:16}],['Mónica',{d28:20,d03:'I',d11:7,em:'NP',d18:'I',d25:10,a1:10,a2:18}],['Kaori',{d28:9,d03:'I',d11:8,em:'NP',d18:5,d25:7,a1:6,a2:6}],['Joaquín',{d28:16,d11:14,em:'NP',d18:12,d25:15,a1:12,a2:13}]]);
mk('3.º Secundaria',[['d19',19,10,'Actividad'],['d26',26,10,'Actividad'],['ex',13,11,'Examen mensual','monthly'],['d16',16,11,'Actividad'],['d23',23,11,'Actividad'],['d30',30,11,'Actividad'],['a1',7,12,'Actividad 1'],['a2',7,12,'Actividad 2']],[['Kelsy',{d19:12,d26:17,ex:'NP',d16:'NP',d23:7,d30:'NP',a1:'NP'}],['Copi',{d19:7,d26:6,ex:'NP',d23:5,d30:7,a1:8,a2:7}],['Sol',{d19:19,d26:17,ex:15,d23:18,d30:17,a1:19,a2:13}],['Thiago',{d19:15,d26:15,ex:9,d16:'NP',d23:5,d30:11,a1:11,a2:5}],['Isabel',{d19:19,d26:18,ex:9,d23:18,d30:'NP',a1:14,a2:16}],['José Orlando',{d19:'NP',d26:5,ex:'NP',d23:14,d30:12,a1:12,a2:13}],['Neymar',{d19:19,d26:18,ex:'NP',d23:17,d30:'NP',a1:11,a2:12}],['Sebastián',{d19:'NP',d26:17,ex:'NP',d16:'NP',d23:17,d30:10,a1:10,a2:10}],['Berenice',{d19:18,d26:7,ex:9,d23:8,d30:10,a1:8,a2:8}]]);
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
      st.grades[exam.id]=score;
    });
  });
}
function avg(c,s){let sums={},n={};c.assessments.forEach(a=>{let v=s.grades[a.id];if(v==='NP')v=c.npPolicy==='zero'?0:null;if(v==='I')v=c.iPolicy==='zero'?0:null;if(v!==''&&v!=null&&Number.isFinite(Number(v))){sums[a.category]=(sums[a.category]||0)+Number(v)/a.max*20;n[a.category]=(n[a.category]||0)+1}});let total=0,w=0;Object.keys(n).forEach(k=>{let z=Number(c.weights[k]||0);total+=sums[k]/n[k]*z;w+=z});return w?{v:total/w,w}:null}
function nav(id){document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.screen===id));if(id==='grades')search()}
function dlg(id){$(id).showModal()}function close(id){$(id).close()}
function render(){let count=db.courses.reduce((n,c)=>n+c.students.length,0);$('statCourses').textContent=db.courses.length;$('statStudents').textContent=count;$('profileBadge').textContent=profiles.find(p=>p.id===active)?.name||'Docente';let html=db.courses.map(c=>`<div class="card"><div class="row"><div><div class="course-title">${esc(c.grade)} — ${esc(c.subject)}</div><div class="smalltext">${c.period} · ${c.year} · ${c.students.length} estudiantes · ${c.assessments.length} evaluaciones</div></div><button class="small" data-open="${c.id}">Abrir</button></div></div>`).join('')||'<div class="card empty">Aún no tienes cursos.</div>';$('courseList').innerHTML=$('homeCourses').innerHTML=html;document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openCourse(b.dataset.open));$('profileSelect').innerHTML=profiles.map(p=>`<option value="${p.id}" ${p.id===active?'selected':''}>${esc(p.name)}</option>`).join('')}
function openCourse(id){course=db.courses.find(c=>c.id===id);nav('grades');renderCourse()}
function renderCourse(){let c=course;if(!c)return;let cols=c.assessments.map(a=>`<th>${esc(a.title)}<br><small>${a.date.slice(8,10)}/${a.date.slice(5,7)}</small><br><button class="small secondary" data-evaledit="${a.id}">Editar</button> <button class="small danger" data-evaldel="${a.id}" title="Eliminar evaluación">Eliminar</button></th>`).join('');let rows=c.students.map(s=>`<tr><td><b>${esc(s.name)}</b><br><button class="small secondary" data-stedit="${s.id}">Editar</button> <button class="small danger" data-stdel="${s.id}">×</button></td>${c.assessments.map(a=>{let v=s.grades[a.id]??'';return `<td><div class="gradecell"><input type="number" min="0" max="${a.max}" data-grade="${s.id}" data-assess="${a.id}" value="${typeof v==='number'?v:''}" aria-label="Nota"><span class="literal-grade-wrap">${gradeLabel(v)}</span><select data-status="${s.id}" data-assess="${a.id}"><option value="" ${v===''?'selected':''}>—</option><option value="NP" ${v==='NP'?'selected':''}>NP</option><option value="I" ${v==='I'?'selected':''}>I</option></select></div></td>`}).join('')}<td><b>${averageLabel(avg(c,s))}</b></td></tr>`).join('');let mobileCards=c.students.map(s=>`<article class="student-card"><div class="student-head"><div><div class="student-name">${esc(s.name)}</div><div class="student-meta">${esc(c.grade)} · ${esc(c.subject)} · ${c.period}</div></div><div class="student-average"><span>Promedio</span><strong>${averageLabel(avg(c,s))}</strong></div></div><div class="student-tools"><button class="small secondary" data-stedit="${s.id}">Editar alumno</button><button class="small danger" data-stdel="${s.id}">Eliminar</button></div><div class="assessment-list">${c.assessments.map(a=>{let v=s.grades[a.id]??'';return `<div class="assessment-row"><div class="assessment-info"><div class="assessment-label">${esc(a.title)}</div><div class="assessment-date">${a.date.slice(8,10)}/${a.date.slice(5,7)} · ${esc(cats[a.category]||a.category)}</div><button class="small danger" data-evaldel="${a.id}">Eliminar</button></div><div class="assessment-inputs"><input type="number" min="0" max="${a.max}" data-grade="${s.id}" data-assess="${a.id}" value="${typeof v==='number'?v:''}" aria-label="Nota de ${esc(a.title)}"><span class="literal-grade-wrap">${gradeLabel(v)}</span><select data-status="${s.id}" data-assess="${a.id}"><option value="" ${v===''?'selected':''}>—</option><option value="NP" ${v==='NP'?'selected':''}>NP</option><option value="I" ${v==='I'?'selected':''}>I</option></select></div></div>`}).join('')}</div></article>`).join('');$('gradeContent').innerHTML=`<div class="backline"><button class="secondary small" id="backCourses">← Cursos</button><h1 class="section-title">${esc(c.grade)} · ${esc(c.subject)}</h1></div><div class="card"><div class="row"><strong>${c.period} · ${c.year}</strong><span class="pill">${c.students.length} estudiantes</span></div><div class="actions"><button id="addStudent">＋ Estudiante</button><button id="addEval">＋ Evaluación</button><button class="secondary" id="editCourse">Editar curso</button><button class="secondary" id="showConsolidated">☷ Consolidado</button></div></div><div class="notice">Registra notas de 0 a 20. Usa NP para no presentó e I para inasistencia. Los cambios se guardan automáticamente.</div><div class="tablewrap desktop-roster"><table><thead><tr><th>Estudiante</th>${cols}<th>Promedio</th></tr></thead><tbody>${rows}</tbody></table></div><div class="mobile-roster">${mobileCards||'<div class="card empty">Aún no hay estudiantes en este curso.</div>'}</div><div class="card"><strong>Ponderaciones (%)</strong><div class="formgrid">${Object.entries(cats).map(([k,v])=>`<div class="field"><label>${v}</label><input type="number" min="0" max="100" data-weight="${k}" value="${c.weights[k]||0}"></div>`).join('')}</div><div class="formgrid"><div class="field"><label>NP</label><select id="npPolicy"><option value="zero" ${c.npPolicy==='zero'?'selected':''}>Cuenta 0</option><option value="exclude" ${c.npPolicy==='exclude'?'selected':''}>Excluir</option></select></div><div class="field"><label>I</label><select id="iPolicy"><option value="zero" ${c.iPolicy==='zero'?'selected':''}>Cuenta 0</option><option value="exclude" ${c.iPolicy==='exclude'?'selected':''}>Excluir</option></select></div></div><button id="saveWeights" class="secondary">Guardar ponderaciones</button></div>`;
$('showConsolidated').onclick=()=>renderConsolidated(c);$('backCourses').onclick=()=>{course=null;nav('courses')};$('addStudent').onclick=()=>{editStudent=null;$('studentForm').reset();dlg('studentDialog')};$('addEval').onclick=()=>{editEval=null;$('evalForm').reset();$('evalForm').elements.date.value=new Date().toISOString().slice(0,10);dlg('evalDialog')};$('editCourse').onclick=()=>{editCourse=c.id;let f=$('courseForm');f.elements.grade.value=c.grade;f.elements.section.value=c.section||'';f.elements.subject.value=c.subject;f.elements.period.value=c.period;f.elements.year.value=c.year;dlg('courseDialog')};
document.querySelectorAll('[data-grade]').forEach(i=>i.onchange=()=>{let s=c.students.find(x=>x.id===i.dataset.grade),a=c.assessments.find(x=>x.id===i.dataset.assess),v=i.value;if(v==='' )delete s.grades[a.id];else if(+v>=0&&+v<=a.max)s.grades[a.id]=+v;else alert('Nota fuera de rango');persist();renderCourse()});
document.querySelectorAll('[data-status]').forEach(i=>i.onchange=()=>{let s=c.students.find(x=>x.id===i.dataset.status);if(i.value)s.grades[i.dataset.assess]=i.value;else delete s.grades[i.dataset.assess];persist();renderCourse()});
document.querySelectorAll('[data-stedit]').forEach(b=>b.onclick=()=>{editStudent=b.dataset.stedit;$('studentForm').elements.name.value=c.students.find(s=>s.id===editStudent).name;dlg('studentDialog')});document.querySelectorAll('[data-stdel]').forEach(b=>b.onclick=()=>{if(confirm('¿Eliminar estudiante?')){c.students=c.students.filter(s=>s.id!==b.dataset.stdel);persist();renderCourse()}});
document.querySelectorAll('[data-evaledit]').forEach(b=>b.onclick=()=>{editEval=b.dataset.evaledit;let a=c.assessments.find(x=>x.id===editEval),f=$('evalForm');f.elements.date.value=a.date;f.elements.category.value=a.category;f.elements.type.value=a.type;f.elements.max.value=a.max;f.elements.title.value=a.title;dlg('evalDialog')});
document.querySelectorAll('[data-evaldel]').forEach(b=>b.onclick=()=>{const a=c.assessments.find(x=>x.id===b.dataset.evaldel);if(!a)return;if(confirm('¿Eliminar "'+a.title+'" del '+a.date.slice(8,10)+'/'+a.date.slice(5,7)+'? También se borrarán todas las notas de esta evaluación.')){c.students.forEach(st=>{delete st.grades[a.id]});c.assessments=c.assessments.filter(x=>x.id!==a.id);persist();renderCourse()}});
document.querySelectorAll('[data-weight]').forEach(i=>i.onchange=()=>{c.weights[i.dataset.weight]=+i.value});$('saveWeights').onclick=()=>{c.npPolicy=$('npPolicy').value;c.iPolicy=$('iPolicy').value;persist();renderCourse()}}
function renderConsolidated(c){let report=document.createElement('section');report.id='consolidatedReport';let headers=c.assessments.map((a,i)=>'<th title="'+esc(a.title)+'">'+(i+1)+'</th>').join('');let rows=c.students.map((s,i)=>'<tr><td class="report-name">'+(i+1)+'. '+esc(s.name)+'</td>'+c.assessments.map(a=>{let v=s.grades[a.id]??'';return '<td class="report-grade">'+(v===''?'—':v==='NP'?'NP':v==='I'?'I':esc(v)+' '+literalGrade(v))+'</td>'}).join('')+'<td class="report-average">'+(avg(c,s)?.v.toFixed(2)||'—')+'</td></tr>').join('');let mobile=c.students.map((s,i)=>'<article class="report-student"><div class="row"><b>'+(i+1)+'. '+esc(s.name)+'</b><strong>Prom. '+(avg(c,s)?.v.toFixed(2)||'—')+'</strong></div><div class="report-grades">'+c.assessments.map((a,j)=>{let v=s.grades[a.id]??'';return '<span><small>'+(j+1)+'. '+esc(a.title)+'</small><b>'+(v===''?'—':esc(v))+'</b></span>'}).join('')+'</div></article>').join('');report.innerHTML='<div class="report-head"><div><h1>AulaNotas · Consolidado general</h1><p>'+esc(c.grade)+' · '+esc(c.subject)+' · '+esc(c.period)+' · '+c.year+'</p></div><div class="report-actions no-print"><button class="secondary" id="backFromReport">← Volver</button><button id="printConsolidated">Imprimir / PDF</button></div></div><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Estudiante</th>'+headers+'<th>Prom.</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="report-mobile">'+mobile+'</div><p class="report-foot">Escala 0–20 · NP: no presentó · I: inasistencia · Las notas vacías aún no tienen registro.</p>';let old=document.getElementById('consolidatedReport');if(old)old.remove();$('gradeContent').appendChild(report);$('backFromReport').onclick=()=>report.remove();$('printConsolidated').onclick=()=>window.print();report.scrollIntoView({behavior:'smooth',block:'start'})}
function search(){let g=$('gradeContent');const grades=[...new Set(db.courses.map(c=>c.grade))].sort((a,b)=>a.localeCompare(b,'es'));const years=[...new Set(db.courses.map(c=>c.year))].sort();const periods=['Bimestre I','Bimestre II','Bimestre III','Bimestre IV'];g.innerHTML='<h1 class="section-title">Consultar calificaciones</h1><div class="card stack"><strong>Consolidados para tutoría</strong><div class="formgrid"><div class="field"><label>Grado</label><select id="reportGrade">'+grades.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><div class="field"><label>Año</label><select id="reportYear">'+years.map(x=>'<option>'+x+'</option>').join('')+'</select></div><div class="field wide"><label>Bimestre</label><select id="reportPeriod">'+periods.map(x=>'<option>'+x+'</option>').join('')+'</select></div></div><div class="actions"><button id="gradeReportBtn">Consolidado de todo el grado</button><button class="secondary" id="studentReportBtn">Consolidado individual</button></div><p class="smalltext">Reúne las asignaturas del mismo grado, año y bimestre. Los alumnos se relacionan por su nombre dentro del grado.</p></div><div id="crossReport"></div><div class="card stack"><strong>Consulta de notas por curso</strong><div class="field"><label>Filtrar por grado / curso</label><select id="courseFilter"><option value="all">Todos los cursos</option>'+db.courses.map(c=>'<option value="'+c.id+'">'+esc(c.grade)+' · '+esc(c.subject)+' · '+esc(c.period)+'</option>').join('')+'</select></div><div class="field"><label>Buscar estudiante</label><input id="searchBox" placeholder="Nombre del estudiante"></div><div id="searchResults"></div></div>';$('searchBox').oninput=showSearch;$('courseFilter').onchange=showSearch;$('gradeReportBtn').onclick=renderGradeWideReport;$('studentReportBtn').onclick=renderAllCourseStudentReport;showSearch()}
function reportScope(){return {grade:$('reportGrade').value,year:+$('reportYear').value,period:$('reportPeriod').value,courses:db.courses.filter(c=>c.grade===$('reportGrade').value&&c.year===+$('reportYear').value&&c.period===$('reportPeriod').value)}}
function normStudent(n){return String(n||'').trim().toLocaleLowerCase('es').replace(/\\s+/g,' ')}
function reportScore(v){return v===''||v==null?'—':v==='NP'||v==='I'?v:String(v)+' '+literalGrade(v)}
function reportAverage(c,name){const st=c.students.find(x=>normStudent(x.name)===normStudent(name));return st?avg(c,st):null}
function renderGradeWideReport(){const {grade,year,period,courses}=reportScope(),host=$('crossReport');if(!courses.length){host.innerHTML='<div class="notice">No hay cursos registrados para este grado, año y bimestre.</div>';return}const subjects=[...new Set(courses.map(c=>c.subject))].sort((a,b)=>a.localeCompare(b,'es'));const names=[...new Set(courses.flatMap(c=>c.students.map(s=>s.name.trim())))].sort((a,b)=>a.localeCompare(b,'es'));const rows=names.map((name,i)=>'<tr><td class="report-name">'+(i+1)+'. '+esc(name)+'</td>'+subjects.map(subject=>{const c=courses.find(x=>x.subject===subject),a=c&&reportAverage(c,name);return '<td class="report-grade">'+(a?esc(a.v.toFixed(2))+' '+literalGrade(a.v):'—')+'</td>'}).join('')+'</tr>').join('');const csv=[['Grado','Año','Bimestre','Alumno',...subjects],...names.map(name=>[grade,year,period,name,...subjects.map(subject=>{const c=courses.find(x=>x.subject===subject),a=c&&reportAverage(c,name);return a?a.v.toFixed(2)+' '+literalGrade(a.v):''})])];host.innerHTML='<section id="crossGradeReport" class="cross-report"><div class="report-head"><div><h2>Consolidado general por grado</h2><p>'+esc(grade)+' · '+period+' · '+year+'</p></div><div class="report-actions no-print"><button class="secondary" id="exportGradeCsv">Exportar Excel / CSV</button><button id="printCrossReport">Imprimir / PDF</button></div></div><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Alumno</th>'+subjects.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="report-mobile">'+names.map(name=>'<article class="report-student"><b>'+esc(name)+'</b><div class="report-grades">'+subjects.map(subject=>{const c=courses.find(x=>x.subject===subject),a=c&&reportAverage(c,name);return '<span><small>'+esc(subject)+'</small><b>'+(a?esc(a.v.toFixed(2))+' '+literalGrade(a.v):'—')+'</b></span>'}).join('')+'</div></article>').join('')+'</div><p class="report-foot">Promedios por asignatura · AD: 18–20 · A: 14–17 · B: 11–13 · C: 0–10. “—” indica que el alumno no está registrado en ese curso o no tiene promedio calculable.</p></section>';const csvText='\\ufeff'+csv.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\\r\\n');$('exportGradeCsv').onclick=()=>dl('AulaNotas_consolidado_'+grade.replace(/[^a-z0-9]/gi,'_')+'_'+period.replace(/ /g,'_')+'.csv',csvText,'text/csv;charset=utf-8');$('printCrossReport').onclick=()=>window.print();host.scrollIntoView({behavior:'smooth',block:'start'})}
function renderAllCourseStudentReport(){const {grade,year,period,courses}=reportScope(),host=$('crossReport');if(!courses.length){host.innerHTML='<div class="notice">No hay cursos registrados para este grado, año y bimestre.</div>';return}const names=[...new Set(courses.flatMap(c=>c.students.map(s=>s.name.trim())))].sort((a,b)=>a.localeCompare(b,'es'));const chosen=prompt('Escribe el nombre del alumno:\\n'+names.join(', '));if(!chosen)return;const name=names.find(n=>normStudent(n)===normStudent(chosen));if(!name){alert('No se encontró ese nombre en '+grade+'.');return}const cards=courses.map(c=>{const st=c.students.find(x=>normStudent(x.name)===normStudent(name));if(!st)return '';const a=avg(c,st);return '<article class="card"><div class="row"><strong>'+esc(c.subject)+'</strong><strong>'+(a?esc(a.v.toFixed(2))+' '+literalGrade(a.v):'—')+'</strong></div><div class="history-list">'+c.assessments.map(ev=>{const v=st.grades[ev.id]??'';return '<div class="history-row"><div><b>'+esc(ev.title)+'</b><small>'+ev.date.slice(8,10)+'/'+ev.date.slice(5,7)+' · '+esc(cats[ev.category]||ev.category)+'</small></div><strong>'+(v===''?'—':reportScore(v))+'</strong></div>'}).join('')+'</div></article>'}).join('');host.innerHTML='<section id="crossStudentReport" class="cross-report"><div class="report-head"><div><h2>Consolidado individual</h2><p>'+esc(name)+' · '+esc(grade)+' · '+period+' · '+year+'</p></div><div class="report-actions no-print"><button id="printCrossReport">Imprimir / PDF</button></div></div>'+cards+'</section>';$('printCrossReport').onclick=()=>window.print();host.scrollIntoView({behavior:'smooth',block:'start'})}
function showSearch(){let q=$('searchBox').value.toLowerCase(),filter=$('courseFilter').value,groups=[];db.courses.filter(c=>filter==='all'||c.id===filter).forEach(c=>{let students=c.students.filter(s=>(s.name+' '+c.grade+' '+c.subject).toLowerCase().includes(q));if(students.length)groups.push({c,students})});$('searchResults').innerHTML=groups.map(({c,students})=>'<section class="result-group"><h2>'+esc(c.grade)+' · '+esc(c.subject)+'</h2>'+students.map(s=>'<article class="card result-student"><div class="student-head"><div><div class="student-name">'+esc(s.name)+'</div><div class="student-meta">'+esc(c.period)+' · '+c.year+'</div></div><div class="student-average"><span>Promedio</span><strong>'+ (avg(c,s)?.v.toFixed(2)||'—')+'</strong></div></div><div class="history-list">'+c.assessments.map(a=>{let v=s.grades[a.id]??'';return '<div class="history-row"><div><b>'+esc(a.title)+'</b><small>'+a.date.slice(8,10)+'/'+a.date.slice(5,7)+' · '+esc(cats[a.category]||a.category)+'</small></div><strong class="'+(v==='NP'?'grade-np':v==='I'?'grade-i':'')+'">'+(v===''?'—':esc(v))+'</strong></div>'}).join('')+'</div><button class="small" data-view="'+c.id+'">Editar notas del curso</button></article>').join('')+'</section>').join('')||'<div class="empty">No hay resultados para ese filtro.</div>';document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>openCourse(b.dataset.view))}
function dl(name,txt,type){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([txt],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('newCourseBtn').onclick=$('homeNewCourse').onclick=()=>{editCourse=null;$('courseForm').reset();$('courseForm').elements.year.value=2026;dlg('courseDialog')};$('homeFind').onclick=()=>nav('grades');
$('courseForm').onsubmit=e=>{e.preventDefault();let f=e.target.elements;if(editCourse){let c=db.courses.find(x=>x.id===editCourse);Object.assign(c,{grade:f.grade.value,section:f.section.value,subject:f.subject.value,period:f.period.value,year:+f.year.value});editCourse=null}else db.courses.push({id:uid(),grade:f.grade.value,section:f.section.value,subject:f.subject.value,period:f.period.value,year:+f.year.value,students:[],assessments:[],weights:weights(f.subject.value),npPolicy:'zero',iPolicy:'exclude'});close('courseDialog');persist();nav('courses')};
$('studentForm').onsubmit=e=>{e.preventDefault();let name=e.target.elements.name.value.trim();if(editStudent){course.students.find(s=>s.id===editStudent).name=name}else course.students.push({id:uid(),name,grades:{}});close('studentDialog');persist();renderCourse()};
$('evalForm').onsubmit=e=>{e.preventDefault();let f=e.target.elements,a={id:editEval||uid(),date:f.date.value,title:f.title.value,type:f.type.value,category:f.category.value,max:+f.max.value||20};if(editEval)Object.assign(course.assessments.find(x=>x.id===editEval),a);else course.assessments.push(a);close('evalDialog');persist();renderCourse()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));
$('exportJson').onclick=()=>dl('AulaNotas_respaldo.json',JSON.stringify({app:'AulaNotas',version:2,data:db},null,2),'application/json');$('exportCsv').onclick=()=>{let rows=[['Curso','Estudiante','Evaluación','Fecha','Nota']];db.courses.forEach(c=>c.students.forEach(s=>c.assessments.forEach(a=>rows.push([c.grade+' '+c.subject,s.name,a.title,a.date,s.grades[a.id]??'']))));dl('AulaNotas_calificaciones.csv','\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8')};
$('importJson').onchange=async e=>{try{let o=JSON.parse(await e.target.files[0].text());db=o.data||o;if(!Array.isArray(db.courses))throw Error('Archivo inválido');persist();alert('Respaldo importado')}catch(err){alert(err.message)}e.target.value=''};
$('clearAll').onclick=()=>{if(confirm('¿Borrar todos los datos de este perfil?')){db={courses:[]};persist();nav('home')}};
$('newProfile').onclick=()=>{let n=prompt('Nombre del docente');if(n){profiles.push({id:uid(),name:n,pin:'',data:{courses:[]}});active=profiles.at(-1).id;db={courses:[]};persist()}};
$('profileSelect').onchange=e=>{let p=profiles.find(x=>x.id===e.target.value);if(p.pin){let v=prompt('PIN del perfil');if(v!==p.pin){alert('PIN incorrecto');render();return}}active=p.id;db=p.data;course=null;render();nav('home')};
$('renameProfile').onclick=()=>{let p=profiles.find(x=>x.id===active),n=prompt('Nombre del perfil',p.name);if(n){p.name=n;persist()}};
$('setPin').onclick=()=>{let p=profiles.find(x=>x.id===active),v=prompt('PIN de 4 a 8 dígitos (vacío para quitar)');if(v!==null){if(v&&!/^\d{4,8}$/.test(v))return alert('PIN inválido');p.pin=v;persist()}};
$('removePin').onclick=()=>{let p=profiles.find(x=>x.id===active);p.pin='';persist()};
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{course=null;nav(b.dataset.screen)});
db=profiles.find(p=>p.id===active)?.data||{courses:[]};if(!Array.isArray(db.courses))db.courses=[];seed();migrateComputacion();migrateSecondaryComputacion();reconcileComputacion();reconcileHolidayDec8();registerBimontlyComputacion();persist();render();applyTheme();$('themeToggle').onclick=()=>{localStorage.setItem(THEME,document.documentElement.dataset.theme==='dark'?'light':'dark');applyTheme()};
})();