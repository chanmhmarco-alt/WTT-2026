// Restrict input to single exercises. Long symbolic work runs in a disposable worker.
importScripts('algebra.js');
onmessage=({data:raw})=>{
 try{
  let s=raw.toLowerCase().replace(/[?？]/g,'').replace(/^(please\s+)?(what is |calculate |solve |evaluate |simplify |解方程|計算)/,'').replaceAll('²','^2').replaceAll('³','^3').replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('π','pi').trim();
  const command=s.match(/^(differentiate|derive|integrate|factorise|factorize|factor|expand|diff|微分|積分|展開|因式分解|d\/dx)\s*/)?.[0]||'';
  s=s.slice(command.length).replace(/\s*dx$/,'').replace(/\s+/g,'');
  if(s.length>120||!s||/[^\d.+*/()a-z=^%-]/.test(s)||s.split('=').length>2||/\^{2}|\^\d{4}|\^.*\^.*\^.*\^|\d{20}/.test(s))throw Error();
  if(s.replace(/sqrt|cos|sin|tan|exp|log|abs|pi|x|e/g,'').match(/[a-z]/))throw Error();
  s=s.replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
  const math=q=>nerdamer(q),show=a=>a.toString().replace(/\*/g,'·').replace(/\^2(?!\d)/g,'²').replace(/\^3(?!\d)/g,'³');
  let out;
  if(s.includes('=')){
   const [l,r]=s.split('=');
   if(!l||!r||!s.includes('x'))throw Error();
   const f=math('expand(('+l+')-('+r+'))'),roots=nerdamer.solve(f.toString(),'x');
   let values=roots.toString().slice(1,-1).split(',').filter(Boolean);

   out='Bring the terms to one side.\n'+show(f)+' = 0\n';
   if(f.toString().includes('x^2')&&nerdamer.diff(f,'x',3).toString()==='0'){
    const a=Number(nerdamer.diff(f,'x',2).evaluate().text())/2,b=Number(nerdamer.diff(f,'x').evaluate({x:0}).text()),c=Number(f.evaluate({x:0}).text());
    if(a&&Number.isFinite(a+b+c)){
     out+='\na = '+a+'   b = '+b+'   c = '+c+'\nDiscriminant b² − 4ac = '+(b*b-4*a*c)+'\nx = (−b ± √(b² − 4ac)) / (2a)\n'
     const D=b*b-4*a*c;
     if(D<0){postMessage(out+'No real roots. The discriminant is negative.');return}
     values=[...new Set(['+','-'].map(sign=>math('('+(-b)+sign+'sqrt('+D+'))/('+(2*a)+')').toString()))];
    }
   }
   values=values.filter(v=>{
    const check=Number(f.evaluate({x:v}).text('decimals'));
    return Number.isFinite(check)&&Math.abs(check)<1e-7
   });
   if(!values.length){postMessage('No real solution was verified. Check the equation and its domain.');return}
   out+='\n'+values.map(v=>{
    const check=Number(f.evaluate({x:v}).text('decimals'));
    return 'x = '+show(v)+(Math.abs(check)<1e-7?'   ✓ verified':'   · check domain')
   }).join('\n')
  }else if(command){
   const op=/diff|derive|微|dx/.test(command)?'diff':/int|積/.test(command)?'integrate':/exp|展/.test(command)?'expand':'factor';
   const result=math(op+'('+s+(['diff','integrate'].includes(op)?',x':'')+')');
   out=show(result)+(op==='integrate'?' + C':'')
  }else{
   const result=math(/^simplify/i.test(raw)?'simplify('+s+')':s);out=show(result);
   if(!s.includes('x')){
    const decimal=result.evaluate().text('decimals',10);
    if(decimal!==String(result)&&Number.isFinite(+decimal))out+='\n≈ '+decimal
   }
  }
  if(!out||out.length>900||/undefined|NaN|Infinity/.test(out))throw Error();
  postMessage(out)
 }catch{postMessage('Try 2x^2-7x+3=0, factor x^2-9, integrate x^2 or sin(pi/6). Use radians and one variable x.')}
}
