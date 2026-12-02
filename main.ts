import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs'
import{join}from'node:path'
const E={};['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].forEach(c=>E[c]={e:c})
const isE=v=>v!==null&&typeof v=='object'&&v.e!==undefined
const fin=x=>Number.isFinite(x)?x:E['#NUM!']
const NT=n=>n===0?'0':String(Number(n.toPrecision(15)))
const toNum=v=>{const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return typeof v==='number'?v:v===null?0:isE(v)?v:v===!0||v===!1?v?1:0:m?Number(m[1])/(m[2]?100:1):E['#VALUE!']}
const toText=v=>''+v===v?v:v===null?'':isE(v)?v:v===!0||v===!1?v?'TRUE':'FALSE':NT(v)
const toBool=v=>v===!0||v===!1?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:E['#VALUE!']
const rank=v=>typeof v==='number'?0:''+v===v?1:2
const order=(a,b)=>{if(a===null&&b===null)return 0;if(a===null)a=[0,'',!1][rank(b)];if(b===null)b=[0,'',!1][rank(a)];const x=rank(a),y=rank(b);if(x!==y)return x<y?-1:1;if(x===2)return a===b?0:a?1:-1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b)}
const whole=v=>{const w=toNum(v);return isE(w)?w:Math.trunc(w)}
function parseFormula(src,deps){
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let i=0,j=0,T=[];
for(;;){R.lastIndex=i;const m=R.exec(src);if(!m)break;i=R.lastIndex;
if(m[1]!=null)T.push(['l',+m[1]]);
else if(m[2]!=null)T.push(['l',m[2].slice(1,-1).replace(/""/g,'"')]);
else if(m[3]!=null){const x=m[3].replace(/\$/g,'');
if(x.includes(':')){const[a,b]=x.split(':'),A=a.charCodeAt(0)-64,B1=+a.slice(1),C=b.charCodeAt(0)-64,D=+b.slice(1),c1=Math.min(A,C),r1=Math.min(B1,D),c2=Math.max(A,C),r2=Math.max(B1,D),g=['g',c1,r1,c2,r2];deps.r.push(g.slice(1));T.push(g)}
else{const c=x.charCodeAt(0)-64,r=+x.slice(1),n=['r',c,r];deps.s.push([c,r]);T.push(n)}}
else if(m[4]!=null)T.push(['w',m[4].toUpperCase()]);
else T.push(m[5])}
const at=()=>T[j];
const Bn=(o,f)=>()=>{let a=f();for(;;){const x=at();if(o.includes(x)){j++;a=['b',x,a,f()]}else return a}};
const S=()=>{const x=at();return (x=='-'||x=='+')?(j++,['n',x,S()]):pr()};
const Pc=()=>{let a=S();for(;;){const x=at();if(x=='%'){j++;a=['p',a]}else return a}};
function pr(){const x=at();
if(x=='('){j++;const a=C();if(at()==')')j++;return a}
if(x[0]!='w'){j++;return x}
j++;const w=x[1];
if(at()=='('){j++;const a=[];
if(at()!=')')for(;;){a.push(C());if(at()==','){j++;continue}break}
if(at()==')')j++;return['f',w,a]}
return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:x}
const Pw=Bn(['^'],Pc),M=Bn(['*','/'],Pw),A=Bn(['+','-'],M),Y=Bn(['&'],A),C=Bn(['=','<>','<','>','<=','>='],Y);
return C()}
function constantOf(t){return t[0]=="'"?t.slice(1):t=="TRUE"?true:t=="FALSE"?false:/^-?\d+(\.\d+)?$/.test(t)?+t:t}function makeSheet(o){const A=[],M={},V={},X={},L=[],Y=E['#NAME?'],Z=E['#DIV/0!'],W=E['#NUM!'];let F,s,k,i,j,a,u,v,w,p,h;for(const[a,b,c,d]of o)k=b*1e3+c,d[0]!='='?V[k]=constantOf(d):(s={s:[],r:[]},M[k]=A.push([a,b,c,parseFormula(d.slice(1),s),s])-1,L.push([a,b,c]));const n=A.length,G=[],S=[],T=[];for(i=0;i<n;i++){h=G[i]=[];for(const[c,r]of A[i][4].s)j=M[c*1e3+r],j!=null&&h.push(j);for(const[a,b,c2,d2]of A[i][4].r)for(j=0;j<n;j++)A[j][1]>=a&&A[j][1]<=c2&&A[j][2]>=b&&A[j][2]<=d2&&h.push(j)}const g=(c,r)=>(k=c*1e3+r,i=M[k],k in V?V[k]:i==null?null:X[i]?E['#CIRC!']:V[k]=e(A[i][3])??0),D=i=>{S[i]=1,T.push(i);for(const j of G[i])S[j]==1?T.slice(T.indexOf(j)).forEach(x=>X[x]=1):S[j]||D(j);T.pop(),S[i]=2},e=n=>{const t=n[0];return t=='l'?n[1]:t=='r'?g(n[1],n[2]):t=='g'?E['#VALUE!']:t=='w'?Y:t=='n'||t=='p'?(a=e(n[t=='n'?2:1]),t=='n'&&n[1]=='+'?a:(w=toNum(a),isE(w)?w:t=='n'?0-w:w/100)):t=='f'?Object.hasOwn(F,n[1])?F[n[1]](n[2]):Y:b(n[1],e(n[2]),e(n[3]))},b=(o,x,y)=>(o=='&'?(u=toText(x),isE(u)?u:(v=toText(y),isE(v)?v:u+v)):'=<>'.includes(o[0])?(isE(x)?x:isE(y)?y:(p=order(x,y),o=='='?p==0:o=='<>'?p!=0:(p=o[0]=='<'?p:-p,o[1]=='='?p<=0:p<0))):(isE(u=toNum(x))?u:isE(v=toNum(y))?v:(p={'+':u+v,'-':u-v,'*':u*v}[o])!=null?fin(p):o=='/'?v==0?Z:fin(u/v):u==0&&v==0?W:u==0&&v<0?Z:(p=u**v,p!=p?W:fin(p)))),R=n=>n[0]=='g'||n[0]=='r'?[n[1],n[2],n[3]??n[1],n[4]??n[2]]:null,H=q=>{const o=[];for(let i=q[1];i<=q[3];i++)for(let j=q[0];j<=q[2];j++)o.push(g(j,i));return o};for(i=0;i<n;i++)S[i]||D(i);F=makeF(e,g,R,H);return{get:g,formulas:L}}
function makeF(e,g,r,c){const V=E['#VALUE!'],A=E['#N/A'],R=E['#REF!'],U=E['#NUM!'],L=a=>a.length,N=(a,l)=>L(a)>=l&&L(a)<l+2,Z=isE,T=toNum,X=toText,B=toBool,W=whole,Y=v=>typeof v=='number',G=function*(a){for(const u of a){const q=r(u);for(const v of q?c(q):[e(u)])yield[v,!!q]}},ag=m=>a=>{const x=[];for(let[v,h]of G(a)){v=h?v:T(v);if(Z(v))return v;(!h||Y(v))&&x.push(v)}const s=x.reduce((p,v)=>p+v,0);return m>1?x.reduce((p,v)=>(m==2?v<p:v>p)?v:p,x[0]??0):m?x.length?fin(s/x.length):E['#DIV/0!']:fin(s)},lk=(v,l,t,f)=>{let i=-1;for(const[j,x]of l.entries()){if(x!==null&&!Z(x)&&rank(x)==rank(v)){const o=order(x,v);if(t){if(o*t>0)break;i=j}else if(!o)return f(j)}}return i<0?A:f(i)},P=(a,l,v,q)=>N(a,l)?(v=e(a[0]),q=r(a[1]),Z(v)?v:v===null?A:q?[v,q]:V):V,tx=m=>(a,t,n)=>(m?!N(a,1):L(a)!=1)?V:(t=X(e(a[0])),Z(t)?t:!m?t.length:(n=L(a)==2?W(e(a[1])):1,Z(n)?n:n<0?V:m==1?t.slice(0,n):n?t.slice(-n):'')),dp=(m,o=0)=>(a,n,d,x)=>L(a)!=1?V:(n=T(e(a[0])),Z(n)?n:(d=Math.floor(n),x=d<61||d>2958465?0:new Date((d-25569)*864e5),x?x['getUTC'+m]()+o:U));
return{SUM:ag(0),AVERAGE:ag(1),MIN:ag(2),MAX:ag(3),COUNT:a=>{let n=0;for(const[v,h]of G(a))n+=Y(v)||!h&&(v===!0||v===!1||typeof v=='string'&&!Z(T(v)));return n},IF:(a,b)=>N(a,2)?(b=B(e(a[0])),Z(b)?b:b?e(a[1]):L(a)==3?e(a[2]):false):V,VLOOKUP:(a,p,v,q,j,b)=>(p=P(a,3),Z(p)?p:(v=p[0],q=p[1],j=W(e(a[2])),b=L(a)==4?B(e(a[3])):1,Z(j)?j:Z(b)?b:j<1?V:j-1>q[2]-q[0]?R:lk(v,c([q[0],q[1],q[0],q[3]]),b,k=>g(q[0]+j-1,q[1]+k)))),INDEX:(a,q,i,j,k)=>N(a,2)?(q=r(a[0]),q?(i=W(e(a[1])),j=L(a)==3?W(e(a[2])):q[1]==q[3]&&q[2]>q[0]?(k=i,i=1,j=k):1,Z(i)?i:Z(j)?j:i<1||j<1?V:i-1>q[3]-q[1]||j-1>q[2]-q[0]?R:g(q[0]+j-1,q[1]+i-1)):V):V,MATCH:(a,p,v,q,t)=>(p=P(a,2),Z(p)?p:(v=p[0],q=p[1],t=L(a)==3?W(e(a[2])):1,Z(t)?t:q[1]!=q[3]&&q[0]!=q[2]?A:lk(v,c(q),t,k=>k+1))),CONCAT:a=>{let s='',t;for(const[v]of G(a)){if(Z(t=X(v)))return t;s+=t}return s},LEN:tx(0),LEFT:tx(1),RIGHT:tx(2),DATE:(a,p,w,s)=>L(a)!=3?V:(p=a.map(u=>W(e(u))),w=p.find(Z),w||(s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569,p[0]<1900||p[0]>9999||s<61||s>2958465?U:s)),YEAR:dp('FullYear'),MONTH:dp('Month',1),DAY:dp('Date')}}
const formatValue=v=>isE(v)?v.e:v===!0?'TRUE':v===!1?'FALSE':typeof v=='string'?JSON.stringify(v):v===null?'0':v+'';
let i,I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';for(const id of readdirSync(I).sort()){const cs=readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n').filter(s=>s).map(s=>[s.slice(0,i=s.indexOf('\t')),s.charCodeAt(0)-64,+s.slice(1,i),s.slice(i+1)]);const sh=makeSheet(cs);mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',sh.formulas.map(f=>f[0]+'\t'+formatValue(sh.get(f[1],f[2]))+'\n').join(''))}
