const el=id=>document.getElementById(id), topics=[...new Set(rows.map(r=>r[0]))],db=JSON.parse(localStorage.stride||'{"manual":{},"stars":{},"links":{},"ac":{},"slug":{}}')
let filter='All',opened=new Set(['Arrays'])
const id=r=>db.links[r[3]]??r[2],done=r=>db.manual[r[3]]||db.ac[id(r)],save=()=>{localStorage.stride=JSON.stringify(db);render()}
for(let t of topics)el('topic').add(new Option(t,t))
for(let f of ['All','Unsolved','Solved','Unverified','★ Saved']){
 let b=document.createElement('button');b.textContent=f;b.onclick=()=>{filter=f;render()};el('filters').append(b)
}
function render(){
 let n=rows.filter(done).length
 el('meter').value=n;el('count').textContent=n+' / '+rows.length+' solved';el('pct').textContent=Math.round(n/rows.length*100)+'%'
 document.querySelectorAll('#filters button').forEach(b=>b.classList.toggle('active',b.textContent===filter))
 let q=el('q').value.trim().toLowerCase(),t=el('topic').value
 let v=rows.filter(r=>(!t||t===r[0])&&(r[1].toLowerCase().includes(q)||q==='#'+id(r))&&({'All':true,'Solved':done(r),'Unsolved':id(r)&&db.known?.[id(r)]&&!done(r),'Unverified':!done(r)&&!db.known?.[id(r)],'★ Saved':db.stars[r[3]]}[filter]))
 el('total').textContent=v.length+' results'
 el('list').innerHTML=''
 if(!v.length)el('list').innerHTML='<p style="padding:16px">No matches. Sync LeetCode to identify unsolved questions or change filters.</p>'
 topics.forEach((g,i)=>{
 let a=v.filter(r=>r[0]===g);if(!a.length)return
 let d=document.createElement('details'),all=rows.filter(r=>r[0]===g)
 d.open=!!(q||t||filter!=='All'||opened.has(g))
 d.ontoggle=()=>{if(!q&&!t&&filter==='All'&&d.isConnected)d.open?opened.add(g):opened.delete(g)}
 d.innerHTML='<summary><span>'+String(i+1).padStart(2,'0')+'</span>'+g+'<small class=right>'+all.filter(done).length+' / '+all.length+'</small></summary>'
 for(let r of a){
 let k=r[3],num=id(r),x=document.createElement('div');x.className='row'
 let slug=db.slug[num],url=slug?'https://leetcode.com/problems/'+encodeURIComponent(slug)+'/':num?'https://leetcode.com/problemset/?search='+num:'https://www.google.com/search?q='+encodeURIComponent('Striver '+r[1])
 x.innerHTML='<input type=checkbox aria-label="Mark solved"><a target=_blank rel=noopener></a><small class=right></small><button title="Edit LeetCode ID"></button><button title="Save for revision"></button>'
 let [c,l,s,b,h]=x.children;c.checked=!!done(r);c.disabled=!!db.ac[num];c.onchange=()=>{db.manual[k]=c.checked;save()}
 l.href=url;l.textContent=r[1]+' ↗';s.textContent=db.ac[num]?'Accepted':done(r)?'Manual':db.known?.[num]?'Unsolved':'Unverified';if(done(r))l.className=s.className='done'
 b.textContent=num?'#'+num:'+ Link';b.onclick=()=>{let z=prompt('LeetCode problem number (0 to unlink)',num);if(z!==null&&/^\d{1,6}$/.test(z)){db.links[k]=+z;save()}}
 h.textContent=db.stars[k]?'★':'☆';h.style.fontSize='21px';if(db.stars[k])h.style.color='orange';h.onclick=()=>{db.stars[k]=!db.stars[k];save()}
 d.append(x)
 }
 el('list').append(d)
 })
}
el('q').oninput=el('topic').onchange=render
el('next').onclick=()=>{let r=rows.find(r=>id(r)&&!done(r)&&(!el('topic').value||r[0]===el('topic').value));if(!r)return alert('No remaining linked problems in this topic.');filter='All';el('q').value='#'+id(r);render()}
function state(msg){el('state').textContent=el('statusText').textContent=msg}
function sync(d){
 if(d.error)return state(d.error)
 if(!d.user||!Array.isArray(d.items)||!d.items.length)return state('Invalid problem data')
 if(db.user&&db.user!==d.user&&!confirm('Replace synced results with '+d.user+'? Manual marks will remain.'))return
 db.user=d.user;db.known={};db.ac={};db.slug={}
 for(let [n,ok,slug] of d.items)if(Number.isInteger(n)&&n>0){db.known[n]=true;db.ac[n]=ok;db.slug[n]=slug}
 db.last=new Date().toLocaleString();save();state(db.user+' · Checked '+db.last)
}
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===window&&e.data?.stride)sync(e.data.stride)})
el('file').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());sync({user:d.user_name,items:d.stat_status_pairs.map(p=>[+p.stat.frontend_question_id,p.status==='ac',p.stat.question__title_slug])})}catch{state('Could not read LeetCode JSON.')}}
state(db.user?db.user+' · Last check '+db.last:'LeetCode disconnected');render()
