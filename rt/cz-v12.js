/* 컴퓨존 진도 대시보드 v12 · 2026-12-11 — 루티 관리자 화면에서 로더 북마크로 불러 씀 */
(function(){function czdash(){
const RUN=Date.now()+Math.random();window.__czRun=RUN;if(window.__czT)clearInterval(window.__czT);const alive=()=>window.__czRun===RUN;
// 컴퓨존 전용 진도 대시보드 — 접수일 기준, 준수기한 수도권(강서직영FDC) D+2 · 지방 D+3 (일요일·공휴일 제외 영업일)
const API='https://api-prod.flowfix.co.kr/api/v1/admin/orders',SUP='https://api-prod.flowfix.co.kr/api/v1/suppliers',CK='flowfix-admin-access-token',VER="v12",VDATE="2026-12-11";
const MAXD=60,MAIN='강서직영FDC',SECOND='S-2-중앙',LIM_MAIN=2,LIM_LOCAL=3;
const WS={REDISPATCH_WAITING:'재출고대기',VENDOR_RETURN_COMPLETED:'반품완료',RECEIPT_CONFIRMED:'접수확정',GATHERING_INBOUND_COMPLETED:'집하입고완료',INBOUND_COMPLETED:'입고완료',CENTER_OUTBOUND_COMPLETED:'센터출고',DRIVER_OUTBOUND_WAITING:'기사출고대기',DRIVER_OUTBOUND_COMPLETED:'기사출고',WORK_IN_PROGRESS:'작업중',WORK_COMPLETED:'작업완료',COLLECTING:'회수중',COLLECTION_COMPLETED:'회수완료',RETURN_COMPLETED:'반납완료',CANCELLED:'취소'};
const OS={PENDING_RECEIPT:'접수대기',GATHERING_WAITING:'집하대기',GATHERING_CONFIRMED:'집하확정',DIRECT_RECEIPT:'직송접수',RECEIPT_COMPLETED:'접수완료',RECEIPT_FINALIZED:'직송확정',CANCEL_REQUESTED:'취소요청',CANCELLATION_REQUESTED:'취소요청',RESCHEDULED:'재약속',COMPLETED:'완료',CANCELLED:'취소'};
const UNCOLLECTED=['PENDING_RECEIPT','RECEIPT_CONFIRMED'],CUT_RECEIPT='18:40',CUT_GATHER=21;
const OPEN=['REDISPATCH_WAITING','PENDING_RECEIPT','RECEIPT_CONFIRMED','GATHERING_INBOUND_COMPLETED','INBOUND_COMPLETED','CENTER_OUTBOUND_COMPLETED','DRIVER_OUTBOUND_WAITING','DRIVER_OUTBOUND_COMPLETED','WORK_IN_PROGRESS','COLLECTING'];
// v11(사용자 2026-11-27): 컴퓨존이 집하 뒤에 취소한 건은 배송 보류·반품 대상이라 반드시 걸러냄. 단계는 운송장 상태(취소로 바뀌었으면 원래 상태·출고일·완료일·입고일)로 판단
const CXO=['CANCELLED','CANCEL_REQUESTED','CANCELLATION_REQUESTED'],ST_HUB=['GATHERING_INBOUND_COMPLETED','INBOUND_COMPLETED','CENTER_OUTBOUND_COMPLETED','DRIVER_OUTBOUND_WAITING','REDISPATCH_WAITING','RETURN_COMPLETED'],ST_OUT=['DRIVER_OUTBOUND_COMPLETED','WORK_IN_PROGRESS','COLLECTING'],ST_DLV=['WORK_COMPLETED','COLLECTION_COMPLETED'];
const cxFin=x=>x.o==='CANCELLED'&&x.w==='CANCELLED'&&(!x.ws||x.ws==='CANCELLED');
const CXA=['out','dlv','hub','unk'],CXR={out:0,dlv:1,hub:2,unk:3,ret:4},CXN={out:'기사 출고 후 취소',dlv:'완료 후 취소',hub:'센터 보관 중 취소',unk:'집하 기록 있음',end:'컴퓨존 반품 완료',pre:'집하 전 취소'};
const cxDo=x=>x.cs==='out'?(x.rv?'회수 중지 — 기사에게 바로 연락':'배송 중지 — 기사에게 바로 연락'):x.cs==='dlv'?(x.rv?'회수품 처리 확인':'고객에게서 회수 필요'):x.cs==='hub'?'배송 보류 → 컴퓨존 반품':x.cs==='unk'?'실물 위치 확인 후 보류·반품':x.cs==='ret'?'다음 컴퓨존 반품에 포함':'';
const isDone=w=>w==='WORK_COMPLETED'||w==='COLLECTION_COMPLETED'||/^(DELIVERY|COURIER|PARCEL|CARRIER)[A-Z_]*COMPLETED$/.test(w||'');
// 2026~2027 공휴일·대체공휴일(추정 목록, 화면 맨 아래 설정에서 고칠 수 있음)
const HOL0=['2026-01-01','2026-02-16','2026-02-17','2026-02-18','2026-03-02','2026-05-05','2026-05-25','2026-06-03','2026-06-06','2026-07-17','2026-08-15','2026-08-17','2026-09-24','2026-09-25','2026-09-26','2026-10-03','2026-10-05','2026-10-09','2026-12-25','2027-01-01','2027-02-06','2027-02-08','2027-02-09','2027-03-01','2027-05-05','2027-05-13','2027-07-17','2027-07-19','2027-08-16','2027-09-14','2027-09-15','2027-09-16','2027-10-04','2027-10-09','2027-10-11','2027-12-25','2027-12-27'],HOLV=3,LABOR=['2026-05-01','2027-05-01','2027-05-03'];
// v9: 노동절(5/1)은 공휴일이지만 배송하므로 목록에서 뺌(사용자 2026-11-27). v8: 제헌절(7/17) 공휴일(2026년부터, 인사혁신처 2026-04-28)과 대체공휴일, 토요일에 겹친 공휴일 추가(2027은 우주항공청 2027 월력요항). 예전에 저장한 목록에도 한 번 합쳐 넣음
// v8: 토요일에 겹친 공휴일(현충일·광복절·개천절·설날·한글날·성탄절)을 추가. 예전에 저장한 목록에도 한 번 합쳐 넣음
const REASONS=['재고 미도착','집하 지연','고객 부재·연락두절','고객 일정 변경','기사 일정 부족','주소·연락처 오류','상품 문제(파손·오배송)','기타'];
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('cz_'+k)||'null');localStorage.setItem('cz_'+k,JSON.stringify(v))}catch(e){return null}};
const S={draft:LS('draft')||{},usel:new Set(),rows:[],from:'',to:'',center:LS('center')||'',meth:'',busy:false,err:'',last:null,min:LS('min')||0,next:0,seller:null,sname:'',hol:new Set(LS('hol')||HOL0),rec:LS('rec')||{},gas:LS('gas')||'',gk:LS('gk')||'',gsv:LS('gsv')||'',urec:LS('urec')||{},unTab:'open',unDay:'',pn:null,pnBack:[],pnBig:false,vrDay:'',vrW:{},unMsg:'',who:LS('who')||'',DD:{},accF:'all',accLate:false,info:'',sheetMsg:''};
// 기본 연결(2026-11-25 사용자 지정): 설정을 비워 두면 이 값을 씀
const GAS0='https://script.google.com/macros/s/AKfycbwW7pbZKLC5jq46r087j6iChm0J8_CdkaBoaATkbJeEfRSYOSnRVQXLtDctlBnxotgB/exec',GSV0='https://docs.google.com/spreadsheets/d/12HjWhUcrD_B9E4DQFgBAPaZ6SWOr_Pej2VYzpBMBfVY/edit';
const gasOk=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u||''),isSheetUrl=u=>/^https:\/\/docs\.google\.com\/spreadsheets\/d\//.test(u||'');
{const hv=LS('holv')||1;if(hv<HOLV){if(LS('hol')){if(hv<2)for(const d of HOL0)S.hol.add(d);for(const d of LABOR)S.hol.delete(d);LS('hol',[...S.hol].sort())}LS('holv',HOLV)}}
{if(isSheetUrl(S.gas)){if(!S.gsv)S.gsv=S.gas;S.gas=''}if(!S.gas)S.gas=GAS0;if(!S.gsv)S.gsv=GSV0;LS('gas',S.gas);LS('gsv',S.gsv)}
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NF=new Intl.NumberFormat('ko-KR'),f=n=>NF.format(Number(n)),pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
// 날짜·시각: 시간대 표시(Z, +09:00 등)가 있으면 한국시간으로 바꿔서 자름, 없으면 그대로
const kst=v=>{if(!v)return '';v=String(v);if(/(Z|[+-]\d\d:?\d\d)$/.test(v)){const d=new Date(v);if(!isNaN(d))return new Date(d.getTime()+9*36e5).toISOString().slice(0,19)}return v.replace(' ','T')},d10=v=>kst(v).slice(0,10),t5=v=>kst(v).slice(11,16);
const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const addD=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date()),WK='일월화수목금토',wd=s=>s.slice(5)+' ('+WK[new Date(s+'T00:00:00').getDay()]+')';
const off=s=>new Date(s+'T00:00:00').getDay()===0||S.hol.has(s);
const BDC=new Map(),memo=(k,fn)=>{let v=BDC.get(k);if(v===undefined){v=fn();BDC.set(k,v)}return v};
const addBD=(s,n)=>memo('a'+s+'|'+n,()=>{let t=s,k=0;while(k<n){t=addD(t,1);if(!off(t))k++}return t});
const bdBetween=(a,b)=>memo('b'+a+'|'+b,()=>{let n=0,t=a;if(!a||!b||b<=a)return 0;while(t<b){t=addD(t,1);if(!off(t))n++;if(n>400)break}return n});
const nextBD=s=>addBD(s,1);
// 집하일: 월~금만(토·일·공휴일은 집하 없음, 사용자 2026-11-27). 배송 기한은 토요일 포함 그대로
const offG=s=>{const w=new Date(s+'T00:00:00').getDay();return w===0||w===6||S.hol.has(s)},nextGD=s=>memo('g'+s,()=>{let t=addD(s,1);while(offG(t))t=addD(t,1);return t});
function token(){const c=document.cookie.split(';').map(x=>x.trim()).find(x=>x.indexOf(CK+'=')===0);return c?decodeURIComponent(c.slice(CK.length+1)):''}
// 동시에 최대 POOL개만 요청(서버 부담 조절), 429·503이면 1·2·3초 쉬고 다시
function pool(n){let a=0;const q=[];const nx=()=>{while(a<n&&q.length){a++;const [fn,res,rej]=q.shift();Promise.resolve().then(fn).then(res,rej).finally(()=>{a--;nx()})}};return fn=>new Promise((res,rej)=>{q.push([fn,res,rej]);nx()})}
const POOL=3,prog=()=>{S.donep++;S.info='불러오는 중 '+S.donep+'/'+S.totp+'쪽';stamp()};
async function api(q,tr){tr=tr||0;const tk=token();if(!tk)throw new Error('LOGIN');const r=await fetch(API+q,{headers:{Authorization:'Bearer '+tk}});if(r.status===401||r.status===403)throw new Error('LOGIN');if((r.status===429||r.status===503)&&tr<3){await new Promise(z=>setTimeout(z,1000*(tr+1)));return api(q,tr+1)}if(!r.ok)throw new Error('서버 응답 '+r.status);return (await r.json()).data||{}}
async function findSeller(){const tk=token();if(!tk)throw new Error('LOGIN');
 for(const c of ['?supplierType=SELLER','']){try{const r=await fetch(SUP+c,{headers:{Authorization:'Bearer '+tk}});if(!r.ok)continue;const j=await r.json(),d=j.data,arr=Array.isArray(d)?d:d&&(d.items||d.content||d.list)||[];
  const x=arr.map(x=>({id:String(x.id??x.supplierId??''),name:String(x.name??x.supplierName??'')})).find(x=>x.name.indexOf('컴퓨존')>=0);if(x){S.seller=x.id;S.sname=x.name;return}}catch(e){}}
 throw new Error('NOSELLER')}
function slim(r){const w=r.waybillStatusDisplayCode||r.waybillStatus||'',o=r.orderStatus||'',c=String(r.centerName||'').trim()||'센터 미지정',rd=d10(r.receiptDate)||d10(r.orderDate);
 const x={id:r.key||r.waybillId||r.waybillNumber,wb:r.waybillNumber||'',on:r.orderNumber||'',c:c,g:String(r.gatheringPlaceName||'').trim(),m:r.serviceMethod||'',w:w,o:o,rd:rd,noRd:!r.receiptDate,
  wd:d10(r.workCompletedDate),od:d10(r.driverOutboundCompletedDate),ad:d10(r.assignmentDate),drv:String((r.mainDriver&&r.mainDriver.name)||r.driverName||'').trim(),rc:r.recipientName||'',pn:r.productName||r.orderDisplayName||'',
  ext:String(r.externalWaybillNumber||''),od0:d10(r.orderDate)||rd,rt:t5(r.receiptDate),
  rv:/변심|CHANGE.?OF.?MIND/i.test(String(r.serviceMethod||'')),ib:d10(r.orderInboundDate),ws:String(r.waybillStatus||'')};
 x.cx=/CANCEL/i.test(o)||/CANCEL/i.test(w)||/CANCEL/i.test(x.ws);x.vrt=w==='VENDOR_RETURN_COMPLETED'||x.ws==='VENDOR_RETURN_COMPLETED';x.rdw=/^RE.?(DISPATCH|OUTBOUND|DELIVER)\w*WAIT/.test(w)||/^RE.?(DISPATCH|OUTBOUND|DELIVER)\w*WAIT/.test(x.ws);x.rtn=!x.cx&&!x.vrt&&(/^RETURN/.test(w)||/^RETURN/.test(x.ws)||/\dR$/i.test(x.ext));x.rtd=x.rtn&&(w==='RETURN_COMPLETED'||x.ws==='RETURN_COMPLETED');x.x=x.cx||(x.vrt&&!x.rv)||x.rtn;
 if(x.x&&!x.rtn){const w1=[w,x.ws].filter(s=>s&&!/CANCEL/i.test(s)),has=a=>w1.some(s=>a.includes(s));x.cs=x.vrt?'end':has(ST_DLV)||w1.some(isDone)||x.wd&&!has(ST_HUB)&&!has(ST_OUT)?'dlv':has(ST_OUT)?'out':has(ST_HUB)?'hub':x.od?'out':x.ib||!w1.every(s=>UNCOLLECTED.includes(s))||(!w1.length&&(x.ad||x.drv))?'unk':'pre';x.act=CXA.includes(x.cs)}
 {const b=rd&&rd>x.od0?rd:x.od0;x.gd=!b?'':offG(b)?nextGD(b):b===rd&&x.rt>CUT_RECEIPT?nextGD(b):b}x.ok=o!=='GATHERING_WAITING'&&o!=='PENDING_RECEIPT'&&!x.x;x.col=x.ok&&!UNCOLLECTED.includes(w);if(x.rtn){x.ok=true;x.col=true}
 x.done=!x.x&&(isDone(w)||o==='COMPLETED'||(x.rv&&x.vrt));x.metro=c===MAIN;x.lim=x.metro?LIM_MAIN:LIM_LOCAL;return x}
