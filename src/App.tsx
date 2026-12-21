import { useEffect, useMemo, useState } from 'react';
import { tarotDeck, type TarotCard } from './tarot';
import { calculateBazi, type BaziResult } from './bazi';
import { Sparkles, Compass, BookOpen, ScrollText, UserRound, Sun, Moon, ArrowUpRight, Plus, Heart, RotateCcw, Stars, CalendarDays, ChevronRight, WandSparkles, Trash2, MessageCircle } from 'lucide-react';

type Tab = 'home'|'divination'|'discover'|'records'|'profile';
type RecordItem = { id:number; title:string; detail:string; date:string };
type LocalSession = { email:string };
type LocalAccount = { email:string; salt:string; passwordHash:string; createdAt:string };
const accountKey='xz-local-accounts';
const passwordDigest=async(password:string,salt:string)=>{const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:120000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits)).map(x=>x.toString(16).padStart(2,'0')).join('');};
const randomSalt=()=>Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,'0')).join('');
const readAccounts=():LocalAccount[]=>{try{return JSON.parse(localStorage.getItem(accountKey)||'[]')}catch{return[]}};
const fortunes = [
  ['宜静心','心念澄明时，答案会慢慢浮现。今天不必急着证明自己，先听听内心真正的需要。','心境','给自己一段不被打扰的时间，整理思绪再做决定。','水'],
  ['宜行动','微小的行动也能开启新的局面。把想法落在现实的一步，胜过反复等待完美时机。','行动','选一件最重要的小事，今天先完成它的第一步。','木'],
  ['宜沟通','真诚表达是理解的起点。说出感受，也为他人的想法留一处空间。','关系','先倾听，再表达；清晰而温和的话语更容易抵达彼此。','火'],
  ['宜沉淀','慢下来并非停滞，而是在为下一次出发积蓄力量。','成长','回顾近期的收获与不足，不用急着和别人比较。','土'],
  ['宜探索','好奇心会带你看见熟悉生活里的新入口。','灵感','尝试一种不同的方法，允许过程不完美。','木'],
  ['宜守心','外界声音纷繁，内心的方向值得被认真对待。','判断','分清哪些是事实、哪些是担忧，再决定如何回应。','水'],
  ['宜珍惜','平凡日常中也藏着值得感恩的微光。','生活','留意一个被忽略的小美好，并把感谢说出口。','土'],
  ['宜调整','计划可以变化，方向不必因此失去。','节奏','重新安排优先级，给重要的事情留出空间。','金'],
  ['宜表达','你的想法值得被听见，也值得被认真打磨。','创造','把灵感记录下来，再用一个具体例子讲清它。','火'],
  ['宜放下','不属于你的责任，不必一直背在肩上。','边界','温柔地说出自己的限度，也尊重他人的选择。','水'],
  ['宜积累','看似普通的坚持，正在悄悄塑造未来。','事业','专注于可持续的努力，不追求一时的速成。','土'],
  ['宜联结','一份善意可能让彼此的距离更近。','人际','主动问候一个重要的人，真诚交流无需复杂理由。','木'],
  ['宜观察','先看清局势，再决定向哪里用力。','选择','收集必要信息，暂缓冲动判断，给思考留一点余地。','金'],
  ['宜勇敢','新的可能往往始于一次小小的尝试。','突破','选择一个风险可控的挑战，迈出试探性的第一步。','火'],
  ['宜休养','身心的状态也是前行的重要基础。','能量','安排片刻休息，照顾好睡眠、饮水与情绪。','水'],
  ['宜专注','把心力放在当下，纷杂之事便会逐渐清晰。','效率','减少一项干扰，连续投入一段完整的时间。','金'],
  ['宜包容','不同的视角，可能补足你尚未看见的部分。','关系','试着理解对方的处境，不急于给出结论。','土'],
  ['宜更新','旧方法曾经有用，也可以在今天被重新调整。','学习','找一个新知识点，带着问题去阅读或实践。','木'],
  ['宜自省','觉察不是责备，而是重新选择的开始。','内在','问问自己：这件事真正触动了我什么？','水'],
  ['宜分享','经验在交流中生长，善意在分享中延续。','合作','把有用的信息或心得分享给需要的人。','火'],
  ['宜平衡','进取与休息相辅相成，适度才更长久。','生活','检查今天的安排，给工作、关系与自己都留位置。','土'],
  ['宜清晰','明确目标，才能辨认真正值得投入的方向。','规划','写下一件本周最重要的事，以及今天能做的动作。','金'],
  ['宜等待','有些变化需要时间酝酿，不必强求立刻见效。','耐心','做好眼前可控之事，让结果在行动中慢慢显现。','水'],
  ['宜欣赏','看见自己的进步，也看见他人的闪光。','自信','记录一项最近做得不错的事，给自己真实的肯定。','火'],
  ['宜修复','关系与状态都可以从一次诚恳的调整开始。','和解','若有误会，先确认事实，再选择合适的时机沟通。','木'],
  ['宜简化','减少不必要的复杂，心力才能回到真正重要处。','整理','清理一个空间、一项待办或一个反复消耗你的念头。','金'],
  ['宜信任','信任不是盲目，而是在了解之后愿意尝试。','合作','明确彼此的期待与责任，让合作建立在沟通之上。','土'],
  ['宜启程','每个阶段都有新的入口，过去不限制未来。','方向','带着已有经验开始新尝试，不必等到万事俱备。','木'],
  ['宜温柔','对自己多一分善意，才能更从容地面对变化。','情绪','当感到疲惫时，先暂停自我批评，照顾当下的需要。','水'],
  ['宜收获','回望走过的路，才能认出正在积累的成果。','感恩','总结今天完成的事，也记下一份值得珍惜的收获。','土'],
  ['宜启思','问题不一定立刻有答案，但可以带来新的观察。','智慧','换一个角度重新提问，让思考打开更多可能。','金']
] as const;

const today = new Date();
const dateLabel = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(today);
const nav: {id:Tab;label:string;Icon:typeof Sparkles}[] = [{id:'home',label:'首页',Icon:Sun},{id:'divination',label:'占卜',Icon:Compass},{id:'discover',label:'发现',Icon:BookOpen},{id:'records',label:'记录',Icon:ScrollText},{id:'profile',label:'我的',Icon:UserRound}];


type TarotContext = 'relationship'|'reconcile'|'feelings'|'contact'|'career'|'money'|'study'|'choice'|'general';
function getTarotContext(q:string,topic:string):TarotContext {
 const v=q.toLowerCase();
 if(/复合|复合吗|挽回|前任|和好|分手/.test(v)) return 'reconcile';
 if(/对方.*(想法|感觉|心意|喜欢|爱不爱|在想什么)|喜欢我吗|爱我吗|怎么看我|在意我吗|有没有好感|真实心意|明确表达/.test(v)) return 'feelings';
 if(/联系|消息|找我|主动联系|见面|回复|靠近我|会不会来找/.test(v)) return 'contact';
 if(/继续等|还要等|值得等|该不该等|继续还是|及时止损|要不要分开|是否分手/.test(v)) return 'choice';
 if(/喜欢我|爱我|感情|恋爱|关系|对象|伴侣|暧昧|第三者|付出吗|最大的问题/.test(v)) return 'relationship';
 if(/工作|事业|职场|面试|升职|同事|创业/.test(v)) return 'career';
 if(/钱|财运|收入|投资|消费|财富/.test(v)) return 'money';
 if(/考试|学习|学业|论文|作品集|毕业/.test(v)) return 'study';
 if(/选择|要不要|该不该|是否|怎么办|怎么做|决定|去还是留/.test(v)) return 'choice';
 if(topic==='爱情关系') return 'relationship';
 if(topic==='事业方向') return 'career';
 return 'general';
}
function tarotContextName(c:TarotContext){
 return ({relationship:'感情关系',reconcile:'复合与挽回',feelings:'对方的想法与感受',contact:'联系与沟通',career:'事业与工作',money:'金钱与现实资源',study:'学习与成长',choice:'选择与行动',general:'你当前关注的事情'} as const)[c];
}
function cardSignal(card:TarotCard,reversed:boolean){
 const source=reversed?card.reversed:card.upright;
 return source.split(/[、，,·]/).filter(Boolean).slice(0,3).join('、');
}

