import { useMemo, useState } from 'react';
import { tarotDeck, type TarotCard } from './tarot';
import { calculateBazi, type BaziResult } from './bazi';
import { Sparkles, Compass, BookOpen, ScrollText, UserRound, Sun, Moon, ArrowUpRight, Plus, Heart, RotateCcw, Stars, CalendarDays, ChevronRight, WandSparkles, Send, Trash2, MessageCircle } from 'lucide-react';

type Tab = 'home'|'divination'|'discover'|'records'|'profile';
type RecordItem = { id:number; title:string; detail:string; date:string };
type ChatMessage = { role:'user'|'assistant'; content:string; at:number };
type ChatThread = { id:string; title:string; updatedAt:number; messages:ChatMessage[] };
const fortunes = [
  ['宜整理','把散落的想法写下来，优先处理一件小事。','沟通','表达需求时多一点耐心，先倾听再回应。','木'],
  ['宜探索','尝试一个新方法，让好奇心带你走出惯性。','创造','灵感适合记录，不必急着一次做到完美。','火'],
  ['宜沉淀','给自己留白，复盘近期的节奏与收获。','关系','温和而清晰的边界，会让相处更舒服。','水'],
  ['宜行动','把计划拆成今天可以完成的第一步。','成长','关注长期积累，不必和别人的进度比较。','土']
] as const;
const today = new Date();
const dateLabel = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(today);
const nav: {id:Tab;label:string;Icon:typeof Sparkles}[] = [{id:'home',label:'首页',Icon:Sun},{id:'divination',label:'占卜',Icon:Compass},{id:'discover',label:'发现',Icon:BookOpen},{id:'records',label:'记录',Icon:ScrollText},{id:'profile',label:'我的',Icon:UserRound}];