function judge(L){const t=today();for(const x of L){x.due=x.rd?addBD(x.rd,x.lim):'';
 if(x.x){x.st='cx';continue}
 if(x.nd){x.due='';x.ov=0;x.el=0;x.st=x.done?'dn':'nd';continue}
 if(x.done){x.st=!x.wd?'dn':x.wd<=x.due?'dn':'dl';x.ov=x.st==='dl'?bdBetween(x.due,x.wd):0;continue}
 if(!x.rd){x.el=0;x.st='in';x.ov=0;continue}x.el=bdBetween(x.rd,t);x.st=t<x.due?'in':t===x.due?'td':'ov';x.ov=x.st==='ov'?Math.max(1,bdBetween(x.due,t)):0}}
async function pull(q,run,label){const pg=p=>run(()=>api(q+'&page='+p+'&size=1000')).then(d=>{prog();return d});
 const d=await pg(1),n1=(d.items||[]).length;let tp=d.totalPages?d.totalPages:(n1>=1000?2:1);
 if(tp>100){S.warn=(S.warn||'')+(label||'')+' 10만 건을 넘어 일부만 읽었습니다. ';tp=100}
 S.totp+=tp-1;const rest=[];for(let p=2;p<=tp;p++)rest.push(pg(p));const all=[d,...await Promise.all(rest)];
 if(!d.totalPages){let p=tp;while((all[all.length-1].items||[]).length>=1000&&p<100){p++;S.totp++;all.push(await pg(p))}}
 return all.flatMap(x=>x.items||[])}
async function getJ(path,tr){tr=tr||0;const tk=token();const r=await fetch('https://api-prod.flowfix.co.kr/api/v1/admin/'+path,{headers:{Authorization:'Bearer '+tk}});if((r.status===429||r.status===503)&&tr<3){await new Promise(z=>setTimeout(z,1000*(tr+1)));return getJ(path,tr+1)}if(!r.ok)throw new Error('서버 응답 '+r.status);return (await r.json()).data||{}}
async function loadExtra(run,to,base,pf){const fr=addD(to,-29),o={fr:fr};
 // v12: 스캔 뒤 등록된 운송장이 기간(접수일) 밖이면 미등록으로 남던 문제 — 스캔 기간(30일+1일) 중 기간 앞쪽 접수분의 외부 운송장번호만 따로 받아 대조
 const xf=addD(fr,-1),exQ=base&&pf>=xf?(S.totp++,pull(base+'&from='+xf+'&to='+pf+'&dateType=receiptDate',run,'미등록 대조').then(a=>a.map(r=>String(r.externalWaybillNumber||'').trim()).filter(Boolean))):Promise.resolve([]);exQ.catch(()=>{});
 const unP=(async()=>{const pg=p=>run(()=>getJ('unregistered-waybill-scans?scannedDateFrom='+fr+'&scannedDateTo='+to+'&page='+p+'&size=1000'));const d=await pg(1),tp=Math.min(d.totalPages||1,20),rest=[];for(let p=2;p<=tp;p++)rest.push(pg(p));return [d,...await Promise.all(rest)].flatMap(d=>d.items||[])})();
 const vrP=run(()=>getJ('vendor-returns/shipments?page=1&size=500'));unP.catch(()=>{});vrP.catch(()=>{});
 try{o.un=await unP}catch(e){o.unErr=e.message}try{o.ext=await exQ}catch(e){if(e.message==='LOGIN')throw e;o.ext=[];o.extErr=1}try{o.vr=(await vrP).items||[]}catch(e){o.vrErr=e.message}return o}
function applyExtra(o){S.un=null;S.vr=null;S.exErr='';
 if(o.un){const ext=new Set(S.rows.map(x=>x.ext).filter(Boolean).concat(o.ext||[])),M=new Map();if(o.extErr)S.exErr+='기간 앞쪽 접수분을 못 불러와 사후 등록 운송장이 미전달로 보일 수 있습니다. ';for(const u of o.un){const v=String(u.scanValue1||'').trim();if(!v)continue;const q=M.get(v)||{v:v,n:0,first:u.scannedAt,last:u.scannedAt,gp:u.gatheringPlaceName||'',by:u.scannedByName||''};q.n++;if(String(u.scannedAt)<String(q.first))q.first=u.scannedAt;if(String(u.scannedAt)>String(q.last))q.last=u.scannedAt;M.set(v,q)}
  for(const x of S.rows)if(x.x&&x.cs==='pre'&&x.ext&&M.has(x.ext)){x.cs='unk';x.act=true;x.scan=1}S.un=[...M.values()].map(q=>Object.assign(q,{reg:ext.has(q.v),odd:!/^\d{10}$/.test(q.v),d:d10(q.first)})).sort((a,b)=>String(b.first).localeCompare(String(a.first)));S.unFrom=o.fr}else S.exErr+='미등록 운송장 조회 실패('+o.unErr+') ';
 if(o.vr)S.vr=o.vr.map(x=>({id:x.shipmentId,t:x.outboundAt||'',d:d10(x.outboundAt),n:x.waybillCount||0,st:x.statusName||x.status||'',no:x.transportNumber||'',dst:x.destination||'',done:d10(x.completedAt)}));else S.exErr+='반품 조회 실패('+o.vrErr+')'}