function baseCardMeaning(card:TarotCard,reversed:boolean,context:TarotContext,position:number){
 const n=card.name;
 const isLove=['relationship','reconcile','feelings','contact'].includes(context);
 const subject=isLove?'这段关系':context==='career'?'这份工作/事业':context==='study'?'学习或考试':context==='money'?'这笔钱或财务安排':context==='choice'?'这个选择':'这件事';
 const major:Record<string,[string,string]>={
 '愚者':['你想重新开始，或还没想清楚后果就想往前冲。现在适合试探，不适合把全部筹码押上。','你可能太冲动，或迟迟不肯迈出第一步。先弄清楚风险和底线，再决定。'],
 '魔术师':['你手里有能推动事情的条件，关键是主动沟通、准备方案并付诸行动。光想不做不会有变化。','你现在可能有想法却没有落实，或说得多做得少。先完成一件看得见的事。'],
 '女祭司':['目前有信息没有说开。不要靠猜测替对方下结论，先观察、核实，再决定是否追问。','你可能忽略了明显的细节，或把担忧当成直觉。把事实问清楚。'],
 '皇后':['这件事需要耐心经营。关系里要有照顾和回应，工作里要持续投入，短时间内不要催结果。','你可能付出太多却没有照顾自己。停止单方面承担，明确说出你的需要。'],
 '皇帝':['事情需要规则和明确态度。把要求、责任、时间说清楚，不要继续靠含糊相处。','有人可能过度控制或不肯让步。硬碰硬解决不了问题，先谈清楚双方能接受的规则。'],
 '教皇':['按成熟可靠的方法处理更稳妥。找有经验的人给意见，别为了证明自己而故意冒险。','旧规则不一定适合现在。别因为别人说“应该这样”就勉强自己，先判断是否符合实际。'],
 '恋人':['双方确实需要面对一次选择或坦诚沟通。感情能否继续，取决于价值观和行动是否一致，不只是喜欢。','你们可能想要的不同，或一方迟迟不愿明确关系。不要用暧昧代替承诺。'],
 '战车':['事情可以推进，但需要一个明确目标和持续行动。不要今天主动、明天放弃，先定好节奏。','双方方向不一致，或你越着急越容易失控。先停下争执，弄清楚到底要解决什么。'],
 '力量':['不要用逼问、争吵或讨好换结果。稳定表达立场、控制冲动，比强硬施压更有效。','你已经很累，可能在勉强自己维持局面。先休息，别在情绪最差时做决定。'],
 '隐者':['对方或你自己需要空间。短时间内追问未必有用，先独立想清楚自己真正能接受什么。','冷处理可能已经变成逃避。若问题重要，就约定时间把话说清楚，不要无限期拖着。'],
 '命运之轮':['局面正在变化，可能出现新的消息或机会，但不能只等运气。准备好自己的选择。','事情容易反复，短期内不稳定。不要因为一次好转就认定问题解决，也别因一次冷淡就全盘否定。'],
 '正义':['结果要看事实和双方实际付出。把承诺、责任和边界摆到桌面上，公平处理。','目前存在不公平或信息不对称。不要替别人找借口，核对事实并保护自己的权益。'],
 '倒吊人':['现在不宜硬推。暂缓行动，换个角度看问题；但要给等待设期限，不能无限期耗下去。','你可能一直在等对方改变，却没有看到实际行动。停止无期限牺牲，重新设定底线。'],
 '死神':['旧的相处方式或计划已经走到尽头。若想继续，必须真正改变旧问题；否则更适合结束旧模式。','你还在抓住过去不放，导致问题迟迟无法处理。先承认现状，再决定要修复还是离开。'],
 '节制':['可以慢慢修复，但要一步一步来。减少情绪化反应，用稳定沟通和持续行动重建信任。','双方节奏不合，容易一方急、一方躲。先降低冲突频率，约定一个双方都做得到的改变。'],
 '恶魔':['这件事可能夹杂依赖、占有、控制或舍不得。问问自己：你想要的是这个人/机会，还是害怕失去？','你正在看见不健康的拉扯。不要再用讨好、监控或反复试探维系关系，先立边界。'],
 '高塔':['原有的问题已经暴露，不能再假装没事。短期可能有冲突或突然变化，先处理事实，不要粉饰太平。','问题虽然暂时压住，但根源还在。尽快正面处理，拖得越久越难收拾。'],
 '星星':['仍有修复或恢复信心的空间，但它需要时间和实际行动。希望存在，不代表对方一定回来或事情必定成功。','你现在容易失望，暂时看不到积极回应。先照顾好自己，不要把全部生活押在一个结果上。'],
 '月亮':['目前有误会、隐瞒或不确定因素。你还没有掌握全部信息，不适合立刻下定论。','之前不清楚的事有机会逐渐看明白。核实对方说法与实际行动，不要再靠猜。'],
 '太阳':['事情有机会变得明朗，适合坦诚表达、公开计划并争取明确回应。看实际结果，不只听好听的话。','期待可能太高，现实进展没有想象中快。把目标缩小，先确认一个具体结果。'],
 '审判':['过去的问题会再次被摆出来。若要继续，就要认真复盘并给出改变；若不愿改变，就不要重复旧循环。','你可能不敢面对真正的答案，或一直责怪自己。承认发生过什么，再做新的决定。'],
 '世界':['一个阶段有机会得到结果或告一段落。把该说的话、该完成的事处理好，再决定是否进入下一阶段。','事情还没真正收尾，仍有关键问题未解决。不要急着宣布开始新阶段，先完成该做的收尾。']
 };
 if(major[n]) return major[n][reversed?1:0];
 const suit=n.slice(0,2);
 const rank=n.slice(2);
 const suitText:Record<string,string>={
 '圣杯':isLove?'感情和情绪':'人际关系与内心感受',
 '宝剑':'沟通、判断和现实冲突',
 '权杖':'行动、热情和推进速度',
 '星币':context==='money'?'金钱、收入和实际成本':'工作、资源和长期积累'
 };
 const rankText:Record<string,string>={
 '王牌':'出现一个新机会或新的开端。可以主动试一次，但先确认对方/条件是否给出真实回应。',
 '二':'你面对两个方向，或双方需要协商。不要拖着不选，把各自的需求和条件讲明白。',
 '三':'事情需要合作和第三方支持。单靠一个人完成很困难，找出能实际帮忙的人。',
 '四':'目前更像停在原地，稳定但缺少进展。先建立规则和计划，不要只维持表面平静。',
 '五':'矛盾、竞争或失望已经出现。先处理争执的原因，不要急着争输赢。',
 '六':'过去的经验或旧人旧事再次影响现在。可以回顾，但不要因为怀念就忽略当下的问题。',
 '七':'你需要评估投入是否值得。看清事实、成本和回报，不要只凭一时冲动坚持。',
 '八':'进展来自重复练习和持续行动。把目标拆小，按计划做，不要三分钟热度。',
 '九':'你已经付出不少，接近一个阶段成果，但也可能疲惫。检查自己是否还愿意继续投入。',
 '十':'责任或压力已经累积到一个阶段。该分担就分担，该结束就收尾，不要什么都自己扛。',
 '侍从':'有新消息、新学习或试探的机会，但目前还不成熟。先确认信息，再决定是否相信。',
 '骑士':'有人正在主动推进，或事情发展得很快。留意行动是否稳定，别只看一时热情。',
 '王后':'需要成熟、细致地处理情绪或资源。照顾好自己，也观察对方是否同样愿意付出。',
 '国王':'结果取决于能否承担责任并稳定执行。要求明确、行动一致，比口头保证更重要。'
 };
 const core=rankText[rank]||'这张牌提醒你检查目前的投入、回应和实际进展。';
 const field=suitText[suit]||'当前处境';
 return reversed?field+'方面出现阻碍：'+core+'现在先别急着加码，找出卡住的具体原因。':field+'方面是这次的重点：'+core;
}


function questionSpecificLine(card:TarotCard,reversed:boolean,context:TarotContext,questionText:string,index:number,spreadType:'single'|'three'){
 const q=questionText.trim();
 if(!q) return '';
 const n=card.name;
 const contact=/联系|消息|回复|找我|主动|发信息|见面/.test(q);
 const feeling=/喜欢|爱我|心意|在意|想我|感觉|感情/.test(q);
 const reconcile=/复合|挽回|回来|复合机会|重新开始/.test(q);
 const reason=/为什么|原因|怎么会|问题出在|矛盾|冲突/.test(q);
 const outcome=/结果|能不能|会不会|是否|能否|成功|通过|录取|考上/.test(q);
 const decision=/该不该|要不要|值不值得|是否应该|选择|辞职|离职|跳槽/.test(q);
 const timing=/什么时候|多久|近期|近期内|这个月|下个月|时间/.test(q);
 const exam=/考试|考研|考证|成绩|通过|毕业|答辩/.test(q);
 const career=/工作|面试|升职|加薪|事业|offer|录用/.test(q);
 const money=/钱|收入|财务|投资|买|卖|支出|借款/.test(q);
 const isLove=['relationship','reconcile','feelings','contact'].includes(context)||contact||feeling||reconcile;
 const intent=contact?'对方是否会联系你':feeling?'对方对你的真实态度':reconcile?'这段关系是否有重新开始的条件':reason?'问题真正卡住的地方':exam?'考试或学习结果':career?'工作机会与发展':money?'金钱安排的实际结果':decision?'你现在面对的选择':timing?'事情推进的时间与节奏':outcome?'你询问的结果':'你提出的具体问题';
 let signal='';
 if(['战车','魔术师','权杖八','权杖骑士','权杖王牌','圣杯骑士'].includes(n)) signal=reversed?'牌面有行动受阻或热度不稳的意味，短期内不宜把一次动静当成确定结果。':'牌面偏向事情有机会被推动，关键在于是否出现连续、明确的行动，而不是一时冲动。';
 else if(['隐者','倒吊人','宝剑四','星币四'].includes(n)) signal=reversed?'停滞正在变成消耗；如果一直没有新行动，就需要重新设定等待期限。':'这张牌更像暂停和观望，短期不容易立刻得到明确答复，先别逼迫事情马上定局。';
 else if(['月亮','女祭司','圣杯七','宝剑七'].includes(n)) signal=reversed?'迷雾有机会散开，但仍要核实对方说法与实际行为是否一致。':'目前信息不完整，容易把希望或担心当成事实；现阶段不适合直接下定论。';
 else if(['太阳','世界','审判','正义','宝剑王牌'].includes(n)) signal=reversed?'答案可能被拖延，或现实条件还没有完全对齐，先补齐关键环节。':'事情有机会走向明朗，适合把话说清、核对条件，并争取一个可验证的结果。';
 else if(['高塔','死神','宝剑十','圣杯五'].includes(n)) signal=reversed?'表面缓和不代表根本问题消失，旧模式仍可能再次出现。':'这张牌强调转折或结束旧模式；即使结果不如期待，也需要先承认现实，再决定如何重建。';
 else if(['恋人','圣杯二','圣杯十','圣杯六'].includes(n)) signal=reversed?'双方期待可能不一致，或情感连接不足以支撑实际承诺。':'牌面强调双方的感受与选择；是否能走下去，要看彼此是否愿意给出同等回应。';
 else if(['皇帝','教皇','星币国王','星币十','星币三'].includes(n)) signal=reversed?'稳定性不足，承诺或计划可能缺少落实，先看责任有没有真正承担。':'这张牌看重长期投入和实际责任，结果要靠持续兑现，而不是口头保证。';
 else if(n.startsWith('宝剑')) signal=reversed?'沟通容易被误解、焦虑或防备打断，先把事实和情绪分开。':'关键在信息、判断与沟通；把问题具体说清，比反复猜测更能推动结果。';
 else if(n.startsWith('圣杯')) signal=reversed?'情绪可能盖过现实判断，先确认感受是否有稳定行动支撑。':'情绪和关系需求是核心，但要观察对方是否用行动回应，而不只停留在感受。';
 else if(n.startsWith('权杖')) signal=reversed?'有热情却容易后劲不足，别只看开头的积极，要观察能否持续。':'进展取决于主动性和执行力，先迈出具体一步，再看反馈是否跟上。';
 else signal=reversed?'现实条件或资源暂时不够稳，先检查成本、能力和可持续性。':'结果更依赖现实投入与持续积累，留意资源是否到位、计划能否落实。';
 const stage=spreadType==='three'?(index===0?'放在过去位置，它解释的是这类情况如何形成，而不是预言现在一定如此。':index===1?'放在现在位置，它指出此刻最需要面对的关键，不要用期待代替眼前证据。':'放在未来位置，它提示接下来可能出现的趋势，重点观察现实行动是否印证。'):'';
 const target=isLove?(contact?'联系这件事':feeling?'对方的态度':reconcile?'复合这件事':'你们的关系'):exam?'考试/学习':career?'工作发展':money?'财务安排':decision?'这个选择':intent;
 return '针对你问的「'+q+'」，这张牌回应的是'+target+'：'+signal+(stage?' '+stage:'');
}
function plainCardMeaning(card:TarotCard,reversed:boolean,context:TarotContext,position:number,questionText:string,spreadType:'single'|'three'){
 const base=baseCardMeaning(card,reversed,context,position);
 const tailored=questionSpecificLine(card,reversed,context,questionText,position,spreadType);
 return tailored?base+' '+tailored:base;
}

