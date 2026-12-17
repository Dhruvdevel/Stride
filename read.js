chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m!=='read')return;
 fetch('/api/problems/all/',{credentials:'include',cache:'no-store'}).then(r=>r.json()).then(d=>{
 if(!d.user_name||!Array.isArray(d.stat_status_pairs)||!d.stat_status_pairs.length)throw Error()
 reply({user:d.user_name,items:d.stat_status_pairs.map(p=>[Number(p.stat.frontend_question_id),p.status==='ac',p.stat.question__title_slug])})
 }).catch(()=>reply({error:'Sign in to LeetCode or try again later. No progress changed.'}))
 return true
})
