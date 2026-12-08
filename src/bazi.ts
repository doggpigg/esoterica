import { Solar, Lunar } from 'lunar-javascript';
export type Pillar={name:string;gan:string;zhi:string;element:string;tenGod:string;hidden:string[]};
export type BaziResult={pillars:Pillar[];dayMaster:string;dayElement:string;counts:Record<string,number>;strengthNote:string;solarDate:string;lunarDate:string};
const stemElement:Record<string,string>={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
const polarity:Record<string,number>={甲:1,丙:1,戊:1,庚:1,壬:1,乙:0,丁:0,己:0,辛:0,癸:0};
const hidden:Record<string,string[]>={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
const elements=['木','火','土','金','水'];
function god(day:string,other:string){const a=stemElement[day],b=stemElement[other],same=polarity[day]===polarity[other];if(a===b)return same?'比肩':'劫财';if(elements[(elements.indexOf(a)+1)%5]===b)return same?'食神':'伤官';if(elements[(elements.indexOf(a)+2)%5]===b)return same?'偏财':'正财';if(elements[(elements.indexOf(a)+3)%5]===b)return same?'七杀':'正官';return same?'偏印':'正印';}
export function calculateBazi(input:{date:string;time:string;calendar:string;place:string;leap?:boolean}):BaziResult{
 const [y,m,d]=input.date.split('-').map(Number);let lunar:Lunar;
 if(input.calendar==='农历')lunar=Lunar.fromYmd(y,input.leap?-m:m,d);
 else{const [hh,mm]=input.time&&input.time!=='未知'?input.time.split(':').map(Number):[12,0];lunar=Solar.fromYmdHms(y,m,d,hh,mm,0).getLunar();}
 const solar=lunar.getSolar();\n const timedLunar=input.time&&input.time!=='未知'?Solar.fromYmdHms(solar.getYear(),solar.getMonth(),solar.getDay(),...input.time.split(':').map(Number),0).getLunar():lunar;\n const ec=timedLunar.getEightChar(),day=ec.getDayGan(),vals=[ec.getYear(),ec.getMonth(),ec.getDay(),input.time&&input.time!=='未知'?ec.getTime():''];
 const pillars:Pillar[]=vals.map((v,i)=>{if(!v)return{name:'时柱',gan:'—',zhi:'—',element:'未知',tenGod:'未知',hidden:[]};const gan=v.charAt(0),zhi=v.charAt(1);return{name:['年柱','月柱','日柱','时柱'][i],gan,zhi,element:stemElement[gan],tenGod:i===2?'日主':god(day,gan),hidden:hidden[zhi]||[]};});
 const counts:Record<string,number>={木:0,火:0,土:0,金:0,水:0};pillars.forEach(p=>{if(p.element!=='未知')counts[p.element]++;p.hidden.forEach(g=>counts[stemElement[g]]++);});
 return{pillars,dayMaster:day,dayElement:stemElement[day],counts,strengthNote:'五行数量按四柱天干与地支藏干统计，未纳入季节旺衰、根气、合冲刑害等综合权重；不直接判定身强身弱。',solarDate:input.calendar==='公历'?input.date:solar.toYmd(),lunarDate:lunar.toString()};
}