function applyCardToQuestion(card:TarotCard,reversed:boolean,context:TarotContext){
 const n=card.name;
 if(context==='reconcile') return reversed
  ? '对应复合问题：目前即使重新联系，也容易再次碰到之前的矛盾。关键不是还有没有感情，而是导致分手的事情有没有改变。'
  : '对应复合问题：关系有重新谈的空间，但这不等于对方已经决定回来。要看对方是否愿意谈分手原因，并提出具体改变。';
 if(context==='feelings') return reversed
  ? '对应对方心意：现阶段表现出来的态度可能犹豫、回避或前后不一。不要把偶尔的关心直接当成想认真发展。'
  : '对应对方心意：牌面偏向有关注或好感的可能，但仅凭一张牌无法确认真实想法。请用对方主动程度和持续表现来验证。';
 if(context==='relationship') return reversed
  ? '对应你们的关系：目前相处中有一方可能觉得累、受限制，或不敢把真实想法说出来。继续假装没事，只会让问题累积。'
  : '对应你们的关系：目前仍有经营空间，但不能只靠你一个人维持。关系是否变好，要看双方能否把话说开并落实承诺。';
 if(context==='contact') return reversed
  ? '对应联系这件事：对方暂时可能不愿意回应，或你们的沟通容易变成解释、争辩。此时频繁发消息不会自动换来答案。'
  : '对应联系这件事：可以尝试一次自然、具体的沟通。重点是开启对话，而不是一条消息里要求对方解释所有问题。';
 if(context==='career') return reversed
  ? '对应工作发展：当前可能卡在资源不足、沟通不顺或目标反复变化。问题未必是能力不够，先确认评价标准和实际要求。'
  : '对应工作发展：机会需要你主动争取并展示成果。把能力转化成作品、数据或明确方案，比单纯表达意愿更有说服力。';
 if(context==='study') return reversed
  ? '对应学习进度：可能存在计划过满、方法低效或注意力分散。继续熬时间不一定提高成绩，先找出最薄弱的一环。'
  : '对应学习进度：适合把目标拆成可检查的任务。完成一轮练习、修改或复盘，能比泛泛地“努力一点”更快看到进步。';
 if(context==='money') return reversed
  ? '对应财务问题：要留意隐性成本、冲动消费或回报不确定的投入。账面看起来划算，不代表实际承担得起。'
  : '对应财务问题：重点是长期可持续，而不是短期赚快钱。先比较成本、现金流和最坏情况，再决定是否投入。';
 if(context==='choice') return reversed
  ? '对应眼前选择：你可能还没掌握足够信息，或正被害怕失去某个选项的情绪牵着走。现在先补信息，不要仓促拍板。'
  : '对应眼前选择：与其一直比较，不如做一个低成本的小测试。先验证最重要的假设，再决定是否投入更多。';
 return reversed
  ? '对应你提出的事情：目前有一个关键条件没有满足。先确认问题出在信息、沟通还是执行，不要把所有责任都揽到自己身上。'
  : '对应你提出的事情：这件事有可以推动的部分。把目标说清楚，先完成一个能看到结果的小步骤，再决定后续安排。';
}
function actionForCard(card:TarotCard,reversed:boolean,context:TarotContext){
 if(context==='reconcile') return reversed
  ? '接下来：先停止连续主动联系，给彼此一点空间。把你们分开时反复争执的两三个原因写下来；只有对方愿意一起面对，才值得谈复合。'
  : '接下来：如果你确实想复合，可以只发一次平和、明确的信息，表达愿意沟通，但不乞求、不逼答复。之后看对方是否主动接续对话。';
 if(context==='feelings') return reversed
  ? '接下来：不要试探、套话或反复查看对方动态。观察对方是否主动找你、是否愿意安排见面；没有持续行动，就先按没有明确意愿处理。'
  : '接下来：给对方一个自然表达的机会，例如提出一次具体邀约。看对方是否接受、是否主动安排，而不是只听暧昧的话。';
 if(context==='relationship') return reversed
  ? '接下来：挑一件最影响相处的问题谈，不翻旧账，也不一次要求对方改变所有事。若对方拒绝沟通或持续越界，先保护自己的边界。'
  : '接下来：明确说出你希望改善的一件事，并询问对方愿不愿意一起调整。约定一个双方都能做到的行动，再看是否兑现。';
 if(context==='contact') return reversed
  ? '接下来：暂时不要补发第二、第三条消息。给对方回应空间；如果一直没有回复，就把沉默当作目前不愿沟通的信号，不要无限期等候。'
  : '接下来：发一条简短的信息，只谈一个具体话题。发出后先去做自己的事，不追问“为什么不回”，让对方用回应表明态度。';
 if(context==='career') return reversed
  ? '接下来：向负责人确认优先级、期限和交付标准，把模糊要求变成清单。先解决最影响结果的一项，不要同时铺开太多任务。'
  : '接下来：整理一份能证明能力的成果，主动争取一次沟通或反馈。把下一步目标定到本周，并留下可展示的完成结果。';
 if(context==='study') return reversed
  ? '接下来：做一次小测或限时练习，找出失分/卡住最多的部分。接下来几天只集中补这一项，暂时删掉低优先级任务。'
  : '接下来：安排一个具体学习时段，完成一组练习或一个章节，并在结束时检查正确率/完成度。用结果调整下一轮计划。';
 if(context==='money') return reversed
  ? '接下来：先暂停非必要支出和高风险投入，列出固定开销、欠款与可用余额。没有看清最坏损失前，不要追加资金。'
  : '接下来：设定可承受的预算上限，比较至少两个方案的费用和风险。任何超出预算的决定，先隔一天再确认。';
 if(context==='choice') return reversed
  ? '接下来：把还没确认的关键信息列出来，先向相关的人核实。给自己设一个决定期限，避免因为犹豫一直停在原地。'
  : '接下来：选一个可撤回、成本较低的方案先试行，设定检查日期。用真实反馈决定是否继续，不必一次决定全部未来。';
 return reversed
  ? '接下来：先暂停最让你焦虑的动作，找出一个能核实的事实或能解决的小问题。处理完再决定是否继续投入。'
  : '接下来：今天就完成一个具体步骤，例如发出必要询问、整理资料或安排时间。完成后根据实际反馈调整，不要只在脑中反复推演。';
}


function positionReading(card:TarotCard,reversed:boolean,context:TarotContext,index:number){
 const stage=index===0?'past':index===1?'present':'future';
 const name=card.name;
 const base=plainCardMeaning(card,reversed,context,index);
 const domain=context==='reconcile'?'你们分开的原因与旧关系':context==='feelings'?'对方表现出来的态度':context==='relationship'?'你们日常相处的状态':context==='contact'?'你们最近的沟通':context==='career'?'你的工作处境':context==='study'?'你的学习进度':context==='money'?'你的财务状况':context==='choice'?'你面对的选择':'这件事的发展';
 if(stage==='past'){
  const opening=reversed?'回头看，之前的问题很可能不是突然出现的。':'这张过去牌指向事情最初形成的原因。';
  const specifics=context==='reconcile'?'它更像在说：分开前已经有一些需求没有被回应，或同一个矛盾反复发生。分手不是唯一的问题，真正留下来的，是那个一直没被解决的相处模式。':context==='feelings'||context==='relationship'?'它提示你们之前的互动可能留下了一个惯性：有人习惯主动，有人习惯沉默；有人想确认关系，有人却没有给出明确答复。':context==='contact'?'之前的沟通方式可能已经让双方形成防备，例如一方追问、一方回避，后来连普通聊天也变得有压力。':context==='career'?'过去的选择、工作分配或沟通方式，可能把你带到了现在的位置。别把所有结果都归咎于最近一次失误。':context==='study'?'之前的学习习惯和时间安排正在影响现在的表现，尤其是一直没补上的基础问题。':context==='money'?'过去的消费、收入变化或没有预留的支出，可能是目前财务压力的来源。': '之前某个决定或一直拖延的问题，正在影响现在的局面。';
  return opening+specifics+' 这张牌的提醒是：先承认事情是怎样一步步走到今天的，不要只盯着最近发生的那件事。牌面关键词：'+base;
 }
 if(stage==='present'){
  const specifics=context==='reconcile'?'现在最重要的不是猜对方有没有想你，而是看对方有没有实际修复关系的动作：愿不愿意谈问题、是否承担自己的责任、能不能持续沟通。':context==='feelings'?'现在能确认的只有对方表现出来的行为。若对方忽冷忽热、只在需要陪伴时出现，就不能把这种联系直接当成认真承诺。':context==='relationship'?'目前相处的核心问题，需要落到具体行为上：谁在主动解决矛盾，谁在回避谈话，彼此的需求有没有被认真对待。':context==='contact'?'眼下的沟通状态比猜测更重要。对方是否回复、是否延续话题、是否愿意把事情说清楚，这些比一句客套话更能说明问题。':context==='career'?'现在要分清是能力问题、资源问题，还是目标和要求本身不清楚。没有弄清原因之前，单纯加班或自责不一定能改善局面。':context==='study'?'当前最该面对的是实际进度：哪些知识点不会、哪些任务没完成、哪种练习反复出错。先抓住最明显的短板。':context==='money'?'现在先看真实数字：固定支出、可用余额、欠款和潜在成本。不要因为期待回报而忽略自己能承受的损失。':'眼前真正卡住你的，是一个需要被说清楚或做出取舍的现实问题。把猜测放一边，先确认目前有哪些事实。';
  return (reversed?'这张牌指出当前有阻力，事情并没有按你期待的方向顺利发展。':'这张牌说明当前仍有可以处理的空间，但不能只靠等待。')+specifics+' 牌面关键词：'+base;
 }
 const specifics=context==='reconcile'?'接下来短期内，关系能否重新靠近，取决于对方是否愿意主动谈清楚旧问题。如果只有你发消息、解释和让步，关系即使恢复联系，也容易重复以前的模式。':context==='feelings'?'接下来不要只等一句表白或暧昧暗示。真正值得留意的是对方是否持续主动、是否安排见面，以及是否愿意把关系说清楚。':context==='relationship'?'接下来会出现一个检验关系的机会：把最在意的事情说出来，观察对方是愿意一起解决，还是继续回避。这个反应比短暂的甜蜜更有参考价值。':context==='contact'?'接下来可能出现沟通机会，但不代表所有误会会一次解决。把话题集中在一件事上，留意对方是否愿意认真回应。':context==='career'?'接下来更可能通过一次具体任务、面试、反馈或合作来检验方向。准备好能展示的成果，比反复担心结果更有用。':context==='study'?'接下来能否改善，取决于你是否针对薄弱环节练习并复盘。若只是延长学习时间，却不检查错误，进展可能仍然有限。':context==='money'?'接下来要留意实际账单、合同条件和现金流变化。不要把尚未兑现的收入当成已经到手的钱。':'接下来局面会由你的下一步选择推动。先做一个成本可控、能获得真实反馈的行动，再决定是否继续投入。';
  return (reversed?'如果目前的做法不变，类似的阻碍可能还会持续。':'如果你愿意采取具体行动，局面有机会向前推进。')+specifics+' 这不是注定发生的结果，而是当前趋势下值得提前准备的方向。牌面关键词：'+base;
}
function synthesizeThree(cards:Array<{card:TarotCard;reversed:boolean}>,context:TarotContext){
 const [p,c,f]=cards;
 const names=cards.map(x=>x.card.name+(x.reversed?'（逆位）':'（正位）'));
 const reversed=cards.filter(x=>x.reversed).length;
 const tension=p.reversed!==c.reversed||c.reversed!==f.reversed;
 const subject=context==='reconcile'?'复合':context==='feelings'?'对方的心意':context==='relationship'?'这段关系':context==='contact'?'重新联系':context==='career'?'工作发展':context==='study'?'学习或考试':context==='money'?'财务安排':context==='choice'?'眼前的选择':'这件事';
 let story='';
 if(context==='reconcile') story=reversed>=2?'这组三张牌的重点不是“还有没有感情”，而是旧问题是否真的结束。过去留下的矛盾仍在影响现在；如果现在依然只有你想把关系拉回来，对方却没有明确行动，短期复合就缺少现实基础。未来最需要验证的是：对方是否愿意主动谈分手原因，并提出具体改变。':'这组牌显示，复合并非完全没有空间，但不能把重新联系误认为关系已经修复。过去的相处问题需要被说开，现在双方要拿出实际态度；未来若能持续沟通、共同改变，才有重新开始的条件。若只有怀念，没有行动，关系仍会停在原地。';
 else if(context==='feelings') story='这组三张牌不能替对方读心，但能帮你看清互动变化：过去的相处经验影响了现在的表达方式；现在要看对方是否稳定回应，而不是偶尔热情；未来请用持续主动、兑现约定和愿意明确关系这三项行为判断，不要只凭一句话下结论。';
 else if(context==='relationship') story=reversed>=2?'关系目前的难点在于旧问题没有被真正处理。过去形成的相处习惯延续到现在，导致一方可能越来越累，另一方却没有意识到严重性。若未来仍然回避沟通、只在争吵后短暂和好，同样的问题还会回来。要改变走向，必须把一个具体矛盾谈清楚，并确认双方愿意怎么做。':'这段关系经历过磨合，但现在仍有调整空间。过去的经验让你们知道彼此在意什么；当下需要把期待和边界讲明白；未来能否稳定，取决于双方是否持续兑现承诺，而不是只在气氛好的时候表现亲密。';
 else if(context==='contact') story='三张牌呈现的是沟通从过去到未来的变化。过去的误会或互动方式可能让对话变得谨慎；现在先判断对方是否愿意回应；未来即使重新联系，也建议从一个具体、轻量的话题开始。一次回复只代表愿意沟通，不等于所有问题都解决。';
 else if(context==='career') story='这组三张牌更像一条工作进展线：过去的经验和准备决定了你现在的起点；当前的任务是找出最影响结果的能力或资源短板；未来的机会要靠可展示的成果承接。若只焦虑结果、不补齐短板，进度很难明显变化。';
 else if(context==='study') story='这组三张牌把学习过程分成了原因、现状和下一步。过去的学习方法造成了现在的基础差异；目前最重要的是找出反复出错的知识点；未来若能针对错误练习并复盘，成绩或完成度才有机会提升。只增加时长、不调整方法，效果可能有限。';
 else if(context==='money') story='这组三张牌提醒你把过去的收支习惯、当前的现金流和接下来的风险连起来看。不要只看可能得到多少，也要看必须支出多少、最坏会损失多少。未来做决定前先核对数字和条件，不要把希望当成确定收入。';
 else if(context==='choice') story='过去的经历解释了你为什么难以决定；现在真正需要比较的是两个选项的成本、收益和风险；未来不必一次押上全部，可以先做一个低成本测试，用真实反馈缩小选择范围。';
 else story='过去的经历造成了现在的局面；当前牌指出最需要处理的核心问题；未来牌提醒你，如果继续原来的做法，事情可能沿着相似方向发展。改变结果的关键，是把眼下能控制的一件事落实，而不是等待牌面替你决定。';
 const pattern=tension?'三张牌的正逆位并不完全一致，说明事情不是单向发展：有些部分正在改善，另一些问题仍未解决。':'三张牌的正逆位倾向较一致，整件事的主线相对明确，但仍要以现实行动验证。';
 const cardByCard='过去的'+p.card.name+(p.reversed?'逆位':'正位')+'：'+plainCardMeaning(p.card,p.reversed,context,0)+' 现在的'+c.card.name+(c.reversed?'逆位':'正位')+'：'+plainCardMeaning(c.card,c.reversed,context,1)+' 未来的'+f.card.name+(f.reversed?'逆位':'正位')+'：'+plainCardMeaning(f.card,f.reversed,context,2); return '牌序：'+names.join(' → ')+ '。'+cardByCard+' '+story+' '+pattern+' 因此，对“'+subject+'”最实际的判断是：不要只问结果会不会发生，先看未来一段时间里对方/环境是否出现可验证的改变。';
}