export default function App(){
 const [tab,setTab]=useState<Tab>('home');
 const [records,setRecords]=useState<RecordItem[]>(()=>{try{return JSON.parse(localStorage.getItem('xz-records')||'[]')}catch{return[]}});
 const [drawnCards,setDrawnCards]=useState<Array<{card:TarotCard;reversed:boolean}>>([]);
 const [spread,setSpread]=useState<'single'|'three'>('single');
 const [revealed,setRevealed]=useState(false);
 const [topic,setTopic]=useState('自我成长');
 const [question,setQuestion]=useState('');
 const [birth,setBirth]=useState({date:'',time:'',place:'',calendar:'公历',leap:false});
 const [baziResult,setBaziResult]=useState<BaziResult|null>(null);
 const runBazi=()=>{try{const result=calculateBazi(birth);setBaziResult(result);saveRecord('四柱命盘',result.pillars.map(p=>p.name+' '+p.gan+p.zhi+'（'+p.tenGod+'）').join(' · ')+'；日主 '+result.dayMaster+'（'+result.dayElement+'）');}catch(e){alert('排盘失败，请检查日期输入。'+String(e));}};
 const [profileName,setProfileName]=useState('有缘人');
 const [aiQuestion,setAiQuestion]=useState('');
 const [aiAnswer,setAiAnswer]=useState('');
 const [expanded,setExpanded]=useState('bazi');
 const fortune=useMemo(()=>fortunes[(today.getDate()+today.getMonth())%fortunes.length],[ ]);
 const persist=(items:RecordItem[])=>{setRecords(items);localStorage.setItem('xz-records',JSON.stringify(items));};
 const saveRecord=(title:string,detail:string)=>persist([{id:Date.now(),title,detail,date:dateLabel},...records]);
 const startDraw=()=>{const count=spread==='three'?3:1;const pool=[...tarotDeck];const picked:Array<{card:TarotCard;reversed:boolean}>=[];for(let i=0;i<count;i++){const index=Math.floor(Math.random()*pool.length);const card=pool.splice(index,1)[0];picked.push({card,reversed:Math.random()<0.5});}setDrawnCards(picked);setRevealed(false);};
 const currentCard=drawnCards[0]?.card??null;
 const askAI=()=>{const q=aiQuestion.trim();if(!q)return;setAiAnswer('可以先把这个问题拆成三个部分：

一、你真正想确认的是什么？把期待与担忧分别写下来。

二、目前有哪些事实是你能够验证和掌握的？先区分事实、感受与猜测。

三、接下来 24 小时内，哪一个小行动能让你更接近想要的状态？

关于「'+q+'」，建议把传统命理视为自我观察的文化视角，而不是确定的预言。重要决定仍请结合现实信息与专业意见。');};
 const go=(id:Tab)=>{setTab(id);window.scrollTo({top:0,behavior:'smooth'});};
 const heading=({home:'观己知心',divination:'探索指引',discover:'东方灵感',records:'心迹留存',profile:'个人空间'} as const)[tab];
 return <div className="app-shell">
  <header className="topbar"><div className="brand"><span className="brand-mark">玄</span><span><b>玄知</b><small>XUANZHI</small></span></div><button className="icon-btn" aria-label="每日提醒"><Moon size={18}/></button></header>
  <main>
   {tab==='home'&&<section className="page">
    <div className="eyebrow">{dateLabel} <span>·</span> 今日宜观心</div>
    <div className="hero"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-content"><span className="hero-kicker">A MOMENT WITH YOURSELF</span><h1>心有万象<br/><em>静观自知</em></h1><p>以东方智慧为引，探索内在的更多可能。</p><button className="gold-btn" onClick={()=>go('divination')}>开启今日探索 <ArrowUpRight size={16}/></button></div><div className="hero-seal">知<br/>己</div></div>
    <div className="section-head"><div><span className="eyebrow">YOUR DAILY INSIGHT</span><h2>今日灵签</h2></div><span className="date-chip">{fortune[4]} · 五行意象</span></div>
    <div className="daily-card"><div className="daily-symbol">☯</div><div><span className="gold-label">{fortune[0]}</span><h3>{fortune[1]}</h3><p>{fortune[2]}</p><button className="text-btn" onClick={()=>{saveRecord('今日灵签',fortune[1]+' '+fortune[2]);go('records')}}>收藏今日灵感 <ChevronRight size={14}/></button></div></div>
    <div className="section-head"><div><span className="eyebrow">CHOOSE YOUR PATH</span><h2>开始探索</h2></div><button className="text-btn" onClick={()=>go('divination')}>全部 <ChevronRight size={14}/></button></div>
    <div className="feature-grid">
     <button className="feature-card feature-bazi" onClick={()=>{setExpanded('bazi');go('divination')}}><span className="feature-icon">命</span><span className="feature-title">八字命盘</span><small>认识你的五行底色</small><ArrowUpRight size={16}/></button>
     <button className="feature-card feature-tarot" onClick={()=>go('divination')}><span className="feature-icon">卜</span><span className="feature-title">塔罗占卜</span><small>让牌面映照当下</small><ArrowUpRight size={16}/></button>
     <button className="feature-card feature-ai" onClick={()=>go('divination')}><span className="feature-icon">问</span><span className="feature-title">AI 问命</span><small>把困惑说给自己听</small><ArrowUpRight size={16}/></button>
     <button className="feature-card feature-calendar" onClick={()=>go('discover')}><span className="feature-icon">节</span><span className="feature-title">节气与五行</span><small>感受自然流转</small><ArrowUpRight size={16}/></button>
    </div>
    <div className="quote">「知人者智，自知者明。」<small>——《道德经》</small></div>
   </section>}
   {tab==='divination'&&<section className="page"><div className="page-intro"><span className="eyebrow">DIVINATION & REFLECTION</span><h1>{heading}</h1><p>不问既定答案，先听见内心的声音。</p></div>
    <div className="tool-tabs"><button className={expanded==='bazi'?'selected':''} onClick={()=>setExpanded('bazi')}>八字命盘</button><button className={expanded==='tarot'?'selected':''} onClick={()=>setExpanded('tarot')}>塔罗抽牌</button><button className={expanded==='ai'?'selected':''} onClick={()=>setExpanded('ai')}>AI 问命</button></div>
    {expanded==='bazi'&&<div className="panel"><div className="panel-heading"><span className="panel-icon">命</span><div><h2>建立你的命盘档案</h2><p>出生信息仅用于本次命理体验</p></div></div><label>出生日期</label><input type="date" value={birth.date} onChange={e=>setBirth({...birth,date:e.target.value})}/><label>出生时间（精确到分钟）</label><div className="time-entry"><input aria-label="出生时间，小时和分钟" type="time" step="60" value={birth.time==='未知'?'':birth.time} onChange={e=>setBirth({...birth,time:e.target.value})}/><button type="button" className={birth.time==='未知'?'chosen':''} onClick={()=>setBirth({...birth,time:birth.time==='未知'?'':'未知'})}>{birth.time==='未知'?'✓ 时辰未知':'时辰未知？'}</button></div><p className="hint">{birth.time==='未知'?'已选择未知时辰，命盘将显示“时柱未知”，不会猜测或补填时间。可随时取消此选项再输入时间。':'只需填写一个出生时间（例如 14:37），精确到分钟；如果不知道，请点击右侧「时辰未知」。'}</p><label>出生地点</label><input placeholder="例如：浙江杭州" value={birth.place} onChange={e=>setBirth({...birth,place:e.target.value})}/><label>历法类型</label><div className="choice-row">{['公历','农历'].map(x=><button key={x} className={birth.calendar===x?'chosen':''} onClick={()=>setBirth({...birth,calendar:x})}>{x}</button>)}</div>{birth.calendar==='农历'&&<div className="choice-row"><button className={birth.leap?'chosen':''} onClick={()=>setBirth({...birth,leap:!birth.leap})}>{birth.leap?'闰月已选':'普通月'} / 点击切换闰月</button></div>}<button className="primary-btn" disabled={!birth.date||!birth.place.trim()} onClick={runBazi}>生成四柱命盘 <Sparkles size={16}/></button><p className="hint">历法计算基于 lunar-javascript 的干支/农历/节气接口。出生地点当前用于资料标记，未做经度真太阳时校正。五行统计含天干与地支藏干，属于传统命理展示，不是科学预测。</p>{baziResult&&<div className="bazi-result"><div className="bazi-head"><span className="gold-label">YOUR FOUR PILLARS</span><h3>四柱命盘</h3><p>日主：<b>{baziResult.dayMaster} · {baziResult.dayElement}</b></p><small>公历 {baziResult.solarDate}　农历 {baziResult.lunarDate}</small></div><div className="pillar-grid">{baziResult.pillars.map(p=><div className="pillar" key={p.name}><small>{p.name}</small><b>{p.gan}</b><b>{p.zhi}</b><em>{p.tenGod}</em><span>藏干 {p.hidden.join(' ')||'—'}</span></div>)}</div><h4>五行分布 · 天干与藏干计数</h4><div className="element-chart">{Object.entries(baziResult.counts).map(([el,n])=><div className="element-row" key={el}><span>{el}</span><div className="element-track"><i style={{width:(n/Math.max(1,...Object.values(baziResult.counts))*100)+'%'}}/></div><b>{n}</b></div>)}</div><div className="ten-gods"><h4>十神关系</h4>{baziResult.pillars.map(p=><span key={p.name}>{p.name} · {p.tenGod}</span>)}</div><p className="hint">{baziResult.strengthNote}</p><button className="text-btn" onClick={()=>saveRecord('八字分析 · '+baziResult.dayMaster+'日主',JSON.stringify(baziResult))}>保存命盘分析 <ChevronRight size={14}/></button></div>}</div>}
    {expanded==='tarot'&&<div className="panel tarot-panel"><span className="eyebrow">THE 78-CARD TAROT</span><h2>让牌面映照此刻</h2><p className="muted">静心想好问题，选择牌阵，翻开属于你的指引。</p>
      <div className="choice-row topic-row">{['自我成长','爱情关系','事业方向','今日指引'].map(x=><button key={x} className={topic===x?'chosen':''} onClick={()=>setTopic(x)}>{x}</button>)}</div>
      <textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="此刻，你最想了解什么？（选填）"/>
      <div className="spread-picker"><span>选择牌阵</span><div className="choice-row"><button className={spread==='single'?'chosen':''} onClick={()=>{setSpread('single');setDrawnCards([]);setRevealed(false)}}>单张指引 · 1张</button><button className={spread==='three'?'chosen':''} onClick={()=>{setSpread('three');setDrawnCards([]);setRevealed(false)}}>过去现在未来 · 3张</button></div></div>
      <div className={'tarot-tableau '+(spread==='three'?'three-card':'')}>
       {drawnCards.length===0?<div className="deck-placeholder"><div className="back-card"><span>玄</span><small>78 CARDS · XUANZHI</small></div><p>牌组已就绪 · 78 张完整牌库</p></div>:drawnCards.map((item,index)=><div className="drawn-slot" key={item.card.id}><span className="position-label">{spread==='three'?['过去','现在','未来'][index]:'此刻指引'}</span><button className={'flip-card '+(revealed?'is-revealed':'')} onClick={()=>setRevealed(true)} aria-label="翻开塔罗牌"><span className="flip-inner"><span className="flip-front"><span>玄</span><small>XUANZHI TAROT</small></span><span className={'flip-back '+(item.reversed?'is-reversed':'')}><small className="card-num">{item.card.number}</small><div className="tarot-art"><div className="art-orbit"></div><div className="art-sigil">{item.card.id.startsWith('major-')?['☀','✦','☾','♧','♜','☷','♡','☄','♌','☉','☯','⚖','♙','✺','⚗','♄','ϟ','☆','☽','☼','♧','♆','◎'][Number(item.card.id.split('-')[1])%23]:['✦','♡','⚔','✧'][Number(item.card.id.split('-')[0])]}</div><span>{item.card.id.startsWith('major-')?'大阿尔卡那 · 原型': ['火之权杖','水之圣杯','风之宝剑','土之星币'][Number(item.card.id.split('-')[0])]}</span></div><b>{item.card.name}</b><em>{item.card.english}</em><i>{item.reversed?'逆位':'正位'}</i></span></span></button></div>)}
      </div>
      {drawnCards.length>0&&revealed&&<div className="tarot-readings">{drawnCards.map((item,index)=><article className="reading" key={item.card.id}><span className="gold-label">{spread==='three'?['过去 · 已发生的影响','现在 · 正在面对的课题','未来 · 可以发展的方向'][index]:'当下指引'} · {item.reversed?'逆位':'正位'}</span><h3>{item.card.name} <small>{item.card.english}</small></h3><p className="card-keywords">{item.reversed?item.card.reversed:item.card.upright}</p><p>{item.reversed?item.card.reversedMeaning:item.card.uprightMeaning}</p></article>)}
       <p className="reading-summary">围绕「{topic}」{question.trim()?'，你提出的问题是：'+question.trim()+'。':'，'}这组牌更适合作为观察当下的视角，而不是替你决定结果。</p>
       <button className="text-btn" onClick={()=>saveRecord('塔罗 · '+(spread==='three'?'三张牌阵':'单张指引'),drawnCards.map((x,i)=>(spread==='three'?['过去','现在','未来'][i]:'指引')+'：'+x.card.name+'（'+(x.reversed?'逆位':'正位')+'）— '+(x.reversed?x.card.reversedMeaning:x.card.uprightMeaning)).join('
')+'
主题：'+topic+'
问题：'+(question.trim()||'未填写'))}>保存本次解读 <ChevronRight size={14}/></button>
      </div>}
      <button className="primary-btn" onClick={()=>{if(drawnCards.length===0){startDraw()}else if(!revealed){setRevealed(true)}else{startDraw()}}}><Sparkles size={16}/>{drawnCards.length===0?'开始抽牌':revealed?'重新洗牌抽取':'翻开牌面'}</button>
      <p className="hint">完整78张牌，每次抽取不重复，正逆位各有随机机会。牌义用于自我反思与文化体验，不代表确定预言。</p>
     </div>}
    {expanded==='ai'&&<div className="panel ai-chat-panel"><div className="panel-heading"><span className="panel-icon">问</span><div><h2>玄知 AI · 文化解读</h2><p>结合你的问题与个人资料，进行东方文化视角的对话</p></div><button className="chat-new" onClick={newChat}><Plus size={15}/>新对话</button></div><div className="chat-history">{chatThreads.length===0?<span>历史对话会保存在当前浏览器</span>:chatThreads.slice(0,8).map(t=><button key={t.id} className={activeChat===t.id?'active':''} onClick={()=>{setActiveChat(t.id);setAiError('')}}><MessageCircle size={13}/><span>{t.title}</span><i onClick={e=>{e.stopPropagation();persistChats(chatThreads.filter(x=>x.id!==t.id));if(activeChat===t.id)setActiveChat(null)}}><Trash2 size={13}/></i></button>)}</div><label className="endpoint-label">AI 服务地址（部署后填写 Worker URL）</label><input className="endpoint-input" type="url" placeholder="https://your-xuanzhi-ai.workers.dev" value={aiEndpoint} onChange={e=>{setAiEndpoint(e.target.value);localStorage.setItem('xz-ai-endpoint',e.target.value)}}/><p className="hint">服务地址保存在本机浏览器。请勿在这里填写 API 密钥；密钥必须放在后端环境变量中。</p><div className="chat-messages">{(chatThreads.find(x=>x.id===activeChat)?.messages||[]).map((m,i)=><article className={'chat-bubble '+m.role} key={i}><small>{m.role==='user'?'你':'玄知 AI'}</small><p>{m.content}</p></article>)}{aiLoading&&<article className="chat-bubble assistant"><small>玄知 AI</small><p className="typing">正在结合问题与文化语境思考…</p></article>}{!activeChat&&<div className="chat-welcome"><span>☯</span><b>你可以从任何困惑开始</b><p>关系、事业、成长、八字五行、传统象征与人生选择。AI 会提供文化解读与可实践的思考建议，不作宿命断言。</p></div>}</div>{aiError&&<div className="ai-error">{aiError}</div>}<textarea className="chat-input" value={aiQuestion} onChange={e=>setAiQuestion(e.target.value)} placeholder="写下你想问玄知的问题…" onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void askAI()}}}/><button className="primary-btn" onClick={()=>void askAI()} disabled={!aiQuestion.trim()||aiLoading}><Send size={16}/>{aiLoading?'正在解读…':'发送问题'}</button><p className="hint">AI 回复由模型生成，仅作传统文化与自我反思参考。医疗、法律、投资等重大决策请咨询专业人士。</p></div>}
   </section>}
   {tab==='discover'&&<section className="page"><div className="page-intro"><span className="eyebrow">KNOWLEDGE & CULTURE</span><h1>东方灵感</h1><p>从节气、五行与古老智慧中，发现生活的节奏。</p></div><div className="discover-banner"><span>廿四节气 · 二十四种时间的诗意</span><h2>顺时而为<br/><em>与自然共生</em></h2><p>理解季节的变化，也理解自己的节奏。</p></div><div className="knowledge-list">{[['五行入门','木、火、土、金、水，理解传统文化中的关系与变化。','五行'],['天干地支','认识古人记录时间的符号系统。','干支'],['十二生肖','从民俗文化角度了解生肖传统与象征。','生肖'],['节气之美','二十四节气与日常起居、饮食文化。','节气']].map(([t,d,s])=><button className="knowledge-item" key={t} onClick={()=>saveRecord('收藏知识 · '+t,d)}><span>{s}</span><div><b>{t}</b><small>{d}</small></div><Heart size={17}/></button>)}</div><p className="hint">知识内容为传统文化介绍，不将民俗象征表述为科学结论。</p></section>}
   {tab==='records'&&<section className="page"><div className="page-intro"><span className="eyebrow">YOUR JOURNEY</span><h1>心迹留存</h1><p>每一次提问，都是一次认识自己的机会。</p></div><div className="record-summary"><div><b>{records.length}</b><small>探索记录</small></div><div><b>{new Set(records.map(x=>x.date)).size}</b><small>记录日期</small></div><div><b>✧</b><small>持续觉察</small></div></div>{records.length===0?<div className="empty"><ScrollText size={34}/><h3>这里还没有记录</h3><p>完成一次抽牌、收藏灵感或保存 AI 对话，它们会出现在这里。</p><button className="text-btn" onClick={()=>go('divination')}>开始第一次探索 <ChevronRight size={14}/></button></div>:<div className="record-list">{records.map(r=><article className="record-item" key={r.id}><div className="record-dot"/><div><small>{r.date}</small><h3>{r.title}</h3><p>{r.detail}</p></div><button aria-label="删除记录" onClick={()=>persist(records.filter(x=>x.id!==r.id))}>×</button></article>)}</div>}</section>}
   {tab==='profile'&&<section className="page"><div className="page-intro"><span className="eyebrow">PERSONAL SPACE</span><h1>个人空间</h1><p>让每一次探索，都从了解自己开始。</p></div><div className="profile-card"><div className="avatar">玄</div><div><input className="name-input" value={profileName} onChange={e=>setProfileName(e.target.value)} aria-label="昵称"/><small>保持好奇，温柔自知</small></div><Stars size={23}/></div><div className="settings-list"><button onClick={()=>go('divination')}><span>出生资料与命盘</span><ChevronRight/></button><button onClick={()=>go('records')}><span>我的探索记录</span><ChevronRight/></button><button onClick={()=>{localStorage.removeItem('xz-records');setRecords([])}}><span>清空本地记录</span><ChevronRight/></button></div><div className="privacy-note"><b>隐私与使用说明</b><p>出生日期、时间与地点属于个人信息。当前体验版仅在此浏览器本地保存记录，不会上传服务器。请勿将命理内容用于医疗、法律、投资等重大决策。</p></div><p className="version">玄知 XUANZHI · Preview 0.1.0</p></section>}
  </main>
  <nav className="bottom-nav">{nav.map(({id,label,Icon})=><button key={id} className={tab===id?'active':''} onClick={()=>go(id)}><Icon size={20} strokeWidth={tab===id?2.2:1.6}/><small>{label}</small></button>)}</nav>
 </div>;
}
