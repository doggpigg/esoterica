import { useMemo, useState } from 'react';
import { Sparkles, Compass, BookOpen, ScrollText, UserRound, Sun, Moon, ArrowUpRight, Plus, Heart, RotateCcw, Stars, CalendarDays, ChevronRight, WandSparkles } from 'lucide-react';

type Tab = 'home'|'divination'|'discover'|'records'|'profile';
type RecordItem = { id:number; title:string; detail:string; date:string };
const deck = [
  ['愚者','The Fool','新的旅程正向你展开。保持好奇，允许自己从轻盈的一步开始。','始于勇气','0'],
  ['魔术师','The Magician','你已经拥有启动所需的资源。把想法聚焦，先完成眼前最重要的一件事。','化念为行','I'],
  ['女祭司','The High Priestess','安静下来，答案可能藏在尚未说出口的直觉里。给自己一点独处的时间。','聆听内在','II'],
  ['皇后','The Empress','滋养与创造的能量正在生长。照顾好身体、关系与正在孕育的计划。','丰盛生长','III'],
  ['皇帝','The Emperor','为重要的事建立边界与秩序。清晰的计划会让你更有安全感。','建立秩序','IV'],
  ['恋人','The Lovers','一次选择需要与你真正重视的价值观保持一致。坦诚沟通会带来清晰。','真诚选择','VI'],
  ['战车','The Chariot','方向比速度更重要。确定目标后，减少分心，稳稳向前。','坚定前行','VII'],
  ['力量','Strength','温柔并不意味着软弱。耐心、同理心和自我接纳是此刻的力量。','温柔有力','VIII'],
  ['隐者','The Hermit','暂时从外界的声音中退后一步。独立思考能帮助你找到自己的节奏。','向内探寻','IX'],
  ['命运之轮','Wheel of Fortune','变化是生活的一部分。保持弹性，留意新出现的可能性。','顺势而变','X'],
  ['星星','The Star','给希望留一个位置。即使进展缓慢，也值得继续照顾心中的愿景。','心怀希望','XVII'],
  ['太阳','The Sun','坦率表达、分享喜悦。把注意力放在真实而具体的小小成就上。','明朗喜悦','XIX']
] as const;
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
 const [draw,setDraw]=useState<number|null>(null);
 const [reversed,setReversed]=useState(false);
 const [topic,setTopic]=useState('自我成长');
 const [question,setQuestion]=useState('');
 const [birth,setBirth]=useState({date:'',time:'12:00',place:'',calendar:'公历'});
 const [profileName,setProfileName]=useState('有缘人');
 const [aiQuestion,setAiQuestion]=useState('');
 const [aiAnswer,setAiAnswer]=useState('');
 const [expanded,setExpanded]=useState('bazi');
 const fortune=useMemo(()=>fortunes[(today.getDate()+today.getMonth())%fortunes.length],[ ]);
 const persist=(items:RecordItem[])=>{setRecords(items);localStorage.setItem('xz-records',JSON.stringify(items));};
 const saveRecord=(title:string,detail:string)=>persist([{id:Date.now(),title,detail,date:dateLabel},...records]);
 const startDraw=()=>{setDraw(Math.floor(Math.random()*deck.length));setReversed(Math.random()<.0);};
 const currentCard=draw===null?null:deck[draw];
 const askAI=()=>{const q=aiQuestion.trim();if(!q)return;setAiAnswer('可以先把这个问题拆成三个部分：\n\n一、你真正想确认的是什么？把期待与担忧分别写下来。\n\n二、目前有哪些事实是你能够验证和掌握的？先区分事实、感受与猜测。\n\n三、接下来 24 小时内，哪一个小行动能让你更接近想要的状态？\n\n关于「'+q+'」，建议把传统命理视为自我观察的文化视角，而不是确定的预言。重要决定仍请结合现实信息与专业意见。');};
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
    {expanded==='bazi'&&<div className="panel"><div className="panel-heading"><span className="panel-icon">命</span><div><h2>建立你的命盘档案</h2><p>出生信息仅用于本次命理体验</p></div></div><label>出生日期</label><input type="date" value={birth.date} onChange={e=>setBirth({...birth,date:e.target.value})}/><label>出生时间</label><input type="time" value={birth.time} onChange={e=>setBirth({...birth,time:e.target.value})}/><label>出生地点</label><input placeholder="例如：浙江杭州" value={birth.place} onChange={e=>setBirth({...birth,place:e.target.value})}/><label>历法类型</label><div className="choice-row">{['公历','农历'].map(x=><button key={x} className={birth.calendar===x?'chosen':''} onClick={()=>setBirth({...birth,calendar:x})}>{x}</button>)}</div><button className="primary-btn" disabled={!birth.date||!birth.place.trim()} onClick={()=>saveRecord('八字档案',birth.date+' '+birth.time+' · '+birth.place+' · '+birth.calendar)}>保存出生资料 <ArrowUpRight size={16}/></button><p className="hint">说明：当前版本先建立出生资料与记录流程。精确四柱排盘需接入经过校验的历法/节气算法；未接入前不会生成虚构命盘。</p></div>}
    {expanded==='tarot'&&<div className="panel tarot-panel"><span className="eyebrow">A CARD FOR YOUR MOMENT</span><h2>让一张牌，照见此刻</h2><p className="muted">选择一个你想探索的主题，静心想好问题。</p><div className="choice-row topic-row">{['自我成长','爱情关系','事业方向','今日指引'].map(x=><button key={x} className={topic===x?'chosen':''} onClick={()=>setTopic(x)}>{x}</button>)}</div><textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="此刻，你最想了解什么？（选填）"/><div className="card-stage">{currentCard?<div className="revealed-card"><span className="card-number">{currentCard[4]}</span><div className="card-art">✧<span>☼</span>✧</div><h3>{currentCard[0]}</h3><small>{currentCard[1]}</small><em>{reversed?'逆位':'正位'}</em></div>:<div className="back-card"><span>玄</span><small>XUANZHI · TAROT</small></div>}</div>{currentCard&&<div className="reading"><span className="gold-label">{topic} · {reversed?'逆位':'正位'}</span><h3>{currentCard[3]}</h3><p>{currentCard[2]}</p></div>}<button className="primary-btn" onClick={()=>{if(currentCard)saveRecord('塔罗 · '+currentCard[0],topic+'｜'+currentCard[2]);startDraw()}}><Sparkles size={16}/>{currentCard?'再抽一张':'开始抽牌'}</button><p className="hint">抽牌由本地随机数生成；牌义用于反思与娱乐，不代表确定预言。</p></div>}
    {expanded==='ai'&&<div className="panel"><div className="panel-heading"><span className="panel-icon">问</span><div><h2>把心中的问题说出来</h2><p>AI 陪你梳理思路，而非替你决定人生</p></div></div><textarea value={aiQuestion} onChange={e=>setAiQuestion(e.target.value)} placeholder="最近有什么事情让你感到困惑？"/><button className="primary-btn" onClick={askAI} disabled={!aiQuestion.trim()}><WandSparkles size={16}/>生成思考指引</button>{aiAnswer&&<div className="answer"><span className="gold-label">给你的一份思考指引</span><p>{aiAnswer}</p><button className="text-btn" onClick={()=>saveRecord('AI 思考指引',aiQuestion+'｜'+aiAnswer)}>保存到记录 <ChevronRight size={14}/></button></div>}<p className="hint">当前为本地体验版示范回复，尚未连接真实 AI 服务。正式接入需由服务端调用模型 API。</p></div>}
   </section>}
   {tab==='discover'&&<section className="page"><div className="page-intro"><span className="eyebrow">KNOWLEDGE & CULTURE</span><h1>东方灵感</h1><p>从节气、五行与古老智慧中，发现生活的节奏。</p></div><div className="discover-banner"><span>廿四节气 · 二十四种时间的诗意</span><h2>顺时而为<br/><em>与自然共生</em></h2><p>理解季节的变化，也理解自己的节奏。</p></div><div className="knowledge-list">{[['五行入门','木、火、土、金、水，理解传统文化中的关系与变化。','五行'],['天干地支','认识古人记录时间的符号系统。','干支'],['十二生肖','从民俗文化角度了解生肖传统与象征。','生肖'],['节气之美','二十四节气与日常起居、饮食文化。','节气']].map(([t,d,s])=><button className="knowledge-item" key={t} onClick={()=>saveRecord('收藏知识 · '+t,d)}><span>{s}</span><div><b>{t}</b><small>{d}</small></div><Heart size={17}/></button>)}</div><p className="hint">知识内容为传统文化介绍，不将民俗象征表述为科学结论。</p></section>}
   {tab==='records'&&<section className="page"><div className="page-intro"><span className="eyebrow">YOUR JOURNEY</span><h1>心迹留存</h1><p>每一次提问，都是一次认识自己的机会。</p></div><div className="record-summary"><div><b>{records.length}</b><small>探索记录</small></div><div><b>{new Set(records.map(x=>x.date)).size}</b><small>记录日期</small></div><div><b>✧</b><small>持续觉察</small></div></div>{records.length===0?<div className="empty"><ScrollText size={34}/><h3>这里还没有记录</h3><p>完成一次抽牌或收藏今日灵感，它们会出现在这里。</p><button className="text-btn" onClick={()=>go('divination')}>开始第一次探索 <ChevronRight size={14}/></button></div>:<div className="record-list">{records.map(r=><article className="record-item" key={r.id}><div className="record-dot"/><div><small>{r.date}</small><h3>{r.title}</h3><p>{r.detail}</p></div><button aria-label="删除记录" onClick={()=>persist(records.filter(x=>x.id!==r.id))}>×</button></article>)}</div>}</section>}
   {tab==='profile'&&<section className="page"><div className="page-intro"><span className="eyebrow">PERSONAL SPACE</span><h1>个人空间</h1><p>让每一次探索，都从了解自己开始。</p></div><div className="profile-card"><div className="avatar">玄</div><div><input className="name-input" value={profileName} onChange={e=>setProfileName(e.target.value)} aria-label="昵称"/><small>保持好奇，温柔自知</small></div><Stars size={23}/></div><div className="settings-list"><button onClick={()=>go('divination')}><span>出生资料与命盘</span><ChevronRight/></button><button onClick={()=>go('records')}><span>我的探索记录</span><ChevronRight/></button><button onClick={()=>{localStorage.removeItem('xz-records');setRecords([])}}><span>清空本地记录</span><ChevronRight/></button></div><div className="privacy-note"><b>隐私与使用说明</b><p>出生日期、时间与地点属于个人信息。当前体验版仅在此浏览器本地保存记录，不会上传服务器。请勿将命理内容用于医疗、法律、投资等重大决策。</p></div><p className="version">玄知 XUANZHI · Preview 0.1.0</p></section>}
  </main>
  <nav className="bottom-nav">{nav.map(({id,label,Icon})=><button key={id} className={tab===id?'active':''} onClick={()=>go(id)}><Icon size={20} strokeWidth={tab===id?2.2:1.6}/><small>{label}</small></button>)}</nav>
 </div>;
}