function relationshipVerdict(cards:Array<{card:TarotCard;reversed:boolean}>,context:TarotContext,questionText:string){
 const q=questionText.trim();
 const names=cards.map(x=>x.card.name+(x.reversed?'逆位':'正位'));
 const score=cards.reduce((n,x)=>n+(x.reversed?-1:1),0);
 const first=cards[0], card=first.card.name, rev=first.reversed;
 const major:Record<string,string>={
  '恋人':'恋人牌强调吸引与选择：有情感连接的可能，但关系能否落实，取决于双方是否愿意明确选择彼此。',
  '恶魔':'恶魔牌指向强烈牵引、依赖或反复拉扯：吸引力可能存在，但不能把占有、暧昧或不甘心误认成稳定承诺。',
  '节制':'节制牌强调慢慢协调：进展不会靠一次表态完成，需要双方愿意调整节奏、沟通方式和期待。',
  '高塔':'高塔牌指出旧结构正在松动：隐藏的问题很难再靠回避维持，短期更像面对冲击，而不是立刻恢复稳定。',
  '星星':'星星牌保留希望与修复空间，但它偏向缓慢恢复；期待需要由持续回应支撑。',
  '月亮':'月亮牌代表信息不完整和不安：现在容易误读信号，不能仅凭猜测认定对方的心意。',
  '太阳':'太阳牌偏向坦诚、明朗和积极互动：适合把话说开，但仍要确认双方是否有一致的期待。',
  '隐者':'隐者牌显示退后、沉默或独处需求：对方可能暂时收回表达，逼问通常不会让答案更清楚。',
  '正义':'正义牌要求对等和明确：承诺、责任与付出需要摆到台面上，不能长期由一方承担。',
  '死神':'死神牌意味着旧模式需要结束：即使重新开始，也必须改变过去导致问题的相处方式。',
  '战车':'战车牌带有主动推进的力量：若目标明确，事情有机会向前，但也要避免一方强推、另一方被动。',
  '力量':'力量牌强调克制与耐心：情绪稳定、温和但坚定的表达，比试探或施压更有用。',
  '命运之轮':'命运之轮代表局势变化：可能出现转机，但节奏不完全由你掌控，关键是准备好如何回应变化。'
 };
 const suit=card.slice(0,2);
 const suitMeaning:Record<string,string>={
  '圣杯':rev?'圣杯组逆位让情绪表达变得不顺：可能有感受却不愿说，也可能期待与回应不在同一水平。':'圣杯组正位强调情感交流：有靠近、关心或表达的空间，重点是情绪能否被认真接住。',
  '宝剑':rev?'宝剑组逆位提示沟通受阻：误会、回避或防备可能让真实想法难以说出口。':'宝剑组正位强调沟通与判断：需要把事实讲清楚，坦白对话比反复猜测更有效。',
  '权杖':rev?'权杖组逆位显示热情不稳定：可能一时冲动后退缩，行动持续性不足。':'权杖组正位带来主动性和吸引力：有推动关系的冲劲，但要看热度能否持续。',
  '星币':rev?'星币组逆位提示现实投入不足：时间、精力或责任分配可能不平衡。':'星币组正位重视实际经营：愿意花时间、兑现约定，比口头承诺更有分量。'
 };
 const evidence=major[card]||(suitMeaning[suit]||'这张牌提示关系中仍有未被说清的部分。')+(card.endsWith('五')?' 牌面也带有失落、竞争或冲突的意味，不能忽略现实中的不舒服。':card.endsWith('十')?' 长期累积的状态已经来到一个需要重新评估的阶段。':'');
 const polarity=score>0?'本组牌的正位倾向较多，事情存在推进空间，但不代表结果自动发生。':score<0?'本组牌逆位倾向较多，当前阻力更明显，短期不宜把希望押在对方突然改变上。':'牌面呈现拉扯：机会与阻力同时存在，暂时还不能下单向结论。';
 let answer='';
 if(/会不会|能不能|是否会|会主动|主动联系|找我|联系我|回复我|发消息/.test(q)){
  answer=score>0?'直接回答：有机会出现联系或回应，但更像试探性、渐进式的靠近，不宜直接等同于明确复合或承诺。':score<0?'直接回答：短期内主动联系的迹象偏弱，更可能是沉默、犹豫或断续互动。不要把偶尔出现的消息当成稳定改变。':'直接回答：目前信号不明确，可能有联系念头，却缺少足够推动力。与其反复等消息，不如给自己设定一个停止等待的时间点。';
 }else if(/喜欢|爱我|心意|在意我|好感|想法/.test(q)){
  answer=score>0?'直接回答：牌面偏向仍有好感或情绪牵引，但它还不足以证明对方准备好认真发展。请把“有感觉”和“愿意承担关系”分开看。':score<0?'直接回答：目前看不出稳定、明确的情感表达，可能存在保留、退缩或自我矛盾。不要仅凭暧昧细节替对方确认心意。':'直接回答：对方的态度仍然模糊，既不能断定完全没有感觉，也不能据此认定喜欢。需要一次清晰互动来验证。';
 }else if(/复合|挽回|重新开始|和好吗/.test(q)){
  answer=score>0?'直接回答：存在重新靠近的空间，但复合能否成立取决于旧矛盾是否被正面处理；仅仅想念彼此，不足以让关系变好。':score<0?'直接回答：目前复合条件偏弱，旧问题仍可能压过感情。若只有你在推动、对方没有承担改变的行动，不建议急着挽回。':'直接回答：复合仍处在不确定状态。先确认双方是否愿意谈清分开原因，再决定要不要重新开始。';
 }else if(/为什么|原因|矛盾|问题|冲突/.test(q)){
  answer='这次牌面把焦点放在问题的成因，而不是简单判断谁对谁错。'+(suit==='宝剑'?'沟通方式、误解或防备可能是冲突的引线。':suit==='星币'?'现实投入、时间安排或责任分配可能是冲突的引线。':suit==='圣杯'?'情绪需求没有被回应，或一方把感受藏起来，可能是冲突的引线。':suit==='权杖'?'节奏不一致、急于推进或争夺主动权，可能是冲突的引线。':'旧的相处模式与未说开的期待，可能是冲突的引线。')+'要验证这一点，请回想最近一次争执：表面争论的事情是什么，真正反复出现的需求又是什么？';
 }else if(/改变|认真|承诺|付出|行动|稳定/.test(q)){
  answer=score>0?'直接回答：有改善的可能，但要看对方能否连续兑现具体承诺，而不是只在情绪高涨时表达。':score<0?'直接回答：目前还看不到足够稳定的改变迹象。若行动仍然断断续续，先不要增加自己的投入。':'直接回答：改变意愿尚不明朗。把期待落到一件可观察的行动上，再看对方是否做到。';
 }else if(/等|等待|止损|分开|继续/.test(q)){
  answer=score>0?'直接回答：可以给关系一个有限的观察窗口，但不要无限期等待。先明确你需要看到的改变，以及自己愿意等到什么时候。':score<0?'直接回答：牌面更支持你先收回主动权，而不是继续单方面等待。若对方没有实际回应，就把精力放回自己的生活。':'直接回答：现在不适合做永久承诺。设定期限和底线，期限内看行动，期限到了就按事实决定。';
 }else{
  answer='针对你问的“'+q+'”，这组牌目前给出的倾向是：'+(score>0?'有推进空间，但仍需现实行动验证。':score<0?'阻力较明显，短期不宜乐观预设结果。':'局势未明，先不要替任何一方下定论。');
 }
 const positions=cards.length===3?'过去的'+names[0]+'说明这件事的起点；现在的'+names[1]+'反映当下最明显的状态；未来的'+names[2]+'提示下一阶段可能出现的变化。':'本次抽到'+names[0]+'，它是本次判断的主要依据。';
 return answer+'\n\n牌面依据：'+evidence+' '+positions+'\n\n整体倾向：'+polarity+'\n\n请把这个判断放回现实核对：对方是否主动发起沟通、是否兑现说过的话、是否愿意面对具体问题。塔罗提供的是反思视角，不是对他人内心或未来的确定证明。';
}
function nextTarotFollowups(context:TarotContext,questionText:string):string[]{
 const q=questionText.toLowerCase();
 if(context==='reconcile'){
  if(/改变|重新开始|复合/.test(q)) return ['对方愿意先谈清楚哪一个旧问题？','怎样判断这次改变能不能持续一个月？','如果对方回避谈过去，我该怎么回应？'];
  if(/矛盾|问题|争执|冲突/.test(q)) return ['这场矛盾里，我真正没有被理解的是什么？','对方是否看见自己需要承担的部分？','怎样谈这件事才不会再次陷入争吵？'];
  return ['如果我暂时不主动，对方会用什么行动回应？','重新建立信任最先需要补上的是什么？','我该设定怎样的复合底线？'];
 }
 if(context==='feelings'){
  if(/行动|主动|落实|认真/.test(q)) return ['对方的主动是短暂热情还是稳定投入？','我表达需求后，对方会怎样回应？','哪些行为说明对方愿意认真发展？'];
  if(/顾虑|担心|害怕|阻碍/.test(q)) return ['对方的顾虑来自现实条件还是情感犹豫？','我主动沟通会让关系更清楚吗？','哪些信号说明对方暂时不准备靠近？'];
  return ['对方会不会主动创造单独相处的机会？','对方是否愿意让关系变得明确？','我该如何表达好感又不失去边界？'];
 }
 if(context==='contact'){
  if(/回复|消息|联系|找我/.test(q)) return ['如果对方回复很冷淡，我还要继续聊吗？','怎样开启一次不带试探的沟通？','对方会不会主动延续这次对话？'];
  return ['重新联系后，最需要避免哪种沟通方式？','对方愿意谈起过去的问题吗？','怎样判断这次联系是否值得继续？'];
 }
 if(context==='relationship'){
  if(/矛盾|问题|原因/.test(q)) return ['这段关系里谁更常回避真正的问题？','你们最需要重新协商的相处规则是什么？','如果问题再次出现，我该怎样保护自己？'];
  if(/付出|承诺|行动|认真/.test(q)) return ['怎样判断对方的付出是否稳定而非一时兴起？','我应该明确提出哪一种具体需求？','如果回应仍不对等，我该如何调整投入？'];
  return ['你们目前最需要坦白的一件事是什么？','双方对这段关系的期待是否一致？','接下来一个月，什么变化最值得观察？'];
 }
 if(context==='choice') return ['继续等待的代价具体是什么？','我需要看到什么行动才愿意留下？','离开这段关系后，我最先要照顾好什么？'];
 if(context==='career') return ['我该如何证明自己已经具备这项能力？','目前最值得争取的机会在哪里？','如果计划受阻，我的备选路径是什么？'];
 if(context==='study') return ['哪类错误最值得优先复盘？','怎样检验我是否真正掌握了知识点？','接下来一周应该如何分配精力？'];
 if(context==='money') return ['这笔支出最坏情况下会带来什么影响？','我还有哪些容易忽略的隐性成本？','怎样设置一个可执行的储蓄目标？'];
 return ['这件事中有哪些事实还没有核实？','我能先做哪一步来获得真实反馈？','如果结果不如预期，我的备选方案是什么？'];
}

