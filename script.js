const input=document.querySelector('#expression'), result=document.querySelector('#result'), history=document.querySelector('#history');
let degrees=true, ans=0;
const keys=['DEG','(',')','DEL','AC','sin','cos','tan','log','ln','√','x²','^','!','%','7','8','9','÷','π','4','5','6','×','e','1','2','3','−','Ans','0','.','EXP','+','='];
const insert={sin:'sin(',cos:'cos(',tan:'tan(',log:'log(',ln:'ln(', '√':'sqrt(', 'x²':'^2',EXP:'E',Ans:'ans','×':'*','÷':'/','−':'-'};
function evaluate(source){
 const tokens=source.match(/\d*\.?\d+(?:E[+-]?\d+)?|[a-z]+|π|[()+*/^!%\-]/g)||[];
 if(tokens.join('')!==source.replace(/\s/g,''))throw Error('Invalid input');
 let i=0; const take=()=>tokens[i++];
 const angle=x=>degrees?x*Math.PI/180:x;
 const funcs={sin:x=>Math.sin(angle(x)),cos:x=>Math.cos(angle(x)),tan:x=>{if(Math.abs(Math.cos(angle(x)))<1e-12)throw Error('Undefined');return Math.tan(angle(x))},log:Math.log10,ln:Math.log,sqrt:Math.sqrt};
 function atom(){let t=take(),v;if(t==='('){v=expr();if(take()!==')')throw Error('Missing )')}else if(t in funcs){if(take()!=='(')throw Error('Expected (');v=funcs[t](expr());if(take()!==')')throw Error('Missing )')}else if(t==='π')v=Math.PI;else if(t==='e')v=Math.E;else if(t==='ans')v=ans;else if(t&&/^\d*\.?\d+(?:E[+-]?\d+)?$/.test(t))v=Number(t);else throw Error('Invalid expression');while(['!','%'].includes(tokens[i])){if(take()==='%')v/=100;else{if(!Number.isInteger(v)||v<0||v>170)throw Error('Invalid factorial');let f=1;for(let j=2;j<=v;j++)f*=j;v=f}}return v}
 function power(){let v=atom();if(tokens[i]==='^'){take();v=v**unary()}return v}
 function unary(){if(tokens[i]==='-'){take();return -unary()}if(tokens[i]==='+'){take();return unary()}return power()}
 function term(){let v=unary();while(['*','/'].includes(tokens[i])){let op=take(),r=unary();v=op==='*'?v*r:v/r}return v}
 function expr(){let v=term();while(['+','-'].includes(tokens[i])){let op=take(),r=term();v=op==='+'?v+r:v-r}return v}
 const v=expr();if(i!==tokens.length||!Number.isFinite(v))throw Error('Math error');return v;
}
function calculate(){if(!input.value.trim())return;try{const original=input.value;ans=evaluate(original);result.textContent=Number(ans.toPrecision(12));if(!history.querySelector('button'))history.textContent='';const item=document.createElement('button');item.textContent=original+' = '+result.textContent;item.onclick=()=>{input.value=original;input.focus()};history.prepend(item)}catch(e){result.textContent=e.message}}
for(const key of keys){const b=document.createElement('button');b.textContent=key;b.className=key==='='?'equal':key==='AC'?'clear':'+−×÷^'.includes(key)?'op':'';b.onclick=()=>{if(key==='=')calculate();else if(key==='AC'){input.value='';result.textContent='0'}else if(key==='DEL'){let a=input.selectionStart,z=input.selectionEnd;input.setRangeText('',a===z?Math.max(0,a-1):a,z,'end')}else if(key==='DEG'){degrees=!degrees;b.textContent=degrees?'DEG':'RAD';document.querySelector('#status').textContent=b.textContent}else{input.setRangeText(insert[key]||key,input.selectionStart,input.selectionEnd,'end')}input.focus()};document.querySelector('#keys').append(b)}
input.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='='){e.preventDefault();calculate()}if(e.key==='Escape'){input.value='';result.textContent='0'}});document.querySelector('#theme').onclick=()=>document.body.classList.toggle('light');document.querySelector('#clearHistory').onclick=()=>history.textContent='No calculations yet.';
