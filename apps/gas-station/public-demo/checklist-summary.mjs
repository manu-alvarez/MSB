export function summarizeChecklists(templates,entries,date,shift){
 const phases=shift==='mañana'?['apertura','cambio_turno']:shift==='tarde'?['cambio_turno','cierre']:['apertura','cambio_turno','cierre'];
 const rows=templates.filter(t=>phases.includes(t.phase)).map(t=>{
  const latest=entries.filter(e=>e.date===date&&e.template_id===t.id&&e.phase===t.phase).sort((a,b)=>(b.id||0)-(a.id||0))[0];
  return {template_id:t.id,phase:t.phase,template_name:t.task_name,completed:latest?.completed===true||latest?.completed===1,registered:!!latest};
 });
 return {total:rows.length,completed:rows.filter(r=>r.completed).length,entries:rows};
}
