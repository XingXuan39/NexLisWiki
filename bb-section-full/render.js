/* Local official-Wiki reader. Data scripts register one immutable shard; works over file://. */
(() => {
  'use strict';
  const origin='https://pokemonboundlessblack2.com', store=new Map(), pending=new Map(), tokens=new WeakMap();
  window.bbFullPut=(k,v)=>store.set(k,v);
  function load(key){
    if(store.has(key))return Promise.resolve(store.get(key));
    if(pending.has(key))return pending.get(key);
    if(!/^[a-z0-9/-]+$/.test(key)||key.includes('..'))return Promise.reject(Error('无效的数据分片'));
    const promise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='bb-section-full/'+key+'.js';s.onload=()=>{s.remove();pending.delete(key);store.has(key)?resolve(store.get(key)):reject(Error('分片未注册：'+key))};s.onerror=()=>{s.remove();pending.delete(key);reject(Error('分片未能读取：'+key))};document.head.append(s)});pending.set(key,promise);return promise;
  }
  async function get(k,i,page=1){
    const routes=await load('sections/'+k);if(i==null)return routes;
    const route=routes[i];if(!route)return null;
    if(route.article)return {data:await load(route.article),page:1,pages:1,route};
    const manifest=await load('official/'+route.cat),refs=manifest[route.id];
    const n=Math.max(1,Math.min(refs.length,Number(page)||1)),[key,id]=refs[n-1];return {data:(await load(key))[id],page:n,pages:refs.length,route};
  }
  window.bbGetSectionFull=get;
  const el=(tag,text)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;return x};
  const labels={'Entry context':'记录背景','Battle conditions':'对战条件','Opponent roster':'对手阵容','Eligible Pokemon':'候选宝可梦','Listed level':'等级','By difficulty':'各难度等级','Trainer':'训练家','Class':'职业','Tier':'组别','Conditions':'条件','Battle detail':'配置','Moves':'招式','Ability':'特性','Held item':'携带道具','Level':'等级','Location':'地点','Progression':'进度','Trigger':'触发条件','Requirement':'要求','Power':'威力','Accuracy':'命中','Category':'分类','Type':'属性','Where to find it':'获取方式','In-game description':'游戏内说明','Move effect':'招式效果','Ability effect':'特性效果','Wild encounters':'野生遭遇','Trainer battles':'训练家对战','Encounter overview':'遭遇概览','Encounter type':'遭遇类型','Return rule':'再遇条件','Pokemon':'宝可梦','Reveal encounter details and scene':'展开遭遇条件与场景','Reveal pickup instructions':'展开拾取说明'};
  function styled(){if(document.getElementById('bb-full-style'))return;const css=el('style');css.id='bb-full-style';css.textContent=`.bb-full{overflow-wrap:anywhere;margin-top:1rem;min-width:0}.bb-full section,.bb-full article,.bb-full details{margin:.65rem 0}.bb-full .bb-box{border:1px solid #8885;padding:.65rem .85rem;border-radius:.55rem}.bb-full h3,.bb-full h4{margin:.55rem 0}.bb-full p{margin:.4em 0}.bb-full img{max-width:100%;height:auto;vertical-align:middle;object-fit:contain}.bb-full .bb-row{padding:.4em 0;border-bottom:1px solid #8883}.bb-full .bb-row>img{max-width:4rem;max-height:4rem;margin-right:.6em}.bb-full .bb-fact{display:flex;gap:.6em;flex-wrap:wrap}.bb-full .bb-fact>b{min-width:5em}.bb-full .bb-nav{display:flex;align-items:center;gap:.6rem;margin:.6rem 0}.bb-full button{cursor:pointer}.bb-full summary{cursor:pointer;font-weight:bold}.bb-full .bb-table{overflow:auto}.bb-full table{border-collapse:collapse}.bb-full td,.bb-full th{border:1px solid #8885;padding:.35em}.bb-full .bb-muted{opacity:.75}.bb-full .bb-links a{margin-right:.65em}`;document.head.append(css)}
  function rendering(links,media){
    function local(raw){try{const u=new URL(raw,origin);if(u.origin!==origin)return null;const frag=decodeURIComponent(u.hash),exact=links[u.pathname+frag];return media[u.pathname]||exact||links[u.pathname+frag.split('~')[0]]||(/^\/wiki\/[a-z-]+\/$/.test(u.pathname)?' #/'+u.pathname.split('/')[2]:null)?.trim()}catch{return null}}
    function anchor(raw,text){const a=el('a',text);const path=local(raw);if(path)a.href=path;else{try{const u=new URL(raw,origin);if(/^https?:$/.test(u.protocol)){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.title='打开原站（需要联网）'}}catch{}}return a}
    function pic(v){const p=media[v.src];const x=el('img');x.loading='lazy';if(p)x.setAttribute('data-bb-offline',p);x.src=bbWikiImageSource(p,v.src);x.alt=v.alt||'';if(v.width)x.width=v.width;if(v.height)x.height=v.height;return x}
    function doc(v){if(typeof v==='string')return document.createTextNode(v);if(v.tag==='img')return pic(v);const allow='div article section details summary h1 h2 h3 h4 h5 p dl dt dd b strong i em a ul ol li table tr th td thead tbody blockquote figcaption span br'.split(' ');const x=v.tag==='a'&&v.href?anchor(v.href):el(allow.includes(v.tag)?v.tag:'span');for(const c of v.body||[])x.append(doc(c));return x}
    function inline(v){const f=document.createDocumentFragment();for(const x of Array.isArray(v)?v:[v]){if(x==null)continue;if(typeof x==='object'){const a=x.url?anchor(x.url,x.text||x.name):el('span',x.text||x.name);if(x.type)a.title=x.type;f.append(a)}else f.append(String(x))}return f}
    function block(v,mode='section'){
      const x=el(v.disclose?'details':mode==='row'?'div':'section');x.className=mode==='row'?'bb-row':'bb-box';if(v.disclose)x.open=Boolean(v.open);
      if(v.title)x.append(el(v.disclose?'summary':'h4',labels[v.title]||v.title));
      if(v.image)x.append(pic(v.image));if(v.name)x.append(v.url?anchor(v.url,v.name):el('strong',v.name));if(v.small)x.append(el('small','　'+v.small));
      for(const t of [v.intro,v.text,v.summary])if(t){const p=el('p');p.append(inline(t));x.append(p)}
      if(v.types)x.append(el('small',v.types.join(' / ')));
      for(const [key,value] of v.facts||[]){const p=el('div');p.className='bb-fact';p.append(el('b',labels[key]||key));const vs=el('span');vs.append(inline(value));p.append(vs);x.append(p)}
      if(v.table){const wrap=el('div'),table=el('table');wrap.className='bb-table';if(v.table.caption)table.append(el('caption',v.table.caption));for(const row of v.table.matrix||[]){const tr=el('tr');for(const c of row){const cell=el(c.header?'th':'td');cell.append(inline(c.text));tr.append(cell)}table.append(tr)}wrap.append(table);x.append(wrap)}
      if(v.links){const p=el('p');p.className='bb-links';for(const l of v.links)p.append(anchor(l.url,l.name||l.text));x.append(p)}
      for(const c of v.children||[])x.append(block(c));for(const c of v.sections||[])x.append(block(c));for(const r of v.rows||[])x.append(block(r,'row'));return x;
    }
    return {doc,block};
  }
  function focused(data,anchor){if(!anchor)return null;const scan=(x,path)=>{if(x.id===anchor)return {...x,title:x.name||x.title};for(const y of [...x.sections||[],...x.children||[],...x.rows||[]]){const found=scan(y,path);if(found)return {title:x.title,facts:x.facts,children:[found]}}return null};return scan(data,[])}
  window.bbSectionFull=async(host,k,i,r)=>{
    if(!host||['archive','pokedex'].includes(k))return;styled();host.classList.add('bb-full');const token={};tokens.set(host,token);host.replaceChildren(el('p','正在读取本地完整资料…'));
    async function show(page){try{const [result,links,media]=await Promise.all([get(k,i,page),load('link-map'),load('media-map')]);if(tokens.get(host)!==token)return;host.replaceChildren();if(!result){host.append(el('p','此条暂无对应的官方详情。'));return}const {data,route,pages}=result,draw=rendering(links,media),title=el('h3','完整资料 · 原站正文');host.append(title);
      if(data.document){host.append(draw.doc(data.document));return}
      if(pages>1){const n=el('div');n.className='bb-nav';const prev=el('button','上一页'),next=el('button','下一页');prev.disabled=result.page===1;next.disabled=result.page===pages;prev.onclick=()=>show(result.page-1);next.onclick=()=>show(result.page+1);n.append(prev,el('span',`第 ${result.page} / ${pages} 页`),next);host.append(n)}
      const part=focused(data,route.anchor);host.append(draw.block(part||data));
    }catch(err){if(tokens.get(host)===token)host.replaceChildren(el('p','完整资料读取失败：'+err.message))}}
    return show(1);
  };
})();