function buildTarotReading(cards:Array<{card:TarotCard;reversed:boolean}>,spreadType:'single'|'three',topicName:string,questionText:string){
 const context=getTarotContext(questionText,topicName);
 const labels=spreadType==='three'?['过去发生了什么','现在实际是什么状态','接下来可能怎么发展']:['这张牌给你的直接回答'];
 const details=cards.map((item,i)=>({position:labels[i]||labels[0],card:item.card,reversed:item.reversed,keywords:cardSignal(item.card,item.reversed),meaning:plainCardMeaning(item.card,item.reversed,context,i,questionText,spreadType),action:spreadType==='three'?(i===0?'回看：这张牌对应的经历，是否真的发生过？':i===1?'当下：先处理这张牌指出的核心问题。':'观察：留意这张牌提示的变化是否出现。'):actionForCard(item.card,item.reversed,context)}));
 const q=questionText.trim();
 const focus=spreadType==='three'?details[1]:details[0];
 const future=spreadType==='three'?details[2]:details[0];
 const past=spreadType==='three'?details[0]:null;
 const evidence=details.map((d,i)=>d.position+'是'+d.card.name+(d.reversed?'逆位':'正位')+'，提示'+d.meaning).join('；');
 let direct='';
 if(!q){
  direct='你没有填写具体问题，因此这次只能围绕「'+tarotContextName(context)+'」解读。当前最值得留意的是：'+focus.meaning;
 }else if(context==='reconcile'){
  direct=/对方.*(主动|联系)|会不会.*(回来|复合)|会复合吗/.test(q)
   ?'你问的是对方是否会回来。牌面不能证明对方一定会主动复合；当前关键看对方是否愿意重新开启对话，并正面处理当初分开的原因。现在牌'+focus.card.name+(focus.reversed?'逆位':'正位')+'显示：'+focus.meaning
   :/值不值得|该不该|要不要.*(挽回|复合)|我该/.test(q)
   ?'你问的是自己还要不要挽回。判断重点不是舍不舍得，而是旧问题有没有修复条件。当前牌'+focus.card.name+'给出的提醒是：'+focus.meaning
   :'你问的是复合与挽回。不能只用“还有没有感情”回答；这次牌面更指向：'+focus.meaning;
 }else if(context==='feelings'||context==='relationship'||context==='contact'){
  direct=/会不会|能不能|是否会|主动|联系|回复|消息|找我/.test(q)
   ?'你问的是对方会不会采取行动。牌面倾向为'+(focus.reversed?'目前行动力偏弱，回应可能迟疑或不连续。':'存在行动或沟通的空间，但不等于稳定承诺。')+'具体依据是'+focus.card.name+(focus.reversed?'逆位':'正位')+'：'+focus.meaning
   :/喜欢|爱我|心意|在意|感觉|想法/.test(q)
   ?'你问的是对方的真实心意。牌面只能呈现关系状态，不能读取对方内心；这张'+focus.card.name+'更像在提示：'+focus.meaning
   :/为什么|原因|矛盾|问题|冲突/.test(q)
   ?'你问的是问题出在哪里。当前牌'+focus.card.name+'把重点放在：'+focus.meaning
   :'你问的是这段关系接下来如何发展。当前状态由'+focus.card.name+'呈现：'+focus.meaning;
 }else if(context==='career'){
  direct=/面试|录取|offer|应聘/.test(q)
   ?'你问的是面试或录用结果。牌面不能保证录取；当前更需要关注岗位匹配、表达和后续反馈。'+focus.card.name+'提示：'+focus.meaning
   :/辞职|离职|跳槽|换工作/.test(q)
   ?'你问的是是否离开现在的工作。不要只看一时情绪，先核对下一份工作的确定性、收入衔接和离职成本。'+focus.card.name+'提示：'+focus.meaning
   :/升职|加薪|晋升/.test(q)
   ?'你问的是升职或加薪。关键不只是努力，而是成果是否被看见、评价标准是否明确。'+focus.card.name+'提示：'+focus.meaning
   :'你问的是事业进展。当前影响结果的核心更接近：'+focus.meaning;
 }else if(context==='study'){
  direct=/考试|考过|通过|成绩|分数/.test(q)
   ?'你问的是考试结果。牌面不能替代实际掌握程度；这次更该检查薄弱知识点、答题稳定性和剩余准备时间。'+focus.card.name+'提示：'+focus.meaning
   :/论文|毕业|答辩|作品集|作业/.test(q)
   ?'你问的是这项学习/毕业任务能否完成。真正决定进度的是要求是否明确、内容是否完成、反馈是否及时。'+focus.card.name+'提示：'+focus.meaning
   :'你问的是学习进展。当前最影响你的环节是：'+focus.meaning;
 }else if(context==='money'){
  direct=/投资|股票|基金|买入|卖出/.test(q)
   ?'你问的是投资决策。塔罗不能预测市场涨跌，也不应作为买卖依据；先看风险承受力、估值、分散程度和最坏损失。'+focus.card.name+'提示：'+focus.meaning
   :/借钱|贷款|欠款|还钱/.test(q)
   ?'你问的是借贷或还款。优先核对利率、还款期限、现金流和违约成本。'+focus.card.name+'提示：'+focus.meaning
   :'你问的是财务状况。当前需要面对的现实因素是：'+focus.meaning;
 }else if(context==='choice'){
  direct='你问的是「'+q+'」。这不是简单的好或坏二选一：当前牌'+focus.card.name+(focus.reversed?'逆位':'正位')+'指出的关键条件是：'+focus.meaning;
 }else{
  direct='你问的是「'+q+'」。由于问题涉及的具体情境还不够明确，我不会假装知道未提供的细节。就这张'+focus.card.name+(focus.reversed?'逆位':'正位')+'而言，牌面提示：'+focus.meaning;
 }
 if(spreadType==='three'){
  direct+='\n\n把三张牌连起来看：过去的'+past!.card.name+(past!.reversed?'逆位':'正位')+'说明起点是「'+past!.meaning+'」；现在的'+focus.card.name+(focus.reversed?'逆位':'正位')+'指出眼下最需要处理的是「'+focus.meaning+'」；未来的'+future.card.name+(future.reversed?'逆位':'正位')+'提示下一阶段要留意「'+future.meaning+'」。所以这次不是简单地说会或不会，而是：先处理现在牌指出的条件，再观察未来牌所代表的变化是否真的发生。';
 }else{
  direct+='\n\n这张牌给出的现实落点是：'+focus.action;
 }
 const conciseVerdict=spreadType==='three'?direct.split('\n\n把三张牌连起来看：')[0]:direct.split('\n\n这张牌给出的现实落点是：')[0];
 const verdict=conciseVerdict;
 const followups=nextTarotFollowups(context,q);
 const summary=spreadType==='three'?synthesizeThree(cards,context):'单张牌围绕你填写的问题作出回应；重点看上面的牌面依据与现实落点。';
 return {contextName:tarotContextName(context),verdict,details,summary,followups};
}
export default function App(){
 const [tab,setTab]=useState<Tab>('home');
 const [introVisible,setIntroVisible]=useState(true);
 const [introFade,setIntroFade]=useState(false);
 useEffect(()=>{const fade=window.setTimeout(()=>setIntroFade(true),3000);const hide=window.setTimeout(()=>setIntroVisible(false),3900);return()=>{window.clearTimeout(fade);window.clearTimeout(hide)};},[]);
 const [theme,setTheme]=useState<'dark'|'light'>(()=>localStorage.getItem('xz-theme')==='light'?'light':'dark');
 useEffect(()=>{localStorage.setItem('xz-theme',theme);document.documentElement.dataset.theme=theme;},[theme]);
 const [records,setRecords]=useState<RecordItem[]>(()=>{try{return JSON.parse(localStorage.getItem('xz-records')||'[]')}catch{return[]}});
 const [drawnCards,setDrawnCards]=useState<Array<{card:TarotCard;reversed:boolean}>>([]);
 const [spread,setSpread]=useState<'single'|'three'>('single');
 const [revealed,setRevealed]=useState(false);
 const [isDrawing,setIsDrawing]=useState(false);
 const [topic,setTopic]=useState('自我成长');
 const [question,setQuestion]=useState('');
 const [birth,setBirth]=useState({date:'',time:'',place:'',calendar:'公历',leap:false});
 const [baziResult,setBaziResult]=useState<BaziResult|null>(null);
 const runBazi=()=>{try{const result=calculateBazi(birth);setBaziResult(result);saveRecord('四柱命盘',result.pillars.map(p=>p.name+' '+p.gan+p.zhi+'（'+p.tenGod+'）').join(' · ')+'；日主 '+result.dayMaster+'（'+result.dayElement+'）');}catch(e){alert('排盘失败，请检查日期输入。'+String(e));}};
 const [profileName,setProfileName]=useState(()=>localStorage.getItem('xz-profile-name')||'有缘人');
 const [authSession,setAuthSession]=useState<LocalSession|null>(()=>{try{return JSON.parse(localStorage.getItem('xz-local-session')||'null')}catch{return null}});
 const [authMode,setAuthMode]=useState<'login'|'signup'>('login');
 const [authEmail,setAuthEmail]=useState('');
 const [authPassword,setAuthPassword]=useState('');
 const [authMessage,setAuthMessage]=useState('');
 const [authBusy,setAuthBusy]=useState(false);
 
 useEffect(()=>{localStorage.setItem('xz-profile-name',profileName);if(authSession?.email)localStorage.setItem('xz-profile-name-'+authSession.email,profileName)},[profileName]);
 useEffect(()=>{if(authSession?.email){localStorage.setItem('xz-birth-'+authSession.email,JSON.stringify(birth));if(baziResult)localStorage.setItem('xz-bazi-'+authSession.email,JSON.stringify(baziResult));}},[birth,baziResult,authSession]);
 const [expanded,setExpanded]=useState('bazi');
 const [localQuestion,setLocalQuestion]=useState('');
 const [localTopic,setLocalTopic]=useState('自我成长');
 const [localReading,setLocalReading]=useState('');
 const localInterpret=()=>{const q=localQuestion.trim();if(!q)return;const themes={自我成长:['成长与自我认识','把注意力从“我是否做得足够好”转向“我正在学习什么”。允许自己处于过程之中。','写下一个想改善的小习惯，并选择今天能完成的最小一步。'],爱情关系:['关系与情感沟通','关系中的答案往往藏在持续互动、尊重与边界里。先区分事实、感受和期待，再决定如何表达。','试着用“我感到……我希望……”表达需求，同时给对方回应空间。'],事业方向:['事业与行动选择','与其急着寻找唯一正确的道路，不如观察哪种选择更符合你的价值、能力和现实条件。','列出选择的收益、成本和可逆性，再做一个低风险的小实验。'],今日指引:['当下与节奏','今天适合先稳住节奏，再决定下一步。外部变化未必能立刻掌控，但注意力与行动可以逐步调整。','暂停几分钟，整理优先级，只推进最重要的一件事。']};const t=themes[localTopic as keyof typeof themes]||themes['自我成长'];const card=drawnCards.length&&revealed?drawnCards.map(x=>x.card.name+'（'+(x.reversed?'逆位':'正位')+'）').join('、'):'';const type=/要不要|该不该|是否|选择|决定|怎么办|如何|怎么/.test(q)?'选择与行动':/为什么|原因|总是|反复|困惑|担心|害怕/.test(q)?'情绪与原因':'现状与方向';const answer=/要不要|该不该|是否|选择|决定|怎么办|如何|怎么/.test(q)?'不必急着寻找一个绝对正确的答案。先比较每个选项与你的真实需求、现实成本和长期价值是否一致；如果风险可控，可以先做一个小规模尝试，再根据反馈调整。':/为什么|原因|总是|反复|困惑|担心|害怕/.test(q)?'先把事情本身、你的感受和你担心的结果分开看。反复出现的困扰可能提示某个需求没有被表达，或某个边界需要重新确认；它不意味着你做得不够好。':'先确认目前最在意的目标与阻碍。把注意力放回可观察的事实、自己的感受和能够掌握的行动，会比猜测未来更有帮助。';const result=['玄知 · 本地文化解读','主题：'+localTopic,'你的问题：'+q,'01 · 问题焦点','这次关注的是「'+type+'」。'+t[0]+'。','02 · 解读与回应',answer,t[1],'03 · 下一步建议',t[2],'可以试着写下：我希望发生什么、我能做什么、我需要什么支持。',...(card?['塔罗象征参考：'+card+'。牌面只作为思考角度，不决定你的现实答案。']:[]),'说明：应用内关键词与主题规则生成文化反思建议，不是在线 AI，也不能替代专业建议。'].join('\\n\\n');setLocalReading(result);saveRecord('本地文化解读 · '+localTopic,result);};
 const dayOfYear = Math.floor((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()) - Date.UTC(today.getFullYear(),0,1)) / 86400000);
 const fortune=useMemo(()=>fortunes[dayOfYear % fortunes.length],[dayOfYear]);
 const persist=(items:RecordItem[])=>{setRecords(items);localStorage.setItem('xz-records',JSON.stringify(items));if(authSession?.email)localStorage.setItem('xz-records-'+authSession.email,JSON.stringify(items));};
 const saveRecord=(title:string,detail:string)=>persist([{id:Date.now(),title,detail,date:dateLabel},...records]);
 const startDraw=()=>{if(isDrawing)return;setIsDrawing(true);setDrawnCards([]);setRevealed(false);const count=spread==='three'?3:1;window.setTimeout(()=>{const pool=[...tarotDeck];const picked:Array<{card:TarotCard;reversed:boolean}>=[];for(let i=0;i<count;i++){const index=Math.floor(Math.random()*pool.length);const card=pool.splice(index,1)[0];picked.push({card,reversed:Math.random()<0.5});}setDrawnCards(picked);setIsDrawing(false);},1450);};
 const currentCard=drawnCards[0]?.card??null;
 const go=(id:Tab)=>{setTab(id);window.scrollTo({top:0,behavior:'smooth'});};
 const heading=({home:'观己知心',divination:'探索指引',discover:'东方灵感',records:'心迹留存',profile:'个人空间'} as const)[tab];
 return <div className={`app-shell theme-${theme}`}>
  {introVisible&&<div className={`intro-cover ${theme==='light'?'intro-day':'intro-night'} ${introFade?'intro-fade':''}`} aria-label="玄知 XUANZHI 欢迎封面"><div className="intro-cosmos"><i className="intro-ring ring-a"/><i className="intro-ring ring-b"/><i className="intro-ring ring-c"/><div className="intro-yinyang">☯</div><span className="intro-star star-a">✦</span><span className="intro-star star-b">✧</span><span className="intro-star star-c">✦</span></div><div className="intro-brand-mark">玄</div><div className="intro-wordmark">玄知<small>XUANZHI · 东方智慧与自我探索</small></div><div className="intro-slogan"><span>心有万象</span><b>静观自知</b><p>以东方智慧为引，探索内在的更多可能</p></div><div className="intro-bottom"><span>静心 · 观己 · 启知</span><i/><small>开启你的内在旅程</small></div></div>}
  <header className="topbar"><div className="brand"><span className="brand-mark">玄</span><span><b>玄知</b><small>XUANZHI</small></span></div><button className="icon-btn theme-toggle" type="button" aria-label={theme==='dark'?'切换白天模式':'切换夜间模式'} title={theme==='dark'?'白天模式':'夜间模式'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button></header>
  <main>
   {tab==='home'&&<section className="page">
    <div className="eyebrow">{dateLabel} <span>·</span> 今日宜观心</div>
    <div className="hero"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-content"><span className="hero-kicker">A MOMENT WITH YOURSELF</span><h1>心有万象<br/><em>静观自知</em></h1><p>以东方智慧为引，探索内在的更多可能。</p><button className="gold-btn" onClick={()=>go('divination')}>开启今日探索 <ArrowUpRight size={16}/></button></div><div className="hero-seal">知<br/>己</div></div>
    <div className="section-head"><div><span className="eyebrow">YOUR DAILY INSIGHT</span><h2>今日灵签</h2></div><span className="date-chip">{fortune[4]} · 五行意象</span></div>
    <div className="daily-card"><div className="daily-symbol">☯</div><div><span className="gold-label">{fortune[0]}</span><h3>{fortune[1]}</h3><p>{fortune[2]}</p><button className="text-btn" onClick={()=>{saveRecord('今日灵签',fortune[1]+' '+fortune[2]);go('records')}}>收藏今日灵感 <ChevronRight size={14}/></button></div></div>
    <div className="section-head"><div><span className="eyebrow">CHOOSE YOUR PATH</span><h2>开始探索</h2></div><button className="text-btn" onClick={()=>go('divination')}>全部 <ChevronRight size={14}/></button></div>
    <div className="feature-grid">
     <button className="feature-card feature-bazi" onClick={()=>{setExpanded('bazi');go('divination')}}><span className="feature-icon">命</span><span className="feature-title">八字命盘</span><small>认识你的五行底色</small><ArrowUpRight size={16}/></button>
     <button className="feature-card feature-tarot" onClick={()=>{setExpanded('tarot');go('divination')}}><span className="feature-icon">卜</span><span className="feature-title">塔罗占卜</span><small>让牌面映照当下</small><ArrowUpRight size={16}/></button>
     <button className="feature-card feature-calendar" onClick={()=>go('discover')}><span className="feature-icon">节</span><span className="feature-title">节气与五行</span><small>感受自然流转</small><ArrowUpRight size={16}/></button>
     <button className="feature-card feature-insight" onClick={()=>{setExpanded('insight');go('divination')}}><span className="feature-icon">玄</span><span className="feature-title">文化解读</span><small>围绕你的问题 · 解读与建议</small><ArrowUpRight size={16}/></button>
    </div>
    <div className="quote">「知人者智，自知者明。」<small>——《道德经》</small></div>
   </section>}
   {tab==='divination'&&<section className="page"><div className="page-intro"><span className="eyebrow">DIVINATION & REFLECTION</span><h1>{heading}</h1><p>不问既定答案，先听见内心的声音。</p></div>
    <div className="tool-tabs"><button className={expanded==='bazi'?'selected':''} onClick={()=>setExpanded('bazi')}>八字命盘</button><button className={expanded==='tarot'?'selected':''} onClick={()=>setExpanded('tarot')}>塔罗抽牌</button><button className={expanded==='insight'?'selected':''} onClick={()=>setExpanded('insight')}>文化解读</button></div>
    {expanded==='bazi'&&<div className="panel"><div className="panel-heading"><span className="panel-icon">命</span><div><h2>建立你的命盘档案</h2><p>出生信息仅用于本次命理体验</p></div></div><label>出生日期</label><input type="date" value={birth.date} onChange={e=>setBirth({...birth,date:e.target.value})}/><label>出生时间（精确到分钟）</label><div className="time-entry"><input aria-label="出生时间，小时和分钟" type="time" step="60" value={birth.time==='未知'?'':birth.time} onChange={e=>setBirth({...birth,time:e.target.value})}/><button type="button" className={birth.time==='未知'?'chosen':''} onClick={()=>setBirth({...birth,time:birth.time==='未知'?'':'未知'})}>{birth.time==='未知'?'✓ 时辰未知':'时辰未知？'}</button></div><p className="hint">{birth.time==='未知'?'已选择未知时辰，命盘将显示“时柱未知”，不会猜测或补填时间。可随时取消此选项再输入时间。':'只需填写一个出生时间（例如 14:37），精确到分钟；如果不知道，请点击右侧「时辰未知」。'}</p><label>出生地点</label><input placeholder="例如：浙江杭州" value={birth.place} onChange={e=>setBirth({...birth,place:e.target.value})}/><label>历法类型</label><div className="choice-row">{['公历','农历'].map(x=><button key={x} className={birth.calendar===x?'chosen':''} onClick={()=>setBirth({...birth,calendar:x})}>{x}</button>)}</div>{birth.calendar==='农历'&&<div className="choice-row"><button className={birth.leap?'chosen':''} onClick={()=>setBirth({...birth,leap:!birth.leap})}>{birth.leap?'闰月已选':'普通月'} / 点击切换闰月</button></div>}<button className="primary-btn" disabled={!birth.date||!birth.place.trim()} onClick={runBazi}>生成四柱命盘 <Sparkles size={16}/></button><p className="hint">历法计算基于 lunar-javascript 的干支/农历/节气接口。出生地点当前用于资料标记，未做经度真太阳时校正。五行统计含天干与地支藏干，属于传统命理展示，不是科学预测。</p>{baziResult&&<div className="bazi-result"><div className="bazi-head"><span className="gold-label">YOUR FOUR PILLARS</span><h3>四柱命盘</h3><p>日主：<b>{baziResult.dayMaster} · {baziResult.dayElement}</b></p><small>公历 {baziResult.solarDate}　农历 {baziResult.lunarDate}</small></div><div className="pillar-grid">{baziResult.pillars.map(p=><div className="pillar" key={p.name}><small>{p.name}</small><b>{p.gan}</b><b>{p.zhi}</b><em>{p.tenGod}</em><span>藏干 {p.hidden.join(' ')||'—'}</span></div>)}</div><h4>五行分布 · 天干与藏干计数</h4><div className="element-chart">{Object.entries(baziResult.counts).map(([el,n])=><div className="element-row" key={el}><span>{el}</span><div className="element-track"><i style={{width:(n/Math.max(1,...Object.values(baziResult.counts))*100)+'%'}}/></div><b>{n}</b></div>)}</div><div className="ten-gods"><h4>十神关系</h4>{baziResult.pillars.map(p=><span key={p.name}>{p.name} · {p.tenGod}</span>)}</div><p className="hint">{baziResult.strengthNote}</p><button className="text-btn" onClick={()=>saveRecord('八字分析 · '+baziResult.dayMaster+'日主',JSON.stringify(baziResult))}>保存命盘分析 <ChevronRight size={14}/></button></div>}</div>}
    {expanded==='insight'&&<div className="panel ai-chat-panel"><div className="panel-heading"><span className="panel-icon">玄</span><div><h2>玄知 · 本地文化解读</h2></div></div><label>选择解读主题</label><div className="choice-row topic-row">{['自我成长','爱情关系','事业方向','今日指引'].map(x=><button key={x} className={localTopic===x?'chosen':''} onClick={()=>setLocalTopic(x)}>{x}</button>)}</div><label>写下你想探索的问题</label><textarea value={localQuestion} onChange={e=>setLocalQuestion(e.target.value)} placeholder="例如：最近面对新的选择，我该从哪些角度梳理自己的想法？"/><p className="hint">可先去塔罗抽牌并翻开牌面，再回来生成结合牌面象征的解读。内容在本地生成，不会上传问题或出生资料。</p><button className="primary-btn" disabled={!localQuestion.trim()} onClick={localInterpret}><Sparkles size={16}/>生成文化解读</button>{localReading&&<article className="culture-result"><div className="culture-result-head"><span className="gold-label">LOCAL REFLECTION · 本地生成</span><h3>围绕你的问题，给出解读与行动建议</h3><small>主题「{localTopic}」· 本地规则生成 · 非命运预测</small></div>{localReading.split('\\n\\n').filter(Boolean).map((block,i)=><div className="culture-result-item" key={i}><span className="culture-result-index">{String(i+1).padStart(2,'0')}</span><p>{block}</p></div>)}<button className="text-btn" onClick={()=>saveRecord('本地文化解读 · '+localTopic,localReading)}><ScrollText size={14}/> 保存这份解读</button></article>}<p className="hint">此功能使用内置主题模板与规则组合文本，不是真正的在线大语言模型；适合文化体验和自我反思，不作确定预测。</p></div>}
    {expanded==='tarot'&&<div className="panel tarot-panel"><span className="eyebrow">THE 78-CARD TAROT</span><h2>让牌面映照此刻</h2><p className="muted">静心想好问题，选择牌阵，翻开属于你的指引。</p>
      <div className="choice-row topic-row">{['自我成长','爱情关系','事业方向','今日指引'].map(x=><button key={x} className={topic===x?'chosen':''} onClick={()=>setTopic(x)}>{x}</button>)}</div>
      <textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="此刻，你最想了解什么？（选填）"/>
      <div className="spread-picker"><span>选择牌阵</span><div className="choice-row"><button className={spread==='single'?'chosen':''} onClick={()=>{setSpread('single');setDrawnCards([]);setRevealed(false)}}>单张指引 · 1张</button><button className={spread==='three'?'chosen':''} onClick={()=>{setSpread('three');setDrawnCards([]);setRevealed(false)}}>过去现在未来 · 3张</button></div></div>
      <div className={'tarot-tableau '+(spread==='three'?'three-card':'')}>
       {drawnCards.length===0?<div className={'deck-placeholder '+(isDrawing?'is-drawing':'')}><div className="deck-fan"><div className="back-card fan-card fan-one"><span>玄</span><small>78 CARDS · XUANZHI</small></div><div className="back-card fan-card fan-two"><span>玄</span><small>78 CARDS · XUANZHI</small></div><div className="back-card fan-card fan-three"><span>玄</span><small>78 CARDS · XUANZHI</small></div></div><p>{isDrawing?'洗牌、静心 · 正在为你抽取':'牌组已就绪 · 78 张完整牌库'}</p></div>:drawnCards.map((item,index)=><div className="drawn-slot" key={item.card.id}><span className="position-label">{spread==='three'?['过去','现在','未来'][index]:'此刻指引'}</span><button className={'flip-card '+(revealed?'is-revealed':'')} onClick={()=>setRevealed(true)} aria-label="翻开塔罗牌"><span className="flip-inner"><span className="flip-front"><span>玄</span><small>XUANZHI TAROT</small></span><span className={'flip-back '+(item.reversed?'is-reversed':'')}><small className="card-num">{item.card.number}</small><div className="tarot-art"><div className="art-orbit"></div><div className="art-sigil">{item.card.id.startsWith('major-')?['☀','✦','☾','♧','♜','☷','♡','☄','♌','☉','☯','⚖','♙','✺','⚗','♄','ϟ','☆','☽','☼','♧','♆','◎'][Number(item.card.id.split('-')[1])%23]:['✦','♡','⚔','✧'][Number(item.card.id.split('-')[0])]}</div><span>{item.card.id.startsWith('major-')?'大阿尔卡那 · 原型': ['火之权杖','水之圣杯','风之宝剑','土之星币'][Number(item.card.id.split('-')[0])]}</span></div><b>{item.card.name}</b><em>{item.card.english}</em><i>{item.reversed?'逆位':'正位'}</i></span></span></button></div>)}
      </div>
      {drawnCards.length>0&&revealed&&(()=>{const reading=buildTarotReading(drawnCards,spread,topic,question);return <div className="tarot-readings">
       <section className="tarot-verdict"><span className="gold-label">玄知 · 本次解读结论</span><h3>{reading.contextName}｜先看结论</h3><p className="verdict-question">{question.trim()||'本次没有填写具体问题，以下结合所选主题解读。'}</p><p className="verdict-answer">{reading.verdict}</p><small>以下内容依据本次抽到的牌面与正逆位展开，供你梳理现实情况。</small></section>
       <div className="tarot-card-explanations"><h3>逐张看牌｜牌面如何回应</h3>{reading.details.map((item,index)=><article className="reading" key={item.card.id}>
        <div className="reading-card-head"><span className="gold-label">{item.position}</span><span className="reading-orientation">{item.reversed?'逆位':'正位'}</span></div>
        <h3>{item.card.name} <small>{item.card.english}</small></h3>
        <p className="card-keywords">{item.keywords}</p>
        <p className="reading-insight">{item.meaning}</p>
        <p className="reading-action"><b>行动提示</b>{item.action}</p>
       </article>)}</div>
       {spread==='three'&&<section className="tarot-synthesis"><h3>三张牌综合解读</h3><p>{reading.summary}</p><p>综合判断时，别只盯着某一张“好牌”或“坏牌”。请把牌面提示与现实中的沟通、行动、时间和边界一起考虑。</p></section>}
       <section className="tarot-followups"><h3>接下来还可以继续问</h3><p>从本次结果延伸出几个更具体的问题，点击即可带入下一次抽牌：</p><div className="followup-list">{reading.followups.map((prompt,i)=><button type="button" key={prompt} onClick={()=>{setQuestion(prompt);setSpread('three');setDrawnCards([]);setRevealed(false);}}><span>{String(i+1).padStart(2,'0')}</span>{prompt}<ChevronRight size={15}/></button>)}</div></section>
       <button className="text-btn" onClick={()=>saveRecord('塔罗 · '+reading.contextName,reading.verdict+'\\n'+reading.details.map(x=>x.card.name+'（'+(x.reversed?'逆位':'正位')+'）：'+x.meaning+'  '+x.action).join('\\n')+'\\n问题：'+(question.trim()||'未填写'))}>保存本次完整解读 <ChevronRight size={14}/></button>
      </div>})()}
      <button className="primary-btn" disabled={isDrawing} onClick={()=>{if(drawnCards.length===0){startDraw()}else if(!revealed){setRevealed(true)}else{startDraw()}}}><Sparkles size={16}/>{isDrawing?'正在抽取…':drawnCards.length===0?'开始抽牌':revealed?'重新洗牌抽取':'翻开牌面'}</button>
      <p className="hint">完整78张牌，每次抽取不重复，正逆位各有随机机会。牌义用于自我反思与文化体验，不代表确定预言。</p>
     </div>}

   </section>}
   {tab==='discover'&&<section className="page"><div className="page-intro"><span className="eyebrow">KNOWLEDGE & CULTURE</span><h1>东方灵感</h1><p>从古老的时间观、自然观与民俗中，读懂东方文化的意象。</p></div><div className="discover-banner"><span>东方文化 · 自然哲思 · 民俗之美</span><h2>观天地之序<br/><em>知万物之和</em></h2><p>古人以观察自然为起点，将变化化为符号、节律与生活智慧。</p></div><div className="knowledge-list">{[
{title:'五行入门',symbol:'五行',desc:'木、火、土、金、水：一套描述关系与变化的传统思想模型。',body:['五行并非五种具体物质，而是古代哲学用来理解自然与事物关系的五类象征。木代表生发与舒展，火代表温热与向上，土代表承载与转化，金代表收敛与肃整，水代表润下与潜藏。','相生：木生火、火生土、土生金、金生水、水生木。相克：木克土、土克水、水克火、火克金、金克木。相生相克描述相互作用的关系，并非简单的好坏排名。','传统配属中，五行常与季节、方位、颜色相联系：木—春—东方—青，火—夏—南方—赤，土—长夏/中央—黄，金—秋—西方—白，水—冬—北方—黑。不同典籍与体系细节可能有所差异。','生活观察：春天留意萌发与计划，夏天感受热情与表达，秋天适合整理与收获，冬天适合休养与积蓄。可以把五行当作观察季节和状态的文化语言，不用它给自己贴固定标签。'],tip:'记忆口诀：木生火，火生土，土生金，金生水，水生木。'},
{title:'天干地支',symbol:'干支',desc:'十天干与十二地支，组成传统纪时与历法符号系统。',body:['十天干：甲、乙、丙、丁、戊、己、庚、辛、壬、癸。十二地支：子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥。','天干地支按固定顺序配合，每次各向前一位，形成六十组组合，称为六十甲子：甲子、乙丑……癸亥，再回到甲子。它常用于传统纪年，也用于纪月、纪日、纪时等系统。','地支还常与十二时辰、生肖、方位等传统配属关联。十二时辰每个约两小时；现代时间与古代时辰的换算要留意历法规则、地方时与具体算法。','干支是古人构建时间秩序的符号，不等同于现代天文学或科学预测。阅读命理内容时，宜了解文化背景与流派差异。'],tip:'十干：甲乙丙丁戊己庚辛壬癸。十二支：子丑寅卯辰巳午未申酉戌亥。'},
{title:'十二生肖',symbol:'生肖',desc:'十二种动物与地支相配，承载岁时记忆、祝愿与民间故事。',body:['生肖依次为：鼠、牛、虎、兔、龙、蛇、马、羊、猴、鸡、狗、猪，与子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥依次相配。','生肖文化源于长期的岁时传统与民间生活，常用于新年祝福、故事、艺术装饰和家族记忆。动物形象也常被赋予勤勉、勇气、灵巧、祥瑞等象征，但寓意随地域、时代与故事而变化。','生肖年份以农历传统纪年为背景。若涉及出生年份交界，需明确采用春节、立春或其他具体规则；不同民俗与命理流派对换年界限可能有不同约定。','生肖不决定一个人的性格、能力或人生际遇。可以欣赏其象征与故事，也可以把它当作认识传统节庆和民间艺术的一扇窗口。'],tip:'生肖记忆：鼠牛虎兔龙蛇马羊猴鸡狗猪。'},
{title:'节气之美',symbol:'节气',desc:'二十四节气：以太阳周年视运动划分的季节节点与生活节律。',body:['二十四节气源于对太阳周年运行和季节变化的观察。依次为：立春、雨水、惊蛰、春分、清明、谷雨；立夏、小满、芒种、夏至、小暑、大暑；立秋、处暑、白露、秋分、寒露、霜降；立冬、小雪、大雪、冬至、小寒、大寒。','节气不只是农事历法，也积累了天气经验、物候观察、饮食习俗与诗词意象。惊蛰写春雷与萌动，清明关联踏青与追思，夏至提示日长之极，秋分寓意昼夜均衡，冬至则常见团圆等地方习俗。','节气日期依据太阳黄经划分，落在公历日期附近但并非每年固定在同一天。不同地区的气候与物候也不完全一致，传统农谚更适合作为经验文化阅读，而不是精准天气预报。','现代方式可以是观察日照与温度、调整户外活动、关注睡眠和饮食、记录身边植物变化。以身体舒适与实际天气为准，不必拘泥于古法禁忌。'],tip:'四季线索：春生、夏长、秋收、冬藏。可用节气做自然观察日记。'}
].map(item=><article className="knowledge-item knowledge-article" key={item.title}><span className="knowledge-symbol">{item.symbol}</span><div className="knowledge-content"><b>{item.title}</b><small>{item.desc}</small><details><summary>展开入门 · 阅读文化知识</summary><div className="knowledge-reading">{item.body.map((p,j)=><p key={j}>{p}</p>)}<div className="knowledge-tip"><strong>小小记忆卡</strong><p>{item.tip}</p></div></div></details><button className="text-btn knowledge-save" onClick={()=>saveRecord('收藏知识 · '+item.title,item.desc+' '+item.tip)}><Heart size={14}/> 收藏这篇</button></div></article>)}</div><p className="hint">内容用于传统文化与民俗知识入门。五行、生肖与命理象征属于文化解释体系，不是科学定论，也不能据此判断个人命运。</p></section>}
   {tab==='records'&&<section className="page"><div className="page-intro"><span className="eyebrow">YOUR JOURNEY</span><h1>心迹留存</h1><p>每一次提问，都是一次认识自己的机会。</p></div><div className="record-summary"><div><b>{records.length}</b><small>探索记录</small></div><div><b>{new Set(records.map(x=>x.date)).size}</b><small>记录日期</small></div><div><b>✧</b><small>持续觉察</small></div></div>{records.length===0?<div className="empty"><ScrollText size={34}/><h3>这里还没有记录</h3><p>完成一次抽牌或收藏灵感，它们会出现在这里。</p><button className="text-btn" onClick={()=>go('divination')}>开始第一次探索 <ChevronRight size={14}/></button></div>:<div className="record-list">{records.map(r=><article className="record-item" key={r.id}><div className="record-dot"/><div><small>{r.date}</small><h3>{r.title}</h3><p>{r.detail}</p></div><button aria-label="删除记录" onClick={()=>persist(records.filter(x=>x.id!==r.id))}>×</button></article>)}</div>}</section>}
   {tab==='profile'&&<section className="page"><div className="page-intro"><span className="eyebrow">PERSONAL SPACE</span><h1>个人空间</h1><p>让每一次探索，都从了解自己开始。</p></div><div className="profile-card"><div className="avatar">玄</div><div><input className="name-input" value={profileName} onChange={e=>setProfileName(e.target.value)} aria-label="昵称"/><small>保持好奇，温柔自知</small></div><Stars size={23}/></div><div className="panel user-system"><div className="panel-heading"><span className="panel-icon"><UserRound size={20}/></span><div><h2>{authSession?'已登录本地账户':'玄知账户'}</h2><p>{authSession?authSession.email:'注册或登录，资料仅保存在当前浏览器'}</p></div></div>{!authSession&&<><div className="choice-row"><button className={authMode==='login'?'chosen':''} onClick={()=>{setAuthMode('login');setAuthMessage('')}}>登录</button><button className={authMode==='signup'?'chosen':''} onClick={()=>{setAuthMode('signup');setAuthMessage('')}}>注册</button></div><label>邮箱 / 账户名</label><input type="email" autoComplete="username" placeholder="输入邮箱" value={authEmail} onChange={e=>setAuthEmail(e.target.value)}/><label>密码（至少 8 位）</label><input type="password" autoComplete={authMode==='login'?'current-password':'new-password'} placeholder="设置或输入本地密码" value={authPassword} onChange={e=>setAuthPassword(e.target.value)}/><button className="primary-btn" disabled={!authEmail.trim()||authPassword.length<8||authBusy} onClick={async()=>{setAuthBusy(true);setAuthMessage('');const email=authEmail.trim().toLowerCase();try{const accounts=readAccounts();if(authMode==='signup'){if(accounts.some(x=>x.email===email)){setAuthMessage('这个账户已注册，请直接登录。');return;}const salt=randomSalt();const passwordHash=await passwordDigest(authPassword,salt);accounts.push({email,salt,passwordHash,createdAt:new Date().toISOString()});localStorage.setItem(accountKey,JSON.stringify(accounts));const session={email};setAuthSession(session);localStorage.setItem('xz-local-session',JSON.stringify(session));const saved=JSON.parse(localStorage.getItem('xz-records-'+email)||'[]');persist(saved);setProfileName(localStorage.getItem('xz-profile-name-'+email)||'有缘人');try{setBirth(JSON.parse(localStorage.getItem('xz-birth-'+email)||'null')||{date:'',time:'',place:'',calendar:'公历',leap:false});setBaziResult(JSON.parse(localStorage.getItem('xz-bazi-'+email)||'null'));}catch{}setAuthMessage('注册成功，已自动登录。账户与资料仅保存在此浏览器。');}else{const account=accounts.find(x=>x.email===email);if(!account){setAuthMessage('未找到该账户，请先注册。');return;}const passwordHash=await passwordDigest(authPassword,account.salt);if(passwordHash!==account.passwordHash){setAuthMessage('密码不正确，请重试。');return;}const session={email};setAuthSession(session);localStorage.setItem('xz-local-session',JSON.stringify(session));const saved=JSON.parse(localStorage.getItem('xz-records-'+email)||'[]');setRecords(saved);localStorage.setItem('xz-records',JSON.stringify(saved));setProfileName(localStorage.getItem('xz-profile-name-'+email)||'有缘人');try{setBirth(JSON.parse(localStorage.getItem('xz-birth-'+email)||'null')||{date:'',time:'',place:'',calendar:'公历',leap:false});setBaziResult(JSON.parse(localStorage.getItem('xz-bazi-'+email)||'null'));}catch{}setAuthMessage('登录成功，已载入此账户在当前浏览器保存的记录。');}}catch(e){setAuthMessage('账户操作失败：'+String(e));}finally{setAuthBusy(false);setAuthPassword('');}}}>{authBusy?'处理中…':authMode==='login'?'登录账户':'创建账户'}</button><p className="hint">纯本地账户，无服务器、无联网验证。清除浏览器数据或更换设备后，账户和资料无法恢复。请勿使用重要或重复密码。</p></>}{authSession&&<><p className="hint">当前为本地账户。占卜记录、命盘与昵称保存在此浏览器中，不会上传。</p><button className="text-btn" onClick={()=>{localStorage.setItem('xz-records-'+authSession.email,JSON.stringify(records));localStorage.setItem('xz-profile-name-'+authSession.email,profileName);setAuthSession(null);localStorage.removeItem('xz-local-session');setRecords([]);localStorage.setItem('xz-records','[]');setAuthMessage('已退出登录。')}}>退出登录 <ChevronRight size={14}/></button><button className="text-btn" onClick={()=>{if(!confirm('注销此本地账户并删除它在当前浏览器中的记录？此操作不可恢复。'))return;localStorage.setItem(accountKey,JSON.stringify(readAccounts().filter(x=>x.email!==authSession.email)));localStorage.removeItem('xz-records-'+authSession.email);localStorage.removeItem('xz-profile-name-'+authSession.email);localStorage.removeItem('xz-birth-'+authSession.email);localStorage.removeItem('xz-bazi-'+authSession.email);setAuthSession(null);localStorage.removeItem('xz-local-session');setRecords([]);persist([]);setProfileName('有缘人');setAuthMessage('本地账户已注销并删除相关资料。')}}>注销本地账户并删除资料 <Trash2 size={14}/></button></>}{authMessage&&<p className="auth-message">{authMessage}</p>}</div><div className="settings-list"><button onClick={()=>go('divination')}><span>出生资料与命盘管理</span><ChevronRight/></button><button onClick={()=>go('records')}><span>我的探索记录</span><ChevronRight/></button><button onClick={()=>{const blob=new Blob([JSON.stringify({profileName,records,birth,baziResult},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='xuanzhi-my-data.json';a.click();URL.revokeObjectURL(url)}}><span>导出我的全部数据</span><ChevronRight/></button><button onClick={()=>{if(confirm('确定清空此浏览器中的玄知记录与命盘资料？此操作不可撤销。')){localStorage.removeItem('xz-records');localStorage.removeItem('xz-profile-name');setRecords([]);setProfileName('有缘人');setBaziResult(null);setAuthMessage('本地数据已清除。')}}}><span>删除本地数据</span><Trash2/></button></div><div className="privacy-note"><b>隐私与数据管理</b><p>账户、昵称、命盘和占卜记录均保存在当前浏览器本地，不会上传至服务器。可以导出、删除资料或注销本地账户。更换设备、清除浏览器数据后无法恢复。</p></div><p className="version">玄知 XUANZHI · Preview 0.2.0</p></section>}
  </main>
  <nav className="bottom-nav">{nav.map(({id,label,Icon})=><button key={id} className={tab===id?'active':''} onClick={()=>go(id)}><Icon size={20} strokeWidth={tab===id?2.2:1.6}/><small>{label}</small></button>)}</nav>
 </div>;
}
