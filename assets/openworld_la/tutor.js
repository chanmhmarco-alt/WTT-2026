window.Tutor=(()=>{
'use strict';
const base=new URL('pocket/',document.currentScript.src);
let inference;
const history=[
 ['Ancient Egypt|pharaoh|古埃及','Around 3100 BCE, Upper and Lower Egypt were united under early dynastic rulers. Regular Nile flooding supported grain farming, taxation and state building. The Giza pyramids belong to the Old Kingdom.'],
 ['Mesopotamia|sumer','Between the Tigris and Euphrates, Sumerian cities grew through irrigation and trade. Cuneiform records from the late fourth millennium BCE preserve accounts and laws.'],
 ['Qin|秦始皇|秦朝','In 221 BCE Qin Shi Huang completed the conquest of the other Warring States. Central commanderies, standardized weights and a common script strengthened imperial rule. The dynasty fell in 206 BCE.'],
 ['Han dynasty|silk road|漢朝','The Han dynasty lasted from 206 BCE to 220 CE, with the Xin interruption. Diplomatic missions under Emperor Wu expanded connections with Central Asia. The Silk Roads were a network of exchanges.'],
 ['Ancient Greece|athens|democracy','Fifth-century BCE Athens used assemblies and juries with direct participation by adult male citizens. Women, enslaved people and resident foreigners were excluded.'],
 ['Roman Empire|fall of rome|rome fall','Augustus established imperial rule in 27 BCE. In the west, fiscal pressures, internal conflicts and invasions weakened central control. The deposition of Romulus Augustulus in 476 CE marks a conventional endpoint. The eastern empire continued until 1453.'],
 ['Islamic golden age|abbasid','After 750, Abbasid rulers helped make Baghdad a centre of scholarship. Translators and scholars developed mathematics, astronomy and medicine through exchange across many languages.'],
 ['Black Death|plague','In 1347–1351 the Black Death killed a large share of Europe’s population. Labour shortages strengthened some workers’ bargaining power. Social and economic outcomes varied regionally.'],
 ['Ming dynasty|zheng he|鄭和','The Ming ruled from 1368 to 1644. Zheng He led seven voyages from 1405 to 1433 that projected power and developed diplomatic and trading ties across the Indian Ocean.'],
 ['Renaissance|文藝復興','From about the 14th to the 16th centuries, humanism, patronage and printing helped spread renewed interest in classical literature, art, science and observation across Europe.'],
 ['Industrial revolution|工業革命','Industrialization accelerated in Britain from the late 18th century. Coal, capital, trade, mechanized textiles and steam power supported factory growth. Urbanization increased wages for some and created severe working and housing problems.'],
 ['American revolution|declaration of independence','British taxation and disputes over representation helped trigger war in 1775. The colonies declared independence on 4 July 1776. The Treaty of Paris recognized American independence in 1783.'],
 ['French revolution|法國大革命','Debt, unequal taxation, food prices and disputes over representation converged in 1789. The Estates-General and storming of the Bastille preceded abolition of monarchy in 1792, the Terror and Napoleon’s coup in 1799.'],
 ['Opium War|鴉片戰爭','Trade disputes, Britain’s opium trade and Qing suppression of it led to the First Opium War of 1839–1842. The Treaty of Nanjing opened five treaty ports and ceded Hong Kong Island to Britain.'],
 ['Hong Kong|香港','Britain acquired Hong Kong Island in 1842 and southern Kowloon in 1860, then leased the New Territories for 99 years in 1898. Japan occupied Hong Kong from 1941 to 1945. The 1984 Joint Declaration preceded the transfer of sovereignty to China on 1 July 1997.'],
 ['Meiji restoration|明治維新','In 1868 power shifted from the Tokugawa shogunate to a new imperial government. Centralization, conscription, schooling and industrial policies transformed Japan and supported overseas expansion.'],
 ['1911 revolution|xinhai|辛亥革命','The Wuchang uprising on 10 October 1911 sparked provincial breaks with the Qing. The Republic of China was founded in January 1912 and the last emperor abdicated in February.'],
 ['World War II|World War 2|WWII|WW2|Second World War|二戰|第二次世界大戰','Japanese expansion brought full-scale war in China in 1937. Germany invaded Poland on 1 September 1939, triggering war in Europe. Expansionism and failed collective security were key causes. Nazi Germany perpetrated the Holocaust. Germany surrendered in May 1945 and Japan formally surrendered on 2 September 1945.'],
 ['World War I|World War 1|WWI|WW1|First World War|一戰|第一次世界大戰','Militarism, rival alliances, imperial competition and nationalism raised tensions. The assassination of Archduke Franz Ferdinand in Sarajevo on 28 June 1914 triggered the July Crisis. Mobilization widened the conflict. The armistice took effect on 11 November 1918. The Versailles treaty followed in 1919.'],
 ['Cold War|冷戰','After 1945 the USA and USSR competed over security, influence and economic systems. The Berlin blockade, Korean War and Cuban Missile Crisis illustrate the rivalry. The Berlin Wall fell in 1989. The Soviet Union dissolved in 1991.'],
 ['United Nations|聯合國','The UN Charter entered into force on 24 October 1945. The General Assembly represents all members. The Security Council has primary responsibility for international peace and security.'],
 ['Chinese history|中國歷史','A short sequence for revision is Qin unification in 221 BCE, Han, the period of division, Sui and Tang, Song, Yuan, Ming, Qing, the 1911 Revolution and the founding of the People’s Republic in 1949.'],
 ['Berlin Wall|柏林圍牆','East Germany began building the Berlin Wall on 13 August 1961 to halt departures through West Berlin. Public pressure, reforms and a confused announcement helped open the crossings on 9 November 1989. Germany reunified in October 1990.']
];
const problems=[
 ['Solve 2x² − 7x + 3 = 0. Give the smaller root.',.5,'Factor into (2x − 1)(x − 3).'],
 ['A price rises by 20% then falls by 20%. What percentage of the initial price remains?',96,'Multiply 1.2 by 0.8 and convert to a percentage.'],
 ['Find the sum of 3 + 6 + … + 60.',630,'There are 20 terms. Multiply 20 by (3 + 60) / 2.'],
 ['What is log₂ 128?',7,'2 raised to the seventh power is 128.'],
 ['A fair coin is tossed three times. Give the probability of exactly two heads as a decimal.',.375,'Three orders out of eight give exactly two heads.'],
 ['Find the derivative of x³ − 4x at x = 2.',8,'Substitute 2 into 3x² − 4.'],
 ['Evaluate the integral of 3x² between 1 and 3.',26,'Use the change in x³, so 27 − 1.'],
 ['Two perpendicular sides measure 5 and 12. Find the hypotenuse.',13,'Use the square root of 25 + 144.'],
 ['What is the determinant of [[4, 3], [2, 5]]?',14,'Multiply the main diagonal and subtract 3 × 2.'],
 ['Find the coefficient of x² in (1 + x)⁵.',10,'Choose two of five factors to supply x.']
];
function exercise(q){
 const txt=q.toLowerCase().trim().replace(/^(please |calculate |find |what is |the )+/,'').replace(/[?？]$/,'');
 const arr=(txt.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number),[a,b,n,d]=arr;
 const fmt=x=>+x.toPrecision(9);
 if(/^(mean|median|standard deviation|statistics|平均|標準差|中位數)/.test(txt)&&arr.length){
  const sorted=arr.slice().sort((x,y)=>x-y),sum=arr.reduce((x,y)=>x+y,0),k=arr.length;
  const mean=sum/k,ss=arr.reduce((r,x)=>r+(x-mean)**2,0);
  return 'n = '+k+'　Σx = '+sum+'\nMean = Σx / n = '+fmt(mean)+'\nMedian = '+fmt((sorted[Math.floor(k/2)]+sorted[Math.ceil(k/2)-1])/2)+'\nPopulation S.D. = √(Σ(x − μ)² / n) = '+fmt(Math.sqrt(ss/k))
 }
 if(/^(determinant|det\b|行列式)/.test(txt)&&arr.length===4)return 'det = ad − bc\n= ('+a+')('+d+') − ('+b+')('+n+')\n= '+(a*d-b*n);
 if(/^(hypotenuse|斜邊)/.test(txt)&&arr.length===2&&a>0&&b>0)return 'By Pythagoras, c = √(a² + b²)\n= √('+fmt(a*a+b*b)+')\n≈ '+fmt(Math.hypot(a,b));
 if(/^(arithmetic series|geometric series)/.test(txt)&&arr.length===3&&Number.isInteger(n)&&n>0&&n<1000){
  if(txt.startsWith('arithmetic'))return 'a = '+a+'　d = '+b+'　n = '+n+'\nSₙ = n(2a + (n − 1)d) / 2\n= '+fmt(n*(2*a+(n-1)*b)/2);
  return 'a = '+a+'　r = '+b+'　n = '+n+'\nSₙ = '+(b===1?'na':'a(1 − rⁿ) / (1 − r)')+'\n= '+fmt(b===1?a*n:a*(1-b**n)/(1-b))
 }
 if(/^\d+\s*(choose|C)\s*\d+$/i.test(txt)&&a<=170&&b<=a){
  let c=1;for(let i=1;i<=Math.min(b,a-b);i++)c=c*(a-i+1)/i;
  return 'nCr = n! / (r! (n − r)!)\n= '+Math.round(c)
 }
 const trig=txt.match(/^(sin|cos|tan)\s*\(?(-?\d+(?:\.\d+)?)\s*(degrees|°|deg)\)?$/);
 if(trig){
  if(trig[1]==='tan'&&Math.abs(a%180)===90)return 'Undefined. The cosine is zero.';
  const v=Math[trig[1]](a*Math.PI/180);
  return trig[1]+'('+a+'°) ≈ '+fmt(Math.abs(v)<1e-13?0:v)
 }
}

function solve(s){
 const a=exercise(s);if(a)return Promise.resolve(a);
 return new Promise(resolve=>{
  const worker=new Worker(new URL('solve.js',base));
  const finish=answer=>{worker.terminate();clearTimeout(timer);resolve(answer)};
  const timer=setTimeout(()=>finish('This expression took too long. Try a smaller example.'),4500);
  worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish('Maths worker unavailable. Please reload the game.');worker.postMessage(s)
 })
}
function fact(q){
 const a=q.toLowerCase().replace(/\s+/g,' ');
 return history.find(([keys])=>keys.toLowerCase().split('|').some(k=>a.includes(k)))
}
function place(q){
 const s=q.toLowerCase();
 return Streets.points.filter(p=>s.includes(p.name.toLowerCase())||p.name.toLowerCase().includes(s)).sort((a,b)=>b.name.length-a.name.length)[0]||
  Streets.points.find(p=>p.name.toLowerCase().includes((s.match(/google|anthropic|openai|billionaires|festival island|apple|nvidia|spectrum|aurora|lumina/)||['--'])[0]))
}
async function ask(q,name,prev,render){
 const dest=place(q),computed=exercise(q);if(computed)return computed;
 if(/where am i|my location|我在哪/i.test(q))return 'You are near '+Streets.snap(Metro.actor).e.r.name+'. Open Maps to see your live position.';
 if(/afford|my budget|買得起/i.test(q)){
  const homes=AIValley.homes.filter((n,j)=>state.city.cash>=AIValley.prices[j]&&!(state.city.valley||[]).includes('home'+j));
  return formatCash(state.city.cash)+' available. '+(homes.length?'You can buy '+homes.join(', ')+'.':'No unowned homes within budget.')
 }
 if(dest&&/route|drive|take me|where|navigate|find|go to|directions|去|路線/i.test(q)){
  const r=Streets.route(Metro.actor,dest),names=[...new Set(r.path.map(n=>n.r.name))];
  return {text:dest.name+' · '+Math.round(r.m)+' m on road\n'+names.join(' → ')+'\nWalk the last '+Math.round(r.g.d)+' m from the road.',dest}
 }
 if(/^[\s\d.()=xπ+*-]|^(solve|simplify|calculate|differentiate|derive|integrate|factor|expand|diff|sin\(|cos\(|tan\(|sqrt\(|log\(|微分|解方程|計算|積分|d\/dx)|^what is \d/i.test(q)&&!/^explain/i.test(q))return solve(q);
 const info=fact(q);
 if(info)return info[1]+(name==='Claude'?'\n\nStudy prompt · Separate a long-term cause from the immediate trigger. Which evidence supports each?':'')+'\n\nFree City revision notes · '+info[0].split('|')[0];
 if(/^(hi|hello|hey|你好)[!. ]*$/i.test(q))return 'Hello! I can solve an equation, look up history notes or find a route in Free City.';
 if(!Metro.store('model'))return 'This question needs the optional local language model. Tap Install AI once, or try a city route, a history topic or an equation.';
 return (await load()).ask(q,prev,render)
}
async function load(){return inference ||= await import(new URL('inference.js',base).href)}
async function install(progress){await (await load()).prepare(progress);Metro.store('model',true)}
return {ask,install,solve,problems,history,stop:()=>inference?.stop(),release:()=>inference?.release()}
})();