function hsh(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function sig(){return hsh(today()+(new Date().getHours()>=CUT_GATHER)+'|'+S.err+'|'+S.warn+'|'+S.exErr+'|'+S.sheetMsg+'|'+S.rows.map(x=>x.id+x.w+x.o+x.wd+x.c+x.g+x.ws+x.od+x.ib+x.drv+x.m+(x.cs||'')+x.ext).join()+'|'+JSON.stringify(S.un)+JSON.stringify(S.vr)+JSON.stringify(S.rec)+JSON.stringify(S.urec))}
async function load(auto){if(!alive())return;if(S.busy){if(!auto)S.again=true;return}S.again=false;S.busy=true;const fr=S.from,to=S.to;S.err='';S.warn='';S.donep=0;S.totp=0;stamp();$('#re').disabled=true;
 if(S.rows.length){if(!auto)$('#app').classList.add('dim')}else $('#app').innerHTML='<div class="ldf"><div class="ldbig"></div><h3>컴퓨존 주문을 불러오는 중입니다</h3><p>접수일 '+esc(fr)+' ~ '+esc(to)+'</p></div>';
 const sheetP=sheetLoad();
 try{let cached=false;if(!S.seller){const c=LS('seller');if(c&&c.id){S.seller=c.id;S.sname=c.name;cached=true}else{await findSeller();LS('seller',{id:S.seller,name:S.sname})}}
  const base='?driverUnassignedOnly=false&sellerIds='+encodeURIComponent(S.seller),run=pool(POOL);S.totp=3+OPEN.length;
  const exP=loadExtra(run,to,base,addD(fr,-1)),q1=base+'&from='+fr+'&to='+to+'&dateType=receiptDate',pf=addD(fr,-1);
  const rangeP=pull(q1,run,'기간 접수분');rangeP.catch(()=>{});
  const oldP=OPEN.map(w=>pull(base+'&from=2000-01-01&to='+pf+'&dateType=receiptDate&waybillStatuses='+w,run,'이전 미완료'));oldP.forEach(p=>p.catch(()=>{}));
  const cxF=addD(today(),-MAXD),cxP=pf>=cxF?pull(base+'&from='+cxF+'&to='+pf+'&dateType=receiptDate&waybillStatuses=CANCELLED',run,'이전 취소').catch(e=>{if(e.message==='LOGIN')throw e;S.warn+='기간 이전 취소건을 못 불러왔습니다(기간 안 취소건은 정상). ';return []}):Promise.resolve([]);cxP.then(a=>{if(pf>=cxF)S.cxPre=a.length},()=>{});if(pf>=cxF)S.totp++;const cxQ=pf>=cxF?['WORK_COMPLETED','COLLECTION_COMPLETED','RETURN_COMPLETED'].map(w=>{S.totp++;return pull(base+'&from='+cxF+'&to='+pf+'&dateType=receiptDate&waybillStatuses='+w,run,'이전 취소').then(a=>w==='RETURN_COMPLETED'?a:a.filter(r=>/CANCEL/i.test(r.orderStatus||'')),e=>{if(e.message==='LOGIN')throw e;S.warn+='기간 이전 완료 후 취소건('+(WS[w]||w)+')을 못 불러왔습니다. ';return []})}):[];cxQ.forEach(p=>p.catch(()=>{}));S.cxPre=pf>=cxF?0:-1;
  let ranged=true,parts;
  try{parts=[await rangeP]}catch(e){if(e.message==='LOGIN')throw e;try{await new Promise(z=>setTimeout(z,1500));parts=[await pull(q1,run,'기간 접수분')]}catch(e2){if(e2.message==='LOGIN')throw e2;ranged=false;parts=[await pull(base,run,'전체')]}}
  if(ranged){parts.push(...await Promise.all(oldP));parts.push(await cxP);parts.push(...await Promise.all(cxQ))}
  if(cached&&!parts.some(a=>a.length)){LS('seller',null)}
  const M=new Map();for(const a of parts)for(const it of a){const x=slim(it);if(!x.id)x.id=(x.on||'?')+'#'+M.size;M.set(x.id,x)}
  {const rd=LS('rdp')||{},lim=addD(today(),-MAXD);for(const x of M.values()){if(x.rdw)rd[x.id]=x.rd||today();if(rd[x.id]&&!x.x)x.rdp=1}for(const k in rd)if(rd[k]<lim)delete rd[k];LS('rdp',rd)}
  {const rs=new Set(),ns=new Set();for(const x of M.values()){if(x.rtn){if(/R$/i.test(x.ext))rs.add(x.ext.slice(0,-1))}else if(x.ext)ns.add(x.ext)}for(const x of M.values()){if(x.rtn)x.lk=/R$/i.test(x.ext)&&ns.has(x.ext.slice(0,-1));else if(x.ext&&rs.has(x.ext))x.re=1}for(const x of M.values())x.nd=!x.x&&!!(x.re||x.rdw||x.rdp)}
  {const seen=LS('col')||{},lim=addD(today(),-MAXD);for(const x of M.values()){if(!x.x&&(x.col||x.od||x.ib||isDone(x.w)))seen[x.id]=x.rd||today();else if(x.x&&x.cs==='pre'&&seen[x.id]){x.cs='unk';x.act=true;x.seen=1}}for(const k in seen)if(seen[k]<lim)delete seen[k];LS('col',seen)}
  const L=[...M.values()].filter(x=>!ranged||x.rd<=to);for(const x of L)x.pre=x.rd<fr;
  S.rows=ranged?L.filter(x=>!x.pre||(!x.done&&!x.x)||x.act):L.filter(x=>x.rd>=fr&&x.rd<=to||(x.rd<fr&&((!x.done&&!x.x)||x.act)));for(const x of S.rows)x.pre=x.rd<fr;S.jk='';
  S.ranged=ranged;S.vrW={};applyExtra(await exP);S.last=new Date();await sheetP}
 catch(e){S.err=e.message==='LOGIN'?'로그인이 필요합니다. 루티 관리자 화면에서 다시 로그인한 뒤 [새로고침]을 눌러주세요.':e.message==='NOSELLER'?'판매처 목록에 컴퓨존이 없습니다. 컴퓨존 운용사 아이디로 로그인한 루티 화면에서 열어주세요.':'불러오기 실패: '+e.message}
 if(!alive())return;S.busy=false;S.info='';$('#re').disabled=false;$('#app').classList.remove('dim');arm();
 const g=sig();if(auto&&g===S.sig&&$('.kpis'))stamp();else draw();S.sig=g;
 if(S.again)load()}
function arm(){S.next=S.min?Date.now()+S.min*60000:0}
function stamp(){if(!alive())return;const el=$('#stamp');if(!el)return;if(S.busy){el.className='busy';el.innerHTML='<span class="ldsp"></span>'+esc(S.info||'불러오는 중');return}
 if(!S.last){el.className='';el.textContent='';return}const m=Math.floor((Date.now()-S.last)/60000);el.className=m>=30?'old':'';el.innerHTML='<i></i>최종 갱신 <span class="lut">'+p2(S.last.getHours())+':'+p2(S.last.getMinutes())+'</span><span class="ago">'+(m?m+'분 전':'방금')+'</span>'}
// ---------- 사고건 기록 (구글시트 또는 이 PC) ----------
function lts2(v){const d=new Date(v||'');return isNaN(d)?String(v||''):new Date(d.getTime()+9*36e5).toISOString().slice(0,16).replace('T',' ')}
function lts(v){if(!v)return '';const d=new Date(v);if(isNaN(d))return String(v).slice(5,16).replace('T',' ');const p=x=>String(x).padStart(2,'0');return p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
function dOnly(v){if(v==null||v==='')return '';v=String(v).trim();if(/^\d{4}-\d\d-\d\d$/.test(v))return v;const d=new Date(v);if(isNaN(d))return '';return new Date(d.getTime()+9*36e5).toISOString().slice(0,10)}
function gsvOk(u){return /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/.test(u||'')}
function sheetLink(){return gsvOk(S.gsv)?'<a class="sho" href="'+esc(S.gsv)+'" target="_blank" rel="noopener">시트 열기 ↗</a>':''}
async function sheetLoad(){S.sheetMsg='';S.sheetOk=false;if(!S.gas)return;const uP=usheetLoad();try{const r=await fetch(S.gas+'?a=list&k='+encodeURIComponent(S.gk));const j=await r.json();if(!j.ok)throw new Error(j.error||'응답 오류');
  const seen=new Set();for(const x of j.rows||[]){x.on=String(x.on||'').trim();if(!x.on)continue;seen.add(x.on);x.eta=dOnly(x.eta);x.rd=dOnly(x.rd);x.due=dOnly(x.due);if(x.ts){const t=new Date(String(x.ts).replace(' ','T'));x.ts=isNaN(t)?String(x.ts):t.toISOString()}x.sh=x.sh===true||x.sh==='Y'||x.sh==='TRUE';const o=S.rec[x.on];if(!o||String(x.ts||'')>=String(o.ts||''))S.rec[x.on]=x}for(const k in S.rec)if(!seen.has(k)&&!S.rec[k].pend)delete S.rec[k];LS('rec',S.rec);S.sheetMsg='구글시트 연결됨 · 사고건 기록 '+(j.rows||[]).filter(x=>!/^U:/.test(x.on)).length+'건';S.sheetOk=true;const um=await uP;if(um){S.sheetMsg+=um;S.sheetOk=false}}catch(e){S.sheetMsg='구글시트를 읽지 못했습니다('+e.message+'). 이 PC에 저장된 기록만 보입니다.'}}
async function usheetLoad(){if(!S.gas)return;try{const r=await fetch(S.gas+'?a=ulist&k='+encodeURIComponent(S.gk));const j=await r.json();if(!j.ok)throw new Error(j.error||'응답 오류');if(!j.rows)return ' · 미등록운송장 탭은 Apps Script v4로 바꿔야 시트에 저장됩니다';
  const seen=new Set();for(const x of j.rows){const v=String(x.v||'').trim();if(!v)continue;seen.add(v);if(x.ts){const t=new Date(String(x.ts).replace(' ','T'));x.ts=isNaN(t)?String(x.ts):t.toISOString()}const o=S.urec[v];if(!o||String(x.ts||'')>=String(o.ts||''))S.urec[v]=Object.assign(x,{v:v})}for(const k in S.urec)if(!seen.has(k)&&!S.urec[k].pend)delete S.urec[k];LS('urec',S.urec)}catch(e){}}
async function uSave(items){for(const it of items){S.urec[it.v]=it}LS('urec',S.urec);if(!S.gas)return '이 PC에 저장됨(구글시트 미연결)';
 const all=Object.values(S.urec).filter(r=>r.pend&&!items.includes(r)).concat(items);
 try{const r=await fetch(S.gas,{method:'POST',body:JSON.stringify({a:'usave',k:S.gk,items:all.map(x=>Object.assign({},x,{pend:undefined}))})});const j=await r.json();if(!j.ok)throw new Error(j.error||'');all.forEach(x=>delete x.pend);LS('urec',S.urec);return '구글시트 "미등록운송장" 탭에 저장됨'}
 catch(e){items.forEach(x=>x.pend=1);LS('urec',S.urec);return '시트 저장 실패('+e.message+') — 이 PC에만 저장됨, 다음 처리 때 다시 보냄'}}
async function saveRec(on,rec){rec.on=on;rec.by=S.who;rec.ts=new Date().toISOString();S.rec[on]=rec;LS('rec',S.rec);
 if(!S.gas)return '이 PC에 저장됨(구글시트 미연결)';
 try{const r=await fetch(S.gas,{method:'POST',body:JSON.stringify({a:'save',k:S.gk,rec:rec})});const j=await r.json();if(!j.ok)throw new Error(j.error||'');return '구글시트에 저장됨'}catch(e){rec.pend=1;LS('rec',S.rec);return '시트 저장 실패 — 이 PC에만 저장됨, 다음 저장 때 다시 보냄'}}
async function flushPend(){if(!S.gas)return;for(const on in S.rec){const r=S.rec[on];if(!r.pend)continue;try{const q=await fetch(S.gas,{method:'POST',body:JSON.stringify({a:'save',k:S.gk,rec:Object.assign({},r,{pend:undefined})})});const j=await q.json();if(j.ok)delete r.pend}catch(e){}}LS('rec',S.rec)}
// ---------- 화면 ----------
const CSS=`
:root{--bg:#fff;--sub:#f5f6f9;--ink:#171a26;--ink2:#565b70;--mute:#8b90a3;--line:#e6e8ef;--acc:#4b5fe0;--soft:#eef0ff;--good:#0a7d3c;--goodbg:#e6f6ec;--warn:#8a5a00;--warnbg:#fff4d6;--crit:#c0302f;--critbg:#fdeaea}
@media (prefers-color-scheme:dark){:root{--bg:#14151d;--sub:#1c1e2a;--ink:#eff0f6;--ink2:#c0c3d4;--mute:#888da3;--line:#2c2f43;--acc:#8b9bff;--soft:#23274a;--good:#4cc77e;--goodbg:#143122;--warn:#f5b93a;--warnbg:#3a2e0c;--crit:#f07878;--critbg:#3c1b1b}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:13px/1.5 -apple-system,"Apple SD Gothic Neo","Pretendard","Noto Sans KR","Malgun Gothic",sans-serif;font-variant-numeric:tabular-nums}
header{position:sticky;top:0;z-index:5;background:#1b1d33;color:#f3f4fb;padding:8px 20px;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
header b{font-size:15px}header .ver{font-size:11px;color:#8f95b8}header label{font-size:12px;color:#aab0cf;display:inline-flex;gap:6px;align-items:center}
select,button,input{font:inherit;font-size:12.5px;border:1px solid var(--line);border-radius:6px;padding:4px 8px;background:var(--bg);color:var(--ink)}button{cursor:pointer}
header select,header input,header button{border-color:#3a3d5c;background:#262946;color:#f3f4fb;color-scheme:dark}header input[type=date]{width:124px}header #cen{max-width:150px}
#acc>h2{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px}#acc>h2>a.sho{margin-left:auto}
a.sho{font-size:12px;font-weight:600;color:var(--acc);text-decoration:none;border:1px solid var(--acc);border-radius:999px;padding:1px 9px;margin-left:6px;white-space:nowrap}a.sho:hover{background:var(--soft)}
header button.pri{background:#5b6df0;border-color:#5b6df0;font-weight:600}button:disabled{opacity:.5;cursor:default}
#stamp{margin-left:auto;font-size:12.5px;color:#c9cde6;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}#stamp i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#4cc77e}
.lut{font-size:14px;color:#fff}.ago{background:#2f3354;border-radius:999px;padding:1px 8px;font-size:11.5px}#stamp.old,#stamp.busy{background:#fff4d6;color:#8a5a00;border-radius:999px;padding:3px 10px;font-weight:600}#stamp.old .lut{color:#5c3b00}
@keyframes rot{to{transform:rotate(360deg)}}.ldsp{width:13px;height:13px;border-radius:50%;border:2px solid #e3c98a;border-top-color:#8a5a00;display:inline-block;animation:rot .8s linear infinite}
.ldf{display:flex;flex-direction:column;align-items:center;padding:72px 20px;gap:12px}.ldf h3{margin:0;font-size:18px}.ldf p{margin:0;color:var(--ink2)}.ldbig{width:50px;height:50px;border-radius:50%;border:5px solid #e8ebff;border-top-color:#4b5fe0;animation:rot 1s linear infinite}
#app.dim{opacity:.45;pointer-events:none}main{max-width:1360px;margin:0 auto;padding:0 20px 48px}
.msg{margin-top:12px;padding:8px 12px;border-left:4px solid var(--crit);background:var(--critbg);color:var(--crit);font-weight:600}.msg.inf{border-color:var(--acc);background:var(--soft);color:var(--ink);font-weight:500}
.fbar{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;padding:12px 0 8px}.fbar>span{font-weight:700}.fbar>button{border-radius:999px;padding:3px 12px}.fbar>button.on{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}.fbar .per{margin-left:auto;color:var(--ink2);font-size:12px}
.kpis{display:flex;flex-wrap:wrap;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:8px 0}.kpi{flex:1 1 130px;padding:0 16px;border-left:1px solid var(--line)}.kpi:first-child{border-left:0;padding-left:0}
.kpi .l{font-size:11px;color:var(--ink2)}.kpi .v{font-size:22px;font-weight:700;line-height:1.25}.kpi .v small{font-size:11px;color:var(--mute);font-weight:500;margin-left:3px}.kpi .d{font-size:11px;color:var(--mute)}.kpi.crit .v,.kpi.crit .l{color:var(--crit)}.kpi.warn .v{color:var(--warn)}
section{padding:16px 0;border-top:1px solid var(--line)}h2{font-size:14px;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}h2 small,.note{font-size:11.5px;color:var(--mute);font-weight:400}.note{margin:8px 0 0}
.two{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:28px}@media(max-width:1100px){.two{grid-template-columns:minmax(0,1fr)}}
.tw{overflow-x:auto}table{border-collapse:collapse;font-size:13px}th{font-size:12px;color:var(--ink2);font-weight:600;text-align:right;padding:6px 12px;white-space:nowrap;border-bottom:1px solid var(--line)}
td{padding:6px 12px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--line)}th:first-child,td:first-child{text-align:left;padding-left:0}td:first-child{font-weight:600}tbody tr:hover td{background:var(--sub)}tr.tot td{font-weight:700;border-top:1px solid var(--ink2);border-bottom:0}
tr.pin td{background:var(--soft)}.sub{display:block;font-size:11px;color:var(--mute);font-weight:400}.z{color:var(--mute)}
.bd th,.bd td{text-align:center;padding:4px 8px}.bd th:first-child,.bd td:first-child{text-align:left}.bd td{height:50px;min-width:62px}.bd td b{display:block;font-size:18px;line-height:1.15}.bd td small{font-size:11px;color:var(--mute)}
.bd td.crit{background:var(--critbg)}.bd td.crit b,.bd td.crit .num{color:var(--crit)}.bd td.warn{background:var(--warnbg)}.bd td.warn b,.bd td.warn .num{color:var(--warn)}.bd th.lim{color:var(--acc)}
.num{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}.num:hover{color:var(--acc)}.bd .num{text-decoration:none}.num.up{color:var(--crit);font-weight:700}
.pill{display:inline-block;font-size:11px;font-weight:600;padding:1px 7px;border-radius:999px;background:var(--sub);color:var(--ink2)}.pill.crit{background:var(--critbg);color:var(--crit)}.pill.warn{background:var(--warnbg);color:var(--warn)}.pill.ok{background:var(--goodbg);color:var(--good)}.pill.acc{background:var(--soft);color:var(--acc)}
.rate{display:inline-flex;align-items:center;gap:6px}.rate i{display:inline-block;width:60px;height:7px;border-radius:4px;background:var(--sub);overflow:hidden}.rate u{display:block;height:100%;background:var(--good)}
.lnk{border:0;background:none;color:var(--acc);padding:0;font-weight:600;cursor:pointer}
#acc h2{color:var(--crit)}.acct td{vertical-align:top}.acct td,.acct th{text-align:left;padding:6px 8px}.acct input,.acct select{font-size:12px;padding:3px 5px}.acct input[type=text]{width:150px}.acct tr.rcd td{background:var(--goodbg)}.acct tr.rcd td:first-child{box-shadow:inset 3px 0 var(--good)}
.usum{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;font-size:13.5px;color:var(--ink2);margin-bottom:10px}.usum b{color:var(--ink);font-size:15px}.usum .uo,.usum .uo b{color:var(--warn)}a.lnk.uo{color:var(--warn);font-weight:600}.ut{color:var(--mute);font-size:11px}.wtb td,.wtb th{padding:5px 10px}.num.wt{color:var(--warn);font-weight:700}.wtb tr.tot td{border-top:2px solid var(--line);font-weight:700}a.lnk.ud{color:var(--mute);font-size:12px;text-decoration:none}.alert{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 0}.alert a{display:inline-block;padding:7px 12px;border-radius:8px;background:var(--warnbg);color:var(--warn);font-weight:600;text-decoration:none;border:1px solid var(--warn)}.alert a.cr,.alert a:first-child.cr{background:var(--critbg);color:var(--crit);border-color:var(--crit)}.cxk{display:grid;grid-template-columns:repeat(7,minmax(110px,1fr));gap:8px;margin:8px 0 10px;max-width:1180px}.cxk>div{border:1px solid var(--line);border-radius:8px;padding:7px 10px;background:var(--bg)}.cxk small{display:block;color:var(--mute);font-size:11.5px}.cxk b{font-size:20px}.cxk .crit{border-color:var(--crit)}.cxk .crit small{color:var(--crit)}.cxk .warn{border-color:var(--warn)}.cxk .ok b{color:var(--mute)}.cxt tr.cr td{background:var(--critbg)}.cxt td .sub{display:block;font-size:11.5px;color:var(--ink2);margin-top:2px}.cxt td.pn{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rvl{margin:6px 0 8px;font-size:13.5px}.rvl .cr{color:var(--crit)}.okn{color:var(--good)}#cxs,#rvs{scroll-margin-top:60px}.usum button{margin-left:auto;border-color:var(--acc);color:var(--acc);font-weight:600;border-radius:999px;padding:3px 14px}
.num.on,.usum button.on{outline:2px solid var(--acc);outline-offset:1px;border-radius:4px}.usum .ul{color:inherit;text-decoration:underline dotted;text-underline-offset:3px}
#pane{position:fixed;left:0;right:0;bottom:0;height:46vh;z-index:30;background:var(--bg);border-top:2px solid var(--acc);box-shadow:0 -10px 30px rgba(20,24,50,.16);display:flex;flex-direction:column}
body.pnbig #pane{height:86vh}body.pnon main{padding-bottom:calc(46vh + 24px)}body.pnbig main{padding-bottom:calc(86vh + 24px)}
#pane .ph{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 10px;padding:9px max(20px,calc((100vw - 1360px)/2 + 20px));border-bottom:1px solid var(--line);background:var(--card,var(--bg))}#pane .ph b{font-size:15px}#pane .ph small{color:var(--mute);font-size:12px}#pane .ph .sp{flex:1}#pane .ph button{border-radius:6px}#pane .ph a.sho{margin-left:0}
#pane .pb{flex:1;overflow:auto;padding:10px max(20px,calc((100vw - 1360px)/2 + 20px)) 16px}#pane .pb table{width:auto;min-width:min(100%,900px)}#pane th{position:sticky;top:-10px;background:var(--bg);z-index:1}
#pane td,#pane th{text-align:left}#pane td.r,#pane th.r{text-align:right}
.pf{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px}.pf .pl{font-weight:700;font-size:12px;color:var(--ink2);width:46px}.pf>button{border-radius:999px;padding:2px 11px}.pf>button.on{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}.pf>button i{font-style:normal;font-size:11px;background:var(--critbg);color:var(--crit);border-radius:999px;padding:0 6px;margin-left:3px}.pf>button.on i{background:#fff}
.vrt tr.clk{cursor:pointer}.vrt tr.clk:hover td{background:var(--soft)}.vrt td.go{color:var(--acc);font-weight:600;white-space:nowrap}.vrw{width:auto;min-width:60%}.vrw td,.vrw th{padding:4px 10px;font-size:12px}
#acc{content-visibility:auto;contain-intrinsic-size:auto 2400px}
.kpi .v .z{font-size:0}.kpi .v .z::before{content:'0';font-size:22px;color:var(--mute)}
.ubar .per{margin-left:4px}.ubar .ub{border-radius:6px}.ubar .ub.pri{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}.unt td{vertical-align:middle}
.acct .sv{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}.acct .by{font-size:11px;color:var(--mute);display:block}.acct .sm{font-size:11px;color:var(--good)}
.cfg{display:grid;grid-template-columns:150px minmax(0,1fr);gap:8px 12px;align-items:start;max-width:900px}.cfg label{font-weight:600;padding-top:4px}.cfg input{width:100%}.cfg textarea{width:100%;height:70px;font:12px ui-monospace,Menlo,monospace;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
.chk{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.chk div{background:var(--sub);border-radius:8px;padding:8px 10px}.chk b{display:block;font-size:17px}.chk small{color:var(--mute);font-size:11px}
`;
document.title='컴퓨존 진도 대시보드';const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
const t0=today();S.to=t0;S.from=addD(t0,-13);
document.body.innerHTML='<header><b>컴퓨존 진도 현황</b><span class="ver">'+VER+' · '+VDATE+'</span><label>접수일 <input type="date" id="df"> ~ <input type="date" id="dt"></label><label>거점 <select id="cen"><option value="">전체</option></select></label><span id="stamp"></span><label>자동 <select id="iv"><option value="0">끄기</option><option value="30">30분</option><option value="60">60분</option></select></label><button id="csv">사고건 엑셀</button><button id="re" class="pri">새로고침</button></header><main id="app"></main>';
$('#df').value=S.from;$('#dt').value=S.to;$('#iv').value=String(S.min);
function onDate(){let fr=$('#df').value,to=$('#dt').value;const okd=v=>/^(20[2-9]\d)-\d\d-\d\d$/.test(v);if(!okd(fr)||!okd(to))return;if(fr>to){const t=fr;fr=to;to=t}
 const span=Math.round((new Date(to)-new Date(fr))/864e5)+1;if(span>MAXD){alert('조회 기간은 최대 '+MAXD+'일입니다.');$('#df').value=S.from;$('#dt').value=S.to;return}S.from=fr;S.to=to;load()}
$('#df').onchange=onDate;$('#dt').onchange=onDate;$('#re').onclick=()=>load();$('#iv').onchange=e=>{S.min=+e.target.value;LS('min',S.min);arm()};
$('#cen').onchange=e=>{S.center=e.target.value;LS('center',S.center);draw()};
const editing=()=>{const a=document.activeElement;return !!(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&a.closest('#app'))};
window.__czT=setInterval(()=>{if(!alive())return;if(S.next&&Date.now()>=S.next&&!S.busy&&!document.hidden&&!editing())load(true);else stamp()},15000);
document.addEventListener('visibilitychange',()=>{if(alive()&&!document.hidden&&S.next&&Date.now()>=S.next&&!S.busy&&!editing())load(true)});
// ---------- 집계 ----------
const KCOL=new Intl.Collator('ko',{numeric:true});function cenOrder(a,b){const r=x=>x===MAIN?0:x===SECOND?1:2;return r(a)-r(b)||KCOL.compare(a,b)}
function view(){return S.rows.filter(x=>(!S.center||x.c===S.center)&&(!S.meth||x.m===S.meth))}
function N(key,label,rows,cls){S.DD[key]={l:label,rows:rows};if(!rows.length)return '<span class="z">·</span>';return '<button class="num'+(cls?' '+cls:'')+(S.pn&&S.pn.t==='dd'&&S.pn.k===key?' on':'')+'" data-dd="'+esc(key)+'">'+f(rows.length)+'</button>'}
const ST={in:'<span class="pill acc">기한 내</span>',td:'<span class="pill warn">오늘 기한</span>',dn:'<span class="pill ok">완료</span>',dl:'<span class="pill crit">기한초과 완료</span>',cx:'<span class="pill">취소</span>',nd:'<span class="pill">재출고 · 기한 없음</span>'};
const stp=x=>x.rtn?'<span class="pill'+(x.rtd?'':' warn')+'">'+(x.rtd?'반납완료':'반납중')+' · 연기</span>':x.st==='cx'&&x.cs?'<span class="pill'+(x.cs==='out'||x.cs==='dlv'?' crit':x.act&&x.cs!=='ret'?' warn':'')+'">'+CXN[x.cs]+'</span>':x.st==='ov'?'<span class="pill crit">사고 +'+x.ov+'일</span>':x.st==='dl'?'<span class="pill crit">초과완료 +'+x.ov+'일</span>':ST[x.st]||'';
function draw(){if(!alive())return;S.DD={};const app=$('#app');
 const cens=[...new Set(S.rows.map(x=>x.c))].sort(cenOrder);if(S.center&&!cens.includes(S.center))cens.unshift(S.center);
 $('#cen').innerHTML='<option value="">전체</option>'+cens.map(c=>'<option'+(c===S.center?' selected':'')+'>'+esc(c)+'</option>').join('');$('#cen').value=S.center;stamp();
 if(S.err&&!S.rows.length){app.innerHTML='<div class="msg">'+esc(S.err)+'</div>';return}
 if(S.jk!==today()){judge(S.rows);S.jk=today()}const V=view(),A=V.filter(x=>!x.x),t=today(),t1=nextBD(t);
 const meths=[...new Set(S.rows.map(x=>x.m))].sort();
 let h=(S.err?'<div class="msg">'+esc(S.err)+'</div>':'')+(S.warn?'<div class="msg">'+esc(S.warn)+'</div>':'')+(S.sheetMsg&&!S.sheetOk?'<div class="msg inf">'+esc(S.sheetMsg)+'</div>':'');
 h+='<div class="fbar"><span>작업유형</span><button data-m=""'+(S.meth?'':' class="on"')+'>전체</button>'+meths.map(m=>'<button data-m="'+esc(m)+'"'+(S.meth===m?' class="on"':'')+'>'+esc(m)+'</button>').join('')+'<span class="per">'+esc(S.sname)+' · 접수일 '+S.from+' ~ '+S.to+' · 기간 접수 '+f(S.rows.filter(x=>!x.pre).length)+'건 + 이전 미완료 '+f(S.rows.filter(x=>x.pre&&!x.x).length)+'건'+(S.rows.some(x=>x.pre&&x.act)?' + 이전 취소 조치 '+f(S.rows.filter(x=>x.pre&&x.act).length)+'건':'')+(S.ranged===false?' · 접수일 조회가 안 돼 전체를 받아 거름':'')+' · 오늘 '+wd(t)+(off(t)?' (휴무일)':'')+'</span></div>';
 const done=A.filter(x=>x.done),nds=A.filter(x=>!x.done&&x.st==='nd'),open=A.filter(x=>!x.done&&x.st!=='nd'),ov=open.filter(x=>x.st==='ov'),td=open.filter(x=>x.st==='td'),inn=open.filter(x=>x.st==='in'),dl=done.filter(x=>x.st==='dl');
 const accOrd=new Set(ov.map(x=>x.on));
 {const ca=S.rows.filter(x=>x.act),cu=ca.filter(x=>x.cs==='out'||x.cs==='dlv'),ro=S.rows.filter(x=>x.rv&&!x.x&&!x.done&&x.st==='ov');
  if(ca.length||ro.length)h+='<div class="alert">'+(ca.length?'<a href="#cxs" class="'+(cu.length?'cr':'')+'">⚠ 집하 후 취소 <b>'+f(ca.length)+'</b>건 조치 필요'+(cu.length?' · 기사 출고·완료 뒤 취소 <b>'+f(cu.length)+'</b>':'')+'</a>':'')+(ro.length?'<a href="#rvs">변심회수 기한초과 <b>'+f(ro.length)+'</b>건</a>':'')+'</div>'}
 h+=gatherSection(V)+cxSection(S.rows);
 h+='<div class="kpis"><div class="kpi"><div class="l">접수 (취소 제외)</div><div class="v">'+N('k:a','접수 전체',A)+'<small>건</small></div><div class="d">단순배송 '+f(A.filter(x=>!x.rv).length)+' · 변심회수 '+f(A.filter(x=>x.rv).length)+' · 취소 '+f(V.filter(x=>x.x&&!x.rtn&&!x.pre).length)+' · 연기 반납 '+f(V.filter(x=>x.rtn&&!x.pre).length)+'</div></div>'+
  '<div class="kpi"><div class="l">완료</div><div class="v">'+N('k:d','완료',done)+'<small>건</small></div><div class="d">진도율 '+pct(done.length,A.length)+'% · 기한 내 완료 '+pct(done.length-dl.length,done.length)+'%</div></div>'+
  '<div class="kpi"><div class="l">기한 내 진행 중</div><div class="v">'+N('k:i','기한 내 진행 중',inn)+'<small>건</small></div><div class="d">내일 기한 '+f(inn.filter(x=>x.due===t1).length)+' · 재출고(기한 없음) '+N('k:nd','재출고 진행 중(기한 없음)',nds)+'</div></div>'+
  '<div class="kpi warn"><div class="l">오늘 기한</div><div class="v">'+N('k:t','오늘이 기한',td)+'<small>건</small></div><div class="d">오늘 안에 완료해야 함</div></div>'+
  '<div class="kpi crit"><div class="l">사고 (기한초과 미완료)</div><div class="v">'+N('k:o','사고 (기한초과)',ov)+'<small>건</small></div><div class="d">주문 '+f(accOrd.size)+' · 기록 '+f([...accOrd].filter(o=>S.rec[o]).length)+'</div></div>'+
  '<div class="kpi"><div class="l">기한초과 후 완료</div><div class="v">'+N('k:l','기한초과 후 완료',dl)+'<small>건</small></div><div class="d">참고</div></div></div>';
 h+=rvSection(V)+rtSection(V);
 // 경과일별 미완료
 const grp=[['수도권 ('+MAIN+')',open.filter(x=>x.metro),LIM_MAIN],['지방 (그 외 거점)',open.filter(x=>!x.metro),LIM_LOCAL]];
 const bk=x=>Math.min(x.el,4),cell=(k,lab,rows)=>{const c=rows.some(x=>x.st==='ov')?'crit':rows.some(x=>x.st==='td')?'warn':'';return '<td class="'+c+'">'+(rows.length?'<b>'+N(k,lab,rows)+'</b>':'<span class="z">·</span>')+'</td>'};
 h+='<section><div class="two"><div><h2>경과일별 미완료 <small>접수 다음 날부터 영업일로 셈(일요일·공휴일 제외) · 노랑 = 오늘이 기한 · 빨강 = 기한초과(사고)</small></h2><div class="tw"><table class="bd"><thead><tr><th>구분</th><th>기준</th>'+['D+0 (당일)','D+1','D+2','D+3','D+4 이상'].map((l,i)=>'<th>'+l+'</th>').join('')+'<th>미완료 계</th></tr></thead><tbody>'+
  grp.map(([lab,rows,lim],gi)=>'<tr><td>'+lab+'</td><td><span class="pill acc">D+'+lim+'</span></td>'+[0,1,2,3,4].map(k=>cell('e:'+gi+':'+k,lab+' · 경과 D+'+k+(k===4?' 이상':''),rows.filter(x=>bk(x)===k))).join('')+'<td><b>'+N('e:'+gi,lab+' 미완료',rows)+'</b></td></tr>').join('')+
  '<tr class="tot"><td>합계</td><td></td>'+[0,1,2,3,4].map(k=>cell('e:t:'+k,'경과 D+'+k,open.filter(x=>bk(x)===k))).join('')+'<td><b>'+N('e:t','미완료 전체',open)+'</b></td></tr></tbody></table></div>'+
  '<p class="note">예) 금요일 접수 → 토요일 D+1, 월요일 D+2(일요일 제외). 수도권은 D+2가, 지방은 D+3이 끝날 때까지 완료하지 못하면 사고건입니다.</p></div>';
 // 기한일별
 const dues=[...new Set(open.filter(x=>x.st!=='ov').map(x=>x.due))].sort().slice(0,4);
 h+='<div><h2>기한일별 남은 물량 <small>완료해야 하는 날짜 기준</small></h2><div class="tw"><table><thead><tr><th>기한일</th><th>수도권</th><th>지방</th><th>계</th></tr></thead><tbody>'+
  '<tr class="pin"><td style="color:var(--crit)">이미 지남 (사고)</td><td>'+N('u:o:m','사고 · 수도권',ov.filter(x=>x.metro),'')+'</td><td>'+N('u:o:l','사고 · 지방',ov.filter(x=>!x.metro))+'</td><td><b>'+N('u:o','사고',ov)+'</b></td></tr>'+
  dues.map(d=>{const r=open.filter(x=>x.st!=='ov'&&x.due===d);return '<tr><td>'+wd(d)+(d===t?' <span class="pill warn">오늘</span>':d===t1?' <span class="pill">다음 영업일</span>':'')+'</td><td>'+N('u:'+d+':m','기한 '+d+' · 수도권',r.filter(x=>x.metro))+'</td><td>'+N('u:'+d+':l','기한 '+d+' · 지방',r.filter(x=>!x.metro))+'</td><td><b>'+N('u:'+d,'기한 '+d,r)+'</b></td></tr>'}).join('')+
  '</tbody></table></div></div></div></section>';
 // 접수일별 진도
 const rds=[...new Set(A.filter(x=>!x.pre).map(x=>x.rd))].sort().reverse();const preA=A.filter(x=>x.pre);
 const byK=(rows,k)=>{const due=r=>addBD(r.rd,k);if(!rows.length||t<addBD(rows[0].rd,k))return '<span class="z">·</span>';const ok=rows.filter(r=>r.done&&r.wd&&r.wd<=due(r)).length;return pct(ok,rows.length)+'%'};
 h+='<section><h2>접수일별 진도 <small>그날 접수분이 D+1·D+2·D+3까지 얼마나 완료됐는지(그 날짜가 오기 전은 ·) · 사고 = 지금 기한초과 미완료</small></h2><div class="tw"><table><thead><tr><th>접수일</th><th>접수</th><th>수도권</th><th>지방</th><th>D+1까지 완료</th><th>D+2까지 완료</th><th>D+3까지 완료</th><th>완료 계</th><th>진도율</th><th>미완료</th><th>사고</th></tr></thead><tbody>'+
  rds.map(d=>{const r=A.filter(x=>x.rd===d&&!x.pre),dn=r.filter(x=>x.done),op=r.filter(x=>!x.done),o=op.filter(x=>x.st==='ov');return '<tr><td>'+wd(d)+(off(d)?' <span class="pill">휴무</span>':'')+'</td><td>'+N('r:'+d,'접수 '+d,r)+'</td><td>'+N('r:'+d+':m','접수 '+d+' · 수도권',r.filter(x=>x.metro))+'</td><td>'+N('r:'+d+':l','접수 '+d+' · 지방',r.filter(x=>!x.metro))+'</td><td>'+byK(r,1)+'</td><td>'+byK(r,2)+'</td><td>'+byK(r,3)+'</td><td>'+N('r:'+d+':d','접수 '+d+' · 완료',dn)+'</td><td>'+rate(dn.length,r.length)+'</td><td>'+N('r:'+d+':o','접수 '+d+' · 미완료',op)+'</td><td>'+N('r:'+d+':a','접수 '+d+' · 사고',o,o.length?'up':'')+'</td></tr>'}).join('')+
  (preA.length?'<tr><td>이전 미완료<span class="sub">~ '+addD(S.from,-1)+'</span></td><td>'+N('r:pre','이전 접수 미완료',preA)+'</td><td>'+N('r:pre:m','이전 미완료 · 수도권',preA.filter(x=>x.metro))+'</td><td>'+N('r:pre:l','이전 미완료 · 지방',preA.filter(x=>!x.metro))+'</td><td></td><td></td><td></td><td></td><td></td><td>'+N('r:pre:o','이전 미완료',preA)+'</td><td>'+N('r:pre:a','이전 접수 · 사고',preA.filter(x=>x.st==='ov'),'up')+'</td></tr>':'')+
  '</tbody></table></div></section>';
 // 거점별
 const cs=[...new Set(A.map(x=>x.c))].sort(cenOrder);const cr=(hl,lab,r,k,cls)=>{const dn=r.filter(x=>x.done),op=r.filter(x=>!x.done);return '<tr'+(cls?' class="'+cls+'"':'')+'><td>'+hl+'</td><td>'+N(k,lab+' 접수',r)+'</td><td>'+N(k+':d',lab+' 완료',dn)+'</td><td>'+rate(dn.length,r.length)+'</td><td>'+N(k+':i',lab+' 기한 내 진행',op.filter(x=>x.st==='in'))+'</td><td>'+N(k+':t',lab+' 오늘 기한',op.filter(x=>x.st==='td'))+'</td><td>'+N(k+':n',lab+' 다음 영업일 기한',op.filter(x=>x.st==='in'&&x.due===t1))+'</td><td>'+N(k+':o',lab+' 사고',op.filter(x=>x.st==='ov'),'up')+'</td><td>'+N(k+':l',lab+' 기한초과 후 완료',dn.filter(x=>x.st==='dl'))+'</td></tr>'};
 h+='<section><h2>거점별 현황 <small>'+MAIN+'(수도권 메인) → '+SECOND+' → 나머지 가나다순</small></h2><div class="tw"><table><thead><tr><th>거점</th><th>접수</th><th>완료</th><th>진도율</th><th>기한 내 진행</th><th>오늘 기한</th><th>다음 영업일 기한</th><th>사고</th><th>기한초과 후 완료</th></tr></thead><tbody>'+
  cs.map(c=>cr(esc(c)+' <span class="pill '+(c===MAIN?'acc':'')+'">'+(c===MAIN?'수도권 D+2':'지방 D+3')+'</span>',c,A.filter(x=>x.c===c),'c:'+c,c===MAIN||c===SECOND?'pin':'')).join('')+cr('합계','전체',A,'c:*','tot')+'</tbody></table></div></section>';
 // 집하지 × 집하일자
 const gcnt=new Map();for(const x of A){const k=x.g||'(집하지 없음)';gcnt.set(k,(gcnt.get(k)||0)+1)}const gs=[...gcnt.keys()].sort((a,b)=>gcnt.get(b)-gcnt.get(a));const gd=rds.slice(0,7);
 const gr=(lab,r,k,cls)=>{const dn=r.filter(x=>x.done);return '<tr'+(cls?' class="'+cls+'"':'')+'><td>'+esc(lab)+'</td>'+gd.map(d=>'<td>'+N(k+':'+d,lab+' · 집하 '+d,r.filter(x=>x.rd===d&&!x.pre))+'</td>').join('')+'<td>'+N(k+':e',lab+' · 그 이전',r.filter(x=>!gd.includes(x.rd)))+'</td><td><b>'+N(k,lab+' 전체',r)+'</b></td><td>'+N(k+':d',lab+' 완료',dn)+'</td><td>'+rate(dn.length,r.length)+'</td><td>'+N(k+':o',lab+' 사고',r.filter(x=>x.st==='ov'),'up')+'</td></tr>'};
 h+='<section><h2>집하일자 × 집하지 수량 <small>집하일자 = 접수일 기준(최근 7일 표시) · 집하지 = 주문의 집하지명</small></h2><div class="tw"><table><thead><tr><th>집하지명</th>'+gd.map(d=>'<th>'+wd(d)+'</th>').join('')+'<th>그 이전</th><th>계</th><th>완료</th><th>진도율</th><th>사고</th></tr></thead><tbody>'+
  gs.map(g=>gr(g,A.filter(x=>(x.g||'(집하지 없음)')===g),'g:'+g)).join('')+gr('합계',A,'g:*','tot')+'</tbody></table></div></section>';
 {const tt=[];if(S.cxN)tt.push('취소조치 '+S.cxN);if(ov.length)tt.push('사고 '+accOrd.size);if(S.gMiss)tt.push('집하누락 '+S.gMiss);document.title=(tt.length?'('+tt.join(' · ')+') ':'')+'컴퓨존 진도'}
 S.lastOv=ov;S.lastDl=dl;h+=accSection(ov,dl);
 h+=chkSection();
 const pb0=$('#pane .pb'),sig0=pb0&&pb0.dataset.sig,top0=pb0?pb0.scrollTop:0,wy=window.scrollY;
 app.innerHTML='<div>'+h+'</div>'+paneHtml();bind();bindPane();const pb1=$('#pane .pb');if(pb1&&sig0&&pb1.dataset.sig===sig0)pb1.scrollTop=top0;if(Math.abs(window.scrollY-wy)>2)window.scrollTo(0,wy)}
function gatherSection(V){const now=new Date(),t0=today(),hr=now.getHours(),noG=offG(t0),t=noG?nextGD(t0):t0;const due=g=>g<t0||(g===t0&&hr>=CUT_GATHER);
 const R0=V.filter(x=>x.gd&&!x.pre&&!x.rv&&!x.re),R=R0,days=[...new Set(R.map(x=>x.gd).concat(R0.filter(x=>!x.x&&!x.ok).map(x=>x.gd)).concat((S.vr||[]).map(v=>v.d).filter(d=>d&&d>=addD(t0,-10)&&d<=t0)))].sort().reverse().slice(0,9);
 const T0=R0.filter(x=>x.gd===t),T=R.filter(x=>x.gd===t),Tok=T.filter(x=>x.ok),miss=R.filter(x=>x.ok&&!x.col&&due(x.gd)),wait=R.filter(x=>!x.x&&!x.ok);S.gMiss=miss.length;
 const U=S.un||[],Uo=U.filter(u=>!u.reg&&!u.odd),Ux=U.filter(u=>u.odd);
 let h='<section style="border-top:0"><h2>집하 현황 <small>집하는 월~금(공휴일 제외) · 집하일 = 주문일(별도 칸 없음), 18:40 이후나 쉬는 날 접수분은 다음 집하일 · 접수승인된 건이 집하일 21시까지 집하입고완료가 안 되면 집하누락</small></h2>'+(S.exErr?'<div class="msg">'+esc(S.exErr)+'</div>':'');
 const Tw=T.filter(x=>!x.x&&!x.ok),Tw0=T0.filter(x=>!x.x&&!x.ok),Twr=Tw0.length-Tw.length;
 h+='<div class="kpis"><div class="kpi"><div class="l">'+(noG?'다음 집하 예상 (오늘은 집하 없음)':'오늘 집하 예상 (승인 + 승인 대기)')+'</div><div class="v">'+N('gk:e',wd(t)+' 집하 예상(승인+대기)',Tok.concat(Tw))+'<small>건</small></div><div class="d">'+wd(t)+' · 접수승인 '+N('gk:p','접수승인',Tok)+' · <b style="color:var(--warn)">승인 대기 '+N('gk:a','승인 대기',Tw0)+'</b>'+(Twr?'<small class="ut"> (변심회수 '+Twr+' 포함)</small>':'')+'</div></div>'+
  '<div class="kpi"><div class="l">'+(noG?'다음 집하일 집하입고 완료':'오늘 집하입고 완료')+'</div><div class="v">'+N('gk:c','오늘 집하입고 완료',Tok.filter(x=>x.col))+'<small>건</small></div><div class="d">집하율 '+pct(Tok.filter(x=>x.col).length,Tok.length)+'%</div></div>'+
  '<div class="kpi warn"><div class="l">'+(noG?'다음 집하일 집하 대기':'오늘 아직 집하 안 됨')+'</div><div class="v">'+N('gk:w','오늘 아직 집하 안 됨',Tok.filter(x=>!x.col))+'<small>건</small></div><div class="d">'+(noG?wd(t)+' 21시까지':hr>=CUT_GATHER?'21시가 지나 누락으로 넘어감':'21시까지')+'</div></div>'+
  '<div class="kpi crit"><div class="l">집하누락</div><div class="v">'+N('gk:m','집하누락',miss)+'<small>건</small></div><div class="d">지난 집하일 포함</div></div>'+
  '<div class="kpi warn"><div class="l">미등록 운송장 (컴퓨존 미전달)</div><div class="v">'+(S.un?N2('gk:u','미등록 운송장',U.filter(u=>ust(u)==='open').length):'-')+'<small>건</small></div><div class="d">'+(S.un?'최근 30일 '+f(U.length)+'건 · 전달완료 '+f(U.filter(u=>ust(u)==='sent').length)+' · 등록됨 '+f(U.filter(u=>ust(u)==='reg').length):'조회 안 됨')+'</div></div></div>';
 {const t2=nextGD(t),D2=R0.filter(x=>x.gd===t2),cs=[...new Set(T0.concat(D2).filter(x=>!x.x).map(x=>x.c))].sort(cenOrder);
  const cell=(L,k,l,cls)=>'<td class="r">'+N(k,l,L,cls)+'</td>',row=(c,A,B,lbl)=>{const aw=A.filter(x=>!x.x&&!x.ok),ao=A.filter(x=>x.ok),bw=B.filter(x=>!x.x&&!x.ok),bo=B.filter(x=>x.ok),sd=A.concat(B).filter(x=>!x.x);
   return '<tr><td>'+lbl+'</td>'+cell(aw,'gaw:'+c,wd(t)+' '+c+' · 승인 대기','wt')+cell(ao,'gao:'+c,wd(t)+' '+c+' · 접수승인')+'<td class="r"><b>'+f(aw.length+ao.length)+'</b></td>'+cell(bw,'gbw:'+c,wd(t2)+' '+c+' · 승인 대기','wt')+cell(bo,'gbo:'+c,wd(t2)+' '+c+' · 접수승인')+'<td class="r"><b>'+f(bw.length+bo.length)+'</b></td></tr>'};
  h+='<h3 style="margin:18px 0 6px">승인 대기·승인 물량 — 배송 거점별 <small style="font-weight:400;color:var(--mute)">기사 배정 준비용 · 승인 대기는 아직 접수 승인 전(주문 접수 승인 관리), 18:40 이후 접수분은 다음 집하일 쪽에 잡힘</small></h3>';
  h+=cs.length?'<div class="tw" style="max-width:980px"><table class="wtb"><thead><tr><th>배송 거점</th><th class="r">'+wd(t)+' 승인 대기</th><th class="r">접수승인</th><th class="r">계</th><th class="r">'+wd(t2)+' 승인 대기</th><th class="r">접수승인</th><th class="r">계</th></tr></thead><tbody>'+
   cs.map(c=>row(c,T0.filter(x=>x.c===c),D2.filter(x=>x.c===c),esc(c)+' <small class="ut">'+(c===MAIN?'수도권 D+2':'지방 D+3')+'</small>')).join('')+row('합계',T0,D2,'<b>합계</b>').replace('<tr>','<tr class="tot">')+'</tbody></table></div>':'<p class="note">'+wd(t)+'·'+wd(t2)+' 집하분에 승인 대기·승인 건이 없습니다.</p>'}
 h+='<div style="margin-top:14px;max-width:980px"><div class="tw"><table><thead><tr><th>집하일자</th><th>승인 대기</th><th>집하 예정</th><th>집하입고 완료</th><th>집하율</th><th>미집하 / 누락</th><th>미등록 (미전달)</th><th>반품</th></tr></thead><tbody>'+
  days.map(d=>{const r=R.filter(x=>x.gd===d),ok=r.filter(x=>x.ok),c=ok.filter(x=>x.col),m=ok.filter(x=>!x.col),past=due(d),un=U.filter(u=>u.d===d),uo=un.filter(u=>ust(u)==='open').length,vr=(S.vr||[]).filter(v=>v.d===d);
   return '<tr'+(d===t?' class="pin"':'')+'><td>'+wd(d)+(d===t0?' <span class="pill acc">오늘</span>':d===t?' <span class="pill acc">다음 집하</span>':'')+(offG(d)?' <span class="pill">집하 없음</span>':'')+'</td><td>'+N('gw:'+d,'집하 '+d+' · 승인 대기',R0.filter(x=>x.gd===d&&!x.x&&!x.ok))+'</td><td>'+N('gp:'+d,'집하 '+d+' · 예정(접수승인)',ok)+'</td><td>'+N('gc:'+d,'집하 '+d+' · 집하입고 완료',c)+'</td><td>'+rate(c.length,ok.length)+'</td><td>'+(m.length?(past?'<span class="pill crit">누락 </span> ':'<span class="pill warn">미집하 </span> ')+N('gm:'+d,'집하 '+d+(past?' · 집하누락':' · 아직 집하 안 됨'),m,past?'up':''):'<span class="z">·</span>')+'</td><td>'+(uo?'<a class="lnk uo" href="#un" data-uday="'+d+'" title="이날 미등록 '+un.length+'건 중 컴퓨존 미전달 '+uo+'건">미전달 <b>'+uo+'</b></a><small class="ut"> / '+un.length+'</small>':un.length?'<a class="lnk ud" href="#un" data-uday="'+d+'" data-utab="sent" title="이날 미등록 '+un.length+'건 모두 처리됨(전달완료·오스캔 제외·등록됨)">✓ '+un.length+' 종결</a>':'<span class="z">·</span>')+'</td><td>'+(vr.length?'<a class="lnk'+(S.pn&&/^vr/.test(S.pn.t)&&S.vrDay===d?' num on':'')+'" href="#vrs" data-vrd="'+d+'" title="반품 출고 '+vr.length+'회 · 눌러서 상세">'+f(vr.reduce((a,v)=>a+v.n,0))+'</a>':'<span class="z">·</span>')+'</td></tr>'}).join('')+
  '</tbody></table></div><p class="note">변심회수는 집하가 아니라(거점에서 고객에게서 회수 → 컴퓨존 반품) 집하 현황에서 모두 뺍니다 — 아래 변심회수 현황에서 봅니다. 승인 대기 = 주문 접수 승인 관리에 남아 있는 집하대기 건. 집하입고 완료 = 운송장이 집하입고완료 또는 그 뒤 단계. 숫자를 누르면 화면 아래 세부 목록에 열립니다(집하누락 목록도 위 [집하누락] 숫자로).</p></div>';
 h+='</section>';
 h+=unSection(U);h+=vrSection();return h}
function pick(o,ks){for(const k of ks){if(o&&o[k]!=null&&o[k]!=='')return typeof o[k]==='object'?(o[k].name||o[k].label||JSON.stringify(o[k])):o[k]}return ''}
const VWC=[['운송장번호',['waybillNumber','externalWaybillNumber','waybillNo','trackingNumber']],['주문번호',['orderNumber','orderNo']],['상품',['productName','itemName','goodsName']],['작업유형',['serviceMethodName','serviceMethod','workTypeName','orderTypeName']],['구분·사유',['returnReasonName','returnReason','reasonName','reason','returnTypeName','returnType']],['상태',['statusName','waybillStatusName','status','waybillStatus']]];
function vrWaybills(id){const W=S.vrW[id];if(W==null)return '<p class="note">운송장 불러오는 중…</p>';if(typeof W==='string')return '<p class="msg">'+esc(W)+'</p>';if(!W.length)return '<p class="note">운송장이 없습니다.</p>';
 const cols=VWC.filter(c=>W.some(w=>pick(w,c[1])!==''));if(!cols.length)return '<p class="note">항목 이름을 알 수 없어 원본을 보여 드립니다.</p><pre style="font-size:11px;white-space:pre-wrap">'+esc(JSON.stringify(W.slice(0,3),null,1))+'</pre>';
 return '<table class="vrw"><thead><tr><th>#</th>'+cols.map(c=>'<th>'+c[0]+'</th>').join('')+'</tr></thead><tbody>'+W.slice(0,500).map((w,i)=>'<tr><td class="r">'+(i+1)+'</td>'+cols.map(c=>'<td>'+esc(WS[pick(w,c[1])]||pick(w,c[1]))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(W.length>500?'<p class="note">500건만 표시</p>':'')}
async function vrLoad(id){if(S.vrW[id]!=null&&typeof S.vrW[id]!=='string')return;S.vrW[id]=null;try{let all=[],p=1,tp=1;do{const d=await getJ('vendor-returns/shipments/'+id+'/waybills?page='+p+'&size=500');const a=Array.isArray(d)?d:(d.items||d.waybills||d.content||[]);all.push(...a);tp=Array.isArray(d)?1:Math.min(d.totalPages||1,10);p++}while(p<=tp);S.vrW[id]=all}catch(e){S.vrW[id]='운송장 조회 실패('+e.message+')'}if(S.pn&&S.pn.t==='vrw'&&String(S.pn.id)===String(id))drawPane()}
function vrSection(){if(!S.vr)return '';const V=S.vr,n=V.reduce((a,v)=>a+v.n,0),last=V.map(v=>v.t).sort().pop();
 return '<section id="vrs"><h2>반품 <small>취소·고객 회수품을 컴퓨존에 반품 출고한 내역</small></h2><div class="usum"><span>반품 출고 <b>'+f(V.length)+'</b>회</span><span>운송장 <b>'+f(n)+'</b>건</span>'+(last?'<span>마지막 출고 <b>'+esc(lts(last))+'</b></span>':'')+'<button data-vrd="" class="'+(S.pn&&/^vr/.test(S.pn.t)?'on':'')+'">목록 보기 ▾</button></div></section>'}
function vrPane(){const V=S.vr.slice().sort((a,b)=>String(b.t).localeCompare(String(a.t))),L=S.vrDay?V.filter(v=>v.d===S.vrDay):V;
 let h=S.vrDay?'<div class="pf"><span class="pl">출고일</span><button data-vrd="" class="">전체</button><button class="on">'+wd(S.vrDay)+'</button></div>':'';
 if(!L.length)return h+'<p class="note">해당하는 반품 출고가 없습니다.</p>';
 return h+'<table class="acct vrt"><thead><tr><th>출고일시</th><th>운송번호</th><th>상태</th><th>도착지</th><th class="r">운송장 수</th><th>완료일</th><th></th></tr></thead><tbody>'+
 L.map(v=>'<tr class="clk" data-vid="'+v.id+'"><td>'+esc(lts(v.t))+'</td><td><b>'+esc(v.no||'-')+'</b></td><td><span class="pill'+(v.done?' ok':'')+'">'+esc(v.st||'-')+'</span></td><td>'+esc(v.dst||'-')+'</td><td class="r">'+f(v.n)+'</td><td>'+esc(v.done||'-')+'</td><td class="go">운송장 보기 ›</td></tr>').join('')+'</tbody></table>'}
// ---------- 하단 세부 패널: 모든 세부 목록을 한 곳에 ----------
// 패널만 다시 그림(본문 사고건 표 등은 그대로 → 빠르고 입력·스크롤 유지)
function syncOn(){const app=$('#app'),p=S.pn;app.querySelectorAll('.num.on,.usum button.on').forEach(e=>{if(!e.closest('#pane'))e.classList.remove('on')});if(!p)return;
 if(p.t==='dd'){const e=[...app.querySelectorAll('[data-dd]')].find(e=>e.dataset.dd===p.k&&!e.closest('#pane'));if(e)e.classList.add('on')}else if(p.t==='un'){const e=$('#un button[data-uo]');if(e)e.classList.add('on')}else{const e=$('#vrs button[data-vrd]');if(e)e.classList.add('on');if(S.vrDay){const a=[...app.querySelectorAll('a[data-vrd]')].find(a=>a.dataset.vrd===S.vrDay);if(a)a.classList.add('num','on')}}}
function drawPane(){if(!alive())return;const app=$('#app'),old=$('#pane'),pb0=old&&old.querySelector('.pb'),sig0=pb0&&pb0.dataset.sig,top0=pb0?pb0.scrollTop:0,h=paneHtml();
 if(old){if(h)old.outerHTML=h;else old.remove()}else if(h)app.insertAdjacentHTML('beforeend',h);
 const P=$('#pane');if(P){const pb=P.querySelector('.pb');if(sig0&&pb.dataset.sig===sig0)pb.scrollTop=top0;bind(P);bindPane()}syncOn()}
function openPane(p,push){if(push!==false&&S.pn&&(S.pn.t!==p.t||S.pn.k!==p.k||S.pn.id!==p.id))S.pnBack.push(S.pn);if(push===false)S.pnBack=[];S.pn=p;if(p.t==='vrw')vrLoad(p.id);drawPane()}
function paneHtml(){const p=S.pn;document.body.classList.toggle('pnon',!!p);document.body.classList.toggle('pnbig',!!(p&&S.pnBig));if(!p)return '';let t='',sub='',act='',body='';
 if(p.t==='dd'){const d=S.DD[p.k];if(!d){S.pn=null;document.body.classList.remove('pnon');return ''}const L=d.rows.slice().sort((a,b)=>(b.ov||0)-(a.ov||0)||a.rd.localeCompare(b.rd)),MX=500;t='운송장 내역 · '+d.l;sub='운송장 '+f(L.length)+'건'+(L.length>MX?' · 앞의 '+MX+'건 표시':'');act='<button data-pa="cp">운송장번호 복사</button>';
  body='<table><thead><tr><th>운송장번호</th><th>주문번호</th><th>거점</th><th>집하지</th><th>작업유형</th><th>접수일</th><th>기한</th><th>판정</th><th>주문상태</th><th>운송장상태</th><th>배정 기사</th><th>기사배정일</th><th>출고일</th><th>완료일</th><th>수취인</th><th>상품</th></tr></thead><tbody>'+L.slice(0,MX).map(x=>'<tr><td>'+esc(x.wb||'-')+'</td><td>'+esc(x.on)+'</td><td>'+esc(x.c)+'</td><td>'+esc(x.g||'-')+'</td><td>'+esc(x.m)+'</td><td>'+esc(x.rd)+'</td><td>'+esc(x.due||'-')+'</td><td>'+stp(x)+'</td><td>'+esc(OS[x.o]||x.o||'-')+'</td><td>'+esc(WS[x.w]||x.w||'-')+'</td><td>'+esc(x.drv||'-')+'</td><td>'+esc(x.ad||'-')+'</td><td>'+esc(x.od||'-')+'</td><td>'+esc(x.wd||'-')+'</td><td>'+esc(x.rc||'-')+'</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis">'+esc(x.pn||'-')+'</td></tr>').join('')+'</tbody></table>'}
 else if(p.t==='un'){const U=S.un||[];t='미등록 운송장 · 컴퓨존 전달';sub='최근 30일 '+f(U.length)+'건 · 미전달 '+f(U.filter(u=>ust(u)==='open').length);act=sheetLink();body=unPane(U)}
 else if(/^vr/.test(p.t)&&!S.vr){t='반품';sub='';body='<p class="msg">반품을 불러오지 못했습니다. [새로고침]을 눌러 주세요.</p>'}
 else if(p.t==='vr'){const V=S.vr||[];t='반품';sub=f(V.length)+'회 · 운송장 '+f(V.reduce((a,v)=>a+v.n,0))+'건';body=vrPane()}
 else if(p.t==='vrw'){const v=(S.vr||[]).find(x=>String(x.id)===String(p.id))||{};t='반품 › '+(v.no||'운송번호 없음');sub='출고 '+lts(v.t)+' · '+(v.dst||'-')+' · 운송장 '+f(v.n||0)+'건 · '+(v.st||'');act=Array.isArray(S.vrW[p.id])?'<button data-pa="cpv">운송장번호 복사</button>':'';body=vrWaybills(p.id)}
 return '<div id="pane" role="region" aria-label="세부 목록"><div class="ph">'+(S.pnBack.length?'<button data-pa="back" title="이전 목록">← 뒤로</button>':'')+'<b>'+esc(t)+'</b><small>'+esc(sub)+'</small><span class="sp"></span>'+act+'<button data-pa="big">'+(S.pnBig?'⤡ 작게':'⤢ 크게')+'</button><button data-pa="x" title="닫기 (Esc)">✕ 닫기</button></div><div class="pb" data-sig="'+esc([p.t,p.k||'',p.id||'',S.unTab,S.unDay,S.vrDay].join('|'))+'">'+body+'</div></div>'}
function bindPane(){const P=$('#pane');if(!P)return;
 P.querySelectorAll('[data-pa]').forEach(b=>b.onclick=e=>{const a=b.dataset.pa;if(a==='x'){S.pn=null;S.pnBack=[];drawPane()}else if(a==='big'){S.pnBig=!S.pnBig;drawPane()}else if(a==='back'){S.pn=S.pnBack.pop()||null;drawPane()}
  else if(a==='cp'||a==='cpv'){const t=(a==='cp'?S.DD[S.pn.k].rows.map(x=>x.wb):(S.vrW[S.pn.id]||[]).map(w=>pick(w,VWC[0][1]))).filter(Boolean).join('\n');(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>b.textContent='복사됨',()=>b.textContent='복사 실패')}});
 P.querySelectorAll('tr.clk').forEach(r=>r.onclick=()=>openPane({t:'vrw',id:r.dataset.vid}))}
document.addEventListener('keydown',e=>{if(alive()&&e.key==='Escape'&&S.pn){S.pn=null;S.pnBack=[];drawPane()}});
function N2(k,l,c){return c?'<a class="num" href="#un" data-uday="">'+f(c)+'</a>':'<span class="z">·</span>'}
const UT={open:'미전달',wait:'등록 대기(스캔 3시간 안)',sent:'전달완료',x:'오스캔 제외',reg:'등록됨(자동)'},UWAIT=3*3600e3;
// v12: 컴퓨존 등록은 스캔 전후 2시간 남짓 안에 됨(실데이터 2026-11-11~12-11 84건, 가장 늦은 등록 스캔 뒤 137분) → 스캔 뒤 3시간은 '등록 대기', 그 뒤에도 없으면 미전달
function ust(u){const r=S.urec[u.v];return r&&r.st==='전달완료'?'sent':r&&r.st==='오스캔 제외'?'x':u.reg?'reg':!u.odd&&Date.now()-new Date(String(u.first).slice(0,19)).getTime()<UWAIT?'wait':'open'}
function unSection(U){if(!S.un)return '';const cn=k=>U.filter(u=>ust(u)===k).length,op=cn('open');
 const it=(k,l,cls)=>'<span class="'+(cls||'')+'">'+l+' '+(cn(k)?'<a href="#" class="ul" data-uo="'+k+'"><b>'+f(cn(k))+'</b></a>':'<b>0</b>')+'</span>';
 return '<section id="un"><h2>미등록 운송장 · 컴퓨존 전달 확인 <small>최근 30일('+S.unFrom.slice(5)+' ~ '+S.to.slice(5)+') · 같은 번호 여러 번 스캔은 1건</small></h2><div class="usum"><span>미등록 <b>'+f(U.length)+'</b>건</span>'+it('open','미전달',op?'uo':'')+it('wait','등록 대기')+it('sent','전달완료')+it('x','오스캔 제외')+it('reg','등록됨(자동)')+'<button data-uo="open" class="'+(S.pn&&S.pn.t==='un'?'on':'')+'">목록 보기 ▾</button></div></section>'}
function unPane(U){const D=S.unDay?U.filter(u=>u.d===S.unDay):U,tab=S.unTab,K=['open','wait','sent','x','reg'],L=D.filter(u=>ust(u)===tab);
 const days=[...new Set(U.map(u=>u.d))].sort().reverse();
 let h='<div class="pf"><span class="pl">구분</span>'+K.map(k=>'<button data-ut="'+k+'"'+(tab===k?' class="on"':'')+'>'+UT[k]+' '+f(D.filter(u=>ust(u)===k).length)+'</button>').join('')+'</div>';
 h+='<div class="pf"><span class="pl">스캔일</span><button data-ud=""'+(!S.unDay?' class="on"':'')+'>전체</button>'+days.map(d=>{const n=U.filter(u=>u.d===d&&ust(u)===tab).length;return '<button data-ud="'+d+'"'+(S.unDay===d?' class="on"':'')+'>'+wd(d)+(n?' <i>'+n+'</i>':'')+'</button>'}).join('')+'</div>';
 if(tab!=='reg'&&tab!=='wait')h+='<div class="pf ubar"><label>처리자 <input id="uwho" value="'+esc(S.who)+'" placeholder="이름" style="width:90px"></label><span class="per" id="usel">선택 '+L.filter(u=>S.usel.has(u.v)).length+'건</span>'+(tab==='open'?'<button class="ub pri" data-st="전달완료">✓ 전달완료로 표시</button><button class="ub" data-st="오스캔 제외">오스캔으로 제외</button>':'<button class="ub" data-st="">미전달로 되돌리기</button>')+'<span class="sm" id="umsg">'+esc(S.unMsg)+'</span></div>';
 if(!L.length)return h+'<p class="note">'+(tab==='open'?'컴퓨존에 전달할 미등록 운송장이 없습니다.':'해당하는 건이 없습니다.')+'</p>';
 const sel=tab!=='reg'&&tab!=='wait',pt=tab==='sent'||tab==='x';
 return h+'<table class="acct unt"><thead><tr>'+(sel?'<th style="width:30px"><input type="checkbox" id="uall" title="모두 선택"></th>':'')+'<th>스캔값</th><th>처음 스캔</th><th class="r">스캔 수</th><th>집하지</th><th>스캔한 사람</th><th>구분</th>'+(pt?'<th>처리</th>':'')+'</tr></thead><tbody>'+
 L.slice(0,300).map(u=>{const r=S.urec[u.v]||{};return '<tr'+(tab==='sent'?' class="rcd"':'')+'>'+(sel?'<td><input type="checkbox" class="usel" data-v="'+esc(u.v)+'"'+(S.usel.has(u.v)?' checked':'')+'></td>':'')+'<td><b>'+esc(u.v)+'</b></td><td>'+esc(String(u.first).slice(5,16).replace('T',' '))+'</td><td class="r">'+u.n+'</td><td>'+esc(u.gp)+'</td><td>'+esc(u.by)+'</td><td>'+(u.odd?'<span class="pill">형식 아님 · 확인 필요</span>':tab==='wait'?'<span class="pill">등록 대기</span>':tab==='reg'?'<span class="pill">등록됨</span>':'<span class="pill warn">미등록</span>')+'</td>'+(pt?'<td><span class="by" style="display:inline">'+esc(r.who||'')+' · '+esc(lts(r.ts))+(r.pend?' · 시트 미전송':'')+'</span></td>':'')+'</tr>'}).join('')+'</tbody></table>'+(L.length>300?'<p class="note">300건만 표시</p>':'')}
function rate(a,b){const p=pct(a,b);return b?'<span class="rate"><i><u style="width:'+Math.min(100,p)+'%"></u></i>'+p+'%</span>':'<span class="z">·</span>'}
// ---------- 사고건 관리 ----------
function drawAcc(){const el=$('#acc');if(!el||!S.lastOv)return draw();const wy=window.scrollY;el.outerHTML=accSection(S.lastOv,S.lastDl);bind($('#acc'));syncOn();if(Math.abs(window.scrollY-wy)>2)window.scrollTo(0,wy)}
function accGroups(ov,dl){const rows=S.accLate?ov.concat(dl):ov;const m=new Map();for(const x of rows){const k=x.on||x.wb;if(!m.has(k))m.set(k,[]);m.get(k).push(x)}
 return [...m.entries()].map(([on,L])=>{const w=L.slice().sort((a,b)=>b.ov-a.ov)[0];return {on:on,L:L,x:w}}).sort((a,b)=>cenOrder(a.x.c,b.x.c)||b.x.ov-a.x.ov||a.x.rd.localeCompare(b.x.rd))}
function accSection(ov,dl){let G=accGroups(ov,dl);const n=G.length,nr=G.filter(g=>S.rec[g.on]).length;
 if(S.accF==='no')G=G.filter(g=>!S.rec[g.on]);else if(S.accF==='yes')G=G.filter(g=>S.rec[g.on]);else if(S.accF==='ns')G=G.filter(g=>!(S.rec[g.on]&&S.rec[g.on].sh));
 const tg=['영업소','기사','고객','기타'];
 let h='<section id="acc"><h2>사고건 관리 (기한초과) <small>주문 '+f(n)+'건 · 기록 '+f(nr)+' · 미기록 '+f(n-nr)+' · 같은 주문의 운송장은 한 줄 · '+(S.gas?(S.sheetOk?'구글시트 연결됨 · 여러 사람 공유':'구글시트 연결 확인 필요(맨 위 안내 참고)'):'구글시트 미연결 — 이 PC에만 저장(맨 아래 설정에서 연결)')+'</small>'+sheetLink()+'</h2>';
 h+='<div class="fbar" style="padding-top:0"><span>보기</span>'+[['all','전체'],['no','미기록'],['yes','기록됨'],['ns','원처 공유 전']].map(([k,l])=>'<button data-af="'+k+'"'+(S.accF===k?' class="on"':'')+'>'+l+'</button>').join('')+'<label style="font-size:12px"><input type="checkbox" id="accl"'+(S.accLate?' checked':'')+'> 기한초과 후 완료 건도 보기</label><label style="font-size:12px;margin-left:12px">기록자 <input id="who" value="'+esc(S.who)+'" placeholder="이름" style="width:90px"></label><span class="per">통화 후 예정일·지연사유를 적고 [저장]</span></div>';
 if(!G.length)return h+'<p class="note">해당하는 사고건이 없습니다.</p></section>';
 h+='<div class="tw"><table class="acct"><thead><tr><th>주문번호</th><th>거점</th><th>접수일 · 기한</th><th>초과</th><th>집하지</th><th>작업유형</th><th>운송장 · 상태</th><th>기사</th><th>통화 대상</th><th>예정일</th><th>지연사유</th><th>메모</th><th>원처 공유</th><th></th></tr></thead><tbody>'+
 G.slice(0,400).map(g=>{const x=g.x,dr=S.draft[g.on],r=Object.assign({},S.rec[g.on]||{},dr||{}),sts=[...new Set(g.L.map(y=>WS[y.w]||y.w))].join('·');return '<tr data-on="'+esc(g.on)+'"'+(S.rec[g.on]?' class="rcd"':'')+'><td>'+esc(g.on)+'</td><td>'+esc(x.c)+'<span class="sub">'+(x.metro?'수도권 D+2':'지방 D+3')+'</span></td><td>'+x.rd+'<span class="sub">기한 '+x.due+'</span></td><td>'+stp(x)+'</td><td>'+esc(x.g||'-')+'</td><td>'+esc(x.m)+'</td><td>'+N('a:'+g.on,'주문 '+g.on,g.L)+'건<span class="sub">'+esc(sts)+'</span></td><td>'+esc(x.drv||'미배정')+'<span class="sub">'+(x.ad?'배정 '+x.ad:'')+(x.od?' · 출고 '+x.od:'')+'</span></td>'+
  '<td><select data-f="tg"><option value="">선택</option>'+tg.map(v=>'<option'+(r.tg===v?' selected':'')+'>'+v+'</option>').join('')+'</select></td><td><input type="date" data-f="eta" value="'+esc(r.eta||'')+'"></td><td><select data-f="rs"><option value="">선택</option>'+REASONS.map(v=>'<option'+(r.rs===v?' selected':'')+'>'+v+'</option>').join('')+'</select></td><td><input type="text" data-f="memo" value="'+esc(r.memo||'')+'" placeholder="통화 내용"></td><td><input type="checkbox" data-f="sh"'+(r.sh?' checked':'')+'></td><td><button class="sv">저장</button>'+(r.by?'<span class="by">'+esc(r.by)+' · '+esc(lts(r.ts))+(r.pend?' · 시트 미전송':'')+'</span>':'')+'<span class="sm">'+(S.accMsg&&S.accMsg.on===g.on&&!dr?esc(S.accMsg.m):'')+(dr?'<b style="color:var(--warn)">저장 안 됨</b>':'')+'</span></td></tr>'}).join('')+'</tbody></table></div>'+(G.length>400?'<p class="note">앞의 400건만 표시합니다. 거점을 골라 나눠 보세요.</p>':'')+'</section>';
 return h}
function csv(){if(S.jk!==today()){judge(S.rows);S.jk=today()}const V=view().filter(x=>!x.x&&!x.done&&x.st==='ov');const G=accGroups(V,[]);const q=v=>{let s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const L=[['주문번호','거점','구분','접수일','기한','초과 영업일','집하지','작업유형','운송장 수','운송장번호','운송장상태','기사','기사배정일','출고일','통화 대상','예정일','지연사유','메모','원처 공유','기록자','기록시각']];
 for(const g of G){const x=g.x,r=S.rec[g.on]||{};L.push([g.on,x.c,x.metro?'수도권':'지방',x.rd,x.due,x.ov,x.g,x.m,g.L.length,g.L.map(y=>y.wb).join(' '),[...new Set(g.L.map(y=>WS[y.w]||y.w))].join('·'),x.drv||'미배정',x.ad,x.od,r.tg,r.eta,r.rs,r.memo,r.sh?'Y':'',r.by,lts2(r.ts)])}
 const b=new Blob(['﻿'+L.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='컴퓨존_사고건_'+today().replace(/-/g,'')+'_'+p2(new Date().getHours())+p2(new Date().getMinutes())+(S.center?'_'+S.center:'')+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
// ---------- 데이터 점검 · 설정 ----------
function cxSection(V){const C=V.filter(x=>x.x&&x.cs),A=C.filter(x=>x.act),E=C.filter(x=>x.cs==='end'),t0=today(),gt=offG(t0)?nextGD(t0):t0,P=C.filter(x=>x.cs==='pre'&&!x.rv&&x.gd===gt),P2=C.filter(x=>x.cs==='pre'&&!x.rv&&!x.pre&&x.gd&&x.gd<gt),P2c=P2.filter(cxFin),P2r=P2.filter(x=>!cxFin(x));S.cxN=A.length;
 const L=A.slice().sort((a,b)=>CXR[a.cs]-CXR[b.cs]||String(b.rd).localeCompare(String(a.rd))),k=s=>A.filter(x=>x.cs===s),MX=200;
 let h='<section id="cxs"><h2>집하 후 취소 — 조치 필요 <small>거점·작업유형 선택과 관계없이 전체 · 컴퓨존이 취소했는데 실물이 이미 집하된 건 · 배송 보류 또는 컴퓨존 반품 · 컴퓨존 반품(반품완료)이 되면 자동으로 종결</small></h2>';
 h+='<div class="cxk">'+[['out','crit'],['dlv','crit'],['hub','warn'],['unk','warn']].map(([s,c])=>'<div class="'+c+'"><small>'+CXN[s]+'</small><b>'+N('cx:'+s,'집하 후 취소 · '+CXN[s],k(s),c==='crit'?'up':'')+'</b></div>').join('')+
  '<div class="ok"><small>종결 · 조치 없음</small><b>'+N('cx:end','종결 · 조치 없음 (컴퓨존 반품 완료 + 집하일 지난 집하 전 취소 중 주문·운송장 모두 취소)',E.concat(P2c))+'</b><small>반품 완료 '+f(E.length)+' · 집하 전 취소 '+f(P2c.length)+'</small></div><div><small>'+wd(gt)+' 집하분 중 집하 전 취소</small><b>'+N('cx:pre',wd(gt)+' 집하분 · 집하 전 취소(집하하지 않음)',P)+'</b></div><div><small>집하일 지난 집하 전 취소 · 취소 처리 안 끝남</small><b>'+N('cx:pre2','집하일 지난 집하 전 취소 · 주문 또는 운송장이 아직 취소 완료 아님(실제로 집하하지 않았는지 확인)',P2r)+'</b></div></div>';
 h+=L.length?'<div class="tw"><table class="cxt"><thead><tr><th>단계 · 할 일</th><th>운송장번호</th><th>주문번호</th><th>작업유형</th><th>거점</th><th>배정 기사</th><th>주문상태</th><th>운송장상태</th><th>접수일</th><th>출고일</th><th>수취인</th><th>상품</th></tr></thead><tbody>'+
  L.slice(0,MX).map(x=>'<tr'+(x.cs==='out'||x.cs==='dlv'?' class="cr"':'')+'><td>'+stp(x)+'<span class="sub">'+esc(cxDo(x))+(x.seen?' · 전에 집하 확인됨(이 PC 기록)':x.scan?' · 미등록 스캔 기록 있음':'')+'</span></td><td>'+esc(x.wb||'-')+'</td><td>'+esc(x.on)+'</td><td>'+esc(x.m||'-')+'</td><td>'+esc(x.c)+'</td><td>'+esc(x.drv||'-')+'</td><td>'+esc(OS[x.o]||x.o||'-')+'</td><td>'+esc(WS[x.w]||x.w||'-')+(x.ws&&x.ws!==x.w&&WS[x.ws]?'<span class="sub">'+esc(WS[x.ws])+'</span>':'')+'</td><td>'+esc(x.rd)+(x.pre?'<span class="sub">기간 이전</span>':'')+'</td><td>'+esc(x.od||'-')+'</td><td>'+esc(x.rc||'-')+'</td><td class="pn">'+esc(x.pn||'-')+'</td></tr>').join('')+'</tbody></table></div>'+(L.length>MX?'<p class="note">앞의 '+MX+'건만 표시 · 위 단계 숫자를 누르면 전체를 아래 목록에서 봅니다.</p>':'')
  :'<p class="note okn">✓ 지금 조치할 집하 후 취소건이 없습니다.</p>';
 return h+'<p class="note">단계: 기사 출고 후 = 기사가 싣고 나간 뒤 취소(배송 중지 연락) · 완료 후 = 배송(회수)까지 끝난 뒤 취소 · 센터 보관 중 = 집하입고~기사출고대기 · 집하 기록 있음 = 운송장이 취소로 바뀌었지만 입고일이 남아 있음. 집하 전 취소는 조치 목록에 넣지 않습니다. 오늘 집하분은 집하하지 않도록 숫자로 보여 주고, 집하일이 지난 건은 조회 시점에 주문상태와 운송장상태가 모두 취소면 종결로 셉니다(취소 처리가 덜 끝난 건만 따로 표시).</p></section>'}
function rvSection(V){const R=V.filter(x=>x.rv&&!x.x);if(!R.length)return S.meth||!V.length?'':'<section id="rvs"><h2>변심회수 현황</h2><p class="note">변심회수로 판단된 건이 없습니다. 실제로 변심회수가 있는데 0건이면 맨 아래 데이터 점검의 "작업유형 값"을 알려 주세요.</p></section>';const t1=nextBD(today());
 const tag=x=>{const a=[];if(x.done)return a;if(x.st==='ov')a.push('기한초과');else if(x.st==='td')a.push('오늘 기한');if(!x.drv&&(x.st!=='in'||x.due===t1))a.push('기사 미배정');if(x.w==='REDISPATCH_WAITING')a.push('재출고대기');return a};
 const PB=R.filter(x=>tag(x).length);S.rvN=R.filter(x=>!x.done&&x.st==='ov').length;
 const cs=[...new Set(R.map(x=>x.c))].sort(cenOrder);
 const row=(lab,r,k,cls)=>{const dn=r.filter(x=>x.done),op=r.filter(x=>!x.done),cnt=s=>op.filter(x=>tag(x).includes(s));return '<tr'+(cls?' class="'+cls+'"':'')+'><td>'+lab+'</td><td>'+N(k,'변심회수 '+(k==='rv:*'?'전체':k.slice(3))+' 접수',r)+'</td><td>'+N(k+':w','변심회수 승인 대기',op.filter(x=>!x.ok),'wt')+'</td><td>'+N(k+':d','변심회수 회수완료',dn)+'</td><td>'+rate(dn.length,r.length)+'</td><td>'+N(k+':i','변심회수 기한 내 진행',op.filter(x=>x.st==='in'))+'</td><td>'+N(k+':t','변심회수 오늘 기한',op.filter(x=>x.st==='td'))+'</td><td>'+N(k+':o','변심회수 기한초과(미회수)',op.filter(x=>x.st==='ov'),'up')+'</td><td>'+N(k+':n','변심회수 기사 미배정(기한 임박)',cnt('기사 미배정'))+'</td><td>'+N(k+':r','변심회수 재출고대기',cnt('재출고대기'))+'</td><td>'+N(k+':l','변심회수 기한초과 후 회수',dn.filter(x=>x.st==='dl'))+'</td><td>'+N(k+':v','변심회수 회수완료 · 컴퓨존 반품 전',dn.filter(x=>!x.vrt))+'</td></tr>'};
 let h='<section id="rvs"><h2>변심회수 현황 <small>배송의 반대 — 컴퓨존이 회수 주문을 올리면 각 거점이 고객을 방문해 회수하고 모아서 컴퓨존에 반품하는 물량(루티 주문 › 반품처리 주문 조회) · 회수 기한은 배송과 같음(접수일 수도권 D+2 · 지방 D+3) · 회수완료 = 운송장 회수완료·작업완료·반품완료</small></h2>';
 h+='<div class="rvl">'+(PB.length?'<b class="cr">문제건 '+N('rv:p','변심회수 문제건(기한초과·오늘 기한·기사 미배정·재출고대기)',PB,'up')+'건</b> — '+['기한초과','오늘 기한','기사 미배정','재출고대기'].map(s=>s+' '+f(PB.filter(x=>tag(x).includes(s)).length)).join(' · '):'<span class="okn">✓ 변심회수 문제건 없음</span>')+'</div>';
 h+='<div class="tw"><table><thead><tr><th>거점</th><th>접수</th><th>승인 대기</th><th>회수완료</th><th>진도율</th><th>기한 내 진행</th><th>오늘 기한</th><th>기한초과 (미회수)</th><th>기사 미배정 <small>기한 임박</small></th><th>재출고대기</th><th>기한초과 후 회수</th><th>회수완료 · 반품 전</th></tr></thead><tbody>'+
  cs.map(c=>row(esc(c)+' <span class="pill '+(c===MAIN?'acc':'')+'">'+(c===MAIN?'수도권 D+2':'지방 D+3')+'</span>',R.filter(x=>x.c===c),'rv:'+c,c===MAIN||c===SECOND?'pin':'')).join('')+row('합계',R,'rv:*','tot')+'</tbody></table></div>';
 return h+'<p class="note">기사 미배정 = 아직 기사가 없고 기한이 오늘·다음 영업일이거나 지난 건. 기한초과 미회수는 위 사고 집계와 사고건 관리에도 함께 들어갑니다(작업유형 버튼으로 나눠 볼 수 있음). 회수완료 · 반품 전 = 강서 FC 등에 모아 두고 아직 컴퓨존에 반품하지 않은 건(기간 안 접수분).</p></section>'}
function rtSection(V){const R=V.filter(x=>x.rtn&&!x.pre),RE=V.filter(x=>x.nd);if(!R.length&&!RE.length)return '';const ing=R.filter(x=>!x.rtd),dn=R.filter(x=>x.rtd),nl=R.filter(x=>!x.lk),ro=RE.filter(x=>!x.done);
 return '<section id="rts"><h2>연기 반납 · 재출고 <small>출고 뒤 재약속하면 기존 주문은 반납 주문(외부 운송장번호+R)이 되고 새 배송 주문이 생김 · 기사가 보관하다 다시 가면 재출고대기 · 취소면 원주문 반납 → 반품 · 반납 주문은 완료·미완료 어디에도 세지 않음</small></h2><div class="cxk">'+
  '<div class="warn"><small>반납중 (거점 미도착)</small><b>'+N('rt:i','연기 반납 · 반납중(거점에 아직 안 돌아옴)',ing)+'</b></div><div><small>반납완료</small><b>'+N('rt:d','연기 반납 · 반납완료',dn)+'</b></div>'+
  '<div><small>재출고 주문</small><b>'+N('rt:r','재출고 주문(연기 후 새 배송 주문)',RE)+'</b></div><div><small>재출고 · 완료</small><b>'+N('rt:rd','재출고 주문 · 완료',RE.filter(x=>x.done))+'</b></div><div><small>재출고 · 진행 중</small><b>'+N('rt:ro','재출고 주문 · 진행 중',ro.filter(x=>x.st!=='ov'))+'</b></div><div><small>재출고대기 (기사 보관)</small><b>'+N('rt:w','재출고대기 · 기사가 물건을 보관 중',V.filter(x=>x.rdw&&!x.x&&!x.done))+'</b></div>'+
  '<div><small>반납 주문인데 새 배송 주문 안 보임</small><b>'+N('rt:n','반납 주문 · 같은 번호의 새 배송 주문이 조회 범위에 없음(확인)',nl)+'</b></div></div><p class="note">재출고 건(반납 후 새 배송 주문 · 기사 보관 재출고대기)은 고객 약속에 따르므로 기한을 두지 않고 사고로 세지 않습니다. 재출고 주문은 집하 현황에서 뺍니다(컴퓨존에서 다시 집하하지 않음).</p></section>'}
function chkSection(){const A=S.rows.filter(x=>!x.x);const unk=[...new Set(S.rows.map(x=>x.w).filter(w=>w&&!WS[w]).concat(S.rows.map(x=>x.o).filter(o=>o&&!OS[o])))];
 const c=(k,l,rows,s)=>'<div><small>'+l+'</small><b>'+N(k,l,rows)+'</b><small>'+s+'</small></div>';
 return '<section><h2>데이터 점검 <small>판정에 쓰는 항목이 제대로 들어오는지 확인</small></h2><div class="chk">'+
  c('q:g','집하지명이 빈 건',A.filter(x=>!x.g),'항목 gatheringPlaceName')+c('q:w','완료인데 완료일 없음',A.filter(x=>x.done&&!x.wd),'기한 내 완료로 셈')+c('q:r','접수일 없음(주문일로 대신)',S.rows.filter(x=>x.noRd),'항목 receiptDate')+c('q:c','센터 미지정',A.filter(x=>x.c==='센터 미지정'),'지방 D+3으로 셈')+
  (()=>{const ms={},cc={};for(const x of S.rows){const m=x.m||'(없음)';ms[m]=(ms[m]||0)+1}const X=S.rows.filter(x=>x.x);for(const x of X){const k=(OS[x.o]||x.o||'-')+'/'+(WS[x.w]||x.w||'-')+(x.ws&&x.ws!==x.w?'('+(WS[x.ws]||x.ws)+')':'');cc[k]=(cc[k]||0)+1}
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+' '+v).join(', ')||'없음';
  return '<div><small>작업유형 값 (serviceMethod)</small><b>'+esc(top(ms))+'</b><small>이름에 "변심"이 있으면 변심회수로 봄</small></div><div><small>취소·반품 건 상태 (주문/운송장)</small><b>'+esc(top(cc))+'</b><small>집하 후 취소 단계 판단 근거</small></div><div><small>취소건 중 입고일 기록</small><b>'+f(X.filter(x=>x.cx&&x.ib).length)+' / '+f(X.filter(x=>x.cx).length)+'</b><small>항목 orderInboundDate</small></div><div><small>기간 이전 취소 조회 (운송장 취소)</small><b>'+(S.cxPre<0?'해당 없음':f(S.cxPre||0)+'건')+'</b><small>계속 0이면 조회 조건이 안 먹는 것일 수 있음</small></div>'})()+
  '<div><small>한글 표기가 없는 상태 코드</small><b>'+(unk.length?esc(unk.join(', ')):'없음')+'</b><small>알려 주시면 이름을 붙입니다</small></div><div><small>휴무일(일요일 외)</small><b>'+S.hol.size+'일</b><small>아래 설정에서 수정</small></div></div></section>'+
  '<section><h2>설정</h2><div class="cfg"><label>구글시트 연결 주소</label><div><input id="gas" value="'+esc(S.gas)+'" placeholder="https://script.google.com/macros/s/…/exec"><p class="note">Apps Script 배포 주소(script.google.com/…/exec). 기본값이 들어 있어 보통 고칠 필요가 없습니다. 비우고 저장하면 기본값으로 돌아갑니다.</p></div>'+
  '<label>연결 키</label><div><input id="gk" value="'+esc(S.gk)+'" placeholder="Apps Script에 정한 키(없으면 비움)"><p class="note">PC마다 한 번 넣습니다. 이 값만 직접 입력하면 됩니다.</p></div>'+
  '<label>구글시트 보기 주소</label><div><input id="gsv" value="'+esc(S.gsv)+'" placeholder="https://docs.google.com/spreadsheets/d/…/edit"><p class="note">[시트 열기] 버튼이 여는 시트 주소(docs.google.com/…). 기본값이 들어 있습니다. 시트를 볼 권한이 있는 구글 계정으로 열립니다.</p></div>'+
  '<label>공휴일(일요일 외 휴무)</label><div><textarea id="hol">'+[...S.hol].sort().join('\n')+'</textarea><p class="note">한 줄에 날짜 하나(YYYY-MM-DD). 기본값은 2026~2027 공휴일·대체공휴일 추정 목록이라 한 번 확인해 주세요.</p></div><label></label><div><button id="cfgs">설정 저장</button> <button id="holr">공휴일 기본값으로</button></div></div></section>'}
function bind(root){const app=root||$('#app');
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.meth=b.dataset.m;draw()});
 app.querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>openPane({t:'dd',k:b.dataset.dd}));
 app.querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{S.accF=b.dataset.af;drawAcc()});
 app.querySelectorAll('[data-vrd]').forEach(a=>a.onclick=e=>{e.preventDefault();S.vrDay=a.dataset.vrd;const L=(S.vr||[]).filter(v=>v.d===S.vrDay);if(S.vrDay&&L.length===1){S.pnBack=[{t:'vr'}];S.pn=null;openPane({t:'vrw',id:L[0].id},true)}else openPane({t:'vr'},!(S.pn&&/^vr/.test(S.pn.t)))});
 app.querySelectorAll('[data-uo]').forEach(a=>a.onclick=e=>{e.preventDefault();S.unTab=a.dataset.uo;S.unDay='';S.unMsg='';openPane({t:'un'},false)});
 app.querySelectorAll('[data-ut]').forEach(b=>b.onclick=()=>{S.unTab=b.dataset.ut;S.unMsg='';S.usel.clear();drawPane()});
 app.querySelectorAll('[data-ud]').forEach(b=>b.onclick=()=>{S.unDay=b.dataset.ud;drawPane()});
 app.querySelectorAll('[data-uday]').forEach(a=>a.onclick=e=>{e.preventDefault();S.unDay=a.dataset.uday;S.unTab=a.dataset.utab||'open';S.unMsg='';openPane({t:'un'},false)});
 const usc=()=>{app.querySelectorAll('.usel').forEach(c=>{if(c.checked)S.usel.add(c.dataset.v);else S.usel.delete(c.dataset.v)});const n=app.querySelectorAll('.usel:checked').length;const e=$('#usel');if(e)e.textContent='선택 '+n+'건'};
 app.querySelectorAll('.usel').forEach(c=>c.onchange=usc);const ual=$('#uall');if(ual)ual.onchange=()=>{app.querySelectorAll('.usel').forEach(c=>c.checked=ual.checked);usc()};
 const uw=$('#uwho');if(uw)uw.onchange=e=>{S.who=e.target.value.trim();LS('who',S.who)};
 app.querySelectorAll('.ub').forEach(b=>b.onclick=async()=>{S.who=(($('#uwho')||{}).value||S.who||'').trim();LS('who',S.who);if(!S.who){alert('처리자 이름을 먼저 입력해 주세요.');$('#uwho').focus();return}
  const vs=[...app.querySelectorAll('.usel:checked')].map(c=>c.dataset.v);if(!vs.length){$('#umsg').textContent='먼저 목록에서 체크해 주세요.';return}
  const st=b.dataset.st,ts=new Date().toISOString(),items=vs.map(v=>{const u=S.un.find(y=>y.v===v)||{v:v};return {v:v,first:String(u.first||'').replace('T',' ').slice(0,16),n:u.n||'',gp:u.gp||'',by:u.by||'',kind:u.odd?'형식 아님':'미등록',st:st,who:S.who,ts:ts}});
  app.querySelectorAll('.ub').forEach(x=>x.disabled=true);$('#umsg').textContent='저장 중…';const m=await uSave(items);S.usel.clear();S.unMsg=vs.length+'건 '+(st||'미전달로 되돌림')+' · '+m;draw()});const al=$('#accl');if(al)al.onchange=e=>{S.accLate=e.target.checked;drawAcc()};
 const who=$('#who');if(who)who.onchange=e=>{S.who=e.target.value.trim();LS('who',S.who)};
 const acc=app.id==='acc'?app:app.querySelector('#acc');if(acc&&!acc.__dr){acc.__dr=1;const h=ev=>{const e=ev.target;if(!e.dataset||!e.dataset.f)return;const tr=e.closest('tr[data-on]');if(!tr)return;const on=tr.dataset.on,d=S.draft[on]||(S.draft[on]={});d[e.dataset.f]=e.type==='checkbox'?e.checked:e.value;LS('draft',S.draft);const sm=tr.querySelector('.sm');if(sm&&!/저장 중/.test(sm.textContent))sm.innerHTML='<b style="color:var(--warn)">저장 안 됨</b>'};acc.addEventListener('change',h);acc.addEventListener('input',h)}
 app.querySelectorAll('.acct .sv').forEach(b=>b.onclick=async()=>{const tr=b.closest('tr'),on=tr.dataset.on,sm=tr.querySelector('.sm');S.who=($('#who').value||'').trim();LS('who',S.who);
  if(!S.who){sm.textContent='';alert('기록자 이름을 먼저 입력해 주세요.');$('#who').focus();return}
  const v=k=>{const e=tr.querySelector('[data-f='+k+']');return !e?'':e.type==='checkbox'?e.checked:e.value.trim()};const rec={tg:v('tg'),eta:v('eta'),rs:v('rs'),memo:v('memo'),sh:v('sh')};
  if(!rec.eta&&!rec.rs&&!rec.memo){alert('예정일·지연사유·메모 중 하나는 입력해 주세요.');return}
  const x=S.rows.filter(y=>(y.on||y.wb)===on&&!y.x).sort((a,b)=>(b.ov||0)-(a.ov||0))[0]||{};Object.assign(rec,{rd:x.rd,due:x.due,c:x.c,g:x.g,m:x.m,drv:x.drv,st:WS[x.w]||x.w,ov:x.ov});
  b.disabled=true;sm.textContent='저장 중…';await flushPend();const msg=await saveRec(on,rec);delete S.draft[on];LS('draft',S.draft);S.accMsg={on:on,m:msg};draw()});
 const cs=$('#cfgs');if(cs)cs.onclick=()=>{let g=$('#gas').value.trim(),gv=$('#gsv').value.trim();if(isSheetUrl(g)){if(!gv)gv=g;g='';alert('연결 주소 칸에 시트 주소(docs.google.com)가 들어 있어 기본 연결 주소로 바꿨습니다. 시트 주소는 "구글시트 보기 주소" 칸에 씁니다.')}else if(g&&!gasOk(g)){alert('구글시트 연결 주소는 https://script.google.com/macros/s/…/exec 형식이어야 합니다.');return}
  if(gv&&!gsvOk(gv)){alert('구글시트 보기 주소는 https://docs.google.com/spreadsheets/d/ 로 시작해야 합니다.');return}S.gas=g||GAS0;S.gsv=gv||GSV0;S.gk=$('#gk').value.trim();LS('gas',S.gas);LS('gk',S.gk);LS('gsv',S.gsv);const hs=$('#hol').value.split(/\s+/).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x));S.hol=new Set(hs);LS('hol',hs);BDC.clear();S.jk='';sheetLoad().then(draw)};
 const hr=$('#holr');if(hr)hr.onclick=()=>{S.hol=new Set(HOL0);LS('hol',HOL0);BDC.clear();S.jk='';draw()}}
$('#csv').onclick=csv;
load();
}

if(location.host!=='admin.flowfix.co.kr'){alert('루티 관리자 화면(admin.flowfix.co.kr)에 컴퓨존 아이디로 로그인한 탭에서 눌러주세요.');return}
var w=window.__CZ_SAME_TAB?window:(window.__CZ_W||window.open('','czDash'));window.__CZ_W=null;
if(!w){alert('팝업이 차단되었습니다. 주소창 오른쪽의 팝업 차단 아이콘에서 허용한 뒤 다시 눌러주세요.');return}
var ic=(document.querySelector('link[rel~="icon"]')||{}).href||(location.origin+'/favicon.ico');
w.document.open();w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>컴퓨존 진도 대시보드</title><link rel="icon" href="'+String(ic).replace(/["<>]/g,'')+'"></head><body><script>('+czdash.toString()+')()<\/script></body></html>');w.document.close();
if(window.__CZC){try{var x=w.document.querySelector('.ver');if(x)x.textContent+=' · 저장본(서버 연결 안 됨)'}catch(e){}}window.__CZC=0;
})()