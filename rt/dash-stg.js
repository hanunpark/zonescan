/* 루티 주문현황 대시보드 [스테이징] v109 시험1 · 2026-12-28 — 루티 스테이징에서 스테이징 로더 북마크로 불러 씀 */
(function(){function dash(){
try{if(window.__rcKill)window.__rcKill()}catch(e){}
const RTSTG=/^admin-staging\.flowfix\.co\.kr$/.test(location.hostname),RTH=RTSTG?'https://api-staging.flowfix.co.kr':'https://api-prod.flowfix.co.kr',ADM=RTSTG?'https://admin-staging.flowfix.co.kr':'https://admin.flowfix.co.kr';// v82: 루티 스테이징(시험용)에서 열면 스테이징 API
const API=RTH+'/api/v1/admin/orders',SELLER=62,SUP=RTH+'/api/v1/suppliers',ASG=RTH+'/api/v1/admin/assignments',CK='flowfix-admin-access-token';
const WS={PENDING_RECEIPT:'접수대기',RECEIPT_CONFIRMED:'접수확정',GATHERING_INBOUND_COMPLETED:'집하입고완료',INBOUND_COMPLETED:'입고완료',DRIVER_OUTBOUND_WAITING:'기사출고대기',CENTER_OUTBOUND_COMPLETED:'센터출고',DRIVER_OUTBOUND_COMPLETED:'기사출고',WORK_IN_PROGRESS:'작업중',WORK_COMPLETED:'작업완료',COLLECTING:'회수중',RETURNING:'반납중',COLLECTION_COMPLETED:'회수완료',RETURN_COMPLETED:'반납완료',CANCELLED:'취소',CANCELLATION_REQUESTED:'취소요청',CANCELLED_AFTER_COMPLETION:'완료 후 취소',COMPLETED:'완료',CONFIRMED:'일정확정',DELIVERY_COMPLETED:'택배사완료',DIRECT_RECEIPT:'직송대기',DRIVER_ASSIGNED:'기사배정',GATHERING_COMPLETED:'집하완료',GATHERING_CONFIRMED:'집하확정',GATHERING_WAITING:'집하대기',PACKING_COMPLETED:'패킹완료',PENDING_PURCHASE_ORDER:'발주대기',PENDING_TRUNK_OUTBOUND:'간선출고대기',PICKUP_COMPLETED:'픽업완료',PICKUP_IN_PROGRESS:'픽업중',PICKUP_OUTBOUND_WAITING:'픽업대기',PURCHASE_ORDER_CONFIRMED:'발주확정',RECEIPT_COMPLETED:'접수완료',RECEIPT_FINALIZED:'직송확정',RECEPTION_CANCELLED:'접수취소',RECEPTION_HOLD:'접수보류',REDISPATCH_WAITING:'재출고대기',RESCHEDULED:'재약속',SCHEDULE_CONFIRMED:'일정확정',TRUNK_PICKING_COMPLETED:'피킹완료',TRUNK_PICKING_IN_PROGRESS:'피킹중',UNASSIGNED:'미배정',UNCONFIRMED:'일정미확정',VENDOR_RETURN_COMPLETED:'반품완료',VENDOR_RETURN_OUTBOUND:'반품출고'};
const OS={PENDING_RECEIPT:'접수대기',GATHERING_WAITING:'집하대기',GATHERING_CONFIRMED:'집하확정',DIRECT_RECEIPT:'직송접수',RECEIPT_COMPLETED:'접수완료',RECEIPT_FINALIZED:'직송확정',PURCHASE_ORDER_REQUESTED:'발주요청',PURCHASE_ORDER_CONFIRMED:'발주확정',CANCEL_REQUESTED:'취소요청',CANCELLATION_REQUESTED:'취소요청',RESCHEDULED:'재약속',COMPLETED:'완료',CANCELLED:'취소',PENDING_PURCHASE_ORDER:'발주대기',RECEPTION_HOLD:'접수보류',RECEPTION_CANCELLED:'접수취소',CANCELLED_AFTER_COMPLETION:'완료 후 취소'};
const LKD=[10,3];const PAST_OUT=['DRIVER_OUTBOUND_COMPLETED','WORK_IN_PROGRESS','WORK_COMPLETED','COLLECTING','COLLECTION_COMPLETED','RETURN_COMPLETED'];
const DLV=new Set(['픽업설치','픽업설치(현장)','교환설치','교체출고','교체설치','출고','단순배송','방문설치','방문점검']);const TYPES=[['out','배송'],['col','회수']];const RBR=/^\s*반출\s*\/\s*폐기/;
const WK=['일','월','화','수','목','금','토'];
const CR=/^(DELIVERY|COURIER|PARCEL|CARRIER|SHIPPING|SHIPMENT)[A-Z_]*(COMPLETED|DELIVERED)$/,wsl=k=>WS[k]||(CR.test(k)?'택배사완료':k);
const wterm=(m,t,w)=>t==='col'?(w==='COLLECTION_COMPLETED'||(m==='택배회수'&&CR.test(w))):(w==='WORK_COMPLETED'||w==='RETURN_COMPLETED'||CR.test(w));
const S={rows:[],center:'',min:0,master:false,dup:false,lc:null,cOk:null,cens:new Set(['일산FDC','경기광주FDC','인천FDC','화성FDC','남양주FDC','원주FDC','전주FDC','광주FDC','경산FDC','제주FDC','청주FDC','일산FDC(일반설치)','아산FDC','원주FDC(B2B)','청주FDC(B2B)']),next:0,last:null,busy:false,err:'',prod:[],seller:String(SELLER),sellers:[{id:String(SELLER),name:'레드캡'}],selOk:null,from:'',to:'',d1:'',d2:'',mm:false,tab:'cen',pq:null,cq:null,fresh:false,prog:'',bc:'',tk:false,tkm:'all',dd:null,DD:{},cp:[],oc:{},wf:'',tdRows:null,dvRows:null,dvMsg:'',cache:null,openAt:Date.now(),fullAt:0,did5:false,noRn:false,pgInfo:''};
try{const m=+localStorage.getItem('rcDashMin2');if(m===30||m===60)S.min=m}catch(e){}
const TC_CENS=[...S.cens];S.op='tc';const LK=k=>S.op==='tc'?k:k+'_'+S.op;
function restore(){try{const v=localStorage.getItem(LK('rcDashSeller'));if(v!==null){const o=JSON.parse(v);const id=String(o.id);if(!id||S.sellers.some(x=>x.id===id)||S.selOk!==true){S.seller=id;if(id&&!S.sellers.some(x=>x.id===id))S.sellers.push({id:id,name:String(o.name)})}}}catch(e){}
 try{const c=localStorage.getItem(LK('rcDashCenter'));S.center=c||''}catch(e){S.center=''}
 try{if(S.op!=='tc')for(const c of JSON.parse(localStorage.getItem(LK('rcDashCens'))||'[]'))S.cens.add(String(c))}catch(e){}}
restore();
try{const t=localStorage.getItem('rcDashTab');if(t)S.tab=t}catch(e){}
/* v70 택배 보기 3칸: all 전체 · ex 택배 제외 · only 택배만(PC마다 기억). S.tk = 택배만일 때 true(기존 표시 규칙 그대로) */
/* v80 대표 지시: 탭을 새로 열면(이 탭 첫 실행) 상단 [전체|택배 제외|택배만]은 전체, 항목 버튼은 상단 따름(=모두 표시)으로 시작. 같은 탭 F5는 고른 값 유지 */
S.newTab=(()=>{try{if(sessionStorage.getItem('rcDashOpen'))return false;sessionStorage.setItem('rcDashOpen','1')}catch(e){}return true})();
try{if(S.newTab){localStorage.setItem('rcDashTkm','all')}const v=localStorage.getItem('rcDashTkm');if(v==='all'||v==='ex'||v==='only')S.tkm=v}catch(e){}S.tk=S.tkm==='only';const tkO=r=>S.tkm==='all'||r.k===(S.tkm==='only');
/* v100 대표 요청(2026-12-25): 상단에 주문유형·작업유형(여러 개)과 건수 기준 [운송장 | 주문] 추가. 주문유형 = 루티 주문 화면의 주문유형(serviceCategory: 배송·회수·교환·납품·방문·택배 등).
   주문 기준 품목 = v96 규칙(그 주문에서 가장 빠른 운송장번호의 품목 하나) → 타이어 4개 = 타이어 1건, 엔진오일 1 + 필터(기타) 2 = 엔진오일 1건. 주문 기준에서 품목을 고르면 그 주문의 운송장이 모두 함께 걸러짐.
   tkF(택배·주문유형)는 항목의 [모두|배송|회수]가 대신할 수 있고, tpF(품목·작업유형)는 항상 적용 */
try{if(S.newTab)localStorage.setItem(LK('rcDashTpo'),'w');S.tpo=localStorage.getItem(LK('rcDashTpo'))==='o'?'o':'w'}catch(e){S.tpo='w'}S.tsc=[];S.tmt=[];
/* v101 대표(2026-12-25): 상단 [배송·회수]는 루티 주문유형 값이 아니라 ⚙ 설정에서 정한 작업유형별 기준(r.t) */const tcN=r=>r.t==='col'?'회수':'배송';const tcF=r=>!S.tsc.length||S.tsc.includes(tcN(r)),prF=p=>!S.prod.length||S.prod.includes(p),tkF=r=>tkO(r)&&tcF(r),tpO=()=>S.tpo==='o',tpP=r=>{const q=tpO()&&r.on?opIdx().get(r.on):null;return (q||r).p},tmF=r=>!S.tmt.length||S.tmt.includes(r.m),tpF=r=>tmF(r)&&prF(tpP(r)),
 /* 점검 4번: 숫자를 눌러 연 목록에 상단에서 고른 조건을 적음. 항목이 상단 대신 [모두|배송|회수]를 쓰면 주문유형·택배는 안 걸리므로, 목록의 모든 줄이 실제로 맞는 조건만 적음 */
 tpS=L=>{const o=[],al=fn=>L.every(fn);if(S.prod.length&&al(r=>prF(tpP(r))))o.push(S.prod.join('·')+(tpO()?'(주문 기준)':''));if(S.tsc.length&&al(tcF))o.push(S.tsc.join('·'));if(S.tmt.length&&al(tmF))o.push(S.tmt.join('·'));if(S.tkm==='ex'&&al(tkO))o.push('택배 제외');return o.join(' · ')},tpT=(k,L,LK)=>!L.length||LK||/^a[st]:/.test(k)?'':tpS(L);
/* v70 거점 담당자용 주소: #s=판매처id&c=거점 이면 그 판매처·거점으로 시작 */
try{const hs=String(location.hash||''),g=k=>{const m=hs.match(new RegExp('[#&]'+k+'=([^&]+)'));return m?decodeURIComponent(m[1]):''},hsl=g('s'),hc=g('c');if(hsl){S.seller=hsl;if(!S.sellers.some(x=>x.id===hsl))S.sellers.push({id:hsl,name:'거래처 '+hsl})}if(hc)S.center=hc;if(hsl||hc){S.asT=['방문설치'];S.asSel=true;S.asM='all'}}catch(e){}
/* v70 영업일(일요일·공휴일 빼고) — 공휴일 목록은 컴퓨존 대시보드 v9 목록과 같음(노동절 제외) */
const HOL=new Set(['2026-01-01','2026-02-16','2026-02-17','2026-02-18','2026-03-02','2026-05-05','2026-05-25','2026-06-03','2026-06-06','2026-07-17','2026-08-15','2026-08-17','2026-09-24','2026-09-25','2026-09-26','2026-10-03','2026-10-05','2026-10-09','2026-12-25','2027-01-01','2027-02-06','2027-02-08','2027-02-09','2027-03-01','2027-05-05','2027-05-13','2027-07-17','2027-07-19','2027-08-16','2027-09-14','2027-09-15','2027-09-16','2027-10-04','2027-10-09','2027-10-11','2027-12-25','2027-12-27']);
function bizAdd(d,n){if(!d)return '';const p=x=>String(x).padStart(2,'0'),t=new Date(d+'T00:00:00');while(n>0){t.setDate(t.getDate()+1);const k=t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate());if(t.getDay()!==0&&!HOL.has(k))n--}return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate())}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NF=new Intl.NumberFormat('ko-KR'),f=n=>NF.format(Number(n));
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
const d10=v=>v?String(v).slice(0,10):'';
const CSS=`
:root{color-scheme:light;--bg:#ffffff;--sub:#f5f6f9;--ink:#171a26;--ink2:#565b70;--mute:#8b90a3;--line:#e6e8ef;--acc:#4b5fe0;--soft:#eef0ff;--good:#0a7d3c;--goodbg:#e6f6ec;--warn:#8a5a00;--warnbg:#fff4d6;--crit:#c0302f;--critbg:#fdeaea;--h1:#eef0ff;--h2:#d5daff;--h3:#a9b3f5;--h4:#4b5fe0;--ord:#f1f3f8;--pop:#ffffff;--accb:#4b5fe0;--pwl:#c9cde0;--pwe:#c0392b;--ldt:#e8ebff;--okb:#e7f6ec;--okt:#15803d;--wab:#fff5d6;--wat:#a16207;--crb:#fde8e8;--crt:#b91c1c;--as1:#eef4ff;--as2:#dde8fe;--as3:#dbe7fe;--as3t:#1f3f8f;--as4:#e8f0fe;--chb:#eef2ff;--chl:#c9d1fb;--chh:#dde4ff;--ntb:#fff8db;--ntl:#f0d36a;--ntt:#5c4400;--orb:#fff7ed;--orl:#fdba74;--ort:#9a3412;--ofb:#e3e5e8;--oft:#9aa0a6;--tgb:#fff3cd;--tgt:#7a5b00;--gre:#16a34a;--blu:#2563eb;--red:#dc2626}
/* v104 시험2 대표(2026-12-28): 어두운 화면에서 창 바탕만 흰색으로 남아 글자가 묻힘 → 바탕·글자색은 모두 여기 변수로. 새 색은 밝은·어두운 값을 함께 넣을 것(시험 dark-contrast) */
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#14151d;--sub:#1c1e2a;--ink:#eff0f6;--ink2:#c0c3d4;--mute:#888da3;--line:#2c2f43;--acc:#8b9bff;--soft:#23274a;--good:#4cc77e;--goodbg:#143122;--warn:#f5b93a;--warnbg:#3a2e0c;--crit:#f07878;--critbg:#3c1b1b;--h1:#20244a;--h2:#2c3270;--h3:#4450a8;--h4:#5668ea;--ord:#20222f;--pop:#1f2130;--accb:#5668ea;--pwl:#3a3d5c;--pwe:#f07878;--ldt:#2c2f43;--okb:#143122;--okt:#4cc77e;--wab:#3a2e0c;--wat:#f5b93a;--crb:#3c1b1b;--crt:#f07878;--as1:#1b2238;--as2:#24305a;--as3:#24305a;--as3t:#b9c8ff;--as4:#1b2540;--chb:#23274a;--chl:#3a4070;--chh:#2c3270;--ntb:#33290f;--ntl:#6b5620;--ntt:#f2d58a;--orb:#35240f;--orl:#8a5a24;--ort:#ffb27a;--ofb:#262835;--oft:#8a8f9f;--tgb:#3a2e0c;--tgt:#f5cf6a;--gre:#4cc77e;--blu:#7fb0ff;--red:#ff8080}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:13px/1.5 -apple-system,"Apple SD Gothic Neo","Pretendard","Noto Sans KR","Malgun Gothic",sans-serif;font-variant-numeric:tabular-nums}
html.rtstg header{background:#6b3410}.stgb{background:#ffd166;color:#4a2400;font-size:12px;font-weight:700;border-radius:4px;padding:2px 8px;margin-right:4px}
header{position:sticky;top:0;z-index:5;background:#1b1d33;color:#f3f4fb;padding:8px 12px;display:flex;flex-wrap:wrap;gap:6px 7px;align-items:center}header input[type=date]{width:116px;padding:4px 4px}
header b{font-size:15px;margin-right:4px}#ver{font-size:11px;color:#8f95b8;margin-right:4px}header #cen{width:110px}header label{font-size:12px;color:#aab0cf;display:inline-flex;gap:6px;align-items:center}
#stamp{margin-left:auto;font-size:12px;color:#c9cde6;display:inline-flex;align-items:center}#stamp.busy{background:#fff4d6;color:#8a5a00;font-weight:700;border-radius:999px;padding:3px 12px;gap:8px}.okb{color:#4cc77e;margin-right:4px}.snapw{position:relative;display:inline-flex}#snapmsg{position:absolute;top:calc(100% + 6px);right:0;left:auto;width:max-content;z-index:30;box-shadow:0 2px 8px rgba(0,0,0,.25);font-size:12px;font-weight:700;border-radius:999px;max-width:90vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#snapmsg:empty{display:none}#snapmsg.ok{background:#e6f6ec;color:#0a7d3c;padding:3px 10px}#snapmsg.bad{background:#fdeaea;color:#c0302f;padding:3px 10px}#snapmsg.fl{animation:snapfl 1.6s ease-out}@keyframes snapfl{0%,40%{background:#fff3b0;color:#5a4300}}
@keyframes rot{to{transform:rotate(360deg)}}.ldsp{width:13px;height:13px;border-radius:50%;border:2px solid #e3c98a;border-top-color:#8a5a00;display:inline-block;animation:rot .8s linear infinite}
#pb{position:absolute;left:0;right:0;bottom:-4px;height:4px;background:#30334a}#pb[hidden]{display:none}#pb i{display:block;height:100%;width:3%;background:#f5b93a;transition:width .3s}
#stamp{font-size:12.5px;gap:6px;white-space:nowrap}.lut{font-size:14px;color:#fff;font-variant-numeric:tabular-nums}.ago{background:#2f3354;border-radius:999px;padding:1px 8px;font-size:11.5px}.nx{color:#8f95b8;font-size:11.5px}#stamp.old{background:#fff4d6;color:#8a5a00;border-radius:999px;padding:3px 8px}#stamp.old .lut{color:#5c3b00}#stamp.old .ago{background:#f5b93a;color:#3d2800;font-weight:700}#stamp.old .nx{color:#8a5a00}
#pwm{position:fixed;inset:0;background:rgba(15,17,30,.55);display:grid;place-items:center;z-index:50}#c14m{position:fixed;inset:0;background:rgba(15,17,30,.55);display:grid;place-items:center;z-index:60}#c14m .c14b{background:var(--pop);border-radius:12px;padding:26px 30px;min-width:340px;box-shadow:0 10px 40px rgba(0,0,0,.25);text-align:center}#c14m h3{margin:0 0 10px;font-size:20px;color:var(--crit)}#c14m p{margin:0 0 18px;color:var(--ink2)}#c14m button{padding:8px 34px;font-size:15px;font-weight:700;background:var(--accb);color:#fff;border:0;border-radius:8px;cursor:pointer}#pwm form{background:var(--pop);border-radius:12px;padding:22px;width:min(380px,90vw);display:flex;flex-direction:column;gap:10px;box-shadow:0 10px 40px rgba(0,0,0,.3)}#pwm h3{margin:0;font-size:16px}#pwm p{margin:0;font-size:12.5px;color:var(--ink2)}#pwm input{padding:8px 10px;font-size:14px;border:1px solid var(--pwl);border-radius:8px}#pwm .er{color:var(--pwe);min-height:18px}#pwm div{display:flex;gap:8px;justify-content:flex-end}
.dupn{max-width:560px;margin:80px auto;text-align:center;line-height:1.7}.dupn h3{font-size:17px;margin:0 0 8px}
#stamp.busy{white-space:nowrap}@media(max-width:1500px){.ldx,.nx{display:none}}
#app.dim{opacity:.45;pointer-events:none;transition:opacity .2s}.stopb{margin-top:6px;font-size:14px;font-weight:700;padding:8px 22px;border-radius:8px;border:1px solid #c0302f;background:#fff;color:#c0302f;cursor:pointer}.stopb:hover{background:#fdeaea}#stamp .stopx{border:1px solid #c0302f;background:#c0302f;color:#fff;border-radius:999px;padding:1px 10px;font-size:11.5px;font-weight:700;cursor:pointer;margin-right:2px}
.ldf{display:flex;flex-direction:column;align-items:center;padding:72px 20px;gap:14px}.ldf h3{margin:0;font-size:18px}.ldf p{margin:0;color:var(--ink2)}.ldf .ldft{font-size:12px;color:var(--mute)}.ldbig{width:54px;height:54px;border-radius:50%;border:5px solid var(--ldt);border-top-color:#4b5fe0;animation:rot 1s linear infinite}
.ldbar{width:min(420px,90%);height:10px;border-radius:5px;background:var(--ldt);overflow:hidden}.ldbar i{display:block;height:100%;background:#4b5fe0;border-radius:5px;transition:width .3s}
.ldst{display:flex;flex-direction:column;gap:6px;width:min(420px,90%);font-size:13px}.ldst div{display:flex;gap:8px;align-items:center}.ldst .ldcur{font-weight:700}.ldst .ldr{margin-left:auto;color:var(--mute);font-variant-numeric:tabular-nums}.ldck{width:18px;height:18px;border-radius:50%;display:inline-grid;place-items:center;font-size:11px;font-weight:700}.ldck.ok{background:#e6f6ec;color:#0a7d3c}.ldck.now{background:#4b5fe0;color:#fff}.ldck.wt{background:#eef0f5;color:var(--mute)}
@media(prefers-reduced-motion:reduce){.ldsp,.ldbig{animation-duration:3s}}#stamp i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#4cc77e;margin-right:6px}#stamp.err i{background:#f07878}
.ctl{display:contents}
select,button,input{font:inherit;font-size:12.5px;border:1px solid var(--line);border-radius:6px;padding:4px 8px;background:var(--bg);color:var(--ink);cursor:pointer}
header select,header input,header button{border-color:#3a3d5c;background:#262946;color:#f3f4fb;color-scheme:dark}
header button.pri{background:#5b6df0;border-color:#5b6df0;font-weight:600}button:disabled{opacity:.5;cursor:default}
main{max-width:1400px;margin:0 auto;padding:0 20px 40px}
.msg{margin-top:12px;padding:8px 12px;border-left:4px solid var(--crit);background:var(--critbg);color:var(--crit);font-weight:600}
.fbar{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;padding:12px 0 8px}.fbar>span{font-weight:700;margin-right:4px}.fbar>button{border-radius:999px;padding:3px 12px}.fbar>button.on{background:var(--accb);border-color:var(--accb);color:#fff;font-weight:600}.fbar .per{margin-left:auto;color:var(--ink2);font-size:12px}
.kpis{display:flex;flex-wrap:wrap;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:8px 0}
.kpi{flex:1 1 130px;padding:0 16px;border-left:1px solid var(--line)}.kpi:first-child{border-left:0;padding-left:0}
.kpi .l{font-size:11px;color:var(--ink2);font-weight:500}.kpi .v{font-size:20px;font-weight:700;line-height:1.25}.kpi.big .v{font-size:24px}.kpi .v small{font-size:11px;color:var(--mute);font-weight:500;margin-left:3px}.kpi .d{font-size:11px;color:var(--mute)}.sfb{display:inline-flex;margin-left:auto;border:1px solid var(--line);border-radius:7px;overflow:hidden;align-self:center}.sfb button{border:0;border-radius:0;padding:2px 10px;font-size:12px;font-weight:600;background:var(--bg);color:var(--ink2);cursor:pointer}.sfb button+button{border-left:1px solid var(--line)}.sfb button.on{background:var(--accb);color:#fff}.dv .sfb{margin-left:10px}.tabs .sfb{margin-left:auto}.tabs .sfb button{border:0;border-radius:0;padding:2px 10px;font-size:12px;font-weight:600;color:var(--ink2);background:var(--bg)}.tabs .sfb button+button{border-left:1px solid var(--line)}.tabs .sfb button.on{background:var(--accb);color:#fff;border-color:var(--line)}.sfb button.all.on,button.all.on{background:#2e9e5b;border-color:#2e9e5b;color:#fff}.sfb button.sc.on{background:#d9433b;color:#fff}.sfb.off{background:var(--ofb)}.sfb.off button{background:var(--ofb);color:var(--oft)}.sft{margin-left:auto;margin-right:6px;align-self:center;font-size:11px;font-weight:500;padding:1px 6px;border-radius:5px;background:var(--tgb);color:var(--tgt);white-space:nowrap}.sft+.sfb{margin-left:0}.hct{margin-left:auto;display:inline-flex;flex-wrap:wrap;justify-content:flex-end;gap:6px 10px;align-items:center;align-self:center}.hct .hcs{display:inline-flex;align-items:center;white-space:nowrap}.hct .sfb,.hct .sft,.hct .sob,.hct .chips,.hct select,.hct .lnk{margin-left:0!important}.sob{display:inline-flex;border:1px solid var(--line);border-radius:7px;overflow:hidden;white-space:nowrap}.sob button,.tabs .sob button{border:0;border-radius:0;padding:2px 10px;font-size:12px;font-weight:600;background:var(--bg);color:var(--ink2);cursor:pointer}.sob button+button,.tabs .sob button+button{border-left:1px solid var(--line)}.sob button.on,.tabs .sob button.on{background:var(--accb);color:#fff}.kpi .sp{font-size:12px;font-weight:600;color:var(--ink2);white-space:nowrap;margin:1px 0}.kpi .sp .num{font-size:12px;font-weight:700}
.tdy{border-top:0;padding:16px 0 0}.tdy td.k{text-align:left;font-weight:600;padding-left:14px}.tdy tr.now td{background:transparent}.tdy tr.ord td:not([rowspan]){background:var(--ord)}.tdy tbody tr:hover td:not([rowspan]){background:var(--soft)}.tdy tr.now td[rowspan]{background:var(--soft)}.tdy td[rowspan]{vertical-align:middle;border-right:1px solid var(--line)}
/* v79 대표: 배정 계획판이 잘리지 않게 — 표 폭만큼 차지하고, 옆 '지금 문제'가 들어갈 자리가 없으면 아래로 내려감(가로 스크롤 대신) */
/* v80 A안(대표 결정): 폭 1400, 계획판은 한 줄 전체, 지금 문제는 계획판 아래 두 칸 */.top{display:block;padding:16px 0}.top>div:first-child{min-width:0}.top>div:last-child{margin-top:18px;columns:2;column-gap:28px}.top>div:last-child>*{break-inside:avoid}.top>div:last-child>h2{column-span:all}@media (max-width:1100px){.top>div:last-child{columns:1}}
h2{font-size:14px;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}h2 small,.note{font-size:11.5px;color:var(--mute);font-weight:400}.note{margin:8px 0 0}
section{padding:16px 0;border-top:1px solid var(--line)}
.tw{overflow-x:auto}.dtt{font-size:12.5px}.dtt th .srt{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;white-space:nowrap}.dtt th .srt i{font-style:normal;margin-left:3px;color:var(--mute);font-size:10px}.dtt th .srt:hover,.dtt th .srt.on{color:var(--acc)}.dtt th .srt.on i{color:var(--acc)}.dtt th,.dtt td{padding-left:6px;padding-right:6px;white-space:nowrap}
table{border-collapse:collapse;font-size:13px}
th{font-size:12px;color:var(--ink2);font-weight:600;text-align:right;padding:6px 14px;white-space:nowrap;border-bottom:1px solid var(--line)}
td{padding:6px 14px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--line)}
/* v98 대표 표 정렬 규칙(2026-12-25 A안, 주문현황 모든 표 공통): 숫자 열과 제목은 오른쪽(일의 자리가 한 줄), 부가 표시(⚠·확정/미배정 등)는 숫자 앞(칸 왼쪽) → nv(숫자, 부가). 글자 칸은 왼쪽, 배지는 칸 오른쪽 끝 → cv(글자, 배지) */.nv{display:flex;flex-direction:row-reverse;justify-content:space-between;align-items:baseline;gap:12px}td .nv.nv small{display:inline;font-weight:400}.nv .rk{margin-left:0}.cv{display:flex;justify-content:space-between;align-items:baseline;gap:12px}td .cv.cv small{display:inline;font-weight:400}.cv .sub{display:inline}.cv .rk,.cv .wn{margin-left:0}
th:first-child,td:first-child{text-align:left;padding-left:0}td:first-child{font-weight:600}
tbody tr:hover td{background:var(--sub)}tr.tot td{font-weight:700;border-bottom:0;border-top:1px solid var(--ink2)}
tr.now td{background:var(--soft)}tr.bad td:first-child{color:var(--crit)}
.sub{display:block;font-size:11px;color:var(--mute);font-weight:400}.z{color:var(--mute)}
.bd{width:100%}.bd th,.bd td{text-align:right;padding:4px 6px}.bd th:first-child,.bd td:first-child{text-align:left}
.bd th .sub{font-size:10.5px}.bd th.late{color:var(--crit)}.bd th.today{color:var(--acc)}
.bd td{height:46px;min-width:70px;position:relative}.bd td b{display:block;font-size:17px;line-height:1.15}.bd td small{font-size:11px;color:var(--mute)}
.bd td.crit{background:var(--critbg)}.bd td.crit b{color:var(--crit)}.bd td.warn{background:var(--warnbg)}.bd td.warn b{color:var(--warn)}.bd td.ok b{color:var(--good);font-size:14px}.bd td.s3g{background:var(--goodbg)}
.bd td u{position:absolute;left:6px;right:6px;bottom:3px;height:3px;border-radius:2px;background:var(--line);overflow:hidden}.bd td u i{display:block;height:100%;background:var(--good)}
.bd tr.tot small{font-weight:400}.bd tr.prd td{background:var(--sub)}.bd tr.prd.ldf td{border-top:2px solid var(--ink2)}.bd tr.prd td b{font-size:15px}.bd tr.prd td.crit{background:var(--critbg)}.bd tr.prd td.warn{background:var(--warnbg)}.bd td.sum,.bd th.sum{border-left:1px solid var(--line)}.bd td.s3a{border-left:1px solid var(--line)}.bd td.s3c b{color:var(--ink)}
.pr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding:7px 12px;border-left:4px solid var(--line);margin-bottom:4px}
.pr span{font-weight:500}.pr small{display:block;font-size:11px;color:var(--mute);font-weight:400}.pr b{font-size:21px;text-align:right;line-height:1.1}.pr b small{font-size:11px}
.pr.crit{border-color:var(--crit);background:var(--critbg)}.pr.crit b{color:var(--crit)}.pr.warn{border-color:var(--warn);background:var(--warnbg)}.pr.warn b{color:var(--warn)}.pr.none b{color:var(--mute);font-size:13px;font-weight:500}
.up{color:var(--crit)}.dn{color:var(--good)}
.ex{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:12.5px}.ex b{margin-left:auto}.ex small{flex-basis:100%;color:var(--mute);font-size:11px}
.num{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}.num:hover{color:var(--acc)}#ddl td,#ddl th{text-align:left}#pane{position:fixed;left:0;right:0;bottom:0;height:46vh;z-index:30;background:var(--bg);border-top:2px solid var(--acc);box-shadow:0 -10px 30px rgba(20,24,50,.16);display:flex;flex-direction:column}body.pnbig #pane{height:86vh}body.pnon main{padding-bottom:calc(46vh + 24px)}body.pnbig main{padding-bottom:calc(86vh + 24px)}#pane #ddl{padding:0;border:0;display:flex;flex-direction:column;height:100%;min-height:0}#pane h2.ph{margin:0;padding:9px max(20px,calc((100vw - 1400px)/2 + 20px));border-bottom:1px solid var(--line);align-items:center;gap:6px 10px}#pane h2.ph small{font-size:12px}#pane h2.ph .sp{flex:1}#pane h2.ph button{font-size:12.5px;font-weight:600;border:1px solid var(--line);border-radius:6px;padding:3px 10px;background:var(--bg);color:var(--ink);cursor:pointer}#pane h2.ph button:hover{border-color:var(--acc);color:var(--acc)}#pane .pb{flex:1;min-height:0;overflow:auto;padding:8px max(20px,calc((100vw - 1400px)/2 + 20px)) 16px}#pane .pb .tw{overflow:visible}#pane thead th{position:sticky;top:-8px;background:var(--bg);z-index:1}.num.on{outline:2px solid var(--acc);outline-offset:1px;border-radius:4px;color:var(--acc)}.bd td .num{text-decoration:none}.bd td .num:hover{text-decoration:underline}.kpi .num,.pr .num{text-decoration:none}.kpi .num:hover,.pr .num:hover{text-decoration:underline}.num.up{color:var(--crit)}.dtt td.up{color:var(--crit);font-weight:600}
.sb{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:600;color:#fff;line-height:1.6}.sb.na{background:#d23b3a}.sb.wt{background:#f2b52b;color:#3d2a00}.sb.ou{background:#4b5fe0}.sb.dn{background:#0f8a45}.sb.cx{background:var(--sub);color:var(--mute)}
.lkt td.bz{background:var(--goodbg)}.lkt td.mz{background:var(--critbg)}.lkt th.bz{background:var(--goodbg)!important;color:var(--good)}.lkt th.mz{background:var(--critbg)!important;color:var(--crit)}.lkt tr.h1 th.bz,.lkt tr.h1 th.mz{text-align:left}
.lkt td.rep{color:var(--mute)}.lkt td.vk{font-weight:700}
#odt{margin:18px 0 6px}#odt h2 small{font-weight:400}.otcb{font-size:11.5px;font-weight:500;border:1px solid var(--line);background:var(--bg);color:var(--ink2);border-radius:999px;padding:2px 10px;cursor:pointer}#odt .fbar{padding-top:2px}#odt .fbar>.otn{margin-left:auto;background:var(--accb);border-color:var(--accb);color:#fff;font-weight:700}
#odt table.ott{width:100%}#odt .ott th,#odt .ott td{text-align:left;padding:6px 8px}#odt .ott td{font-weight:400;background:transparent;border-top:0}#odt .ott td.tx{white-space:normal;min-width:180px;max-width:340px}#odt .ott tr.clk{cursor:pointer}#odt .ott tr.clk:hover td{background:var(--soft)}
.pill.otwarn{background:var(--warnbg);color:var(--warn)}.pill.otok{background:var(--goodbg);color:var(--good)}.otcr{color:var(--crit)}.otwn{color:var(--warn)}.otj{color:inherit;text-decoration:none;border-bottom:2px dotted currentColor}.otok{color:var(--good);font-size:12px}
#otmsg{font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px;background:var(--goodbg);color:var(--good)}#otmsg.otf{animation:snapfl 1.6s ease-out}
#tmd{position:fixed;inset:0;background:rgba(20,25,40,.4);display:flex;align-items:center;justify-content:center;z-index:200}#tmd .tbx{background:var(--bg);color:var(--ink);border-radius:10px;padding:18px 22px;width:min(620px,94vw);max-height:92vh;overflow:auto;font-size:13px;box-shadow:0 10px 40px rgba(0,0,0,.3)}#tmd h3{margin:0 0 12px;font-size:15px}
#tmd .tg{display:grid;grid-template-columns:110px 1fr;gap:9px 10px;align-items:center}#tmd input,#tmd select,#tmd textarea{font:inherit;padding:4px 6px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--ink)}#tmd textarea{width:100%;box-sizing:border-box}#tmd .note{margin:3px 0 0}
#tmd .tlg{margin-top:12px;border-top:1px solid var(--line);padding-top:8px;font-size:12px}#tmd .tlg div{margin:3px 0}#tmd .ut{color:var(--mute)}#tmd .tms{min-height:16px;margin:10px 0 0;font-size:12.5px;font-weight:700}#tmd .tms.ok{color:var(--good)}#tmd .tms.bad{color:var(--crit)}
#tmd .tbt{text-align:right;margin-top:10px}#tmd .tbt button{font:inherit;padding:6px 16px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}#tmd .tbt .sv{background:var(--accb);color:#fff;border-color:var(--acc);font-weight:700}
.todo{margin:14px 0 2px}
th.rdc,td.rdc,tr.now td.rdc{background:var(--okb);color:var(--okt)}td.rdc .num{color:var(--okt);font-weight:700}#asg .fbar input[type=date]{font:inherit;padding:3px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}#asg .tcs{margin:8px 0 12px}#asg td.asov{background:var(--critbg);font-weight:700}.asgt th.asl,.asgt td.asl{border-left:1px solid var(--line)}.asgt .asy{background:var(--as1)}.asgt tr.tot .asy{background:var(--as2)}.asgt .g .asy{background:var(--as3);color:var(--as3t)}.asgt .asx0{background:var(--sub);color:var(--mute)}.asgt td.asx0 .num{color:var(--ink2)}.asgt .g th.asy,.asgt .g th.asx0{text-align:center}#asg .asgt .g2 th:first-child{text-align:right}.asty{padding-top:0!important}.asty button.asz:not(.on){border-style:dashed;color:var(--mute)}.asty button.on:not(.all)::before,button[data-mf].on:not(.all)::before,button[data-tsc].on:not(.all)::before,button[data-tmt].on:not(.all)::before,button[data-p].on:not(.all)::before,button[data-mfp].on:not(.all)::before,button[data-pfk="v"].on:not(.all)::before{content:'✓ ';font-weight:700}.fbar>span.mhint,.mhint{font-size:12px;font-weight:400;color:var(--mute);margin:0 0 0 2px}.tps{display:flex;flex-wrap:wrap;align-items:center;gap:7px 16px;padding:12px 0 7px}.tps .seg button{padding:3px 9px}.asfb #pfq,.asfb .asdi{width:176px!important}.tps .fbar{padding:0;gap:5px 6px}.tps .seg{margin-left:0}.tps .fbar>button{padding:3px 10px}.tcx{background:var(--chb);border-radius:8px;padding:2px 8px;gap:5px 6px}.tcx button{border-radius:999px;padding:2px 10px;font-size:12.5px}.tcx button{border-color:var(--chl)}.tcx .clr{background:var(--accb);border-color:var(--accb);color:#fff;font-weight:700}.ibt .per{margin-right:auto;color:var(--ink2);font-size:12px;align-self:center}.wtn{display:flex;align-items:center;gap:10px;margin:10px 0 0;background:var(--ntb);border-color:var(--ntl);color:var(--ntt)}.wtn button{margin-left:auto}.pfl{display:flex;flex-wrap:wrap;align-items:center;gap:6px 22px;padding:2px 0 8px}.pfl .fbar{padding:0;gap:5px 6px}.pfl .cpb{margin-left:auto}.rtd{position:relative;display:inline-block}.rtd summary{list-style:none;cursor:pointer;font-size:12.5px;font-weight:700;border:1px solid var(--acc);color:var(--acc);border-radius:999px;padding:3px 12px;white-space:nowrap}.rtd summary::-webkit-details-marker{display:none}.rtd>div{position:absolute;right:0;top:calc(100% + 4px);z-index:6;background:var(--bg);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 24px rgba(20,24,50,.18);padding:10px;display:grid;grid-template-columns:max-content max-content;gap:6px}.wtx{width:min(820px,94vw)!important}.wtw{max-height:52vh;overflow:auto}.wtt{width:100%;border-collapse:collapse;font-size:13px}.wtt th,.wtt td{text-align:left;padding:6px 10px;border-bottom:1px solid var(--line)}.wtt .r{text-align:right}.wtt tr.nw td{background:var(--ntb)}.wsg{display:inline-flex;border:1px solid var(--line);border-radius:7px;overflow:hidden}.wsg button{border:0;border-radius:0;background:var(--bg);color:var(--ink2);padding:3px 18px}.wsg .o.on{background:#2563eb;color:#fff;font-weight:700}.wsg .c.on{background:#d9433b;color:#fff;font-weight:700}#tmd .tbt .wtl{margin-right:auto}#tmd .wtx .tbt{display:flex;align-items:center;gap:6px}.tpl{font-size:12px;font-weight:600;color:var(--acc);background:var(--chb);border-radius:999px;padding:2px 10px;white-space:nowrap}.assp{width:1px;height:18px;background:var(--line);margin:0 4px}/* v99 대표: 재약속은 중요도가 낮음 → 배경 없이 회색 글자, 제목·수량은 괄호 */#asg th.asrp,#asg td.asrp,#asg td.asrp .num{color:var(--mute);font-weight:400}#asg td.asd,#asg th.asd{color:var(--okt)}#asg td.asu b,#asg th.asu,#asg .asu{color:var(--crit)}#asg .astc{background:var(--as4)}/* v94 대표 시안 2안: 메뉴 단추 높이 28px·줄 간격 8px 하나로, 거르기 줄(.asgrid) 아래 체크한 건 처리는 회색 도구줄(.amt) 하나 */.asgrid{display:flex;flex-wrap:wrap;gap:8px 26px;padding:4px 0 10px}.amr{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;min-height:28px}.asgrid>.amr{position:relative;padding-left:64px;align-self:start}.aml{position:absolute;left:0;top:0;line-height:28px;font-size:12.5px;font-weight:700;color:var(--ink)}.amr button,.amr a.rto{box-sizing:border-box;height:28px;display:inline-flex;align-items:center;gap:4px;margin:0;padding:0 12px;font-size:12.5px;line-height:1;white-space:nowrap;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font-weight:600;text-decoration:none;cursor:pointer}.amr button:hover:not(:disabled),.amr a.rto:hover{border-color:var(--acc)}.amr button:disabled{background:var(--sub);color:var(--mute);opacity:.65;cursor:default}.amr .amc{border-radius:999px;font-weight:500}.amr .amc.ok{color:var(--good)}.amr .amc.warn{color:var(--warn)}.amr .amc.crit{color:var(--crit)}.amr .amc.on{background:var(--accb);border-color:var(--accb);color:#fff;font-weight:700}.amr .amc.all.on{background:#2e9e5b;border-color:#2e9e5b}.amr .amx{display:inline-block;width:10px}.ams{display:inline-flex;border:1px solid var(--line);border-radius:6px;overflow:hidden}.amr .ams button{height:26px;border:0;border-radius:0;font-weight:500}.amr .ams button+button{border-left:1px solid var(--line)}.amr .ams button.on{background:var(--ink2);color:var(--bg);font-weight:700}.amr .aso:not(:disabled),.amr a.rto{border-color:var(--acc);color:var(--acc)}.amr .cxgo:not(:disabled){border-color:var(--crit);color:var(--crit)}.amr .aqgo:not(:disabled){border-color:var(--acc);background:var(--accb);color:#fff;font-weight:700}.amt{display:flex;flex-wrap:wrap;align-items:center;gap:8px 0;background:var(--sub);border-radius:8px;padding:8px 12px;margin:0 0 12px;font-size:12.5px}.amt>.amr+.amr:not(.nl){border-left:1px solid var(--line);margin-left:14px;padding-left:14px}.amt .amr b.has{color:var(--acc)}.amt .amr.nl{margin-left:14px}.amt .amr .lnk{border:0;background:none;color:var(--acc);padding:0 4px}.amt .mute{color:var(--mute);font-size:12px}.amt .bad{color:var(--crit)}.amt .aqm{flex:1 0 100%;color:var(--good);font-weight:600}@media (max-width:1500px){.asgrid{grid-template-columns:1fr}}.ascnt{font-size:1.15em;font-weight:800;color:var(--acc);margin:0 6px 0 2px}.asfb{display:inline-flex;align-items:center}.asdw{position:relative;display:inline-block}.asdi{width:190px}.asdc{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:500;white-space:nowrap;cursor:pointer}.asdc input{margin:0}.asdd{position:absolute;z-index:40;top:100%;left:0;min-width:220px;max-height:360px;overflow:auto;background:var(--pop);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.15);padding:4px 0;font-size:13px;font-weight:400}.asdo{padding:4px 12px;cursor:pointer;white-space:nowrap;color:var(--mute)}.asdo small{color:var(--mute)}.asdo.has{color:var(--ink);font-weight:700;background:var(--chb)}.asdo.has small{color:var(--acc)}.asdo:hover{background:var(--chh)}.asdo.on{outline:2px solid var(--acc);outline-offset:-2px}.asfb>.fbar{margin:0;padding:0;flex-wrap:nowrap}h2.ph .asfb input{font-size:13px;font-weight:400}h2.ph .asfb select{font-size:13px;font-weight:400}h2.ph .asfb span{font-size:13px}#pane[data-k^="as:"] h2.ph input[type=search],#pane[data-k^="as:"] h2.ph select,#pane[data-k^="as:"] h2.ph>button,#pane[data-k^="as:"] h2.ph .seg.bo{box-sizing:border-box;height:28px}#pane[data-k^="as:"] h2.ph .seg.bo button{height:26px;padding-top:0;padding-bottom:0}table.asx[style] th,table.asx[style] td{white-space:normal;overflow-wrap:break-word;word-break:keep-all;overflow:hidden}table.asx td .pill{white-space:nowrap}table.asx .gnt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px}.asx td .aqt{white-space:normal;max-width:100%}#asg .asn{color:var(--mute)}.cpb a.rto{font-size:12px;font-weight:700;text-decoration:none;padding:4px 12px;border-radius:999px;background:var(--accb);color:#fff}
.tcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.tc{background:var(--sub);border-radius:8px;padding:8px 12px}.tc .l{font-size:12px;color:var(--ink2)}.tc .v{font-size:22px;font-weight:700;line-height:1.35}.tc .v small{font-size:12px}.tc .d{font-size:11.5px;color:var(--mute)}.tc .d .num{font-weight:700}.tc .d .vn{white-space:nowrap}.tc .d .vlt{color:var(--crit)}.tc.hot{background:var(--critbg)}.tc.hot .l{color:var(--crit)}.tc.none .v{color:var(--mute);font-size:15px;font-weight:500}
.pf{padding:2px 0 6px;margin:0;border:0;gap:6px;align-items:center}.pf input[type=search]{width:220px;padding:3px 8px;font-size:12.5px;border:1px solid var(--line);border-radius:6px}.pf select{font-size:12.5px;padding:2px 4px;max-width:180px}.pf .clr{color:var(--crit)}.pf .mute{color:var(--mute);font-size:12px}
th.lkc,td.lkc{background:var(--critbg)}
.lkt tbody td:nth-child(1),.lkt tr.h1 th:nth-child(1){position:sticky;left:0;z-index:2;background:var(--bg)}.lkt tbody td:nth-child(2),.lkt tr.h1 th:nth-child(2){position:sticky;left:var(--c1w,84px);z-index:2;background:var(--bg);box-shadow:2px 0 0 var(--line)}.lkt thead th:nth-child(1),.lkt thead th:nth-child(2){z-index:4}.mf{padding:2px 0 8px;margin:0;border:0}.lkt td.ar,.lkt th.ar{color:var(--mute);padding:0 2px;text-align:center}.lkt tbody tr.grp{border-top:2px solid var(--ink2)}.lkt tbody tr.grp td{border-top:2px solid var(--ink2)}
#pane .lkt thead tr.h2 th{top:var(--h1h,20px)}
.ibt{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:flex-end;margin:0 0 7px}.ibb{border:1px solid var(--line);background:var(--bg);color:var(--ink2);border-radius:7px;padding:3px 12px;font-size:12px;font-weight:600;cursor:pointer}.ibb.on{background:var(--accb);border-color:var(--accb);color:#fff}.kpis.ibk{margin-top:6px;background:var(--sub);border-radius:8px;padding:8px 12px}
.lnk{border:0;background:none;color:var(--acc);padding:0;font-weight:600}
.pill{display:inline-block;font-size:11px;font-weight:600;padding:1px 7px;border-radius:999px;background:var(--sub);color:var(--ink2)}.pill.crit{background:var(--critbg);color:var(--crit)}.pill.now{background:var(--accb);color:#fff}
.rate{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;font-weight:600}.rate i{display:inline-block;width:80px;height:8px;border-radius:4px;background:var(--sub);overflow:hidden}.rate u{display:block;height:100%;background:var(--good)}
.msg.dvb{border-color:var(--acc);background:var(--soft);color:var(--ink);font-weight:500;margin:0 0 12px}
.dv{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.drc{padding:12px 0 4px}.drc h2{align-items:center}.dcb td b{font-size:16px;color:var(--ink)}.dcb td b small{font-size:11px;color:var(--mute);font-weight:400;margin-left:1px}.dcb td{height:38px}.dcw{display:inline-flex;flex-direction:row;align-items:center;gap:8px}/* v81 대표 샘플: N명은 막대 왼쪽 */.dcw>b{min-width:34px;text-align:right}.dcw .drb{width:152px}.dcb .drb .lb{justify-content:flex-start}.shid>*:not(h2){display:none!important}.shid>h2{opacity:.75}.asbar em.ok,.dtt td.avc.ok select{background:var(--okb);color:var(--okt)}.asbar em.warn,.dtt td.avc.warn select{background:var(--wab);color:var(--wat)}.asbar em.crit,.dtt td.avc.crit select{background:var(--crb);color:var(--crt)}.asbar .bad{color:var(--crit)}.dtt td.avc select{font-weight:700;border:1px solid var(--line);border-radius:6px;padding:1px 4px}.dtt td.spc{min-width:200px;max-width:300px;white-space:normal}.spc .lnk{font-size:11.5px;color:var(--mute,#8a8f9c);text-decoration:none}.spc .lnk:hover{color:var(--ink);text-decoration:underline}.dtt td.spc .spt{color:var(--ink);font-size:12px;line-height:1.35;white-space:pre-line;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:1px}#pane[data-k^="as:"] .pb{padding-left:20px;padding-right:20px;display:grid;align-content:start;justify-content:safe center;grid-template-columns:minmax(min(1360px,100%),max-content)}#pane[data-k^="as:"] .pb>*{min-width:0}#pane[data-k^="as:"] h2.ph{padding-left:max(20px,calc((100% - var(--asw,1360px))/2));padding-right:max(20px,calc((100% - var(--asw,1360px))/2))}#spm{position:fixed;inset:0;background:rgba(15,17,30,.5);display:grid;place-items:center;z-index:55}#spm .spb{background:var(--pop);border-radius:10px;padding:18px 22px;width:min(560px,92vw);display:grid;gap:6px;box-shadow:0 10px 40px rgba(0,0,0,.25)}#spm h3{margin:0;font-size:16px}#spm h3 small{font-weight:400;color:var(--mute)}#spm p{margin:0 0 4px;font-size:12px}#spm .spcur{margin:0;max-height:180px;overflow:auto;white-space:pre-wrap;background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:8px;font:13px/1.5 inherit}#spm textarea{width:100%;font:inherit}#spm .spmsg.ok{color:var(--okt);font-weight:600}#spm .spmsg.bad{color:var(--crit);font-weight:600}#spm .spbt{display:flex;gap:8px;justify-content:flex-end}#spm .pri{background:var(--accb);color:#fff;border:0;border-radius:6px;padding:6px 14px;font-weight:700}#agm{position:fixed;inset:0;background:rgba(15,17,30,.5);display:grid;place-items:center;z-index:55}#agm .spb{background:var(--pop);border-radius:10px;padding:18px 22px;width:min(640px,94vw);max-height:92vh;overflow:auto;display:grid;gap:6px;box-shadow:0 10px 40px rgba(0,0,0,.25)}#agm h3{margin:0;font-size:16px}#agm h3 small{font-weight:400;color:var(--mute)}#agm p{margin:0;font-size:12px}#agm .agl{max-height:190px;overflow:auto;border:1px solid var(--line);border-radius:6px;padding:4px 8px;font-size:13px}#agm .aghd{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:12px 0 6px}#agm .aghd input[type=search]{box-sizing:border-box;height:28px;width:150px;font:inherit;font-size:13px;padding:0 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}#agm .aghd label{display:inline-flex;align-items:center;gap:4px;font-size:13px}#agm .agsc{display:inline-flex;border:1px solid var(--line);border-radius:6px;overflow:hidden}#agm .agsc:empty{display:none}#agm .agsc button{height:26px;margin:0;padding:0 12px;border:0;border-radius:0;font-size:12.5px;background:var(--bg);color:var(--ink);cursor:pointer}#agm .agsc button+button{border-left:1px solid var(--line)}#agm .agsc button.on{background:var(--accb);color:#fff;font-weight:700}#agm .agr{display:block;padding:3px 0}#agm .agpr{border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:8px 0}.agpr p{margin:4px 0}.agprl{max-height:112px;overflow:auto}.agprl label,.agprl div{display:block;padding:1px 0}.agms{margin-bottom:8px}.agms button{margin-top:6px}.agok{background:var(--orb);border:1px solid var(--orl);border-radius:8px;padding:10px;line-height:1.7;font-size:13px}#agm .spmsg.ok{color:var(--okt);font-weight:600}
.aqt{font-size:11px;color:var(--ort);background:var(--orb);border:1px solid var(--orl);border-radius:4px;padding:0 4px;margin-top:2px;white-space:nowrap}
#agm .aqlb{width:min(1240px,96vw)}#agm .aqlt{overflow:auto;max-height:56vh;border:1px solid var(--line);border-radius:6px;margin-top:8px}#agm .aqlt table{width:100%;border-collapse:collapse;font-size:12.5px;white-space:nowrap}#agm .aqlt th{position:sticky;top:0;background:var(--sub);text-align:left;font-weight:600}#agm .aqlt th,#agm .aqlt td{text-align:left;padding:6px 10px;border-bottom:1px solid var(--line)}#agm .aqg{display:inline-block;background:var(--sub);border-radius:6px;padding:3px 8px;margin:4px 4px 0 0}#agm .aqd{display:block;padding:2px 0}#agm .spmsg.bad,#agm .bad{color:var(--crit);font-weight:600}#agm .spbt{display:flex;gap:8px;justify-content:flex-end}#cfm{position:fixed;inset:0;background:rgba(15,17,30,.5);display:grid;place-items:center;z-index:60}#cfm .spb{background:var(--pop);border-radius:10px;padding:18px 22px;display:grid;gap:6px;box-shadow:0 10px 40px rgba(0,0,0,.25)}#cfm .spbt{display:flex;gap:8px;justify-content:flex-end}#cfm .pri{background:#1f4e79;color:#fff;border-color:#1f4e79}#agm .pri{background:var(--accb);color:#fff;border:0;border-radius:6px;padding:6px 14px;font-weight:700}.bd td .bdn{display:inline-flex;align-items:baseline;gap:3px;white-space:nowrap}.bd td .bdn small{display:inline-block;min-width:38px;margin:0}/* v87 대표 '행의 폭을 줄인다'(2026-12-23): 계획판 행 높이 46→32px */.bd:not(.dcb) td{height:32px;padding-top:2px;padding-bottom:6px}.bd:not(.dcb) td b{font-size:15px;line-height:1.1}.bd:not(.dcb) tr.prd td b{font-size:14px}.bd:not(.dcb) td.ok b{font-size:13px}.bd:not(.dcb) td u{bottom:2px}.bd:not(.dcb) tr.prd td:first-child .sub{display:inline;margin-left:6px}.bd td.ok .bdn b{color:var(--mute);font-weight:500}/* v81 대표: 모든 구역 사이 간격 */#app section,#app .todo,#app .top{margin-top:14px}#app .tdy,#app .drc,#app .ds,#app .top{border-top:1px solid var(--line);padding-top:18px}.shid{padding-bottom:4px!important}.dcb td b{line-height:1.1}.drb{display:inline-flex;flex-direction:column;gap:3px;font-size:10px;line-height:1.2;text-align:left;white-space:nowrap}.drb .br{display:flex;height:8px;border-radius:2px;overflow:hidden;background:var(--line)}.drb .br span{display:block;height:100%}.drb .e{color:var(--gre)}.drb .br .e{background:#4caf5c}.drb .g{color:var(--blu)}.drb .br .g{background:#93c5e8}.drb .m{color:var(--red)}.drb .br .m{background:#ef3b2c}.drb .lb{display:flex;flex-wrap:wrap;justify-content:center;gap:0 3px;letter-spacing:-.4px}.dcb th,.dcb td{padding:4px 3px}.drb.fu .lb span{color:var(--mute)}.drb.fu .br .e{background:#6b7280}.drb.fu .br .g{background:#a3a9b3}.drb.fu .br .m{background:#dde0e5}td.ngc{background:var(--critbg)!important}td.ngc.cold{background:var(--warnbg)!important}th.hk,td.hk{background:var(--critbg)}th.hk{color:var(--crit);font-weight:700}td.hk.cold{background:var(--warnbg)}th.hk.cold{color:var(--warn);background:var(--warnbg)}td.hk small{display:block;font-size:10.5px;color:var(--mute);font-weight:400}.rk{display:inline-block;margin-left:4px;font-size:11px;font-weight:700;padding:0 6px;border-radius:999px;background:var(--critbg);color:var(--crit)}.rk .num{color:var(--crit)}tr.risk td:first-child{box-shadow:inset 3px 0 var(--crit);padding-left:8px}.sbar{display:inline-flex;width:90px;height:8px;border-radius:4px;background:var(--sub);overflow:hidden;vertical-align:middle}.sbar i{display:block;height:100%}.sbar .e{background:var(--good)}.sbar .g{background:#8fb7ff}.sbar .r{background:var(--crit)}.ds{padding-top:4px}.ds .chips{display:inline-flex;gap:4px;margin-left:6px}.ds .chips button{border-radius:999px;padding:2px 10px;font-size:12px}.ds .chips button.on{background:var(--accb);border-color:var(--accb);color:#fff}.dsx{border:0;background:none;padding:0;font:inherit;font-weight:700;color:inherit;cursor:pointer}.dsn td{background:var(--sub)!important;padding:8px 10px 10px 18px}.dsn table{width:auto;min-width:640px}.dsn table td{background:transparent!important}.idle{display:inline-block;font-size:11px;padding:1px 7px;margin:2px 3px 0 0;border-radius:999px;background:var(--goodbg);color:var(--good)}.dv small{color:var(--mute)}.dv input.dfl{color:var(--mute);background:var(--sub)}
.tabs{display:flex;flex-wrap:wrap;gap:2px;border-bottom:1px solid var(--line);margin-bottom:12px}.tabs button{border:0;border-bottom:2px solid transparent;border-radius:0;background:none;padding:6px 12px;color:var(--ink2);font-size:13px}.tabs button.on{color:var(--acc);border-color:var(--acc);font-weight:700}
.tp h3{display:none;font-size:13px;margin:16px 0 8px}
.fl{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px}.fl h4{font-size:12.5px;margin:0 0 4px;color:var(--ink2)}
.st{display:grid;grid-template-columns:72px minmax(0,1fr) 110px;gap:8px;align-items:center;margin-top:6px}.st .bar{height:18px;border-radius:3px;background:var(--sub);overflow:hidden}.st .bar i{display:block;height:100%;background:var(--accb)}.st.end .bar i{background:var(--good)}.st .n{font-weight:600}.st .n small{color:var(--mute);font-weight:400;margin-left:4px}
.seg{display:inline-flex;margin-left:12px;border:1px solid var(--line);border-radius:6px;overflow:hidden}.seg button{border:0;border-radius:0;padding:3px 12px;font-size:12.5px;font-weight:500;background:var(--bg);color:var(--ink2)}.seg button.on{background:var(--accb);color:#fff;font-weight:600}.wn{display:inline-block;min-width:18px;margin-left:4px;padding:0 5px;border-radius:9px;background:var(--line);color:var(--ink2);font-size:11px;font-weight:700;text-align:center;line-height:17px}.wn.m{background:var(--accb);color:#fff}#ddl h2 .seg.bo{margin-left:auto;margin-right:6px}#ddl h2 .seg.bo button{border:0;padding:2px 10px;font-size:12px;background:var(--bg);color:var(--ink2);cursor:pointer}#ddl h2 .seg.bo button+button{border-left:1px solid var(--line)}#ddl h2 .seg.bo button.on{background:var(--accb);color:#fff}.seg+select{margin-left:8px}
.chk{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}.chk b{display:block;font-size:18px}.chk small{color:var(--mute);font-size:11.5px}
body.vw header .ctl>label,body.vw header .ctl>#dx,body.vw #cfg,body.vw .snapw,body.vw #ver{display:none}.vwp.off{background:#7a2327;color:#fff}.vwp{font-size:12px;background:#2f3354;color:#c9cde6;border-radius:999px;padding:2px 10px}body.vw #pane{position:static;height:auto;display:block;border-top:1px solid var(--line);box-shadow:none;z-index:auto;scroll-margin-top:52px}body.vw.pnon{padding-bottom:0}body.vw.pnon main{padding-bottom:40px}body.vw #pane #ddl{height:auto}body.vw #pane h2.ph{padding:14px 0 9px!important}body.vw #pane .pb{overflow-x:auto;overflow-y:visible;padding:8px 0 16px!important;display:block!important}body.vw #pane thead th{position:static}body.vw main{max-width:1720px}body.vw #asg h2>small{display:none}body.vw .pill.ok{background:var(--goodbg);color:var(--good)}body.vw .pill.warn{background:var(--warnbg);color:var(--warn)}@media(max-width:700px){body.vw main{padding:0 12px 40px}body.vw .asfb,body.vw .asfb .fbar{display:flex;flex-wrap:wrap;min-width:0;max-width:100%}body.vw #pane h2.ph>*{max-width:100%}}
@media print{header .ctl,.tabs{display:none}.tp[hidden]{display:block!important}.tp h3{display:block}}`;
document.head.insertAdjacentHTML('beforeend','<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+CSS+'</style>');
if(RTSTG){document.title='[스테이징] 주문현황 대시보드';document.documentElement.classList.add('rtstg')}
document.body.innerHTML='<header><b>루티 현황</b><span id="ver" title="대시보드 버전">v109 시험1 · 2026-12-28</span>'+(RTSTG?'<span class="stgb" title="루티 스테이징(admin-staging.flowfix.co.kr) 자료입니다. 여기서 배정해도 운영 루티에는 들어가지 않습니다">스테이징 · 시험용</span>':'')+'<div class="ctl"><label>거래처 <select id="sel"></select></label><label title="기간 기준 — 약속일 또는 접수일"><select id="pbs"><option value="ap">약속일</option><option value="dt">접수일</option></select> <input type="date" id="df"> ~ <input type="date" id="dt"></label><button id="dx" title="전체 기간 조회 — 서버 부담이 커서 마스터 관리자 비밀번호가 필요합니다">전체 🔒</button><label title="센터를 고르면 그 센터만 서버에서 받아옵니다">센터 <select id="cen"></select></label></div><span id="pb" hidden><i></i></span><span id="stamp"><i></i>불러오는 중…</span><div class="ctl"><label>자동 <select id="iv"><option value="0">끄기</option><option value="30">30분</option><option value="60">60분</option></select></label><button id="cfg" title="작업유형마다 배송·회수를 정합니다(모든 PC 함께)">⚙ 설정</button><span class="snapw"><button id="snap" title="지금 화면을 html 파일로 내려받습니다">스냅샷 저장</button><span id="snapmsg" role="status" aria-live="polite"></span></span><button class="pri" id="re">새로고침</button></div></header><main id="app"></main>';
const $=s=>document.querySelector(s);
$('#iv').value=String(S.min);
const mx=()=>70,PBL=()=>S.pb==='ap'?'약속일':'접수일',pk=r=>S.pb==='ap'?r.ap:r.dt,addM=(d,n)=>{const [y,m,dd]=d.split('-').map(Number),t=new Date(y,m-1+n,1),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate(),x=new Date(t.getFullYear(),t.getMonth(),Math.min(dd,last));return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')},defR=pb=>{const t=today();return pb==='ap'?[addM(t,-1),addM(t,1)]:[addD(t,-10),t]};
try{S.byOrd=localStorage.getItem(LK('rcDashByOrd'))==='1'}catch(e){S.byOrd=false}try{if(S.newTab)localStorage.setItem(LK('rcDashSf'),'{}');S.sf=JSON.parse(localStorage.getItem(LK('rcDashSf'))||'{}')||{};for(const k in S.sf)if(S.sf[k]==='')delete S.sf[k]}catch(e){S.sf={}}try{S.pb=localStorage.getItem(LK('rcDashPb'))||'ap'}catch(e){S.pb='ap'}if(S.pb!=='dt')S.pb='ap';/* v97: 항목별 [운송장으로|주문으로 보기] — 새 탭은 처음 상태, 같은 탭 F5 는 유지(항목 버튼과 같은 규칙) */try{if(S.newTab)localStorage.setItem(LK('rcDashSo'),'{}');S.so=JSON.parse(localStorage.getItem(LK('rcDashSo'))||'{}')||{}}catch(e){S.so={}}$('#pbs').value=S.pb;{const R=defR(S.pb);S.from=R[0];S.to=R[1]}$('#df').value=S.from;$('#dt').value=S.to;S.fol=S.pb==='dt';S.apDef=S.pb==='ap';
$('#pbs').onchange=async e=>{S.pb=e.target.value==='dt'?'dt':'ap';try{localStorage.setItem(LK('rcDashPb'),S.pb)}catch(x){}S.ALL=null;const R=defR(S.pb);await setRange(R[0],R[1])};
/* v60: 고정 주소(dash.html)로 열면 루티 쿠키를 못 읽으므로, 그 페이지가 만든 window.TC_APP(루티 연결 확장)으로 조회한다. 북마크로 열면 TC_APP이 없어 예전 그대로 */
const TA=window.TC_APP||null,rf=(u,o)=>TA?TA.fetch(u,o):fetch(u,o);
/* v105 대표 요청(2026-12-28): 외부용 '기사배정 목록'(zonescan assign.html, 열쇠 주소) — TC_APP.view 가 있으면 조회 전용(VW). 수집 PC가 게시한 자료를 TC_APP.fetch 가 루티 응답처럼 돌려주므로 배정 판정·표·목록은 사내 화면과 같은 코드. VW 에서는 기사배정 구역만 그리고 쓰기·선택·루티 열기를 모두 뺌 */
/* v109 대표 결정(2026-12-28 카드 '루티 배정까지 모두'): 작업용 주소(#w=)로 등록된 PC는 TC_APP.work → EW. 화면은 VW 그대로(기사배정 구역만)이고 배정계획·우선순위·담당의견·기사배정·배차 취소를 함.
   루티에 묻고 보내는 일은 TC_APP.op 가 게시 PC(확장)에 맡김(정해 둔 다섯 가지만: read·drv·sp·spw·asg·cxl). RO = 보기만 하는 외부 화면 */
const EW=!!(TA&&TA.work),RO=!!(TA&&TA.view)&&!EW;
const VW=!!(TA&&TA.view);if(VW){document.body.classList.add('vw');document.title='기사배정 목록';$('header b').textContent='기사배정 목록';$('header b').insertAdjacentHTML('afterend','<span class="vwp"'+(EW?' id="wkp"':'')+'>'+(EW?'작업용':'조회 전용')+(/assign-stg\.html$/.test(location.pathname)?' · 시험판':'')+'</span>');S.seller=String(SELLER);S.center=''}
/* v69(2026-12-17 대표 요청): 처리할 일 — 컴퓨존 대시보드 '처리할 일'과 같은 방식. 주문현황 전용 '처리할 일 서버'(회사 구글 계정 Apps Script, server/tasks_Code.gs.txt)에 저장.
   읽기·쓰기는 처리할 일 키(서버 TASK_KEY, PC마다 한 번 넣음). 루티에는 아무것도 쓰지 않음(루티 조회는 계속 rf·GET 만) */
const OT_URL='https://script.google.com/macros/s/AKfycbwOkeYUOFzo-iuQMAnMZ_brfoLaprkyoPGllP8T2GWXBNEzTquHM6DZtapbnmNXgJf_8w/exec',OTY=['클레임','파손·사고','연기·재배차','오배송','기타'],OTS=['접수','진행 중','반품 대기','보류','완료'],OTC={'진행 중':'warn','반품 대기':'warn','완료':'ok'};
S.T={url:'',key:'',who:'',rows:[],logs:{},err:'',at:0,f:{st:'open',type:''}};
try{const o=JSON.parse(localStorage.getItem('rcDashTask')||'{}')||{};if(!RTSTG){S.T.url=String(o.url||'');S.T.key=String(o.key||'')}S.T.who=String(o.who||(EW?'메인관리자':''));if(Array.isArray(o.rows))S.T.rows=o.rows}catch(e){}
const otUrl=()=>RTSTG?'':S.T.url||OT_URL,otOk=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u||''),otOn=()=>EW||!VW&&(RTSTG||(!!S.T.key&&otOk(otUrl())));
const otKeep=()=>{try{localStorage.setItem('rcDashTask',JSON.stringify({url:S.T.url,key:S.T.key,who:S.T.who,rows:S.T.rows}))}catch(e){}};
const otTs=v=>{const d=new Date(v),p=n=>String(n).padStart(2,'0');return isNaN(d)?String(v||'').slice(5,16):p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const otNorm=x=>Object.assign(x,{id:String(x.id||'').trim(),at:String(x.at||'').slice(0,10),due:String(x.due||'').slice(0,10),done:String(x.done||'').slice(0,10),st:x.st||'접수'});
// 처리할 일 서버로만 보냄: 주소가 script.google.com 웹 앱일 때만, 루티 연결(rf·TC_APP)을 거치지 않음. build.js 는 OT-POST 표시가 있는 이 한 줄만 POST 를 허용함
const otPost=async o=>{const u=otUrl();if(!otOk(u))throw new Error('서버 주소가 없습니다');const r=await fetch(u,{method:'POST',body:JSON.stringify(o)});const j=await r.json();if(!j.ok)throw new Error(j.err||'응답 오류');return j};// OT-POST
/* 2026-12-24 대표 요청(스테이징 버전): 루티 스테이징에서는 운영 '처리할 일 서버'를 절대 부르지 않음 — 스테이징 주문번호가 운영과 같아 운영의 배정계획·우선순위가 바뀔 수 있어서.
   처리할 일·배정계획·우선순위는 이 PC(스테이징 주소의 localStorage rcStgTask)에만 저장. 규칙은 server/tasks_Code.gs.txt o1.2 와 같게(시험 staging 이 확인) */
const OTSTG='rcStgTask',otLocal=async o=>{let d=null;try{d=JSON.parse(localStorage.getItem(OTSTG)||'null')}catch(e){}d=Object.assign({seq:0,tasks:[],logs:[],asg:{}},d||{});const now=new Date().toISOString(),keep=()=>localStorage.setItem(OTSTG,JSON.stringify(d));
 if(o.a==='tlist')return {ok:true,rows:d.tasks,logs:d.logs};
 if(o.a==='aget')return {ok:true,asg:d.asg};
 if(o.a==='wget')return {ok:true,wt:d.wt||{t:{},by:'',at:''}};
 if(o.a==='wset'){const w=d.wt||(d.wt={t:{}});for(const k in o.t||{}){if(o.t[k])w.t[k]=o.t[k];else delete w.t[k]}w.by=o.who||'';w.at=now;keep();return {ok:true,wt:w}}
 if(o.a==='tsave'){const t=o.task||{};let x;if(t.id){x=d.tasks.find(y=>y.id===t.id);if(!x)throw new Error('없는 번호입니다: '+t.id)}else{x={id:'O-'+String(++d.seq).padStart(3,'0'),at:today()};d.tasks.push(x)}
  for(const k of ['type','wb','on','v','rc','c','m','body','who','due','st','done','by'])if(t[k]!==undefined&&!(k==='by'&&x.by))x[k]=String(t[k]==null?'':t[k]);x.ts=now;x.last=o.note||'수정';d.logs.push({id:x.id,ts:now,by:o.who||'',st:x.st||'',note:x.last});keep();return {ok:true,id:x.id,ts:now,last:x.last}}
 if(o.a==='aset'){const p=o.f==='p',fl=p?'p':'v';for(const k of o.keys||[]){const x=d.asg[k]||{};if(!o.val)delete x[fl];else{x[fl]=o.val;x[p?'pby':'by']=o.who||'';x[p?'pat':'at']=now}x.ap=String((o.ap||{})[k]||x.ap||'').slice(0,10);if(!x.v&&!x.p)delete d.asg[k];else d.asg[k]=x}keep();return {ok:true,n:(o.keys||[]).length,at:now}}
 throw new Error('unknown action')},otSend=o=>EW?TA.task(o):RTSTG?otLocal(o):otPost(o);
/* v101 대표(2026-12-25): 작업유형마다 배송·회수를 사용자가 정함(최상단 ⚙ 설정). 모든 PC가 같이 씀 — 처리할 일 서버 o1.3 wget(키 없이 읽기)·wset(키 있어야 저장), 이 PC에는 마지막 값을 기억(rcDashWT).
   바뀌는 것은 세는 기준 r.t 뿐: 배정가능 조건(작업유형 이름)·종결 판정(r.e·r.wt)·루티 자료는 그대로. WTK = 처음부터 아는 유형, 그 밖의 새 유형은 정하기 전까지 루티 주문유형 값대로 세고 상단에 알림 */
const SOL=()=>'모든 항목을 '+(S.tpo==='o'?'주문':'운송장')+' 기준으로',DCT='배송·회수는 작업유형마다 맨 위 [⚙ 설정]에서 정한 기준으로 셉니다',SOK=['asg','td','drc','plan','todo','prob','day','dsp','dv','tab'];
const wtN=m=>String(m||'').replace(/\s+/g,''),WTK=new Set([...DLV,'교체회수','변심회수','불량회수','이송보관','반납']),wtKn=m=>/^택배/.test(m||'')||WTK.has(wtN(m))||!!S.WT.t[wtN(m)],wtT=(m,d)=>{const v=S.WT.t[wtN(m)];return v==='o'?'out':v==='c'?'col':d};
S.WT={t:{},by:'',at:''};S.WTat=0;S.WTerr='';try{const v=JSON.parse(localStorage.getItem('rcDashWT')||'null');if(v&&v.t)S.WT=v}catch(e){}
const wtNew=L=>{const M=new Map();for(const r of L)if(!wtKn(r.m)&&r.m!=='미지정'){const x=M.get(r.m);if(x)x.n++;else M.set(r.m,{m:r.m,n:1,t:r.t})}return [...M.values()]};
function wtSet(w){const o=JSON.stringify(S.WT.t);S.WT={t:(w&&w.t)||{},by:String(w&&w.by||''),at:String(w&&w.at||'')};try{localStorage.setItem('rcDashWT',JSON.stringify(S.WT))}catch(e){}if(JSON.stringify(S.WT.t)===o)return false;
 const A=S.ALL||{};for(const L of [S.rows,S.asRows,S.lkRows,S.tdRows,S.dvRows,A.rows,A.td,A.lk,S.asAll&&S.asAll.L])for(const r of L||[])r.t=wtT(r.m,r.tb);return true}
async function wtLoad(force){if(S.dead||(!force&&Date.now()-S.WTat<60e3))return;S.WTat=Date.now();try{const j=await otSend({a:'wget'});S.WTerr='';if(wtSet(j.wt)&&S.rows.length)draw()}catch(e){S.WTerr=e.message||String(e)}}
async function wtModal(){await wtLoad(true);const M=new Map(),C=new Map();for(const r of S.rows){const k=wtN(r.m);let x=M.get(k);if(!x)M.set(k,x={m:r.m,n:0,tb:r.tb});x.n++;const c=k+'|'+r.sc;C.set(c,(C.get(c)||0)+1)}for(const k in S.WT.t)if(!M.has(k))M.set(k,{m:k,n:0,tb:S.WT.t[k]==='c'?'col':'out'});
 const sc=k=>[...C].filter(([c])=>c.startsWith(k+'|')).sort((a,b)=>b[1]-a[1]).map(([c])=>c.slice(k.length+1))[0]||'',cur=(k,x)=>S.WT.t[k]||(wtKn(x.m)?(x.tb==='col'?'c':'o'):''),D={},L=[...M].sort(([a,x],[b,y])=>(!!cur(a,x)-!!cur(b,y))||y.n-x.n),on=otOn(),
  body=()=>L.map(([k,x])=>{const v=D[k]!==undefined?D[k]:cur(k,x);return '<tr class="'+(cur(k,x)?'':'nw')+'"><td><b>'+esc(x.m)+'</b>'+(cur(k,x)?'':' · 새 유형')+'</td><td class="r">'+f(x.n)+'</td><td>'+esc(sc(k)||'-')+'</td><td><span class="wsg">'+[['o','배송'],['c','회수']].map(([z,l])=>'<button type="button" data-wt="'+esc(k)+'" data-wv="'+z+'" class="'+z+(v===z?' on':'')+'">'+l+'</button>').join('')+'</span>'+(v?'':' <span class="mute">아직 안 정함 · 지금 '+(x.tb==='col'?'회수로':'배송으로')+' 셈</span>')+(D[k]!==undefined&&D[k]!==cur(k,x)?' <span class="pill warn">바꿈</span>':'')+'</td></tr>'}).join('');
 const F=otShell('설정 · 작업유형별 배송·회수','<p class="note">작업유형마다 배송으로 셀지 회수로 셀지 고릅니다. 자료에 새 작업유형이 나타나면 이 표 맨 위에 나옵니다.</p><div class="wtw"><table class="wtt"><thead><tr><th>작업유형</th><th class="r">지금 건수</th><th>루티 주문유형 값</th><th>대시보드에서 세는 기준</th></tr></thead><tbody id="wtb">'+body()+'</tbody></table></div>'+
  '<p class="note"><b>함께 바뀌는 곳</b>: 상단 배송·회수, 요약 칸, 항목마다 있는 [모두·배송·회수], 상세 목록, 엑셀<br><b>바뀌지 않는 곳</b>: 배정가능 조건, 종결 판정, 루티 자료</p>'+
  (on?'':'<p class="tms bad">⚠ 저장하려면 이 PC에 처리할 일 키가 필요합니다 — <button type="button" class="otcb" data-wc="1">⚙ 연결 설정</button> (보는 것은 키 없이 됩니다)</p>')+(S.WTerr?'<p class="tms bad">⚠ 서버에서 설정을 읽지 못해 이 PC에 기억된 값을 보여 줍니다('+esc(/unknown action/.test(S.WTerr)?'처리할 일 서버 o1.3 배포 필요':S.WTerr)+')</p>':'')+
  '<p class="tms" id="tms"></p><div class="tbt"><span class="note wtl">'+(RTSTG?'스테이징은 이 PC에만 저장':'모든 PC에 함께 적용')+(S.WT.at?' · 마지막 저장 '+esc(new Date(S.WT.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}))+(S.WT.by?' · '+esc(S.WT.by):''):'')+'</span><button type="button" id="wtr">루티 값으로 되돌리기</button> <button type="button" data-tx="1">닫기</button> <button class="sv"'+(on?'':' disabled')+'>저장</button></div>');
 F.classList.add('wtx');const re=()=>{$('#wtb').innerHTML=body()};
 F.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.wt!==undefined){D[b.dataset.wt]=b.dataset.wv;re()}else if(b.id==='wtr'){for(const [k] of L){const c=sc(k);if(c)D[k]=c==='회수'?'c':'o'}re()}else if(b.dataset.wc)otCfgModal()});
 F.onsubmit=async e=>{e.preventDefault();const m=$('#tms'),T={},nm=[];for(const [k,x] of L)if(D[k]!==undefined&&D[k]!==cur(k,x)){T[k]=D[k];nm.push(x.m+' → '+(D[k]==='c'?'회수':'배송'))}if(!nm.length){m.className='tms';m.textContent='바뀐 내용이 없습니다';return}
  const sv=F.querySelector('.sv');sv.disabled=true;m.className='tms';m.textContent='저장 중…';try{const j=await otSend({a:'wset',k:S.T.key,t:T,who:S.T.who||''});wtSet(j.wt);S.WTerr='';if(!m.isConnected)return;for(const k in D)delete D[k];re();m.className='tms ok';m.textContent='✓ 저장했습니다 · '+nm.join(', ')+' · '+new Date().toTimeString().slice(0,8);if(S.rows.length)draw()}catch(x){m.className='tms bad';m.textContent='⚠ 저장하지 못했습니다 — '+(/unknown action/.test(x.message)?'처리할 일 서버를 o1.3으로 배포해야 합니다':x.message)}sv.disabled=false}}
async function otLoad(force){if(!otOn()||S.dead)return;if(!force&&Date.now()-S.T.at<60e3)return;S.T.at=Date.now();const b=JSON.stringify(S.T.rows)+S.T.err;
 try{const j=await otSend({a:'tlist',k:S.T.key});S.T.err='';S.T.rows=(j.rows||[]).map(otNorm).filter(x=>x.id);S.T.logs={};for(const l of j.logs||[])(S.T.logs[l.id]=S.T.logs[l.id]||[]).push(l);otKeep()}catch(e){S.T.err=e.message||String(e)}
 if(JSON.stringify(S.T.rows)+S.T.err!==b&&document.querySelector('#odt'))draw()}
function otCell(){if(!otOn())return '';const T=S.T.rows.filter(x=>x.st!=='완료'),t0=today(),od=T.filter(x=>x.due&&x.due<t0).length,dn=T.filter(x=>x.due===t0).length;
 return '<div class="tc odtc'+(T.length?(od?' hot':''):' none')+'"><div class="l">처리할 일 · 안 끝난 것</div><div class="v">'+(T.length?'<a href="#odt" class="otj">'+f(T.length)+'</a><small>건</small>':'없음')+'</div><div class="d">'+(S.T.err?'⚠ 서버 연결 안 됨 · 이 PC 저장본':'기한 지남 '+f(od)+' · 오늘 기한 '+f(dn))+'</div></div>'}
function otSection(){const T=S.T.rows,t0=today(),tf=S.T.f,on=otOn();
 const L=T.filter(x=>(tf.st==='open'?x.st!=='완료':tf.st==='all'||x.st===tf.st)&&(!tf.type||x.type===tf.type)).sort((a,b)=>(a.st==='완료')-(b.st==='완료')||String(a.due||'9999').localeCompare(String(b.due||'9999'))||String(b.id).localeCompare(String(a.id),'ko',{numeric:true}));
 const bt=(k,v,lab)=>'<button data-otf="'+k+'|'+esc(v)+'"'+(tf[k]===v?' class="on"':'')+'>'+lab+'</button>',cn=fn=>T.filter(fn).length;
 return '<section id="odt"><h2>처리할 일 <small>클레임·파손·연기 등 주문 하나하나 끝까지 챙길 일 — 처리할 일 서버에 저장 · 상태를 바꾸거나 메모를 남기면 기록이 쌓임 · 모든 PC에서 같은 목록</small>'+(RTSTG?'<span class="pill warn">스테이징 · 이 PC에만 저장(운영 처리할 일과 따로)</span>':'<button class="otcb" data-otc="1">⚙ 연결 설정</button>')+'</h2>'+
  (on?'':'<div class="msg dvb">처리할 일을 보고 등록하려면 <button class="otcb" data-otc="1">⚙ 연결 설정</button>에서 '+(otUrl()?'':'<b>서버 주소</b>와 ')+'<b>처리할 일 키</b>를 이 PC에 한 번 넣어 주세요.</div>')+
  (S.T.err?'<div class="msg">처리할 일을 읽지 못했습니다('+esc(S.T.err)+') — 이 PC에 저장된 목록을 보여 줍니다</div>':'')+
  (!on?'':'<div class="fbar"><span>상태</span>'+bt('st','open','안 끝난 것 '+cn(x=>x.st!=='완료'))+OTS.map(s=>bt('st',s,s+' '+cn(x=>x.st===s))).join('')+bt('st','all','전체')+'<span style="margin-left:14px">유형</span>'+bt('type','','전체')+OTY.map(s=>bt('type',s,s)).join('')+'<button class="otn" data-otn="1">+ 새 할 일</button></div>'+
  (L.length?'<div class="tw"><table class="ott"><thead><tr><th>번호</th><th>등록일</th><th>유형</th><th>판매처</th><th>운송장번호</th><th>수취인</th><th>센터</th><th>내용</th><th>상태</th><th>담당</th><th>기한</th><th>최근 기록</th></tr></thead><tbody>'+
   L.map(x=>'<tr class="clk" data-otid="'+esc(x.id)+'" title="눌러서 상태 바꾸기·기록 남기기"><td><b>'+esc(x.id)+'</b></td><td>'+esc((x.at||'').slice(5))+'</td><td>'+esc(x.type||'-')+'</td><td>'+esc(x.v||'-')+'</td><td><b>'+esc(x.wb||'-')+'</b></td><td>'+esc(x.rc||'-')+'</td><td>'+esc(x.c||'-')+'</td><td class="tx">'+esc(x.body||'')+'</td><td><span class="pill ot'+(OTC[x.st]||'')+'">'+esc(x.st)+'</span></td><td>'+esc(x.who||'-')+'</td>'+
    '<td>'+(x.due?cv(esc(x.due.slice(5)),x.st!=='완료'&&x.due<t0?'<b class="otcr">지남</b>':x.st!=='완료'&&x.due===t0?'<b class="otwn">오늘</b>':''):'-')+'</td><td class="tx">'+esc(x.last||'')+'</td></tr>').join('')+'</tbody></table></div>'
  :'<p class="note">'+(T.length?'고른 조건에 맞는 할 일이 없습니다.':'아직 등록된 할 일이 없습니다. [+ 새 할 일]로 등록합니다.')+'</p>'))+'</section>'}
// 창은 #app 밖에 띄움: 자동 새로고침(draw)이 다시 그려도 입력이 남음
function otFind(v){v=String(v||'').trim();if(!v)return null;const A=(S.rows||[]).concat(S.lkRows||[],S.tdRows||[]);return A.find(x=>x.wb===v)||A.find(x=>x.on===v)||null}
function otShell(title,body){const old=$('#tmd');if(old)old.remove();document.body.insertAdjacentHTML('beforeend','<div id="tmd"><form class="tbx" autocomplete="off"><h3>'+title+'</h3>'+body+'</form></div>');$('#tmd [data-tx]').onclick=()=>$('#tmd').remove();return $('#tmd form')}
function otCfgModal(){const F=otShell('처리할 일 · 연결 설정','<div class="tg"><b>서버 주소</b><div><input name="u" value="'+esc(S.T.url||'')+'" placeholder="'+esc(otUrl()||'https://script.google.com/macros/s/…/exec')+'" style="width:100%"><p class="note">'+(OT_URL?'비워 두면 기본 서버를 씁니다.':'주문현황 처리할 일 서버(Apps Script 웹 앱) 주소')+'</p></div>'+
  '<b>처리할 일 키</b><div><input name="k" type="password" value="'+esc(S.T.key)+'" placeholder="서버의 TASK_KEY" style="width:240px"><p class="note">PC마다 한 번 넣습니다. 이 PC에만 저장됩니다.</p></div></div><p class="tms" id="tms"></p><div class="tbt"><button type="button" data-tx="1">닫기</button> <button class="sv">저장</button></div>');
 F.onsubmit=async e=>{e.preventDefault();const u=F.elements.u.value.trim(),k=F.elements.k.value.trim(),m=$('#tms'),p2=n=>String(n).padStart(2,'0'),d=new Date(),hm=p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds());
  if(u&&!otOk(u)){m.className='tms bad';m.textContent='⚠ 서버 주소는 https://script.google.com/macros/s/…/exec 모양이어야 합니다';return}
  const ch=[];if(u!==S.T.url)ch.push('서버 주소');if(k!==S.T.key)ch.push('키');S.T.url=u;S.T.key=k;S.T.err='';otKeep();m.className='tms';m.textContent='저장 중 · 서버 연결 확인 중…';
  await otLoad(true);if(!$('#tms'))return;const ok=otOn()&&!S.T.err;m.className='tms '+(ok?'ok':'bad');
  m.textContent=(ok?'✓ ':'⚠ ')+'저장했습니다'+(ch.length?' · 바뀐 항목: '+ch.join(', '):' · 바뀐 내용 없음')+' · '+hm+(ok?' · 서버 연결됨 · 할 일 '+S.T.rows.length+'건':' · 연결 확인 필요 — '+(S.T.err||(!k?'키가 비어 있습니다':'서버 주소가 없습니다')));draw()};
 F.elements[S.T.url||!otUrl()?'u':'k'].focus()}
function otModal(id){if(!otOn()){otCfgModal();return}const o=id?Object.assign({},S.T.rows.find(x=>x.id===id)||{}):{type:OTY[0],st:'접수'};
 const lg=id?(S.T.logs[id]||[]).slice().sort((a,b)=>String(b.ts).localeCompare(String(a.ts))):[],op=(L,v)=>L.map(s=>'<option'+(s===v?' selected':'')+'>'+esc(s)+'</option>').join('');
 const F=otShell(id?esc(id)+' · '+esc(o.type||''):'새 할 일','<div class="tg">'+
  '<b>유형</b><div><select name="type">'+op(OTY,o.type)+'</select></div>'+
  '<b>운송장번호</b><div><input name="wb" value="'+esc(o.wb||o.on||'')+'" placeholder="운송장번호 또는 주문번호" style="width:200px"> <span id="tlk"></span></div>'+
  '<b>내용</b><div><textarea name="body" rows="3">'+esc(o.body||'')+'</textarea></div>'+
  '<b>담당</b><div><input name="who" value="'+esc(o.who||'')+'" style="width:160px"></div><b>기한</b><div><input type="date" name="due" value="'+esc(o.due||'')+'"></div>'+
  '<b>상태</b><div><select name="st">'+op(OTS,o.st)+'</select></div>'+
  '<b>이번 기록</b><div><input name="note" placeholder="예) 12-17 거래처 CS에 사진 전달" style="width:100%"></div>'+
  '<b>기록자</b><div><input name="by" value="'+esc(S.T.who||'')+'" style="width:160px" placeholder="이름"></div></div>'+
  (lg.length?'<div class="tlg"><b>진행 기록</b>'+lg.map(l=>'<div><span class="ut">'+esc(otTs(l.ts))+' · '+esc(l.by||'-')+'</span> <span class="pill ot'+(OTC[l.st]||'')+'">'+esc(l.st||'')+'</span> '+esc(l.note||'')+'</div>').join('')+'</div>':'')+
  '<p class="tms" id="tms"></p><div class="tbt"><button type="button" data-tx="1">닫기</button> <button class="sv">저장</button></div>');
 const E=n=>F.elements[n],lk=()=>{const x=otFind(E('wb').value);$('#tlk').innerHTML=x?'<span class="otok">✓ '+esc(x.on||'-')+' · '+esc(x.v)+' · '+esc(x.rc||'-')+' · '+esc(x.c)+' · '+esc(x.m)+' · '+esc(wsl(x.w))+(x.d?' · '+esc(x.d):'')+'</span>':E('wb').value.trim()?'<span class="ut">대시보드 기간 안에서 못 찾음(그대로 저장됨)</span>':''};lk();E('wb').oninput=lk;
 F.onsubmit=async e=>{e.preventDefault();const by=E('by').value.trim(),m=$('#tms');if(!by){m.className='tms bad';m.textContent='기록자 이름을 넣어 주세요';E('by').focus();return}S.T.who=by;otKeep();
  const x=otFind(E('wb').value),t=Object.assign({},o,{type:E('type').value,wb:E('wb').value.trim(),body:E('body').value.trim(),who:E('who').value.trim(),due:E('due').value,st:E('st').value});
  if(x){t.wb=x.wb||t.wb;t.on=x.on||'';t.v=x.v;t.rc=x.rc;t.c=x.c;t.m=x.m}if(!t.body&&!t.wb){m.className='tms bad';m.textContent='내용이나 운송장번호를 넣어 주세요';return}
  if(!id)t.by=by;t.done=t.st==='완료'?(o.done||today()):'';
  const chg=[];if(!id)chg.push('등록');else{if(o.st!==t.st)chg.push(o.st+' → '+t.st);if((o.due||'')!==(t.due||''))chg.push('기한 '+(t.due||'없음'));if((o.who||'')!==(t.who||''))chg.push('담당 '+(t.who||'없음'))}
  const note=[chg.join(', '),E('note').value.trim()].filter(Boolean).join(' · ');if(id&&!note&&JSON.stringify(o)===JSON.stringify(Object.assign({},o,t))){$('#tmd').remove();return}
  const b=F.querySelector('.sv');b.disabled=true;m.className='tms';m.textContent='저장 중…';
  try{const j=await otSend({a:'tsave',k:S.T.key,task:t,note:note||'수정',who:by});t.id=j.id;t.ts=j.ts;t.last=j.last||note||'수정';if(!t.at)t.at=today();
   const i=S.T.rows.findIndex(z=>z.id===t.id);if(i>=0)S.T.rows[i]=t;else S.T.rows.push(t);otKeep();(S.T.logs[t.id]=S.T.logs[t.id]||[]).push({id:t.id,ts:j.ts,by:by,st:t.st,note:note||'수정'});
   $('#tmd').remove();draw();otSay('✓ 저장했습니다 · '+t.id+(id?'':' 등록')+' · '+String(new Date().toTimeString()).slice(0,8))}
  catch(err){b.disabled=false;m.className='tms bad';m.textContent='⚠ 저장하지 못했습니다: '+(err.message||err)}};
 (id?E('note'):E('wb')).focus()}
// 저장 뒤 표 위에 확인 표시(v68 저장 확인 표시와 같은 식, 8초)
function otSay(t){const h=$('#odt h2');if(!h)return;let s=$('#otmsg');if(!s){h.insertAdjacentHTML('beforeend','<span id="otmsg"></span>');s=$('#otmsg')}s.textContent=t;s.className='otf';clearTimeout(otSay.t);otSay.t=setTimeout(()=>{const q=$('#otmsg');if(q)q.remove()},8000)}
function token(){if(TA)return 'ext';const c=document.cookie.split(';').map(x=>x.trim()).find(x=>x.indexOf(CK+'=')===0);return c?decodeURIComponent(c.slice(CK.length+1)):''}
function ptype(r){const v=String(r.orderSpecificationType||'').trim(),M={TIRE:'타이어',ENGINE_OIL:'엔진오일',ENGINEOIL:'엔진오일',OIL:'엔진오일',BATTERY:'배터리',ETC:'기타',OTHER:'기타',OTHERS:'기타'};return v?(M[v.toUpperCase()]||v):'품목 미지정'}
function adOf(r){if(S.adk===undefined||S.adk===null){for(const k in r){if(k!=='assignedToDriver'&&/assign/i.test(k)&&/(date|at|time)$/i.test(k)&&(r[k]==null||/^\d{4}-\d\d-\d\d/.test(String(r[k])))){S.adk=k;break}}if(S.adk===undefined)S.adk=null}return S.adk?d10(r[S.adk]):''}
function cdOf(r){if(S.cdk===undefined){S.cdk=null;for(const k in r){if(/complet|finish|done/i.test(k)&&/driver|worker/i.test(k)&&!/date|at$|time|id$/i.test(k)){S.cdk=k;break}}}const v=S.cdk?r[S.cdk]:null;return String((v&&typeof v==='object'?v.name:v)||'').trim()}
function fixA(L){if(!L)return;const md=S.mdk&&S.adk?2:S.mdk?1:0;S.amd=md;for(const r of L)r.a=md===2?!!(r.mdn&&r.ad):md===1?!!r.mdn:r.la}
/* v74 대표 요청: 세부 목록 주소 = 받는 분 주소의 시·도(줄임)+시·군·구(컴퓨존 v34와 같은 규칙). 상세주소는 안 씀 */
const SIDO={'충청북도':'충북','충청남도':'충남','전라북도':'전북','전북특별자치도':'전북','전라남도':'전남','경상북도':'경북','경상남도':'경남','서울시':'서울','인천시':'인천','부산시':'부산','대구시':'대구','대전시':'대전','울산시':'울산','세종시':'세종'};
const area=v=>{const t=String(v||'').trim().split(/\s+/).filter(Boolean);if(!t.length)return '';const a=[SIDO[t[0]]||t[0].replace(/(통합특별시|특별자치시|특별자치도|특별시|광역시|도)$/,'')||t[0]];if(t[1]&&/[시군구]$/.test(t[1])){a.push(t[1]);if(/[시군]$/.test(t[1])&&t[2]&&/구$/.test(t[2]))a.push(t[2])}return a.join(' ')};
function slim(r){if('mainDriver' in r||'mainDriverName' in r)S.mdk=true;const mdn=String((r.mainDriver&&r.mainDriver.name)||r.mainDriverName||'').trim(),lp=String((r.lastProcessor&&r.lastProcessor.name)||r.lastProcessorName||'').trim(),ad=adOf(r),m=r.serviceMethod,w=r.waybillStatus,o=r.orderStatus,t0=(r.serviceCategory==='회수'||/회수/.test(m||''))?'col':'out',t=/^택배/.test(m||'')||!WTK.has(wtN(m))?t0:(DLV.has(wtN(m))?'out':'col');/* t = 처음 기준(종결 판정은 늘 이 값), 화면에서 세는 기준은 wtT(⚙ 설정) */
 const X={id:String(r.key??r.waybillId??r.rowNum),odi:r.orderDetailItemId==null?'':String(r.orderDetailItemId),wid:r.waybillId==null?'':String(r.waybillId),oid:r.orderId==null?'':String(r.orderId),rn:+r.rowNum||0,c:r.centerName||'센터 미지정',t:wtT(m,t),tb:t,m:m||'미지정',sc:String(r.serviceCategory||'').trim()||'미지정',o:o,w:w,on:r.orderNumber,wn:!!r.waybillNumber,wb:r.waybillNumber==null?'':String(r.waybillNumber),at:r.waybillAttribute,d:mdn||r.driverName||'',mdn:mdn,mdi:r.mainDriver&&r.mainDriver.id!=null?String(r.mainDriver.id):'',ad:ad,cd:r.workCompletedDate?(lp||cdOf(r)||String(r.driverName||'').trim()):'',lp:lp,la:r.assignedToDriver==='ASSIGNED',rc:r.recipientName||'',ra:area(r.recipientAddress),gn:String(r.orderDisplayName||'').trim(),k:/^택배/.test(m||''),dco:String(r.deliveryCompany||'').trim(),dwn:String(r.deliveryWaybillNumber||'').trim(),dts:String(r.deliveryTrackingStatus||'').trim(),sp:String(r.specialRequirements||'').trim(),rs:+r.rescheduleTimes||0,inb:r.inboundStatus==null?'':String(r.inboundStatus),il:String(r.inventoryLocation||'').trim(),wt:wterm(m,t0,w),v:r.sellerName||(r.seller&&r.seller.name)||r.supplierName||'거래처 미지정',sid:String(r.sellerId??(r.seller&&r.seller.id)??r.supplierId??''),p:ptype(r),dt:d10(r.receiptDate||r.orderDate),ord:d10(r.orderDate),
 ap:d10(r.orderAppointedDate),rq:d10(r.orderRequestedDate),od:d10(r.driverOutboundCompletedDate),wd:d10(r.workCompletedDate),
 x:w==='CANCELLED'||o==='CANCELLED',s:r.scheduleConfirmStatus==='CONFIRMED',a:r.assignedToDriver==='ASSIGNED',
 /* v106 대표(2026-12-28 카드 '넣기'): 재약속돼 접수확정·입고완료로 돌아온 건은 이전 기사출고일이 남아 있어도 출고 전(배정 대상). 주문 완료 건은 그대로 */ g:(!!r.driverOutboundCompletedDate&&(o==='COMPLETED'||(w!=='INBOUND_COMPLETED'&&w!=='RECEIPT_CONFIRMED')))||PAST_OUT.indexOf(w)>=0||CR.test(w),e:(o==='COMPLETED'&&(wterm(m,t,w)||!!r.workCompletedDate))||(m==='교체출고'&&w==='RETURN_COMPLETED')};X.rb=rbOf(X);X.rtc=w==='RETURN_COMPLETED';X.pk=/픽업/.test(m||'');X.stk=stkOf(X);return X}
/* v66 거점 입고됨: 이미 출고·완료됐거나, 운송장 상태가 입고완료 이후(기사출고대기 등)거나, 재고위치가 FDC(거점) */
const STK_W=/^(INBOUND_COMPLETED|DRIVER_|WORK_|REDISPATCH)/;function stkOf(x){return !!(x.g||x.e||STK_W.test(x.w||'')||/^FDC/.test(x.il||''))}
/* v77 기사배정 목록(대표 규칙 2026-12-22): 기사 미배정 주문을 작업유형 + 운송장상태 + 추가조건으로 거름. 입고완료는 모든 유형 공통. 택배배송·택배회수·이송보관·취소·취소요청은 대상 아님(null). '직송확정'은 루티 주문상태. 배송조회 완료 = 배송완료·배달완료(일양)·도착완료·도착(경동 영업소) — 배송경유지도착은 아님. 반환 '' = 아직 조건 미충족 */
const AS_DN=/^(배송완료|배달완료|도착완료|도착)\s*(\(|$)/,AS_RC=['교체회수','변심회수','불량회수'],AS_TR=['방문설치','픽업설치','픽업설치(현장)'];
/* v78 대표 규칙(2026-12-22): ①교체회수는 짝 교체출고(판매처·수취인(차량번호)·약속일 같음, 취소·반납중·반납완료·반출/폐기 제외 — 연계주문 판정과 같은 묶음)가 있을 때만 ②약속일 오늘+3개월까지만(지난 건은 그대로) */
function asMax(){const t=new Date(today()+'T00:00:00'),p=x=>String(x).padStart(2,'0');t.setMonth(t.getMonth()+3);return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate())}
const asK=r=>r.v+'|'+String(r.rc||'').replace(/[\s-]/g,'').toUpperCase()+'|'+String(r.ap||'').slice(0,10);
function asIdx(){const A=S.rows,B=S.asRows,C=S.lkRows,ck=(A||[]).length+'|'+(B||[]).length+'|'+(C||[]).length+'|'+(S.last||'');if(S.asIxA===A&&S.asIxB===B&&S.asIxC===C&&S.asIxK===ck&&S.asIx)return S.asIx;S.asIxC=C;S.asIxK=ck;const X=new Set();for(const L of [A||[],B||[],C||[]])for(const r of L)if(r.m==='교체출고'&&r.rc&&!r.x&&!r.rb&&r.w!=='RETURNING'&&r.w!=='RETURN_COMPLETED'&&!/^CANCEL/.test(r.o||'')&&!/^CANCEL/.test(r.w||''))X.add(asK(r));S.asIxA=A;S.asIxB=B;return S.asIx=X}
/* v82 담당의견 → 루티 특이사항: 저장 본문 만들기는 '루티 상세보기 일괄 수정' v0.10(zonescan rt/bulk-v0.10.js, 관리자 화면 2026-12-14 배포본 변환을 옮긴 것)에서 그대로 가져옴 */
const RTE=(function(){'use strict';
  var ETC = '기타';

  function toFormValue(path, v) {
    if (path[3] === 'int') return v === '' || v == null ? null : Number(v);
    if (path[3] === 'date') return v === '' || v == null ? null : toDate(v);
    return v;
  }
  /* ---------- 날짜: dayjs(x).toDate() / format('YYYY-MM-DD') 와 같게 ---------- */
  function toDate(s) {
    if (s == null || s === '') return null;
    if (s instanceof Date) return s;
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(String(s));
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return new Date(s);
  }
  function ymd(d) {
    d = toDate(d); if (!d) return null;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function nn(v, d) { return v != null ? v : d; }
  function at(o, k) { return o == null ? undefined : o[k]; }   // 화면 코드의 null==o?void 0:o.k 와 같게

  /* ---------- 상세 응답 → 수정 폼 (adaptDetailResponseToForm) ---------- */
  function detailToForm(e) {
    var eG = e.scheduled || {}, eL = e.sales || {}, ep = e.orderer, eW = e.goodsInfo, eJ = e.recipient || {},
      eV = e.orderItems || [], ek = e.driverDetail, eZ = e.service || {}, sm = e.specificationMetadata,
      crc = e.collectionReturnCenter, pp = e.pickupPlace, gp = e.gatheringPlace, ac = e.additionalCosts, rm = e.remarks;
    var lv = function (v) { return { label: v, value: v }; };
    var di = eV.find(function (z) { return z.orderDetailItemId === e.orderDetailItemId; });
    return {
      basicOrderInfo: {
        orderDate: toDate(eG.orderDate), externalOrderNumber: nn(e.externalOrderNumber, ''), operator: eL.operator,
        supplierName: lv(eL.supplierName), salesBranch: nn(eL.branch, ''), salesChannel: lv(eL.channel), salesType: lv(eL.type),
        category: lv(eZ.category), method: lv(eZ.method),
        paymentMethod: e.paymentMethod ? { label: e.paymentMethod, value: e.paymentMethod } : null
      },
      recipientInfo: { name: eJ.name, phoneNumber1: eJ.phoneNumber1, phoneNumber2: nn(eJ.phoneNumber2, ''), zipcode: eJ.zipcode, address: eJ.address, detailAddress: nn(eJ.detailAddress, '') },
      ordererInfo: {
        name: nn(ep && ep.name, ''), phoneNumber1: nn(ep && ep.phoneNumber1, ''), phoneNumber2: nn(ep && ep.phoneNumber2, ''),
        zipcode: nn(ep && ep.zipcode, ''), address: nn(ep && ep.address, ''), detailAddress: nn(ep && ep.detailAddress, '')
      },
      goodsItemsInfo: eV,
      goodsInfo: {
        goodsId: nn(eW && eW.goodsId, null), goodsCode: nn(eW && eW.goodsCode, '상품 정보 검색'), externalGoodsCode: nn(eW && eW.externalGoodsCode, ''),
        name: nn(nn(eW && eW.goodsName, e.orderDisplayName), ''),
        quantity: nn(eW && eW.productCount != null ? String(eW.productCount) : null, '1'),
        specificationTypeCount: nn(e.specificationTypeCount != null ? String(e.specificationTypeCount) : null, '0'),
        totalComponentQuantity: nn(eW && eW.totalComponentQuantity != null ? String(eW.totalComponentQuantity) : null, String(eV.length)),
        orderTitle: e.orderDisplayName || '-',
        supplyPrice: nn(eW && eW.supplyPrice != null ? String(eW.supplyPrice) : null, null),
        deliveryPrice: nn(eW && eW.deliveryPrice != null ? String(eW.deliveryPrice) : null, null)
      },
      scheduledInfo: {
        receiptDate: eG.receiptDate ? toDate(eG.receiptDate) : null, requestedDate: eG.requestedDate ? toDate(eG.requestedDate) : null,
        requestedTime: nn(eG.requestedTime, null), appointedDate: eG.appointedDate ? toDate(eG.appointedDate) : null,
        appointedTime: nn(eG.appointedTime, null), dueDate: eG.dueDate ? toDate(eG.dueDate) : null,
        assignmentDate: eG.assignmentDate ? toDate(eG.assignmentDate) : null,
        driverOutboundCompletedDate: eG.driverOutboundCompletedDate ? toDate(eG.driverOutboundCompletedDate) : null,
        workStartedDate: nn(eG.workStartedDate, null), workCompletedDate: eG.workCompletedDate ? toDate(eG.workCompletedDate) : null,
        workCompletedTime: nn(eG.workCompletedTime, null)
      },
      deliveryInfo: {
        deliveryCompany: di && di.deliveryCompany ? lv(di.deliveryCompany) : null,
        deliveryCompanyEtc: nn(di && di.deliveryCompanyEtc, ''), courierTrackingNumber: nn(di && di.deliveryWaybillNumber, null)
      },
      vehicleInfo: {
        vehicleNumber: at(sm, 'vehicleNumber'), vehicleModel: at(sm, 'vehicleModel'), vehicleOption: at(sm, 'vehicleOption'),
        vehicleYear: at(sm, 'vehicleYear'), vinNumber: at(sm, 'vinNumber'),
        notes: nn(e.collectedItems && e.collectedItems[0] && e.collectedItems[0].notes, ''), mileage: nn(ek && ek.mileage, null)
      },
      otherInfo: { customerRequests: e.customerRequests, specialRequirements: e.specialRequirements, promotionId: e.promotionId, customerInfoUrls: nn(e.customerInfoUrls, []) },
      additionalCostsInfo: {
        exchangeCost1: nn(ac && ac.exchangeCost1, null), exchangeCost2: nn(ac && ac.exchangeCost2, null),
        resonanceWheelCost: nn(ac && ac.resonanceWheelCost, null), rotationCost: nn(ac && ac.rotationCost, null), etcCost: nn(ac && ac.etcCost, null)
      },
      remarkInfo: (function () { var o = {}; for (var k = 1; k <= 8; k++) o['remark' + k] = nn(rm && rm['remark' + k], ''); return o; })(),
      driverInfo: {
        id: at(ek, 'id'), name: nn(ek && ek.name, ''), grade: nn(ek && ek.grade, ''), phoneNumber: nn(ek && ek.phoneNumber, ''),
        notes: nn(ek && ek.notes, []), completedNote: nn(ek && ek.completedNote, null), customerDeliveryMemo: nn(ek && ek.customerDeliveryMemo, null),
        subDrivers: nn(ek && ek.subDrivers && ek.subDrivers.map(function (s) { return { label: s.name, value: String(s.id) }; }), [])
      },
      centerInfo: { id: e.centerId, name: e.centerId && e.centerName ? lv(e.centerName) : null },
      pickupInfo: {
        courier: pp && pp.courierId != null && pp.courierName != null ? { label: pp.courierName, value: String(pp.courierId) } : null,
        pickupPlace: pp && pp.id != null && pp.name != null ? { label: pp.name, value: String(pp.id) } : null
      },
      gatheringInfo: { gatheringPlace: gp && gp.id != null && gp.name != null ? { label: gp.name, value: String(gp.id) } : null },
      collectionReturnInfo: {
        centerType: crc && crc.type ? crc.type : null,
        center: crc && crc.id != null && crc.name != null ? { label: crc.name, value: String(crc.id) } : null
      },
      supplierInfo: {
        purchaseSupplier: e.purchaseSupplierId != null && e.purchaseSupplierName != null ? { label: e.purchaseSupplierName, value: String(e.purchaseSupplierId) } : null,
        desiredInboundDate: e.desiredInboundDate ? toDate(e.desiredInboundDate) : null
      }
    };
  }

  /* ---------- 수정 화면 검증 스키마의 키 목록 (zod object 는 모르는 키를 버림) ---------- */
  var SCHEMA = {
    basicOrderInfo: ['externalOrderNumber', 'operator', 'supplierName', 'salesChannel', 'salesType', 'salesBranch', 'category', 'method', 'paymentMethod', 'orderDate'],
    recipientInfo: ['name', 'phoneNumber1', 'phoneNumber2', 'zipcode', 'address', 'detailAddress'],
    ordererInfo: ['name', 'phoneNumber1', 'phoneNumber2', 'zipcode', 'address', 'detailAddress'],
    goodsInfo: ['goodsId', 'goodsCode', 'externalGoodsCode', 'name', 'quantity', 'totalComponentQuantity', 'specificationTypeCount', 'orderTitle', 'supplyPrice', 'deliveryPrice'],
    goodsItemsInfo: ['productId', 'waybillNumber', 'externalWaybillNumber', 'waybillAttribute', 'sku', 'externalSku', 'productCategory', 'productName', 'largeCategoryCode', 'mediumCategoryCode', 'smallCategoryCode', 'modelName', 'standardSpec', 'kanCode', 'barcode1', 'barcode2', 'widthMm', 'heightMm', 'depthMm', 'capacity', 'weight', 'note1', 'note2', 'note3', 'supplyPrice', 'deliveryPrice', 'productSupplyPrice', 'productSellingPrice', 'orderDetailItemId'],
    scheduledInfo: ['receiptDate', 'requestedDate', 'requestedTime', 'appointedDate', 'appointedTime', 'dueDate', 'assignmentDate', 'driverOutboundCompletedDate', 'workStartedDate', 'workCompletedDate', 'workCompletedTime'],
    deliveryInfo: ['deliveryCompany', 'deliveryCompanyEtc', 'courierTrackingNumber'],
    vehicleInfo: ['vehicleNumber', 'vehicleModel', 'vehicleOption', 'vehicleYear', 'vinNumber', 'notes', 'mileage'],
    otherInfo: ['customerRequests', 'specialRequirements', 'promotionId', 'customerInfoUrls'],
    additionalCostsInfo: ['exchangeCost1', 'exchangeCost2', 'resonanceWheelCost', 'rotationCost', 'etcCost'],
    centerInfo: ['id', 'name'],
    pickupInfo: ['courier', 'pickupPlace'],
    supplierInfo: ['purchaseSupplier', 'desiredInboundDate'],
    gatheringInfo: ['gatheringPlace'],
    collectionReturnInfo: ['centerType', 'center'],
    remarkInfo: ['remark1', 'remark2', 'remark3', 'remark4', 'remark5', 'remark6', 'remark7', 'remark8'],
    driverInfo: ['id', 'name', 'grade', 'phoneNumber', 'notes', 'completedNote', 'customerDeliveryMemo', 'subDrivers']
  };
  function pick(o, keys) {
    if (o == null) return o; var r = {};
    keys.forEach(function (k) { if (o[k] !== undefined) r[k] = o[k]; });
    return r;
  }
  function stripForm(f) {
    var r = {};
    Object.keys(SCHEMA).forEach(function (sec) {
      if (f[sec] === undefined) return;
      r[sec] = sec === 'goodsItemsInfo' ? (f[sec] || []).map(function (it) { return pick(it, SCHEMA[sec]); }) : pick(f[sec], SCHEMA[sec]);
    });
    return r;
  }

  /* 화면 검증에서 막히는 경우(이때는 화면에서도 저장이 안 됨) */
  var PHONE = /^0\d{1,3}-?\d{3,4}-?\d{4}$/;
  function validate(f) {
    var err = [], b = f.basicOrderInfo, r = f.recipientInfo, o = f.ordererInfo, g = f.goodsInfo;
    if (!b.operator) err.push('운영사');
    ['supplierName', 'salesChannel', 'salesType', 'category', 'method', 'paymentMethod'].forEach(function (k) { if (!(b[k] && b[k].value)) err.push('기본정보 ' + k); });
    if (!b.orderDate) err.push('주문일');
    if (!r.name) err.push('수취인 이름'); if (!r.zipcode) err.push('수취인 우편번호'); if (!r.address) err.push('수취인 주소');
    if (!PHONE.test(r.phoneNumber1 || '')) err.push('수취인 전화1 형식');
    if (r.phoneNumber2 && !PHONE.test(r.phoneNumber2)) err.push('수취인 전화2 형식');
    if (o.phoneNumber1 && !PHONE.test(o.phoneNumber1)) err.push('주문자 전화1 형식');
    if (o.phoneNumber2 && !PHONE.test(o.phoneNumber2)) err.push('주문자 전화2 형식');
    var cr = f.collectionReturnInfo || {};
    if ((b.category && b.category.value === '회수' || cr.centerType) && !(cr.center && cr.center.value)) err.push('회수/반납 센터');
    if (!g.goodsCode) err.push('상품코드'); if (!g.name) err.push('상품명'); if (!g.orderTitle) err.push('주문명');
    return err;
  }

  /* ---------- 폼 → 저장 요청 (adaptRegistFormToRequest + adaptUpdateFormToRequest) ---------- */
  function dropPrices(it) { var r = {}; Object.keys(it).forEach(function (k) { if (k !== 'productSupplyPrice' && k !== 'productSellingPrice') r[k] = it[k]; }); return r; }
  function deliveryOf(V) {
    var n = V.deliveryCompany && V.deliveryCompany.value != null ? V.deliveryCompany.value : null;
    return { deliveryCompany: n, deliveryCompanyEtc: (n === ETC && V.deliveryCompanyEtc && V.deliveryCompanyEtc.trim()) || null };
  }
  function registToRequest(f) {
    var Z = f.basicOrderInfo, G = f.recipientInfo, L = f.ordererInfo, p = f.goodsInfo, J = f.scheduledInfo,
      k = f.vehicleInfo, g = f.otherInfo, R = f.additionalCostsInfo, q = f.centerInfo, B = f.pickupInfo, F = f.supplierInfo,
      E = f.gatheringInfo, I = f.collectionReturnInfo, U = f.remarkInfo;
    var val = function (o) { return o == null ? undefined : o.value; };
    return {
      externalOrderNumber: Z.externalOrderNumber || null,
      sales: { operator: Z.operator, supplierName: nn(val(Z.supplierName), ''), salesChannel: nn(val(Z.salesChannel), ''), salesType: nn(val(Z.salesType), ''), salesBranch: Z.salesBranch || null },
      paymentMethod: val(Z.paymentMethod),
      service: { deliveryCompany: nn(B && B.courier ? B.courier.label : undefined, ''), category: nn(val(Z.category), ''), method: nn(val(Z.method), '') },
      recipient: G, orderer: L,
      goods: p.goodsId != null && p.goodsId > 0 ? {
        goodsId: p.goodsId, quantity: 1, fulfillmentType: val(Z.category) === '회수' ? 'Pickup' : 'Delivery',
        supplyPrice: p.supplyPrice != null && p.supplyPrice !== '' ? Number(p.supplyPrice) : null,
        deliveryPrice: p.deliveryPrice != null && p.deliveryPrice !== '' ? Number(p.deliveryPrice) : null
      } : null,
      collectedItems: [{ specType: 'TIRE', fulfillmentType: 'Pickup', notes: k.notes }],
      scheduled: {
        orderDate: ymd(Z.orderDate), requestedDate: J.requestedDate ? ymd(J.requestedDate) : null, requestedTime: nn(J.requestedTime, null),
        appointedDate: J.appointedDate ? ymd(J.appointedDate) : null, appointedTime: nn(J.appointedTime, null),
        dueDate: J.dueDate ? ymd(J.dueDate) : null, assignmentDate: J.assignmentDate ? ymd(J.assignmentDate) : null
      },
      orderSpecificationMetadata: { vehicleModel: k.vehicleModel, vehicleNumber: k.vehicleNumber, vehicleOption: k.vehicleOption, vehicleYear: k.vehicleYear, vinNumber: k.vinNumber },
      orderTitle: p.orderTitle, customerRequests: g.customerRequests, specialRequirements: g.specialRequirements, promotionId: g.promotionId, customerInfoUrls: g.customerInfoUrls,
      additionalCosts: R ? { exchangeCost1: nn(R.exchangeCost1, null), exchangeCost2: nn(R.exchangeCost2, null), resonanceWheelCost: nn(R.resonanceWheelCost, null), rotationCost: nn(R.rotationCost, null), etcCost: nn(R.etcCost, null) } : null,
      centerId: nn(q && q.id, null),
      pickupPlaceId: B && B.pickupPlace && B.pickupPlace.value ? Number(B.pickupPlace.value) : null,
      gatheringPlaceId: E && E.gatheringPlace && E.gatheringPlace.value ? Number(E.gatheringPlace.value) : null,
      collectionReturnCenterId: I && I.center && I.center.value ? Number(I.center.value) : null,
      purchaseSupplierId: F && F.purchaseSupplier && F.purchaseSupplier.value ? Number(F.purchaseSupplier.value) : null,
      desiredInboundDate: F && F.desiredInboundDate ? ymd(F.desiredInboundDate) : null,
      remarks: U ? (function () { var o = {}; for (var i = 1; i <= 8; i++) o['remark' + i] = U['remark' + i] || null; return o; })() : null
    };
  }
  function updateToRequest(form, odi) {
    var x = {}; Object.keys(form).forEach(function (k) { if (k !== 'driverInfo' && k !== 'centerInfo') x[k] = form[k]; });
    var v = form.driverInfo, r = form.centerInfo;
    var base = registToRequest(Object.assign({}, x, { centerInfo: r }));
    var dlv = deliveryOf(x.deliveryInfo);
    return Object.assign(base, {
      orderDetailItemId: odi,
      orderItems: x.goodsItemsInfo.map(function (e) {
        var z = e.orderDetailItemId, n = {}; Object.keys(e).forEach(function (k) { if (k !== 'orderDetailItemId') n[k] = e[k]; });
        var f = dropPrices(n);
        return Object.assign({}, f, {
          externalWaybillNumber: f.externalWaybillNumber === '-' ? null : f.externalWaybillNumber,
          waybillAttribute: f.waybillAttribute === '-' ? null : f.waybillAttribute,
          orderDetailItemId: z
        }, dlv, { deliveryWaybillNumber: x.deliveryInfo.courierTrackingNumber, fulfillmentType: 'Delivery' });
      }),
      driverId: v.id, centerId: r.id, customerDeliveryMemo: nn(v.customerDeliveryMemo, null), mileage: nn(x.vehicleInfo.mileage, null)
    });
  }
  function emptyToNull(e) {
    if (e == null) return e; if (e === '') return null;
    if (Array.isArray(e)) return e.map(emptyToNull);
    if (typeof e === 'object') { var l = {}; for (var t in e) if (Object.prototype.hasOwnProperty.call(e, t)) l[t] = emptyToNull(e[t]); return l; }
    return e;
  }
  function keepWaybillAttr(cleaned, raw) {
    return Object.assign({}, cleaned, { orderItems: cleaned.orderItems.map(function (e, i) { return Object.assign({}, e, { waybillAttribute: raw.orderItems[i] ? raw.orderItems[i].waybillAttribute : undefined }); }) });
  }
  /* 상세 응답 + 바꿀 칸 → 저장 요청 본문 (화면과 같은 순서) */
  function buildRequest(detail, changes) {
    var form = detailToForm(detail);
    (changes || []).forEach(function (c) {
      form[c.path[0]][c.path[1]] = toFormValue(c.path, c.value);
      if (c.path[1] === 'requestedDate' && !form.scheduledInfo.requestedDate) form.scheduledInfo.requestedTime = '';   // 화면: 지정일이 비면 시간도 비움
    });
    var errs = validate(form);
    var parsed = stripForm(form);
    var n = updateToRequest(parsed, detail.orderDetailItemId);
    return { body: keepWaybillAttr(emptyToNull(n), n), form: form, errors: errs };
  }

  function diffPaths(a, b, pre, out) {
    out = out || []; pre = pre || '';
    var ka = a && typeof a === 'object' ? Object.keys(a) : [], kb = b && typeof b === 'object' ? Object.keys(b) : [];
    if (!ka.length && !kb.length) { if (JSON.stringify(a) !== JSON.stringify(b)) out.push(pre); return out; }
    ka.concat(kb).filter(function (k, i, s) { return s.indexOf(k) === i; }).forEach(function (k) { diffPaths(a ? a[k] : undefined, b ? b[k] : undefined, pre ? pre + '.' + k : k, out); });
    return out;
  }

  return {detailToForm:detailToForm,buildRequest:buildRequest,diffPaths:diffPaths};
})();
/* v82 대표 요청(2026-12-23) 기사배정 목록: ①'배정'(확정·보류·불가) — 처리할 일 서버 o1.1(모든 PC 공유), 키 = 주문번호(없으면 운송장) ②체크한 줄 일괄 전환 ③'담당의견' = 루티 특이사항 맨 위에 'MM-DD 이름: 내용' 덧붙임(대표 결정, 기존 내용 유지) ④배정 기사 새로 읽기(목록에 있는 줄만, 약속일 범위로 다시 조회) */
const avKey=r=>r.on?'o:'+r.on:'w:'+(r.wb||r.id);S.AV={};S.AVat=0;S.AVerr='';S.SP={};S.ack=new Set();const spTxt=r=>/* v89 대표: 담당의견(루티 특이사항)은 목록에서 바로 보이게 — 목록 응답 specialRequirements, 저장·상세로 읽은 값이 있으면 그것 */String((r.odi&&r.odi in S.SP)?S.SP[r.odi]:(r.sp||'')).replace(/ \/\/(?=\n|$)/g,'');
async function avLoad(force){if(!otOn()||S.AVbusy)return;if(!force&&Date.now()-S.AVat<60000)return;S.AVbusy=1;S.AVat=Date.now();try{const j=await otSend({a:'aget',k:S.T.key});S.AV=j.asg||{};S.AVerr=''}catch(e){S.AVerr=e.message||String(e)}S.AVbusy=0;if(S.dd&&ASM())drawPane()}
async function avSet(rows,val,fld){fld=fld==='p'?'p':'v';const keys=[...new Set(rows.map(avKey))],apm={};for(const r of rows)apm[avKey(r)]=r.ap||'';let j;try{j=await otSend({a:'aset',k:S.T.key,keys:keys,val:val,f:fld,who:S.T.who||'',ap:apm})}catch(e){if(fld==='p'&&/확정·보류·불가만/.test(e.message))throw new Error('처리할 일 서버가 아직 o1.1이라 우선순위를 저장하지 못합니다(서버 o1.2 배포 필요)');throw e}for(const k of keys){const o=Object.assign({},S.AV[k]||{});if(val){o[fld]=val;if(fld==='p'){o.pby=S.T.who||'';o.pat=j.at}else{o.by=S.T.who||'';o.at=j.at}}else delete o[fld];if(o.v||o.p)S.AV[k]=o;else delete S.AV[k]}return keys.length}
async function rtGet(odi){const tk=token();if(!tk)throw new Error('루티 로그인이 필요합니다');const r=await rf(API+'/'+encodeURIComponent(odi),{headers:{Authorization:'Bearer '+tk}});if(r.status===401||r.status===403)throw new Error('루티 로그인이 만료되었습니다');if(!r.ok)throw new Error('상세 조회 실패 '+r.status);return (await r.json()).data}
const rtPut=async(oid,body)=>{const r=await fetch(API+'/order-manage/edit/'+encodeURIComponent(oid),{method:'PUT',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok){let m='';try{m=(await r.json()).message||''}catch(e){}throw new Error('저장 실패 '+r.status+(m?' — '+m:''))}return true};// RT-PUT
async function spLoad(r){if(!r.odi)throw new Error('이 줄은 상세 번호가 없어 특이사항을 읽을 수 없습니다');if(EW){const t=await TA.op('sp',{odi:r.odi});S.SP[r.odi]=t;return {t:t}}const d=await rtGet(r.odi);if(String(d.orderDetailItemId)!==r.odi)throw new Error('상세 조회 결과가 다른 주문입니다');const t=RTE.detailToForm(d).otherInfo.specialRequirements||'';S.SP[r.odi]=t;return {d:d,t:t}}
/* 읽기 → 맨 위에 한 줄 덧붙인 본문 → 특이사항만 바뀌는지 확인 → 저장 → 다시 읽어 확인. 게시 확장(share/ext)도 build.js 가 넣어 준 이 줄을 그대로 씀 */
const spCore=async(get,put,odi,text,who)=>{const d0=await get(odi);if(String(d0.orderDetailItemId)!==String(odi))throw new Error('상세 조회 결과가 다른 주문입니다');const old=RTE.detailToForm(d0).otherInfo.specialRequirements||'',n=new Date(),p=x=>String(x).padStart(2,'0'),line=p(n.getMonth()+1)+'-'+p(n.getDate())+' '+who+': '+text.replace(/\s*\n\s*/g,' '),nv=old?line+' //\n'+old:line,req=RTE.buildRequest(d0,[{path:['otherInfo','specialRequirements'],value:nv}]);if(req.errors.length)throw new Error('루티 화면 검증에서 막힘: '+req.errors.join(', '));const ch=RTE.diffPaths(RTE.buildRequest(d0,[]).body,req.body);if(ch.length!==1||!/specialRequirements$/.test(ch[0]))throw new Error('특이사항 말고 다른 칸까지 바뀌려 해서 멈췄습니다: '+ch.join(', '));await put(d0.orderId,req.body);await new Promise(z=>setTimeout(z,300));const d1=await get(odi),df=RTE.diffPaths(req.body,RTE.buildRequest(d1,[]).body);if(df.length)throw new Error('저장 후 다시 읽어 보니 다릅니다: '+df.join(', ')+' — 루티에서 확인해 주세요');return RTE.detailToForm(d1).otherInfo.specialRequirements||''};
async function spSave(r,text,who){if(TA&&!EW)throw new Error('담당의견 저장은 루티 관리자 화면에서 북마크로 연 대시보드에서만 됩니다');text=String(text||'').trim();who=String(who||'').trim();if(!text)throw new Error('의견을 넣어 주세요');if(!who)throw new Error('이름을 넣어 주세요');if(!r.odi)throw new Error('이 줄은 상세 번호가 없어 특이사항을 읽을 수 없습니다');
 return S.SP[r.odi]=EW?await TA.op('spw',{odi:r.odi,text:text,who:who}):await spCore(rtGet,rtPut,r.odi,text,who)}
function spModal(r){const old=document.querySelector('#spm');if(old)old.remove();const m=document.createElement('div');m.id='spm';
 m.innerHTML='<form class="spb"><h3>담당의견 · '+esc(r.wb||'')+' <small>'+esc(r.on||'')+' · '+esc(r.rc||'')+'</small></h3><p class="mute">저장하면 루티 상세보기 \'특이사항\' 맨 위에 「'+esc((()=>{const n=new Date(),p=x=>String(x).padStart(2,'0');return p(n.getMonth()+1)+'-'+p(n.getDate())})())+' 이름: 의견 //」 한 줄로 들어갑니다(기존 내용이 있으면 끝에 // 구분자). 기존 내용은 그대로 남습니다. 특이사항은 주문 단위라 같은 주문의 다른 운송장에도 보일 수 있습니다.</p><b>지금 특이사항</b><pre class="spcur">불러오는 중…</pre><b>새 의견</b><textarea name="tx" rows="3" maxlength="300" placeholder="예) 내일 오전 배정 보류 — 고객 통화 후 확정"></textarea><b>이름</b><input name="who" value="'+esc(S.T.who||'')+'" placeholder="이름" style="width:160px"><div class="spmsg"></div><div class="spbt"><button type="submit" class="pri">루티 특이사항 맨 위에 저장</button> <button type="button" data-x="1">닫기</button></div></form>';
 document.body.appendChild(m);const f=m.querySelector('form'),cur=m.querySelector('.spcur'),msg=m.querySelector('.spmsg'),sb=f.querySelector('button[type=submit]');
 const close=()=>{if(f.tx.value.trim()&&!confirm('적은 의견이 저장되지 않았습니다. 닫을까요?'))return;m.remove()};m.addEventListener('click',e=>{if(e.target===m||e.target.dataset.x)close()});
 spLoad(r).then(o=>{cur.textContent=o.t||'(비어 있음)'},e=>{cur.textContent='못 불러옴: '+e.message;sb.disabled=true});
 f.onsubmit=async e=>{e.preventDefault();sb.disabled=true;msg.className='spmsg';msg.textContent='저장하는 중… (다시 읽어 확인까지)';try{const t=await spSave(r,f.tx.value,f.who.value);S.T.who=f.who.value.trim();otKeep();cur.textContent=t;f.tx.value='';msg.className='spmsg ok';msg.textContent='✓ 루티 특이사항에 저장·확인했습니다 '+new Date().toTimeString().slice(0,8);drawPane()}catch(x){msg.className='spmsg bad';msg.textContent='⚠ '+x.message}sb.disabled=false};f.tx.focus()}
/* 약속일 a~b 주문을 쪽마다 읽어 fn(줄)에 넘김 — 배정 기사 새로 읽기·전송 직전 확인·전송 뒤 확인 공통(20쪽까지, 쪽 사이 0.3초) */
async function apRead(a,b,fn){if(EW){for(const it of await TA.op('read',{from:a,to:b}))fn(slim(it));return}let p=1,tp=1;do{if(p>1)await new Promise(z=>setTimeout(z,300));const d=await api('','?page='+p+'&size=1000&from='+a+'&to='+b+'&dateType=orderAppointedDate');tp=Math.min(d.totalPages||1,20);for(const it of d.items||[])fn(slim(it));p++}while(p<=tp)}
async function asDrv(btn){btn=btn||{};const e=S.DD[S.dd.k],L=(e&&e.rows)||[],ds=L.map(r=>r.ap).filter(Boolean).sort();if(!L.length||!ds.length)return;const a=ds[0],b=ds[ds.length-1];btn.disabled=true;const o=btn.textContent;btn.textContent='읽는 중…';
 try{const M=new Map();await apRead(a,b,x=>M.set(x.id,x));
  let n=0;for(const r of L){const x=M.get(r.id);if(!x)continue;if(x.d!==r.d||x.mdn!==r.mdn||x.mdi!==r.mdi){n++}r.d=x.d;r.mdi=x.mdi;r.mdn=x.mdn;r.la=x.la;r.a=x.a;r.ad=x.ad}prSync(M);S.asDrvAt=new Date();S.asDrvN=n;drawPane()}
 catch(x){btn.disabled=false;btn.textContent='⚠ '+(x.message==='LOGIN'?'루티 로그인 필요':x.message);setTimeout(()=>{btn.textContent=o},4000);if(!btn.nodeType)throw x}}
/* v82 대표 요청(2026-12-23): 기사배정 목록에서 루티 기사배정 — 루티 화면과 같은 순서(주문 체크 → 배정일 → 메인기사 1명 → 서브기사 또는 '선택안함'), 루티에 넣기 전 확인 창.
   요청은 루티 화면과 같은 POST assignments/batch-create {waybillIds,driverId,subDriverIds,assignmentDate,includeSameOrderNumber:true}(스테이징에서 확인, 같은 주문번호 운송장은 함께 배정). 알림 없음(대표). 되돌리기 = asCxl [배차 취소](v94 시험2). */
async function drvOne(v){const tk=token();if(!tk)throw new Error('루티 로그인이 필요합니다');const r=await rf(ASG+'/drivers/search?type=name'+(v?'&value='+encodeURIComponent(v):''),{headers:{Authorization:'Bearer '+tk}});if(r.status===401||r.status===403)throw new Error('루티 로그인이 만료되었습니다');if(!r.ok)throw new Error('기사 목록 조회 실패 '+r.status);const j=await r.json();return ((j.data&&j.data.drivers)||[]).map(drvMap)}
const drvMap=d=>({id:d.id,n:String(d.name||''),c:String(d.center||''),v:String(d.vehicleNumber||''),t:String(d.vehicleType||''),g:String(d.grade||'')});
/* v83 대표 요청(2026-12-23): 기사명 가나다순. 루티 기사 검색은 한 번에 50명까지만 주고 쪽 넘김이 없음(확인됨) — 이름 글자로 나눠 받음(성씨 글자 → 받은 이름에 나온 글자를 더 받을 게 없을 때까지, 운영 90명·150회·6초). 10분 동안 탭에 기억. */
const DRVK=[...'김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민류나진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예경봉사부'],drvSort=L=>L.slice().sort((a,b)=>a.n.localeCompare(b.n,'ko')||a.c.localeCompare(b.c,'ko')||a.id-b.id);
let DRVC=null;
const drvAll=async one=>{const all=new Map(),done=new Set(),q=DRVK.slice();let cap=0;const add=L=>{for(const d of L)all.set(d.id,d)};add(await one(''));while(q.length){const ch=q.shift();if(done.has(ch))continue;done.add(ch);const L=await one(ch);if(L.length>=50)cap++;add(L);for(const d of L)for(const c of d.n)if(c.trim()&&!done.has(c)&&!q.includes(c))q.push(c)}return {L:drvSort([...all.values()]),cap:cap}};
async function drvLoad(){if(DRVC&&Date.now()-DRVC.t<600000)return DRVC.L;const x=EW?await TA.op('drv',{}):await drvAll(drvOne),L=x.L;L.cap=x.cap;DRVC={t:Date.now(),L};return L}
const rtAsg=async body=>{const r=await fetch(ASG+'/batch-create',{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify(body)});let j=null;try{j=await r.json()}catch(e){}if(!r.ok)throw new Error('기사배정 실패 '+r.status+(j&&j.message?' — '+j.message:''));return j};// RT-ASG
const asgSend=b=>EW?TA.op('asg',b):rtAsg(b),cxlSend=oid=>EW?TA.op('cxl',{oid:oid}):rtCxl(oid);// 외부 작업 화면은 게시 PC가 대신 보냄
function asgModal(){if(TA&&!EW){alert('루티 기사배정은 루티 관리자 화면에서 북마크로 연 대시보드에서만 됩니다');return}
 const L=S.ddL||[],sel=L.filter(r=>S.ack.has(r.id)),R=sel.filter(r=>r.wid),skip=sel.length-R.length;if(!R.length)return;const RA=R.filter(r=>r.a),RAN=[...new Set(RA.map(r=>(r.mdn||r.d||'기사')+(r.ad?' '+String(r.ad).slice(5,10):'')))];
 const ons=new Set(R.map(r=>r.on).filter(Boolean)),same=(S.asRows||[]).filter(x=>x.on&&ons.has(x.on)&&!x.a&&!R.some(y=>y.id===x.id)).length;
 /* v104: 짝은 같은 기사·날짜로 함께 넣는 것이 기본(체크 풀 수 있음). 루티에 이미 기사가 있거나 배정 조건이 안 된 짝은 바꾸지 않고 알림만. 전송 대기에 따로 있던 짝은 고른 주문도 대기에 있던 것일 때만 처음부터 체크 */
 const PR=prAll(R),PC=new Set(PR.filter(o=>o.s==='y'||(o.s==='q'&&AQ.items[aqKey(o.of)])).map(o=>o.k)),PY=PR.filter(o=>o.s==='y'||o.s==='q'),PX=PR.filter(o=>o.s==='a'||o.s==='n'),prn=o=>(o.r.t==='col'?'회수':'배송')+' '+esc(o.r.on||o.r.wb)+' · '+esc(o.r.rc)+' · '+esc(o.r.c),sdn=L=>{const c=L.filter(r=>r.t==='col').length;return [L.length-c?'배송 '+f(L.length-c):'',c?'회수 '+f(c):''].filter(Boolean).join(' · ')},one=L=>[...new Map(L.map(r=>[aqKey(r),r])).values()];
 const old=document.querySelector('#agm');if(old)old.remove();const m=document.createElement('div');m.id='agm';m.className='spmw';
 m.innerHTML='<form class="spb agb"><h3>기사배정 · 운송장 '+f(R.length)+'건'+(ons.size?' <small>(주문 '+f(ons.size)+'건)</small>':'')+(RTSTG?' <span class="pill warn">스테이징</span>':'')+'</h3>'+(skip?'<p class="mute">체크한 줄 중 '+f(skip)+'건은 운송장 번호가 없어 뺐습니다.</p>':'')+(RA.length?'<p class="bad">이 중 '+f(RA.length)+'건은 루티에 이미 기사가 있습니다: '+esc(RAN.slice(0,6).join(', '))+(RAN.length>6?' 외':'')+'. [루티에 전송] 때 루티 기사와 고른 기사를 나란히 보여 주고 덮어쓸지 한 건씩 묻습니다.</p>':'')+
  (PR.length?'<div class="agpr"><b>짝 주문 '+f(PR.length)+'건</b> <span class="mute">판매처·차량번호·약속일이 같은 교체출고·교체회수</span>'+(PY.length?'<p>체크한 짝은 같은 기사·날짜로 함께 넣습니다. 따로 배정하려면 체크를 푸세요. <label><input type="checkbox" data-pra="1"> 모두</label></p><div class="agprl">'+PY.map(o=>'<label><input type="checkbox" data-pr="'+esc(o.k)+'"'+(PC.has(o.k)?' checked':'')+'> '+prn(o)+' <span class="mute">'+esc(o.t)+'</span></label>').join('')+'</div>':'')+
   (PX.length?'<p class="bad">⚠ 함께 넣지 않는 짝 '+f(PX.length)+'건 — 루티에 이미 기사가 있거나 아직 배정할 수 없습니다</p><div class="agprl">'+PX.map(o=>'<div>'+prn(o)+' <b>'+esc(o.t)+'</b></div>').join('')+'</div>':'')+'</div>':'')+
  '<p class="mute">여기서 고른 기사는 루티전송 대기에만 저장됩니다(이 PC, 새로고침·창 닫힘·인터넷 끊김에도 남음). 루티에는 목록 위 [루티에 전송]을 눌러야 들어갑니다.</p><b>1 기사 배정일</b> <input type="date" name="dt" required> <span class="mute">반드시 고른 뒤 기사를 선택</span>'+
  /* v94 대표 요청(2026-12-24): 메인·서브기사를 각각 [전체 | 거점만] — 서브에는 전산 처리용 관리자 등 거점 밖 사람도 넣음. 기본 전체, 고른 값은 이 탭에서 기억 */
  '<div class="aghd"><b>2 메인기사 (1명)</b><span class="agsc" data-h="m"></span><input name="qm" type="search" autocomplete="off" placeholder="이름·거점 찾기"></div><div class="agl" data-l="m">불러오는 중…</div>'+
  '<div class="aghd"><b>3 서브기사</b><span class="agsc" data-h="s"></span><input name="qs" type="search" autocomplete="off" placeholder="이름·거점 찾기"><label><input type="checkbox" name="nosub"> 서브기사 선택안함</label></div><div class="agl" data-l="s"></div>'+
  '<div class="agcf"></div><div class="spmsg"></div><div class="spbt"><button type="button" class="pri" data-go="1">확인</button> <button type="button" data-x="1">닫기</button></div></form>';
 document.body.appendChild(m);const fm=m.querySelector('form'),msg=m.querySelector('.spmsg'),cf=m.querySelector('.agcf'),lm=m.querySelector('[data-l="m"]'),ls=m.querySelector('[data-l="s"]');let D=[],main=null,sub=new Set(),busy=0;const prA=()=>{const a=m.querySelector('[data-pra]');if(a)a.checked=PY.every(o=>PC.has(o.k))},mate=()=>PY.filter(o=>PC.has(o.k));prA();
 const row=(d,k)=>'<label class="agr"><input type="'+(k==='m'?'radio':'checkbox')+'" name="'+k+'d" value="'+d.id+'"'+((k==='m'?main===d.id:sub.has(d.id))?' checked':'')+'> <b>'+esc(d.n)+'</b> <span class="mute">'+esc(d.c)+' · '+esc(d.v)+' · '+esc(d.t)+' '+esc(d.g)+'</span></label>';
 const cs=[...new Set(R.map(r=>r.c).filter(Boolean))].sort(),CK=new Set(cs.map(cenK)),SC=S.agSc||(S.agSc={m:0,s:0}),inC=d=>!!d.c&&CK.has(cenK(d.c)),QN={m:fm.qm,s:fm.qs};let ok=0,cap=0;
 const pickd=(k,d)=>k==='m'?main===d.id:sub.has(d.id),lst=k=>{const v=QN[k].value.trim(),P=D.filter(d=>(k==='m'||d.id!==main)&&(pickd(k,d)||((!SC[k]||inC(d))&&(!v||d.n.includes(v)||d.c.includes(v)))));/* 이미 고른 기사는 거르기와 상관없이 보임 */return P.length?P.map(d=>row(d,k)).join(''):'<span class="mute">'+(v?'찾는 기사가 없습니다':'이 거점 소속 기사가 없습니다')+(SC[k]?' — [전체]를 눌러 보세요':'')+'</span>'};
 const drawL=k=>{const e=k==='m'?lm:ls,t=e.scrollTop,B=k==='m'?D:D.filter(d=>d.id!==main);m.querySelector('[data-h="'+k+'"]').innerHTML=['전체 '+f(B.length),'거점만 '+f(B.filter(inC).length)].map((x,i)=>'<button type="button" data-sc="'+k+i+'" class="'+(SC[k]===i?'on':'')+'" title="'+(i?'체크한 주문의 거점 소속 기사만: '+esc(cs.join(', ')):'루티에 등록된 기사 전체')+'">'+x+'</button>').join('');
  e.innerHTML=k==='s'&&main==null?'<span class="mute">메인기사를 먼저 고르세요</span>':k==='s'&&fm.nosub.checked?'<span class="mute">서브기사 없이 배정</span>':lst(k)+(cap?'<div class="mute">일부 글자 검색이 50명에서 잘려 빠진 기사가 있을 수 있습니다</div>':'');e.scrollTop=t};
 const draw=()=>{if(!ok)return;drawL('m');drawL('s');cf.innerHTML=''};
 lm.textContent=DRVC?'불러오는 중…':'루티 기사 전체를 불러오는 중… (처음 한 번 몇 초)';drvLoad().then(x=>{D=x;cap=x.cap;ok=1;draw()},e=>{lm.textContent='⚠ '+e.message});
 const close=()=>{if(busy)return;m.remove()};
 m.addEventListener('click',e=>{const t=e.target;if(t===m||t.dataset.x)close();else if(t.dataset.sc){const k=t.dataset.sc[0];SC[k]=+t.dataset.sc[1];if(ok)drawL(k)}else if(t.dataset.go)check();else if(t.dataset.ok)send()});
 for(const k of ['m','s']){QN[k].addEventListener('input',()=>{if(ok)drawL(k)});QN[k].addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()})}
 m.addEventListener('change',e=>{const t=e.target;if(t.dataset.pr!==undefined||t.dataset.pra){if(t.dataset.pra){PC.clear();if(t.checked)PY.forEach(o=>PC.add(o.k));m.querySelectorAll('[data-pr]').forEach(c=>{c.checked=t.checked})}else if(t.checked)PC.add(t.dataset.pr);else PC.delete(t.dataset.pr);prA();cf.innerHTML='';return}if(t.name==='md'){main=+t.value;sub.delete(main);draw()}else if(t.name==='sd'){if(t.checked)sub.add(+t.value);else sub.delete(+t.value);if(sub.size)fm.nosub.checked=false;cf.innerHTML=''}else if(t.name==='nosub'){if(t.checked)sub.clear();draw()}else if(t.name!=='qm'&&t.name!=='qs')cf.innerHTML=''});
 const nm=id=>(D.find(d=>d.id===id)||{}).n||String(id);
 const check=()=>{msg.className='spmsg';msg.textContent='';if(!fm.dt.value){msg.className='spmsg bad';msg.textContent='⚠ 기사 배정일을 고르세요';return}if(main==null){msg.className='spmsg bad';msg.textContent='⚠ 메인기사를 고르세요';return}if(!sub.size&&!fm.nosub.checked){msg.className='spmsg bad';msg.textContent='⚠ 서브기사를 고르거나 \'서브기사 선택안함\'을 체크하세요';return}
  const MT=mate(),off=PY.filter(o=>!PC.has(o.k)),df=PX.filter(o=>o.s==='a'&&!((o.r.mdi?o.r.mdi===String(main):o.r.mdn===nm(main))&&String(o.r.ad||'').slice(0,10)===fm.dt.value)),nw=PX.filter(o=>o.s==='n'),ls2=L=>L.slice(0,8).map(o=>'<br>· '+prn(o)+' '+esc(o.t)).join('')+(L.length>8?'<br>· 외 '+f(L.length-8)+'건':'');
  cf.innerHTML='<div class="agok"><b>루티전송 대기에 이렇게 넣습니다</b><br>'+(PR.length?'<b>주문 '+sdn(one(R))+(MT.length?' + 짝 '+sdn(MT.map(o=>o.r)):'')+'</b> · ':'')+(MT.length?'모두 운송장 '+f(R.length+MT.reduce((a,o)=>a+o.L.length,0))+'건 · 주문 '+f(one(R).length+MT.length)+'건':'운송장 '+f(R.length)+'건'+(ons.size?' · 주문 '+f(ons.size)+'건':''))+(same?' · <b>전송할 때 같은 주문번호의 다른 미배정 운송장 '+f(same)+'건도 함께 배정됩니다</b>':'')+'<br>배정일 <b>'+esc(fm.dt.value)+'</b> · 메인기사 <b>'+esc(drvNm(main,nm(main)))+'</b> · 서브기사 <b>'+(sub.size?[...sub].map(id=>drvNm(id,nm(id))).map(esc).join(', '):'없음')+'</b>'+(off.length?'<br><b class="bad">⚠ 체크를 푼 짝 '+f(off.length)+'건은 이번에 넣지 않습니다</b>'+ls2(off):'')+(df.length?'<br><b class="bad">⚠ 짝 '+f(df.length)+'건은 루티의 기사나 배정일이 다릅니다(그대로 둠)</b>'+ls2(df):'')+(nw.length?'<br><b class="bad">⚠ 짝 '+f(nw.length)+'건은 아직 배정할 수 없어 미배정으로 남습니다</b>'+ls2(nw):'')+'<br><span class="mute">이미 전송 대기에 있는 주문은 새 값으로 바뀝니다. 루티에는 아직 안 들어갑니다.</span><br><button type="button" class="pri" data-ok="1">전송 대기에 넣기</button></div>'};
 const send=()=>{const sb=[...sub].map(id=>[id,nm(id)]);const MT=mate(),n=aqPut(R.concat(...MT.map(o=>o.L.filter(r=>r.wid&&!r.x))),{dt:fm.dt.value,mi:main,mn:nm(main),sb:sb});S.ack.clear();m.remove();S.aqMsg='✓ 루티전송 대기에 넣었습니다 주문 '+f(n)+'건'+(MT.length?'(짝 '+f(MT.length)+'건 포함)':'')+' ('+fm.dt.value.slice(5)+' '+drvNm(main,nm(main))+(sb.length?' +'+sb.length:'')+') — 루티에는 [루티에 전송]을 눌러야 들어갑니다';drawPane()}}
/* v83 대표 결정(2026-12-23): 기사배정은 대시보드에서 먼저 정리(배정일·메인·서브)하고 [루티에 반영]을 누를 때마다 그때까지 정리한 건을 보냄. 정리는 이 PC에 저장 — localStorage rcDashAsgQ + 같은 내용을 IndexedDB(rcDashAsg)에도(localStorage가 지워지면 되살림). 키 = 주문번호(없으면 운송장, 루티가 같은 주문을 함께 배정하므로).
   반영: 루티에서 지금 상태를 다시 읽고(약속일 범위, 창 열 때·보내기 직전 두 번) 이미 배정·취소된 주문은 보내지 않고 정리에서 뺌(루티 값 유지) → 같은 배정일·기사끼리 묶어 batch-create → 묶음마다 성공하면 그 즉시 정리에서 지우고 기록(rcDashAsgQ.log)에 남김. 중간에 끊기면 남은 정리는 그대로, 다음 반영 때 다시 읽어 이미 들어간 건 건너뜀. 담당의견은 대표 지시대로 저장 즉시 루티에 들어감. */
const AQK='rcDashAsgQ',aqKey=r=>r.on?'o:'+r.on:'w:'+r.wid;
function aqRead(){try{const j=JSON.parse(localStorage.getItem(AQK)||'null');if(j&&j.items){j.log=j.log||[];return j}}catch(e){}return {items:{},log:[]}}
let AQ=aqRead();
function aqDb(){return new Promise((ok,no)=>{const q=indexedDB.open('rcDashAsg',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
function aqSave(){const t=JSON.stringify(AQ);try{localStorage.setItem(AQK,t)}catch(e){}aqDb().then(db=>{db.transaction('kv','readwrite').objectStore('kv').put(t,'q')}).catch(()=>{})}
async function aqRestore(){if(localStorage.getItem(AQK))return;try{const db=await aqDb(),t=await new Promise(ok=>{const g=db.transaction('kv').objectStore('kv').get('q');g.onsuccess=()=>ok(g.result);g.onerror=()=>ok(null)});const j=t&&JSON.parse(t);if(j&&j.items&&(Object.keys(j.items).length||(j.log||[]).length)){localStorage.setItem(AQK,t);AQ=aqRead();S.aqMsg='전송 대기 '+f(Object.keys(AQ.items).length)+'건을 예비 저장에서 되살렸습니다';if(S.dd)drawPane()}}catch(e){}}
aqRestore();window.addEventListener('storage',e=>{if(e.key===AQK){AQ=aqRead();if(S.dd&&ASM())drawPane()}});
function aqPut(R,v){AQ=aqRead();const G=new Map();for(const r of R){const k=aqKey(r);if(!G.has(k))G.set(k,[]);G.get(k).push(r)}const at=Date.now();
 for(const [k,L] of G){const p=AQ.items[k],o=p&&p.dt===v.dt&&p.mi===v.mi&&JSON.stringify(p.sb)===JSON.stringify(v.sb)?p:null,ids=new Set(o?o.ids:[]),wids=new Set(o?o.wids:[]);for(const r of L){ids.add(r.id);wids.add(r.wid)}
  const aps=L.map(r=>r.ap).filter(Boolean).concat(o?[o.ap,o.ap2].filter(Boolean):[]).sort();AQ.items[k]={ids:[...ids],wids:[...wids],on:L[0].on||'',wb:L[0].wb||'',ap:aps[0]||'',ap2:aps[aps.length-1]||'',dt:v.dt,mi:v.mi,mn:v.mn,sb:v.sb,at:at,v:L[0].v||'',c:L[0].c||'',m:L[0].m||'',t:L[0].t||''}}
 aqSave();return G.size}
function aqDel(keys){AQ=aqRead();for(const k of keys)delete AQ.items[k];aqSave()}
/* v104 대표(2026-12-28 "'배송'만 고른 채 배정하면 세트인 교체회수가 누락"): 교체출고↔교체회수 짝 = 판매처·수취인(차량번호)·약속일이 같은 반대쪽 주문(asIdx 와 같은 묶음·제외 규칙). 짝은 주문번호가 서로 달라 루티의 '같은 주문 함께 배정'으로는 안 묶임.
   상태(주문 단위): y 지금 배정 가능(미배정) · n 배정 조건 미충족 · q 이 PC 전송 대기 · a 루티에 기사 있음 · g 이미 출고·종결 */
const PRN={y:0,n:1,q:2,a:3,g:4},prSide=r=>r.m==='교체출고'?'회수':r.m==='교체회수'?'출고':'';
function prIdx(){const A=[S.asRows,S.asAll&&S.asAll.L,S.lkRows,S.rows],C=S.prC;if(C&&C.d===S.last&&A.every((x,i)=>x===C.A[i]&&(x||[]).length===C.n[i]))return C;const M=new Map(),I=new Map();
 for(const L of A)for(const r of L||[]){if(I.has(r.id))continue;I.set(r.id,r);if(!prSide(r)||!r.rc||!r.ap)continue;const k=asK(r);let g=M.get(k);if(!g)M.set(k,g={'교체출고':[],'교체회수':[]});g[r.m].push(r)}
 return S.prC={d:S.last,A:A,n:A.map(x=>(x||[]).length),M:M,I:I}}
/* 방금 루티에서 다시 읽은 기사 값을 짝 주문에도 넣음 — 화면에 안 보이는 짝이 옛 값으로 남아 '빠진 짝'으로 잘못 알리지 않게 */
function prSync(M){const I=prIdx().I;for(const [id,x] of M){const r=prSide(x)&&I.get(id);if(r){r.d=x.d;r.mdi=x.mdi;r.mdn=x.mdn;r.la=x.la;r.a=x.a;r.ad=x.ad}}}
function prOf(r){if(!prSide(r)||!r.rc||!r.ap)return [];const g=prIdx().M.get(asK(r)),G=new Map();if(!g)return [];
 for(const x of g[r.m==='교체출고'?'교체회수':'교체출고']){if(x.x||x.rb||x.w==='RETURNING'||x.w==='RETURN_COMPLETED'||/^CANCEL/.test(x.o||'')||/^CANCEL/.test(x.w||'')||aqKey(x)===aqKey(r))continue;const k=aqKey(x);if(!G.has(k))G.set(k,[]);G.get(k).push(x)}
 return [...G].map(([k,L])=>{const a=L.find(x=>x.a),o={k:k,L:L,r:a||L[0],s:''};if(L.every(x=>x.g||x.e))o.s='g';else if(a)o.s='a';else if(AQ.items[k])o.s='q';else if(L.some(x=>x.wid&&asRule(x)))o.s='y';else{o.s='n';asRule(L[0]);o.why=L[0].asn||'조건 미충족'}
  o.t=o.s==='g'?'출고됨':o.s==='a'?'배정 '+(drvD(a)||'기사')+(a.ad?' '+String(a.ad).slice(5,10):''):o.s==='q'?'대기 '+AQ.items[k].dt.slice(5)+' '+drvNm(AQ.items[k].mi,AQ.items[k].mn):o.s==='y'?'미배정':'미배정('+o.why+')';return o}).sort((x,y)=>PRN[x.s]-PRN[y.s])}
/* 목록 칸: 이 주문은 배정(또는 전송 대기)됐는데 짝은 아직이면 빨강, 짝의 기사가 다르면 노랑 */
function prTxt(r){const sd=prSide(r);if(!sd)return '';const P=prOf(r);return P.length?sd+' '+P[0].t+(P.length>1?' 외 '+(P.length-1):''):sd+' 없음'}
function prCell(r){const t=prTxt(r);if(!t)return '<td>-</td>';const P=prOf(r),p=P[0];if(!p)return '<td class="mute" title="판매처·차량번호·약속일이 같은 짝 주문을 찾지 못함">'+esc(t)+'</td>';const q=AQ.items[aqKey(r)],on=r.a||q,di=q?String(q.mi):r.mdi,dp=p.s==='q'?String(AQ.items[p.k].mi):p.s==='a'?p.r.mdi:'',c=on&&(p.s==='y'||p.s==='n')?'crit':on&&dp&&di&&dp!==di?'warn':'';
 return '<td class="prc" title="'+esc('짝 '+prSide(r)+' 주문'+P.map(o=>'\n'+(o.r.on||o.r.wb)+' · '+o.t).join('')+(c==='warn'?'\n기사가 서로 다릅니다':''))+'">'+(c?'<span class="pill '+c+'">'+esc(t)+'</span>':esc(t))+'</td>'}
/* 고른 줄들의 짝 주문(고른 것 안에 이미 있는 주문은 뺌) */
function prAll(R){const K=new Set(R.map(aqKey)),M=new Map();for(const r of R)for(const o of prOf(r))if(!K.has(o.k)&&o.s!=='g'){if(!M.has(o.k))M.set(o.k,Object.assign(o,{of:r}))}return [...M.values()]}
const drvNm=(id,n)=>(S.drvLab&&S.drvLab.get(String(id)))||n;// 같은 이름 기사면 '이름 · 센터'
const aqTxt=x=>x.dt.slice(5)+' '+drvNm(x.mi,x.mn)+(x.sb.length?' + '+x.sb.map(s=>drvNm(s[0],s[1])).join(', '):' (서브 없음)');
function aqTag(r){const x=AQ.items[aqKey(r)];return x?'<div class="aqt" title="루티전송 대기 — 아직 루티에 안 들어감">대기 '+esc(aqTxt(x))+'</div>':''}
async function aqFresh(){AQ=aqRead();const its=Object.entries(AQ.items),aps=its.flatMap(([k,x])=>[x.ap,x.ap2]).filter(Boolean).sort();const M=new Map();
 if(aps.length)await apRead(aps[0],aps[aps.length-1],x=>M.set(x.id,x));prSync(M);
 const byOn=new Map();for(const x of M.values())if(x.on){if(!byOn.has(x.on))byOn.set(x.on,[]);byOn.get(x.on).push(x)}
 const ok=[],done=[],lost=[],dif=[];for(const [k,x] of its){if(!x.ap){lost.push([k,x,'약속일 없음 — 루티에서 직접 배정해 주세요']);continue}const F=x.on?(byOn.get(x.on)||[]):x.ids.map(id=>M.get(id)).filter(Boolean);
  if(!F.length||x.ids.some(id=>!M.has(id))){lost.push([k,x,'루티에서 다시 찾지 못함(약속일이 바뀌었을 수 있음)']);continue}const asd=F.find(y=>y.a&&!y.x);if(asd){/* v84 대표: 루티에 이미 기사가 있으면 건너뛰지 말고, 다르면 두 기사를 보여 주고 덮어쓸지 물음 */const rn=asd.mdn||asd.d||'',same=(asd.mdi?asd.mdi===String(x.mi):rn===x.mn)&&String(asd.ad||'').slice(0,10)===x.dt;if(same){done.push([k,x,'루티에 이미 같은 기사·배정일로 배정됨']);continue}
   const WA=F.filter(y=>!y.x&&!/^CANCEL/.test(y.o||'')&&!/^CANCEL/.test(y.w||'')).map(y=>y.wid).filter(Boolean);if(WA.length)dif.push([k,x,WA,rn||'기사',String(asd.ad||'').slice(0,10)]);else done.push([k,x,'취소됨']);continue}
  const W=F.filter(y=>!y.x&&!/^CANCEL/.test(y.o||'')&&!/^CANCEL/.test(y.w||'')&&x.ids.includes(y.id)).map(y=>y.wid).filter(Boolean);if(!W.length){done.push([k,x,'취소됨']);continue}ok.push([k,x,W])}
 return {ok,done,lost,dif}}
async function aqCheck(xs){const aps=xs.flatMap(x=>[x.ap,x.ap2]).filter(Boolean).sort(),M=new Map();if(aps.length)await apRead(aps[0],aps[aps.length-1],y=>{if(y.on&&y.a&&!y.x&&!M.has(y.on))M.set(y.on,y)});return M}
async function aqApply(){if(TA&&!EW){alert('루티 전송은 루티 관리자 화면에서 북마크로 연 대시보드에서만 됩니다');return}AQ=aqRead();if(!Object.keys(AQ.items).length)return;
 const old=document.querySelector('#agm');if(old)old.remove();const m=document.createElement('div');m.id='agm';m.className='spmw';m.innerHTML='<form class="spb agb"><h3>루티전송 대기 기사배정 → 루티에 전송'+(RTSTG?' <span class="pill warn">스테이징</span>':'')+'</h3><div class="aqv">루티에서 지금 배정 상태를 다시 읽는 중…</div><div class="spmsg"></div><div class="spbt"><button type="button" data-x="1">닫기</button></div></form>';document.body.appendChild(m);
 const v=m.querySelector('.aqv'),msg=m.querySelector('.spmsg');let busy=0,P=null;const DF=new Set();const close=()=>{if(busy)return;m.remove();drawPane()};
 const grp=ok=>{const G=new Map();for(const [k,x,W] of ok){const g=x.dt+'|'+x.mi+'|'+x.sb.map(s=>s[0]).join(',');if(!G.has(g))G.set(g,{x:x,keys:[],W:[]});const o=G.get(g);o.keys.push(k);o.W.push(...W)}return [...G.values()]};
 /* v104: 보내기 전에 전송 대기 전체에서 빠진 짝(배정할 수 있는데 대기에 없음)과 기사가 다른 짝을 찾음 */
 const prMiss=()=>{const I=prIdx().I,ms=new Map(),df=[];for(const [k,x] of P.ok.concat(P.dif)){const r=x.ids.map(i=>I.get(i)).find(Boolean);if(!r)continue;for(const o of prOf(r)){if(o.s==='y'){if(!ms.has(o.k))ms.set(o.k,{o:o,x:x})}else if(o.s==='q'){const y=AQ.items[o.k];if((y.mi!==x.mi||y.dt!==x.dt)&&r.m==='교체출고')df.push([x,o])}else if(o.s==='a'&&!(P.dif.some(d=>d[0]===k)&&!DF.has(k))&&!(DF.has(o.k)&&AQ.items[o.k]&&AQ.items[o.k].mi===x.mi&&AQ.items[o.k].dt===x.dt)&&o.r.mdi&&(o.r.mdi!==String(x.mi)||String(o.r.ad||'').slice(0,10)!==x.dt))df.push([x,o])}}return {ms:[...ms.values()],df:df}};
 const sdc=L=>{const c=L.filter(([,x])=>x.t?x.t==='col':/회수/.test(x.m||'')).length;return c&&c<L.length?' · 배송 '+f(L.length-c)+' · 회수 '+f(c):''},prl=(on,o)=>'<br>· '+esc(on)+' → 짝 '+(o.r.t==='col'?'회수 ':'배송 ')+esc(o.r.on||o.r.wb)+' '+esc(o.t);let MS=[];
 const show=()=>{const G=grp(P.ok),Q=prMiss();MS=Q.ms;v.innerHTML=(MS.length?'<div class="agok agms"><b class="bad">⚠ 짝이 빠졌습니다 · '+f(MS.length)+'건</b> — 이대로 보내면 아래 짝 주문은 미배정으로 남습니다'+MS.slice(0,8).map(d=>prl(d.x.on||d.x.wb,d.o)).join('')+(MS.length>8?'<br>· 외 '+f(MS.length-8)+'건':'')+'<br><button type="button" data-prq="1">빠진 짝 '+f(MS.length)+'건도 같은 기사·날짜로 대기에 넣기</button></div>':'')+(Q.df.length?'<div class="agok agms"><b class="bad">⚠ 짝의 기사나 배정일이 다릅니다 · '+f(Q.df.length)+'건</b> (바꾸지 않음)'+Q.df.slice(0,8).map(([x,o])=>prl((x.on||x.wb)+' '+aqTxt(x),o)).join('')+(Q.df.length>8?'<br>· 외 '+f(Q.df.length-8)+'건':'')+'</div>':'')+'<div class="agok"><b>전송할 것 · 주문 '+f(P.ok.length)+'건'+sdc(P.ok)+'</b> <span class="mute">(같은 주문의 미배정 운송장은 함께 배정)</span>'+(G.length?G.map(g=>'<br>· '+esc(aqTxt(g.x))+' — 주문 '+f(g.keys.length)+'건 <span class="mute">'+g.keys.slice(0,10).map(k=>esc((AQ.items[k]||{}).on||(AQ.items[k]||{}).wb||k.slice(2))).join(', ')+(g.keys.length>10?' 외 '+f(g.keys.length-10)+'건':'')+'</span>').join(''):'<br>없음')+
  (P.dif.length?'<br><br><b class="bad">루티에 이미 다른 기사가 있는 주문 '+f(P.dif.length)+'건 — 덮어쓸 것만 체크</b> <label><input type="checkbox" data-dfa="1"> 모두</label>'+P.dif.map(([k,x,W,rn,ra])=>'<label class="aqd"><input type="checkbox" data-df="'+esc(k)+'"'+(DF.has(k)?' checked':'')+'> '+esc(x.on||x.wb)+' · 루티 <b>'+esc(rn)+'</b>'+(ra?' ('+esc(ra.slice(5))+')':'')+' → 대시보드 <b>'+esc(aqTxt(x))+'</b></label>').join('')+'<br><span class="mute">체크 안 한 주문은 루티에 보내지 않고 전송 대기에 남깁니다(덮어쓰지 않을 거면 목록에서 체크하고 [대기에서 빼기]).</span>':'')+
  (P.done.length?'<br><br><b>보내지 않고 대기에서 뺄 것 '+f(P.done.length)+'건</b> (루티 값 그대로)'+P.done.slice(0,8).map(([k,x,why])=>'<br>· '+esc(x.on||x.wb)+' '+esc(why)).join('')+(P.done.length>8?'<br>…':''):'')+
  (P.lost.length?'<br><br><b class="bad">보내지 않고 대기에 남길 것 '+f(P.lost.length)+'건</b>'+P.lost.slice(0,8).map(([k,x,why])=>'<br>· '+esc(x.on||x.wb)+' '+esc(why)).join(''):'')+
  '<br><span class="bad">잘못 보내면 출고 전까지 목록에서 체크하고 [배차 취소]로 되돌릴 수 있습니다.</span><br><button type="button" class="pri" data-ok="1"'+(P.ok.length||P.done.length||DF.size?'':' disabled')+'>'+(P.ok.length+DF.size?'루티에 전송 · 주문 '+f(P.ok.length+DF.size)+'건'+(DF.size?' (덮어쓰기 '+f(DF.size)+')':''):'대기에서 빼기')+'</button></div>'};
 const send=async()=>{if(busy)return;busy=1;const b=v.querySelector('[data-ok]');if(b)b.disabled=true;msg.className='spmsg';msg.textContent='보내기 직전 루티를 다시 읽는 중…';const out=[],SX=[];let n=0,fail='',KD=0;
  let ow=[];try{P=await aqFresh();const dz=P.dif.filter(d=>!DF.has(d[0]));/* v86 대표 점검(2026-12-23): 덮어쓰기를 체크하지 않은 건을 정리에서 지우면 '고른 기사가 저장 안 됨'으로 보임 — 정리에 남기고 알림 */if(P.done.length)aqDel(P.done.map(d=>d[0]));KD=dz.length;ow=P.dif.filter(d=>DF.has(d[0]));const G=grp(P.ok.concat(ow.map(d=>[d[0],d[1],d[2]])));
   for(let i=0;i<G.length;i++){const g=G[i];msg.textContent='루티에 넣는 중… '+(i+1)+'/'+G.length+' ('+aqTxt(g.x)+')';
    try{await asgSend({waybillIds:g.W.map(Number),driverId:g.x.mi,subDriverIds:g.x.sb.map(s=>s[0]),assignmentDate:g.x.dt,includeSameOrderNumber:true})}catch(x){fail=x.message+' — '+aqTxt(g.x)+' 묶음부터 전송 대기에 남아 있습니다. 다시 [루티에 전송]을 누르면 루티를 다시 읽고 이어서 보냅니다';break}
    SX.push(...g.keys.map(k=>[k,g.x]));aqDel(g.keys);AQ=aqRead();AQ.log.unshift({at:Date.now(),n:g.keys.length,w:g.W.length,t:aqTxt(g.x),on:g.keys.map(k=>k.slice(2)).slice(0,30)});AQ.log=AQ.log.slice(0,50);aqSave();n+=g.keys.length;out.push(aqTxt(g.x)+' · 주문 '+g.keys.length+'건')}
  }catch(x){fail=(x.message==='LOGIN'?'루티 로그인이 필요합니다':x.message)+' — 전송 대기는 그대로 남아 있습니다'}
  /* v86: 보낸 건 모두(덮어쓰기 포함) 루티를 다시 읽어 메인기사가 고른 기사로 바뀌었는지 확인 */let vf='';const SV=SX.filter(d=>d[1].on);if(SV.length){msg.textContent='루티를 다시 읽어 전송 확인 중…';try{const V=await aqCheck(SV.map(d=>d[1]));const bad=SV.filter(([k,x])=>{const y=V.get(x.on);return !y||(y.mdi?y.mdi!==String(x.mi):(y.mdn||y.d)!==x.mn)});vf=bad.length?'<br>⚠ '+f(bad.length)+'건은 다시 읽어 보니 루티 기사가 고른 기사와 다릅니다 — 루티에서 확인해 주세요: '+bad.map(([k,x])=>esc(x.on)).join(', '):'<br>✓ 루티를 다시 읽어 '+f(SV.length)+'건 모두 고른 기사로 바뀐 것을 확인'}catch(x){vf='<br>⚠ 전송 확인을 못 했습니다('+esc(x.message)+') — 루티에서 확인해 주세요'}}if(KD)vf+='<br><b class="bad">덮어쓰기를 체크하지 않은 '+f(KD)+'건은 루티 기사 그대로 두고 전송 대기에 남겼습니다</b>';
  msg.className='spmsg '+(fail||/⚠/.test(vf)?'bad':'ok');msg.innerHTML=(n?'✓ 루티에 전송 주문 '+f(n)+'건<br>'+out.map(esc).join('<br>'):'')+vf+(P&&P.done.length?'<br>대기에서 뺌 '+f(P.done.length)+'건(루티에 이미 같은 기사·취소)':'')+(fail?'<br>⚠ '+esc(fail):'');v.innerHTML='';busy=0;
  try{await asDrv(null)}catch(x){}S.aqMsg=(n?'✓ 루티에 전송 주문 '+f(n)+'건 '+new Date().toTimeString().slice(0,8):'')+(fail?' ⚠ 중간에 멈춤 — 남은 대기 '+f(Object.keys(aqRead().items).length)+'건':'');drawPane()};
 m.addEventListener('click',e=>{const t=e.target;if(t===m||t.dataset.x)close();else if(t.dataset.ok)send();else if(t.dataset.prq&&!busy){busy=1;t.disabled=true;for(const d of MS)aqPut(d.o.L.filter(r=>r.wid&&!r.x),{dt:d.x.dt,mi:d.x.mi,mn:d.x.mn,sb:d.x.sb});t.textContent='루티를 다시 읽는 중…';aqFresh().then(q=>{P=q;show()},x=>{msg.className='spmsg bad';msg.textContent='⚠ 루티를 다시 읽지 못했습니다: '+x.message+' — 짝은 전송 대기에 넣었습니다. 창을 닫고 다시 열어 주세요'}).then(()=>{busy=0})}});
 m.addEventListener('change',e=>{const t=e.target;if(t.dataset.df!==undefined){if(t.checked)DF.add(t.dataset.df);else DF.delete(t.dataset.df);show()}else if(t.dataset.dfa){DF.clear();if(t.checked)P.dif.forEach(d=>DF.add(d[0]));show();const a=v.querySelector('[data-dfa]');if(a)a.checked=t.checked}});
 try{P=await aqFresh();show()}catch(x){v.textContent='⚠ 루티를 다시 읽지 못했습니다: '+(x.message==='LOGIN'?'루티 로그인이 필요합니다':x.message)+' — 전송 대기는 그대로 남아 있습니다'}}
/* v94 시험3 대표 요청(2026-12-24 "최종 전송전에 루티전송대기에 담겨진 목록을 볼수가 없다"): 도구줄 [루티전송 대기 N건 · 목록 보기] → 담긴 주문 전체 표. 지금 거르기·검색에 가려진 주문도 나옴. 여기서 체크해 빼거나 바로 [루티에 전송] 창으로 감.
   판매처·센터·작업유형은 담을 때 함께 저장(시험3부터), 수취인과 루티 현재 기사는 지금 받아 둔 목록에서 찾음(기간 밖이면 '-') */
function aqList(){AQ=aqRead();if(!Object.keys(AQ.items).length)return;const old=document.querySelector('#agm');if(old)old.remove();const m=document.createElement('div');m.id='agm';m.className='spmw';m.innerHTML='<form class="spb agb aqlb"><h3>루티전송 대기 목록'+(RTSTG?' <span class="pill warn">스테이징</span>':'')+'</h3><div class="aqv"></div><div class="spbt"></div></form>';document.body.appendChild(m);
 const v=m.querySelector('.aqv'),bt=m.querySelector('.spbt'),CK=new Set(),R=new Map();for(const L of [S.rows,S.asRows])for(const x of L||[])R.set(x.id,x);
 const foot=()=>{const n=Object.keys(AQ.items).length;bt.innerHTML='<button type="button" data-lx="1"'+(CK.size?'':' disabled')+'>체크한 주문 대기에서 빼기 '+f(CK.size)+'</button><button type="button" class="pri" data-lg="1">루티에 전송 '+f(n)+'</button><button type="button" data-x="1">닫기</button>';const a=v.querySelector('[data-lka]');if(a)a.checked=!!n&&CK.size===n};
 const draw=()=>{AQ=aqRead();const L=Object.entries(AQ.items).sort(([,a],[,b])=>a.dt.localeCompare(b.dt)||String(a.mn).localeCompare(String(b.mn),'ko')||String(a.on||a.wb).localeCompare(String(b.on||b.wb)));if(!L.length){m.remove();drawPane();return}for(const k of [...CK])if(!AQ.items[k])CK.delete(k);
  const G=new Map();for(const [,x] of L){const t=aqTxt(x);G.set(t,(G.get(t)||0)+1)}const shown=new Set((S.ddL||[]).map(aqKey)),hid=L.filter(([k])=>!shown.has(k)).length;
  v.innerHTML='<p><b>주문 '+f(L.length)+'건</b> · 이 PC에만 저장되어 있고 루티에는 아직 안 들어갔습니다.'+(hid?' <span class="mute">(지금 목록의 거르기에 가려진 '+f(hid)+'건 포함)</span>':'')+'</p><p>'+[...G].map(([t,n])=>'<span class="aqg">'+esc(t)+' <b>'+f(n)+'건</b></span>').join(' ')+'</p>'+
  '<div class="aqlt"><table><thead><tr><th><input type="checkbox" data-lka="1" title="모두"></th><th>기사배정일</th><th>메인기사</th><th>서브기사</th><th>주문번호</th><th>운송장번호</th><th>판매처</th><th>센터</th><th>수취인</th><th>작업유형</th><th>약속일</th><th>루티 현재 기사</th><th>담은 시각</th></tr></thead><tbody>'+
  L.map(([k,x])=>{const y=x.ids.map(i=>R.get(i)).find(Boolean)||{},d=new Date(x.at),p=n=>String(n).padStart(2,'0'),rn=y.id?(y.a?drvNm(y.mdi,y.mdn||y.d||'기사')+(y.ad?' ('+String(y.ad).slice(5,10)+')':''):'미배정'):'-',df=y.a&&(y.mdi!==String(x.mi)||String(y.ad||'').slice(0,10)!==x.dt);
   return '<tr><td><input type="checkbox" data-lk="'+esc(k)+'"'+(CK.has(k)?' checked':'')+'></td><td><b>'+esc(x.dt)+'</b></td><td><b>'+esc(drvNm(x.mi,x.mn))+'</b></td><td>'+(x.sb.length?x.sb.map(q=>esc(drvNm(q[0],q[1]))).join(', '):'없음')+'</td><td>'+esc(x.on||'-')+'</td><td>'+esc(x.wb||'-')+(x.ids.length>1?' <span class="mute">외 '+f(x.ids.length-1)+'</span>':'')+'</td><td>'+esc(y.v||x.v||'-')+'</td><td>'+esc(y.c||x.c||'-')+'</td><td>'+esc(y.rc||'-')+'</td><td>'+esc(y.m||x.m||'-')+'</td><td>'+esc(x.ap||'-')+'</td><td'+(df?' class="bad" title="전송할 때 덮어쓸지 묻습니다"':'')+'>'+esc(rn)+'</td><td class="mute">'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+'</td></tr>'}).join('')+'</tbody></table></div>';foot()};
 m.addEventListener('change',e=>{const t=e.target;if(t.dataset.lk!==undefined){if(t.checked)CK.add(t.dataset.lk);else CK.delete(t.dataset.lk);foot()}else if(t.dataset.lka){CK.clear();if(t.checked)Object.keys(AQ.items).forEach(k=>CK.add(k));m.querySelectorAll('[data-lk]').forEach(c=>{c.checked=t.checked});foot()}});
 m.addEventListener('click',e=>{const t=e.target;if(t===m||t.dataset.x){m.remove();drawPane()}else if(t.dataset.lg){m.remove();drawPane();aqApply()}else if(t.dataset.lx&&CK.size){const ks=[...CK];cfm('체크한 주문 '+f(ks.length)+'건을 루티전송 대기에서 뺄까요? (루티에는 영향 없음)','빼기').then(ok=>{if(!ok)return;aqDel(ks);S.aqMsg='전송 대기에서 '+f(ks.length)+'건 뺐습니다';drawPane();draw()})}});
 draw()}
/* v94 시험2 대표 요청(2026-12-24 "배차후 배차를 취소하는 기능"): 체크한 주문의 루티 배정을 한 번에 취소. 루티 상세보기 메인기사 [삭제]→[배정 삭제]와 같은 DELETE orders/{orderId}/driver.
   스테이징 확인(2026-12-24): 주문 하나씩, 같은 주문 운송장 전부에서 메인·서브기사·배정일·일정확정이 지워짐. 이미 미배정이면 400 DriverNotAssigned.
   루티 화면은 출고 이후·재출고대기 건의 삭제를 막으므로(CXNO = 루티 화면 목록) 주문 안에 그런 운송장이 하나라도 있으면 보내지 않음. 창을 열 때와 보내기 직전에 루티를 다시 읽고, 그사이 기사·배정일이 바뀐 주문도 보내지 않음. 취소 기록 = AQ.cx(이 PC, 100건) */
const CXNO=new Set(['DRIVER_OUTBOUND_COMPLETED','WORK_IN_PROGRESS','WORK_COMPLETED','RETURNING','RETURN_COMPLETED','COLLECTING','COLLECTION_COMPLETED','DELIVERY_COMPLETED','PICKUP_IN_PROGRESS','PICKUP_COMPLETED','REDISPATCH_WAITING','VENDOR_RETURN_OUTBOUND','VENDOR_RETURN_COMPLETED']);
const rtCxl=async oid=>{const r=await fetch(API+'/'+encodeURIComponent(oid)+'/driver',{method:'DELETE',headers:{Authorization:'Bearer '+token()}});let j=null;try{j=await r.json()}catch(e){}if(r.ok)return 'ok';const er=(j&&j.error)||{};if(er.code==='DriverNotAssigned')return 'none';const x=new Error((r.status===401||r.status===403?'루티 로그인이 만료되었거나 권한이 없습니다':'배차 취소 실패 '+r.status)+(er.message?' — '+er.message:''));x.one=r.status>=400&&r.status<500&&r.status!==401&&r.status!==403&&r.status!==429;throw x};// RT-CXL
async function cxFresh(T){const aps=T.flatMap(x=>x.aps).sort(),G=new Map(T.map(x=>[x.oid,[]]));if(aps.length)await apRead(aps[0],aps[aps.length-1],y=>{if(G.has(y.oid))G.get(y.oid).push(y)});
 const ok=[],no=[];for(const x of T){const F=G.get(x.oid),A=F.filter(y=>y.la||y.mdn),y=A[0],out=F.find(z=>CXNO.has(z.w));if(!F.length)no.push([x,x.aps.length?'루티에서 다시 찾지 못함(약속일이 바뀌었을 수 있음)':'약속일 없음 — 루티 상세보기에서 취소해 주세요']);else if(!y)no.push([x,'이미 미배정']);else if(out)no.push([x,(wsl(out.w)||out.w)+' — 출고된 뒤에는 취소할 수 없음']);
  else ok.push(Object.assign({},x,{n:F.length,mi:y.mdi,mn:y.mdn||y.d||'기사',ad:String(y.ad||'').slice(0,10)}))}return {ok,no}}
async function asCxl(){if(TA&&!EW){alert('배차 취소는 루티 관리자 화면에서 북마크로 연 대시보드에서만 됩니다');return}
 const M=new Map(),sel=(S.ddL||[]).filter(r=>S.ack.has(r.id)&&r.a);for(const r of sel){if(!r.oid)continue;if(!M.has(r.oid))M.set(r.oid,{oid:r.oid,on:r.on||'',wb:r.wb||'',aps:[],k:0});const o=M.get(r.oid);o.k++;if(r.ap)o.aps.push(r.ap)}const T=[...M.values()];if(!T.length)return;
 const old=document.querySelector('#agm');if(old)old.remove();const m=document.createElement('div');m.id='agm';m.className='spmw';m.innerHTML='<form class="spb agb"><h3>배차 취소 → 루티에서 미배정으로'+(RTSTG?' <span class="pill warn">스테이징</span>':'')+'</h3><div class="aqv">루티에서 지금 배정 상태를 다시 읽는 중…</div><div class="spmsg"></div><div class="spbt"><button type="button" data-x="1">닫기</button></div></form>';document.body.appendChild(m);
 const v=m.querySelector('.aqv'),msg=m.querySelector('.spmsg'),tx=x=>(x.ad?x.ad.slice(5)+' ':'')+drvNm(x.mi,x.mn),nm=x=>esc(x.on||x.wb),lim=(L,g)=>L.slice(0,8).map(g).join('')+(L.length>8?'<br>… 외 '+f(L.length-8)+'건':'');let busy=0,P=null;
 const show=()=>{const G=new Map();for(const x of P.ok){const k=x.ad+'|'+x.mi+'|'+x.mn;if(!G.has(k))G.set(k,[]);G.get(k).push(x)}const n=P.ok.length,w=P.ok.reduce((a,x)=>a+x.n,0),ex=w-P.ok.reduce((a,x)=>a+x.k,0),aq=aqRead().items,qn=P.ok.filter(x=>x.on&&aq['o:'+x.on]).length;
  v.innerHTML='<div class="agok"><b>루티 배정을 취소할 것 · 주문 '+f(n)+'건 · 운송장 '+f(w)+'건</b>'+(n?[...G.values()].map(L=>'<br>· '+esc(tx(L[0]))+' — 주문 '+f(L.length)+'건: '+L.slice(0,5).map(nm).join(', ')+(L.length>5?' 외':'')).join(''):'<br>없음')+(ex>0?'<br><b class="bad">같은 주문의 체크 안 한 운송장 '+f(ex)+'건도 함께 취소됩니다</b> <span class="mute">(루티가 주문 단위로 취소)</span>':'')+
  (qn?'<br><span class="mute">이 중 '+f(qn)+'건은 루티전송 대기에도 있습니다. 대기는 그대로 남아, [루티에 전송]을 누르면 다시 배정됩니다.</span>':'')+
  (P.no.length?'<br><br><b>취소하지 않을 것 '+f(P.no.length)+'건</b>'+lim(P.no,([x,why])=>'<br>· '+nm(x)+' '+esc(why)):'')+
  '<br><br><span class="bad">누르면 바로 루티에 반영됩니다. 메인기사·서브기사·기사배정일·일정확정이 함께 지워지고, 되돌리려면 기사배정을 다시 해야 합니다.</span><br><button type="button" class="pri" data-ok="1"'+(n?'':' disabled')+'>배차 취소 · 주문 '+f(n)+'건</button></div>'};
 const send=async()=>{if(busy||!P||!P.ok.length)return;busy=1;v.querySelector('[data-ok]').disabled=true;msg.className='spmsg';msg.textContent='취소 직전 루티를 다시 읽는 중…';const was=new Map(P.ok.map(x=>[x.oid,x])),done=[],skip=[],bad=[];let fail='',left=0,vf='';
  try{const N=await cxFresh(P.ok);skip.push(...N.no);const L=N.ok.filter(x=>{const o=was.get(x.oid),same=o.mi===x.mi&&o.mn===x.mn&&o.ad===x.ad;if(!same)skip.push([x,'그사이 '+tx(x)+'(으)로 바뀜']);return same});
   for(let i=0;i<L.length;i++){const x=L[i];msg.textContent='배차 취소 중… '+(i+1)+'/'+L.length+' ('+(x.on||x.wb)+')';
    try{if(await cxlSend(x.oid)==='none')skip.push([x,'이미 미배정']);else{done.push(x);AQ=aqRead();AQ.cx=[{at:Date.now(),on:x.on||x.wb,t:tx(x),mi:x.mi}].concat(AQ.cx||[]).slice(0,100);aqSave()}}catch(e){if(e.one)bad.push([x,e.message]);else{fail=e.message;left=L.length-i;break}}
    if(i<L.length-1)await new Promise(z=>setTimeout(z,150))}
  }catch(e){fail=(e.message==='LOGIN'?'루티 로그인이 필요합니다':e.message)}
  if(done.length){msg.textContent='루티를 다시 읽어 확인 중…';try{const V=await cxFresh(done),still=V.ok.concat(V.no.filter(([x,w])=>w!=='이미 미배정').map(d=>d[0]));vf=still.length?'<br>⚠ '+f(still.length)+'건은 미배정으로 확인되지 않습니다 — 루티에서 확인해 주세요: '+still.map(nm).join(', '):'<br>✓ 루티를 다시 읽어 '+f(done.length)+'건 모두 미배정인 것을 확인'}catch(e){vf='<br>⚠ 취소 확인을 못 했습니다('+esc(e.message)+') — 루티에서 확인해 주세요'}}
  msg.className='spmsg '+(fail||bad.length||/⚠/.test(vf)?'bad':'ok');msg.innerHTML=(done.length?'✓ 배차 취소 주문 '+f(done.length)+'건':'취소한 주문 없음')+vf+(skip.length?'<br>취소하지 않음 '+f(skip.length)+'건'+lim(skip,([x,w])=>'<br>· '+nm(x)+' '+esc(w)):'')+(bad.length?'<br>⚠ 루티가 거절 '+f(bad.length)+'건'+lim(bad,([x,w])=>'<br>· '+nm(x)+' '+esc(w)):'')+(fail?'<br>⚠ 중간에 멈춤 — '+esc(fail)+(left?' · 남은 '+f(left)+'건은 취소하지 않았습니다':''):'');v.innerHTML='';busy=0;
  if(done.length)S.ack.clear();try{await asDrv(null)}catch(e){}S.aqMsg=(done.length?'✓ 배차 취소 주문 '+f(done.length)+'건 '+new Date().toTimeString().slice(0,8):'')+(fail?' ⚠ 배차 취소가 중간에 멈췄습니다':'');drawPane()};
 m.addEventListener('click',e=>{const t=e.target;if(t===m||t.dataset.x){if(!busy){m.remove();drawPane()}}else if(t.dataset.ok)send()});
 try{P=await cxFresh(T);show()}catch(e){v.textContent='⚠ 루티를 다시 읽지 못했습니다: '+(e.message==='LOGIN'?'루티 로그인이 필요합니다':e.message)+' — 취소한 것은 없습니다'}}
function cfm(t,ok){return new Promise(res=>{const m=document.createElement('div');m.className='spmw';m.id='cfm';m.innerHTML='<div class="spb" style="width:min(420px,92vw)"><p style="font-size:15px;margin:6px 0 12px">'+esc(t)+'</p><div class="spbt"><button class="pri" data-y="1">'+esc(ok||'확인')+'</button> <button data-n="1">취소</button></div></div>';document.body.appendChild(m);const end=v=>{m.remove();document.removeEventListener('keydown',kd);res(v)},kd=e=>{if(e.key==='Escape')end(false)};document.addEventListener('keydown',kd);m.addEventListener('click',e=>{if(e.target.dataset.y)end(true);else if(e.target===m||e.target.dataset.n)end(false)});m.querySelector('[data-y]').focus()})}
/* v94 대표 결정(2026-12-24, 시안 2안): 위 = 거르기 줄(작업유형·품목 / 배정계획 거르기·루티 열기·복사), 아래 = 회색 도구줄 하나(체크 N건 | 배정계획 고르기·저장 | 기사배정 | 루티전송 대기·빼기·전송 | 새로 읽기). 색을 채운 명령 단추는 [루티에 전송] 하나 */
const amChip=(at,v,cls,lab,on)=>'<button '+at+'="'+esc(v)+'" class="amc '+cls+(on?' on':'')+'">'+esc(lab)+'</button>',amRow=(lab,h,cls)=>'<div class="amr'+(cls?' '+cls:'')+'"><span class="aml">'+lab+'</span>'+h+'</div>';
function asFlt(VC){const v=(S.pf||{}).v||[];return amRow('배정계획',[['','all'],['확정','ok'],['보류','warn'],['불가','crit'],['미정','']].map(([k,c])=>amChip('data-pfk="v" data-pfv',k,c,k?k+' '+f(VC.get(k)||0):'전체',k?v.includes(k):!v.length)).join(''),'avf')}
/* v95 대표 요청(2026-12-24): 루티 열기 — [체크한 것만]을 켜면 목록에서 체크한 주문만 담아 엶(기본 꺼짐 = 목록 전체). 주문으로 보기에서는 체크한 줄의 주문에 딸린 이 목록 운송장까지 셈 */
function rtCk(L){const on=!!S.rtCk;let h='';if(on){const C=(S.ddL||[]).filter(r=>S.ack.has(r.id)),I=new Set(C.map(r=>r.id)),O=new Set(S.byOrd?C.map(r=>r.on).filter(Boolean):[]),K=L.filter(r=>r.on&&(I.has(r.id)||O.has(r.on)));h=K.length?cpBar(K):'<span class="mute">'+(C.length?'체크한 줄에 주문번호가 없습니다':'목록에서 주문을 체크하세요')+'</span>'}else h=cpBar(L);
 return '<label class="asdc" title="켜면 목록에서 체크한 주문만 루티에서 엽니다. 끄면 목록 전체를 엽니다. 루티 화면은 주문번호로 찾으므로 같은 주문의 운송장은 모두 나옵니다"><input type="checkbox" data-rtck="1"'+(on?' checked':'')+'>체크한 것만</label>'+h}
function asOut(L){S.asL=L;if(!L.length)return '<div></div>';S.cpo=[...new Set((S.ddL||[]).map(r=>r.on).filter(Boolean))];return amRow(VW?'':'루티 열기',(VW?'':rtCk(L)+'<span class="amx"></span>')+(S.ddBQ?'<button data-act="cpo">주문번호 복사 '+f(S.cpo.length)+'</button>':'')+'<button data-act="cp">운송장번호 복사 '+f(S.cp.length)+'</button><button data-act="xl" title="이 목록 전체를 엑셀(.xlsx)로 받기">엑셀 받기</button>','amo')}
function asBar(){if(RO)return '';const sel=(S.ddL||[]).filter(r=>S.ack.has(r.id)),on=otOn(),n=sel.length,dis=x=>x?'':' disabled';if(on)avLoad(false);AQ=aqRead();const q=Object.keys(AQ.items).length,sk=new Set(sel.map(aqKey).filter(k=>AQ.items[k])).size,na=sel.filter(r=>r.a).length,lg=AQ.log[0];
 return '<div class="amt"><div class="amr asck"><b>체크 <b class="'+(n?'has':'')+'">'+f(n)+'</b>건</b></div>'+
 '<div class="amr asbar">'+(on?'<span class="ams">'+['확정','보류','불가',''].map(k=>'<button data-asb="'+k+'" class="'+(S.asPick===k?'on':'')+'"'+dis(n)+'>'+(k||'지우기')+'</button>').join('')+'</span><button class="asap aso" data-act="asap"'+dis(n&&S.asPick!=null)+' title="체크한 줄의 배정계획(확정·보류·불가)만 저장합니다. 루티에는 전송되지 않습니다">배정계획 저장 '+f(n)+'</button>'+(S.AVerr?'<span class="bad">⚠ '+esc(S.AVerr)+'</span>':''):/* v85 대표 지적(2026-12-23): 다른 PC에서 배정·우선순위 선택 칸이 잠겨 이유를 몰랐음 — 키 없는 PC에 빨간 안내와 연결 설정 버튼 */'<span class="bad askey">⚠ 이 PC에는 처리할 일 키가 없어 배정계획(확정·보류·불가)·우선순위를 고를 수 없습니다 — <button class="otcb" data-otc="1">⚙ 연결 설정</button>에 키를 넣으세요 (PC마다 한 번, 북마크는 그대로)</span>')+'</div>'+
 '<div class="amr"><button class="asgo aso" data-act="asg"'+dis(n)+' title="체크한 줄의 배정일·메인기사·서브기사를 루티전송 대기에 넣습니다(루티에는 [루티에 전송]을 눌러야 들어감). 이미 기사가 있는 줄은 전송할 때 덮어쓸지 묻습니다">기사배정 '+f(n)+(na?' <small>(배정됨 '+f(na)+')</small>':'')+'</button><button class="cxgo" data-act="cxl"'+dis(na)+' title="체크한 줄 중 루티에 기사가 배정된 주문을 미배정으로 되돌립니다(누르면 확인 창). 출고된 주문은 취소할 수 없습니다">배차 취소 '+f(na)+'</button></div>'+
 '<div class="amr aqbar"><button class="aqn" data-act="aql"'+dis(q)+' title="대기에 담긴 주문 전체를 봅니다. 이 PC에만 저장 · 루티에는 아직 안 들어감 — [루티에 전송]을 눌러야 루티 기사가 바뀝니다">루티전송 대기 <b class="'+(q?'has':'')+'">'+f(q)+'건</b> 목록 보기</button><button data-act="aqx"'+dis(sk)+' title="체크한 주문을 전송 대기에서 뺍니다(루티에는 영향 없음)">대기에서 빼기 '+f(sk)+'</button><button class="aqgo" data-act="aqa"'+dis(q)+' title="전송 대기 건을 루티에 실제로 배정합니다(보내기 전 확인 창)">루티에 전송 '+f(q)+'</button></div>'+
 '<div class="amr nl"><button class="lnk" data-act="asd" title="이 목록 줄의 배정 기사만 루티에서 다시 읽습니다(약속일 범위로 조회)">배정 기사 새로 읽기</button>'+(S.asDrvAt?'<span class="mute">'+S.asDrvAt.toTimeString().slice(0,8)+' 읽음 · 바뀐 줄 '+f(S.asDrvN||0)+'</span>':'')+(lg?'<span class="mute" title="'+esc(AQ.log.slice(0,10).map(l=>new Date(l.at).toLocaleString('ko-KR')+' · '+l.t+' · 주문 '+l.n+'건').join('\n'))+'">마지막 전송 '+new Date(lg.at).toTimeString().slice(0,5)+' · 주문 '+f(lg.n)+'건</span>':'')+(AQ.cx&&AQ.cx[0]?'<span class="mute" title="'+esc(AQ.cx.slice(0,15).map(l=>new Date(l.at).toLocaleString('ko-KR')+' · '+l.on+' · '+l.t).join('\n'))+'">마지막 배차 취소 '+new Date(AQ.cx[0].at).toTimeString().slice(0,5)+' · '+esc(AQ.cx[0].on)+'</span>':'')+'</div>'+(S.aqMsg?'<span class="aqm">'+esc(S.aqMsg)+'</span>':'')+'</div>'}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.asp!==undefined){const r=(S.ddL||[]).find(x=>x.id===t.dataset.asp);if(!r)return;t.disabled=true;avSet([r],t.value,'p').then(()=>drawPane(),x=>{t.disabled=false;alert('우선순위 저장 실패: '+x.message)})}
 else if(t.dataset.asv!==undefined){const r=(S.ddL||[]).find(x=>x.id===t.dataset.asv);if(!r)return;t.disabled=true;avSet([r],t.value).then(()=>drawPane(),x=>{t.disabled=false;alert('배정 값 저장 실패: '+x.message)})}
 else if(t.dataset.asdc){S.asCen=t.checked;drawPane()}
 else if(t.dataset.rtck){S.rtCk=t.checked;ackDraw()}
 else if(t.dataset.ack!==undefined){if(t.checked)S.ack.add(t.dataset.ack);else S.ack.delete(t.dataset.ack);ackDraw()}
 else if(t.dataset.acka!==undefined){/* v93: 켜면 화면에 보이는 줄(500줄까지)만, 끄면 안 보이는 줄까지 모두 끔 — 안 보이는 주문이 기사배정에 들어가지 않게 */if(t.checked)(S.asV||[]).forEach(r=>S.ack.add(r.id));else(S.ddL||[]).forEach(r=>S.ack.delete(r.id));ackDraw()}});
function asRule(r){const v=asRule0(r);r.asn='';if(v&&String(r.m||'').replace(/\s+/g,'')==='교체회수'&&!(r.rc&&asIdx().has(asK(r)))){r.asn='짝 교체출고 없음';return ''}return v}
function asRule0(r){const m=String(r.m||'').replace(/\s+/g,'');if(/^택배/.test(m)||m==='이송보관'||r.x||r.e||r.g||/^CANCEL/.test(r.o||'')||/^CANCEL/.test(r.w||''))return null;if(r.ap&&String(r.ap).slice(0,10)>asMax())return null;
 if(r.w==='INBOUND_COMPLETED')return '입고완료';const rf=r.w==='RECEIPT_FINALIZED';if(r.w!=='RECEIPT_CONFIRMED'&&!rf)return '';
 if(AS_RC.indexOf(m)>=0)return '접수확정';if(m==='방문설치'&&(rf||r.o==='RECEIPT_FINALIZED'))return '직송확정';if(AS_TR.indexOf(m)>=0&&AS_DN.test(r.dts))return '접수확정+택배완료';return ''}
/* 미배정만 전 거래처로 따로 받음(기간 무관, 2쪽 안팎) — 거래처·센터는 화면에서 거름(실데이터에 sellerId 없음 → 이름으로) */
/* v84 대표 지시(2026-12-23): 이미 배정된 건도 목록에서 빼지 않음(현황 파악) — 미배정 전부 + 배정 대상이 될 수 있는 운송장상태(입고완료·접수확정)의 배정된 건을 함께 받음(직송확정은 주문상태라 접수확정에 들어 있음, RECEIPT_FINALIZED 를 운송장상태로 넣으면 루티가 400) */
async function asLoad(){try{const M=new Map();S.asCap=false;for(const q of ['?driverUnassignedOnly=true','?driverUnassignedOnly=false&waybillStatuses=INBOUND_COMPLETED,RECEIPT_CONFIRMED']){let p=1,tp=1;do{if(p>1)await new Promise(z=>setTimeout(z,300));const d=await api('',q+'&size=1000&page='+p);tp=Math.min(d.totalPages||1,20);if((d.totalPages||1)>20)S.asCap=true;for(const it of d.items||[]){const x=slim(it);M.set(x.id,x)}p++}while(p<=tp)}
  const L=[...M.values()];fixA(L);S.asRows=L;for(const r of S.asRows)r.as=asRule(r);S.asAt=new Date();S.asSeq=(S.asSeq||0)+1;S.asErr=''}
 catch(e){if(e.message==='ABORT'||e.name==='AbortError')throw e;S.asErr=e.message==='LOGIN'?'로그인이 만료되었습니다':e.message||String(e)}}
function asRange(){const t=today(),m=S.asM||'d1';return m==='d0'?[t,t]:m==='d2'?[addD(t,2),addD(t,2)]:m==='all'?['','']:m==='rg'&&S.asA&&S.asB?[S.asA,S.asB]:[addD(t,1),addD(t,1)]}
/* v109 대표 요청(2026-12-28 "전체 데이터를 불러오고 있어 시간이 오래걸린다"): [이 목록만 새로고침]은 고른 약속일(내일·모레면 오늘부터)만 루티에서 다시 읽어 합침. 새 주문뿐 아니라 그사이 배정·취소·재약속된 주문도 맞게 — 그 구간의 옛 줄은 모두 새로 읽은 줄로 바꾸고, 다른 약속일로 옮겨 간 줄은 빠짐.
   약속일 [전체]는 사내 화면이면 예전처럼 모두(asLoad), 외부 작업 화면이면 오늘~3개월을 게시 PC가 다시 읽음. 고른 구간 밖(사고건 등)은 이전에 받은 값 그대로 */
async function asQuick(){const td=today();let [a,b]=asRange();const all=!a&&!b;if(!S.asRows||all&&!EW)return asLoad();if(all){a=td;b=asMax()}const a0=a>td&&spanD(td,a)<=8?td:a,M=new Map();
 try{await apRead(a0,b,x=>{if(x.ap&&x.ap>=a0&&x.ap<=b)M.set(x.id,x)});const L=[...M.values()];fixA(L);
  S.asRows=S.asRows.filter(r=>!M.has(r.id)&&!(r.ap&&r.ap>=a0&&r.ap<=b)).concat(L.filter(r=>!r.la||r.w==='INBOUND_COMPLETED'||r.w==='RECEIPT_CONFIRMED'));S.asSeq=(S.asSeq||0)+1;
  S.asAll={k:a+'|'+b,v:S.asSeq,L:asAllOk(L.filter(r=>r.ap>=a)),cap:false,err:''};S.asQ={a:a0,b:b,at:new Date()};S.asErr=''}
 catch(e){if(e.message==='ABORT'||e.name==='AbortError')throw e;S.asErr=e.message==='LOGIN'?'로그인이 만료되었습니다':e.message||String(e)}}
const asAllOk=L=>L.filter(r=>!r.x&&!/^CANCEL/.test(r.o||'')&&!/^CANCEL/.test(r.w||'')&&!r.rtc&&!(r.rb&&r.e)),asWhen=()=>{const [a,b]=asRange(),q=S.asQ,h=d=>d.toTimeString().slice(0,8);return q&&(!S.asAt||q.at>S.asAt)&&a&&a>=q.a&&b<=q.b?h(q.at)+' 기준 · 이 약속일만':S.asAt?h(S.asAt)+' 기준':''};
/* v97 대표 요청(2026-12-24): '전체 배정 대상' 왼쪽에 고른 약속일의 전체 건수(배정 가능과 무관). 배정 목록 자료(S.asRows)에는 출고·종결·택배 등이 없어 약속일로 따로 받음. 약속일을 안 고른 [전체]에는 열이 없음. 목록 키는 'at:' — 배정 단추가 없는 일반 목록 */
function asAllGet(a,b){const k=a+'|'+b,v=S.asSeq||0/* 배정 목록을 새로 받을 때마다 전체도 다시 받음 */,c=S.asAll;if(c&&c.k===k&&c.v===v)return;if(S.busy||S.asBusy||S.asAllB||S.dead)return;S.asAllB=true;(async()=>{const M=new Map();let p=1,tp=1,cap=false,err='';try{do{if(p>1)await new Promise(z=>setTimeout(z,300));const d=await api('','?driverUnassignedOnly=false&size=1000&from='+a+'&to='+b+'&dateType=orderAppointedDate&page='+p);tp=Math.min(d.totalPages||1,30);if((d.totalPages||1)>30)cap=true;for(const it of d.items||[]){const x=slim(it);if(x.ap&&x.ap>=a&&x.ap<=b)M.set(x.id,x)}p++}while(p<=tp)}catch(e){err=e.message==='LOGIN'?'로그인이 만료되었습니다':e.message==='ABORT'||e.name==='AbortError'?'중지됨':e.message||String(e)}
 const L=[...M.values()];fixA(L);S.asAllB=false;S.asAll={k:k,v:v,L:err?null:asAllOk(L),cap:cap,err:err};if(!S.busy&&!S.dead)draw()})()}
/* v79 대표 결정(2026-12-22): 예전 '방문설치 입고완료 · 기사 미배정' 표를 기사배정 목록으로 합침 — [방문설치만]을 고르면 재고위치(FDC) 거점별 표·[주소] 복사 */
const asVk=r=>{const l=String(r.il||'').replace(/^FDC\s*/,'').trim();return l||r.c},asVS=r=>String(r.m||'').replace(/\s+/g,'')==='방문설치';
/* v100 대표 A안(2026-12-25): 열 = 전체 | 배정가능(계·배정완료·미배정·그중 재약속) | 배정불가(계·이유별) | 사고건. 전체 = 배정가능 + 배정불가가 항상 맞게, 전체 조회분과 배정 목록 자료를 운송장 id 로 합쳐 한 건을 한 칸에만 셈. 배정 작업은 숫자를 눌러서 엶(대표 2026-12-25: 따로 버튼을 두지 않고 숫자로 통일). 작업유형은 열이 아니라 표 위 선택 버튼(여러 개 함께, 방문설치 하나만 고르면 재고위치 거점별 표) */
const TSC=['배송','회수','교환','납품','방문','택배'],AS_TO=['교체출고','교체회수','단순배송','변심회수','불량회수','방문설치','픽업설치','픽업설치(현장)'],asMt=r=>String(r.m||'').replace(/\s+/g,'')||'(없음)';
/* 한 건의 자리: su 미배정 · sd 배정완료 · no 조건 미충족 · t 택배·이송 · e 출고·종결 · l 약속일 범위 밖(지남·3개월 뒤) */
/* 작업유형 여러 개 고르기 — 표 위 버튼(S.asT)과 눌러서 여는 목록(S.ddM)이 같은 방식: 누를 때마다 더하고 빼며 [전체]는 모두 풂 */
const mfs=()=>S.ddM||[],mTog=(T,k)=>!k?[]:T.includes(k)?T.filter(x=>x!==k):T.concat(k),mHint=T=>'<span class="mhint">'+(T.length?T.length+'개 유형 선택 · 더 고를 수 있음':'여러 개 선택 가능')+'</span>';
const AS_CL=['su','sd','no','t','l','e'];
function asCls(r,td){const late=!!r.ap&&r.ap<td;if(r.as&&!late)return r.a?'sd':'su';if(r.e||r.g)return 'e';if(/^택배|^이송보관$/.test(asMt(r)))return 't';return late||(r.ap&&r.ap>asMax())?'l':'no'}
/* 주문으로 보기: 한 주문의 운송장이 여러 자리에 걸치면 AS_CL 앞쪽 자리 하나로만 셈(미배정이 하나라도 있으면 미배정) */
function asParts(L,ord){const o={};AS_CL.forEach(k=>o[k]=[]);const key=r=>r.on?'o:'+r.on:'w:'+r.id,best=new Map();if(ord)for(const r of L){const i=AS_CL.indexOf(r.asc),k=key(r);if(!best.has(k)||best.get(k)>i)best.set(k,i)}
 for(const r of L)if(!ord||AS_CL[best.get(key(r))]===r.asc)o[r.asc].push(r);o.sel=ord?L.filter(r=>r.asc==='su'||r.asc==='sd'):o.su.concat(o.sd);o.x=o.no.concat(o.t,o.l,o.e);return o}
function asHTML(N,DD,OM){const cn=L=>OM.o?OM.uq(L):L.length,td=today(),m=S.asM||'d1',[a,b]=asRange(),nm=S.seller?sname():'',top=!!(S.asSel&&nm),sd=OM.sd==='d'||OM.sd==='c'?OM.sd:'',inD=r=>!sd||(r.t==='col')===(sd==='c');let TS=S.asT||[];
 const btn=(k,l)=>'<button data-asm="'+k+'" class="'+(m===k?'on':'')+'">'+l+'</button>';
 let h='<section id="asg"><h2>기사배정 목록 <small>고른 약속일의 전체를 배정가능과 배정불가로 나눔 · 상단 기간·품목·유형과 무관</small>'+OM.bt+'</h2><div class="fbar"><span>약속일</span>'+btn('d0','오늘')+btn('d1','내일 D+1')+btn('d2','모레 D+2')+btn('all','전체')+
  '<input type="date" id="asa" title="시작일" value="'+esc(a)+'"> ~ <input type="date" id="asb" title="종료일" value="'+esc(b)+'">'+(nm?'<span>거래처</span><button data-ass="0" class="'+(top?'':'on')+'">전체 거래처</button><button data-ass="1" class="'+(top?'on':'')+'">'+esc(nm)+'만</button>':'')+
  (RO?'':'<button class="lnk" data-act="asr" title="고른 약속일의 주문만 루티에서 다시 읽습니다(새 주문·바뀐 주문 모두). 약속일 전체일 때는 목록 전체를 다시 읽습니다"'+(S.asBusy?' disabled':'')+'>'+(S.asBusy?'받는 중…':'이 목록만 새로고침')+'</button>')+(S.asAt&&!VW||EW&&S.asQ?'<span class="per">'+esc(EW&&!/만$/.test(asWhen())?'':asWhen())+'</span>':'')+'</div>';
 const err=(S.asErr?'<div class="msg">기사배정 목록을 받지 못했습니다 ('+esc(S.asErr)+').'+(S.asRows?' 이전에 받은 목록을 표시합니다.':'')+'</div>':'')+(S.asCap?'<div class="msg">미배정 주문이 많아 앞의 20쪽까지만 받았습니다.</div>':'');
 if(!S.asRows)return h+err+(S.asErr?'':'<p class="note">[이 목록만 새로고침]을 누르면 받습니다.</p>')+'</section>';
 /* 약속일 [전체]의 전체·배정불가는 오늘~3개월(배정 목록이 보는 범위)로 받음 */
 const [fa,fb]=a||b?[a,b]:[td,asMax()],AC=S.asAll&&S.asAll.k===fa+'|'+fb&&S.asAll.v===(S.asSeq||0)?S.asAll:null,OKA=!!(AC&&AC.L);setTimeout(()=>asAllGet(fa,fb),0);
 for(const r of S.asRows)r.as=asRule(r);if(OKA)for(const r of AC.L)r.as=asRule(r);
 const inS=r=>(!S.center||r.c===S.center)&&(!top||r.v===nm),inT=r=>!TS.length||TS.includes(asMt(r)),inR=r=>(!a&&!b)||(!!r.ap&&r.ap>=a&&r.ap<=b),late=r=>!!r.ap&&r.ap<td;
 const B=S.asRows.filter(r=>r.as!==null&&!r.rtc&&inS(r)),UM=new Map(),RM=new Map(S.asRows.map(r=>[r.id,r]));
 for(const r of B)if(inR(r)&&!late(r))UM.set(r.id,r);if(OKA)for(const r of AC.L)if(inS(r)&&!UM.has(r.id)){const o=RM.get(r.id);UM.set(r.id,o&&o.ap===r.ap?o:r)}
 const UA=[...UM.values()].filter(inD);for(const r of UA)r.asc=asCls(r,td);
 /* v104: 고른 쪽(배송·회수)에 없는 작업유형은 선택에서 뺌 — 남아 있으면 0건만 보임 */
 if(sd&&TS.length){const m0=new Map();for(const L of [S.asRows,OKA?AC.L:[]])for(const r of L)m0.set(asMt(r),r.t==='col'?'c':'d');const T2=TS.filter(k=>!m0.has(k)||m0.get(k)===sd);if(T2.length!==TS.length)S.asT=TS=T2}
 const vt=TS.length===1&&TS[0]==='방문설치';
 const U=UA.filter(inT),BT=B.filter(r=>inD(r)&&inT(r)),OV=BT.filter(r=>!r.a&&late(r)),
  /* v102 대표(2026-12-26): 약속일이 지났는데 기사만 있고 출고 안 된 건도 사고건에 따로 표시. 배정 목록 자료(입고완료·접수확정)에 없는 상태(기사출고대기 등)는 상단 자료·전체 조회분에서 보탬 */
  OA=(()=>{const M=new Map();for(const L of [S.asRows,OKA?AC.L:[],S.rows])for(const r of L||[])if(r.a&&!r.e&&!r.g&&!r.x&&!r.rtc&&late(r)&&!M.has(r.id)&&inS(r)&&inD(r)&&inT(r)){r.as=asRule(r);if(r.as!==null)M.set(r.id,r)}return [...M.values()]})(),OX=OV.concat(OA),TD0=BT.filter(r=>!r.a&&r.as&&r.ap===td),PT=asParts(U,OM.o),SEL=PT.sel,
  rl=!a?'약속일 전체':a===b?wd(a):wd(a)+' ~ '+wd(b),dot='<span class="z">·</span>',tl=(sd?' · '+(sd==='d'?'배송':'회수'):'')+(TS.length?' · '+TS.join('·'):''),
  V=(k,l,L)=>{const t=N(k,l,L,OM.ou(L,{t:1}));if(DD[k])DD[k].l=l;return t},P=(k,l,L)=>L.length?V(k,l,L):dot,
  wt=!OKA?(AC?'<span class="z" title="'+esc(AC.err)+'">못 받음</span>':'<span class="z">…</span>'):'',W=(k,l,L)=>wt||P(k,l,L);
 const tk=new Map();for(const r of UA){const k=asMt(r);if(!tk.has(k))tk.set(k,{y:[],n:[]});tk.get(k)[r.asc==='su'||r.asc==='sd'?'y':'n'].push(r)}for(const k of TS)if(!tk.has(k))tk.set(k,{y:[],n:[]});
 const oi=x=>{const i=AS_TO.indexOf(x);return i<0?99:i},KS=[...tk.keys()].sort((x,y)=>oi(x)-oi(y)||x.localeCompare(y,'ko')),
  tb=(k,l,n,z)=>'<button data-ast="'+esc(k)+'" class="'+(k?'':'all ')+(z?'asz ':'')+((k?TS.includes(k):!TS.length)?'on':'')+'"'+(z?' title="고른 약속일에 배정가능한 건이 없는 유형 — 숫자는 배정불가 건수"':'')+'>'+esc(l)+' <b>'+f(n)+'</b></button>',
  Y=KS.filter(k=>tk.get(k).y.length),Z=KS.filter(k=>!tk.get(k).y.length);
 h+='<div class="fbar asty"><span title="여러 유형을 함께 고를 수 있습니다. 숫자는 배정가능 건수">작업유형</span>'+tb('','전체',cn(UA.filter(r=>r.asc==='su'||r.asc==='sd')))+Y.map(k=>tb(k,k,cn(tk.get(k).y))).join('')+(Z.length?'<i class="assp"></i>'+Z.map(k=>tb(k,k,cn(tk.get(k).n),1)).join(''):'')+mHint(TS)+'</div>'+err;
 h+='<div class="tcs"><div class="tc'+(OX.length?' hot':' none')+'"><div class="l">⚠ 사고건 · 약속일 지남 · 출고 전</div><div class="v">'+(OX.length?V('as:ox','사고건 · 약속일 지남'+tl,OX)+'<small>건</small>':'없음')+'</div><div class="d">'+(OX.length?'미배정 '+(OV.length?V('as:ov','사고건 · 약속일 지난 미배정'+tl,OV):'0')+' · 배정 후 미출고 '+(OA.length?V('as:oa','사고건 · 약속일 지난 배정 후 미출고'+tl,OA):'0')+(OX.some(r=>r.rs>0)?' · 재약속 '+f(cn(OX.filter(r=>r.rs>0))):''):'고른 약속일과 상관없이 항상 표시')+'</div></div>'+
  '<div class="tc astc'+(SEL.length?'':' none')+'"><div class="l">배정가능 · '+esc(rl+tl)+'</div><div class="v">'+(SEL.length?V('as:sel','기사배정 목록 · 배정가능 · '+rl+tl,SEL)+'<small>건</small>':'없음')+'</div><div class="d">'+(SEL.length?'배정완료 '+P('as:sd','기사배정 목록 · 배정완료 · '+rl+tl,PT.sd)+' · <b class="asu">미배정 '+P('as:su','기사배정 목록 · 미배정 · '+rl+tl,PT.su)+'</b> · '+(OM.o?'운송장 '+f(SEL.length):'주문 '+f(new Set(SEL.map(r=>r.on)).size))+'건':'숫자를 누르면 목록')+'</div></div>'+
  (m!=='d0'?'<div class="tc'+(TD0.length?' hot':' none')+'"><div class="l">오늘 약속인데 미배정</div><div class="v">'+(TD0.length?V('as:td','오늘 약속 미배정 · 배정가능'+tl,TD0)+'<small>건</small>':'없음')+'</div><div class="d">'+wd(td)+'</div></div>':'')+
  '<div class="tc'+(PT.x.length?'':' none')+'"><div class="l">배정불가 · '+esc(rl+tl)+'</div><div class="v">'+(wt||(PT.x.length?V('at:x','배정불가 · '+rl+tl,PT.x)+'<small>건</small>':'없음'))+'</div><div class="d">조건 미충족 '+P('as:no','조건 미충족 · '+rl+tl,PT.no)+' · 택배·이송 '+W('at:t','택배·이송 · '+rl+tl,PT.t)+' · 출고·종결 '+W('at:e','출고·종결 · '+rl+tl,PT.e)+(PT.l.length?' · 약속일 범위 밖 '+P('at:l','약속일 범위 밖 · '+rl+tl,PT.l):'')+'</div></div></div>';
 if(AC&&AC.cap)h+='<p class="note">고른 약속일 구간이 길어 전체와 배정불가는 앞의 3만 건까지만 셌습니다.</p>';
 /* 방문설치 하나만: 거점 = 재고위치(FDC). 출고·종결 건은 재고위치가 FDC 가 아닐 수 있어 그때는 담당 센터 */
 const gk=vt?r=>r.asc==='su'||r.asc==='sd'||r.asc==='no'||!r.asc||/^FDC/.test(r.il||'')?asVk(r):r.c:r=>r.c,OUT=vt&&(a||b)?BT.filter(r=>r.as&&!late(r)&&!inR(r)):[],XL=PT.l.length>0,p0=vt?'v:':'c:',ALLR=U.concat(OX.filter(r=>!UM.has(r.id)),OUT);
 const row=(c,s)=>{const q=L=>s?L:L.filter(r=>gk(r)===c),p=asParts(q(U),OM.o),o=q(OV),oa=q(OA),l=(s?(vt?'전체 거점':'전체 센터'):c)+(vt?' · 방문설치':tl),K=x=>'as:'+p0+c+':'+x,T=x=>'at:'+p0+c+':'+x,R=p.sel.filter(r=>r.rs>0),t=x=>'기사배정 목록 · '+l+' · '+x+' · '+rl,
   oc=!vt||s?[]:[...new Set(q(ALLR).map(r=>r.c))].filter(x=>x!==c);
  return '<tr'+(s?' class="tot"':'')+'><td>'+cv(esc(s?'합계':c),(oc.length?' <small class="asn" title="루티 거점(배송 담당 센터)이 재고위치와 다른 건">담당 '+esc(oc.join('·'))+'</small>':'')+(vt&&!s&&!oc.length&&S.seller&&!VW?' <button class="lnk vsu" data-vsu="'+esc(c)+'" title="이 판매처·거점만 보이는 고정 주소(dash.html) 복사 — 거점 담당자용">주소</button>':''))+'</td>'+
   '<td class="asl asat"><b>'+W(T('all'),t('전체'),q(U))+'</b></td>'+
   '<td class="asl asy"><b>'+P(K('sel'),t('배정가능'),p.sel)+'</b></td><td class="asy asd">'+P(K('sd'),t('배정완료'),p.sd)+'</td><td class="asy asu"><b>'+P(K('su'),t('미배정'),p.su)+'</b>'+'</td><td class="asy asrp">'+(R.length?'('+V(K('rs'),t('재약속'),R)+')':dot)+'</td>'+
   '<td class="asl asx0"><b>'+W(T('x'),t('배정불가'),p.x)+'</b></td><td class="asx0">'+P(K('no'),t('조건 미충족'),p.no)+'</td><td class="asx0">'+W(T('t'),t('택배·이송'),p.t)+'</td><td class="asx0">'+W(T('e'),t('출고·종결'),p.e)+'</td>'+(XL?'<td class="asx0">'+P(T('l'),t('약속일 범위 밖'),p.l)+'</td>':'')+
   '<td class="asl'+(o.length?' asov':'')+'">'+P(K('ov'),'사고건 · 미배정 · '+l,o)+'</td><td'+(oa.length?' class="asov"':'')+'>'+P(K('oa'),'사고건 · 배정 후 미출고 · '+l,oa)+'</td>'+(vt&&(a||b)?'<td class="asl asn">'+P(K('out'),'배정가능 · '+l+' · 고른 약속일 밖',q(OUT))+'</td>':'')+'</tr>'};
 const ks=[...new Set(ALLR.map(gk))].sort((x,y)=>x.localeCompare(y,'ko'));
 h+=ks.length?'<div class="tw"><table class="asgt"><thead><tr class="g"><th rowspan="2">'+(vt?'거점(재고위치)':'센터')+'</th><th rowspan="2" class="asl" title="고른 약속일의 모든 건(택배·출고·종결 포함). 취소·반납완료·거래처 반송 완료는 뺌">전체</th><th colspan="4" class="asl asy" title="지금 바로 기사배정할 수 있거나 이미 배정된(출고 전) 건">배정가능</th><th colspan="'+(XL?5:4)+'" class="asl asx0">배정불가</th><th colspan="2" class="asl hk" title="고른 약속일과 상관없이 약속일이 지났는데 아직 기사 출고 전인 건">⚠ 지난 약속일 사고건</th>'+(vt&&(a||b)?'<th rowspan="2" class="asl asn" title="놓치지 않게: 고른 약속일 밖(이후·약속일 없음)의 배정가능">고른 약속일<br>밖 대상</th>':'')+'</tr>'+
  '<tr class="g2"><th class="asl asy">계</th><th class="asy asd">배정완료</th><th class="asy asu">미배정</th><th class="asy asrp" title="배정가능 중 약속일을 다시 잡은 건">(그중 재약속)</th><th class="asl asx0">계</th><th class="asx0" title="입고·택배 도착·짝 교체출고 등 배정 조건이 아직 안 된 건">조건 미충족</th><th class="asx0">택배·이송</th><th class="asx0">출고·종결</th>'+(XL?'<th class="asx0" title="약속일이 지났거나 3개월 뒤인 건">약속일 범위 밖</th>':'')+'<th class="asl hk" title="기사가 없는 건">미배정</th><th class="hk" title="기사는 배정됐지만 아직 출고하지 않은 건">배정 후 미출고</th></tr></thead><tbody>'+ks.map(c=>row(c)).join('')+(ks.length>1?row('*',1):'')+'</tbody></table></div>':'<p class="note">'+(OKA?'고른 조건에 맞는 건이 없습니다.':'고른 약속일의 전체를 받는 중입니다.')+'</p>';
 return h+'<p class="note">전체 = 배정가능 + 배정불가, 배정가능 = 배정완료(기사 있음, 아직 출고 전) + 미배정. 배정가능 = 입고완료(모든 유형) · 교체회수(짝 교체출고 있을 때만)·변심회수·불량회수 접수확정 · 방문설치 직송확정 · 방문설치·픽업설치·픽업설치(현장) 접수확정 중 택배 배송완료·배달완료·도착. 전체에서 취소·반납완료·거래처 반송 완료는 뺍니다. 약속일은 오늘부터 3개월까지 보고, 약속일 [전체]에는 약속일이 없는 배정 전 건도 들어갑니다. 사고건 = 약속일이 지났는데 출고 전인 건(미배정 / 배정 후 미출고), 고른 약속일과 상관없이 셉니다(택배·이송·출고·종결은 뺌).'+
  (vt?' 거점 = 제품이 있는 재고위치(FDC), 루티 담당 센터가 다르면 \'담당 ○○\'.'+(VW?'':' [주소] = 이 판매처·거점만 보이는 고정 주소(dash.html) — 받는 사람도 루티 로그인과 주문현황 확장이 있어야 열립니다.'):'')+(OM.o?' 한 주문의 운송장이 여러 칸에 걸치면 미배정, 배정완료, 조건 미충족 순으로 한 칸에만 셉니다.':'')+' 단위는 '+(OM.o?'주문':'운송장')+'입니다.</p></section>'}
function rbOf(x){return x.e?RBR.test(x.lp||x.mdn||x.d):RBR.test(x.mdn||x.d)}
function needFull(){if(!S.cache||!S.fullAt||S.noRn)return true;const n=Date.now();if(!S.did5&&n-S.openAt>=5*3600e3)return true;
 const b=h=>{const t=new Date();t.setHours(h,0,0,0);return t.getTime()},bd=n>=b(14)?b(14):n>=b(5)?b(5):b(14)-864e5;return S.fullAt<bd}
const sc=()=>S.center&&S.cOk!==false?S.center:'';const allKey=c=>(S.pb||'')+'|'+(S.from||'')+'|'+(S.to||'')+'|'+(c||'')+'|'+today();
const qs=()=>'?driverUnassignedOnly=false'+(S.seller?'&sellerIds='+encodeURIComponent(S.seller):'')+(sc()?'&centerNames='+encodeURIComponent(sc()):'');
function stopLoad(){if(S.ac)S.ac.abort();return new Promise(r=>{const w=()=>S.busy?setTimeout(w,50):r();w()})}
const sig=()=>S.ac?S.ac.signal:undefined,chk=()=>{if(S.ac&&S.ac.signal.aborted)throw new Error('ABORT')};
async function api(path,q){chk();const tk=token();if(!tk)throw new Error('LOGIN');const r=await rf(API+path+q,{headers:{Authorization:'Bearer '+tk},signal:sig()});
 if(r.status===401||r.status===403)throw new Error('LOGIN');if(!r.ok){if(q.indexOf('centerNames=')>=0&&S.cOk!==true&&r.status>=400&&r.status<500&&r.status!==408&&r.status!==429){const r2=await rf(API+path+q.replace(/&centerNames=[^&]*/g,''),{headers:{Authorization:'Bearer '+tk},signal:sig()});if(r2.ok){S.cOk=false;throw new Error('CENTER')}}throw new Error('서버 응답 '+r.status)}const d=(await r.json()).data||{};
 if(q.indexOf('centerNames=')>=0&&Array.isArray(d.items)){if(d.items.some(it=>it&&it.centerName&&String(it.centerName).indexOf(S.center)<0)){S.cOk=false;throw new Error('CENTER')}if(d.items.length)S.cOk=true}
 for(const it of d.items||[])if(it&&it.centerName)S.cens.add(String(it.centerName));return d}
const LP={plan:[],st:{},t0:0,n:0};
function lpStart(plan){LP.plan=plan;LP.st={};LP.t0=Date.now();LP.n=0;for(const k of plan)LP.st[k]={d:0,t:0,s:'wt'}}
function stp(name,d,t){const x=LP.st[name];if(!x)return;for(const k of LP.plan){if(k===name)break;LP.st[k].s='ok'}x.d=d;x.t=t;x.s=t&&d>=t?'ok':'now';tick()}
function lpPct(){let a=0;for(const k of LP.plan){const x=LP.st[k];a+=x.s==='ok'?1:x.t?Math.min(1,x.d/x.t):0}return LP.plan.length?Math.round(a/LP.plan.length*100):0}
async function pull(q,label,M){let p=1,tp=1,n=0;do{stp(label,p-1,tp);if(p>1)await new Promise(z=>setTimeout(z,300));chk();const d=await api('',q+'&page='+p);if((d.totalPages||1)>200)S.capHit=true;tp=Math.min(d.totalPages||1,200);for(const it of d.items||[]){const x=slim(it);M.set(x.id,x);n++;LP.n++}p++}while(p<=tp);stp(label,tp,tp);return n}
const TERM=c=>c==='WORK_COMPLETED'||c==='COLLECTION_COMPLETED'||c==='RETURN_COMPLETED'||c==='CANCELLED'||CR.test(c);
async function openCodes(){const k=(S.seller||'*')+'|'+sc();if(S.oc[k])return S.oc[k];let L=[];
 try{const d=await api('/filter-options',qs());L=(d.waybillStatus||[]).map(x=>typeof x==='string'?x:String(x&&(x.code||x.value||Object.values(x)[0])||'')).filter(Boolean)}catch(e){if(e.message==='LOGIN'||e.message==='CENTER'||e.message==='ABORT'||e.name==='AbortError')throw e}
 if(!L.length)return Object.keys(WS).filter(c=>!TERM(c));
 return S.oc[k]=L.filter(c=>!TERM(c))}
async function wsFmt(codes){if(!S.wf)try{const v=JSON.parse(localStorage.getItem('rcDashWf')||'null');if(v&&(v.f==='comma'||v.f==='rep')&&Date.now()-v.t<7*864e5)S.wf=v.f}catch(e){}if(S.wf)return S.wf;if(codes.length<2)return 'each';
 const tot=async q=>(await api('',qs()+q+'&size=1')).totalItems||0,keep=f=>{try{localStorage.setItem('rcDashWf',JSON.stringify({f:f,t:Date.now()}))}catch(e){}return S.wf=f};let a,b,t=0;
 try{for(let i=0;i+1<codes.length&&!t;i+=2){a=codes[i];b=codes[i+1];t=await tot('&waybillStatuses='+a)+await tot('&waybillStatuses='+b)}if(!t)return 'each';
  if(await tot('&waybillStatuses='+a+','+b)===t)return keep('comma');
  if(await tot('&waybillStatuses='+a+'&waybillStatuses='+b)===t)return keep('rep')}catch(e){if(e.message==='LOGIN'||e.message==='CENTER'||e.message==='ABORT'||e.name==='AbortError')throw e;return 'each'}
 return S.wf='each'}
async function loadRange(){
 const fr=S.from||'2000-01-01',to=S.to||today(),M=new Map();
 const AP=S.pb==='ap',L1='기간 '+(AP?'약속':'접수')+'분';lpStart(S.from?[L1,'이전 미종결','연계주문 점검']:[L1,'연계주문 점검']);
 let dtp=AP?'orderAppointedDate':(S.rdt||'receiptDate');const pd=()=>AP?0:dtp==='orderDate'?14:7,qa=()=>qs()+'&from='+(S.from?addD(fr,-pd()):fr)+'&to='+addD(to,pd())+'&dateType='+dtp;
 try{await pull(qa(),L1,M)}catch(e){if(AP||e.message==='LOGIN'||e.message==='CENTER'||e.message==='ABORT'||e.name==='AbortError'||dtp==='orderDate')throw e;if(!/^서버 응답 4/.test(e.message))S.rdtTmp=true;dtp='orderDate';M.clear();await pull(qa(),L1,M)}
 if(!AP){if(S.rdtTmp)S.rdtTmp=false;else S.rdt=dtp}
 const lkd=addD(fr,-90),leak=!!S.from&&[...M.values()].some(r=>{const d=AP?r.ap:dtp==='orderDate'?r.ord:r.dt;return d&&d<lkd});
 if(S.from&&!leak){const codes=await openCodes(),fm=await wsFmt(codes),q0=qs()+'&from=2000-01-01&to='+addD(S.from,AP?-1:-pd())+'&dateType='+dtp,lb='이전 미종결';
  if(fm==='comma')await pull(q0+'&waybillStatuses='+codes.join(','),lb,M);
  else if(fm==='rep')await pull(q0+codes.map(c=>'&waybillStatuses='+c).join(''),lb,M);
  else for(const c of codes)await pull(q0+'&waybillStatuses='+c,lb,M)}
 S.tdLeak=leak;
 S.cache=null;S.rows=[...M.values()];S.tdRows=null;S.lc=sc();fixA(S.rows);
 const inN=S.rows.filter(r=>pk(r)&&pk(r)>=fr&&pk(r)<=to).length,oldN=S.from?S.rows.filter(r=>pk(r)&&pk(r)<fr&&!r.x&&!r.e).length:0;
 S.pgInfo=leak?'서버 기간 조회가 적용되지 않아 전체를 받음':'기간 '+(AP?'약속':'접수')+' '+f(inN)+'건'+(S.from?' + 이전 미종결 '+f(oldN)+'건':'')+' (받은 양 '+f(S.rows.length)+'건)'+(dtp==='orderDate'?' · 서버가 접수일 조회를 받지 않아 주문일로 넓게 받아 접수일로 거름':'')}
async function lkLoad(){const t0=today(),a=addD(t0,-LKD[0]),b=addD(t0,LKD[1]),out=[];S.lkRows=null;
 /* v92: 약속일 기준으로 방금 받은 기간이 점검 기간(오늘−10~+3일)을 다 덮으면 같은 조건의 같은 자료라 다시 받지 않음 */
 if(S.pb==='ap'&&S.from&&S.from<=a&&S.to>=b&&!S.tdLeak&&!S.capHit){S.lkRows=S.rows.filter(r=>r.ap&&r.ap>=a&&r.ap<=b);stp('연계주문 점검',1,1);return}
 try{let p=1,tp=1,ok=true;do{stp('연계주문 점검',p-1,tp);if(p>1)await new Promise(z=>setTimeout(z,300));chk();const d=await api('',qs()+'&from='+a+'&to='+b+'&dateType=orderAppointedDate&page='+p);if((d.totalPages||1)>30)S.capHit=true;tp=Math.min(d.totalPages||1,30);LP.n+=(d.items||[]).length;const sl=(d.items||[]).map(slim);if(sl.some(r=>!r.ap||r.ap<a||r.ap>b)){ok=false;break}out.push(...sl);p++}while(p<=tp);
  stp('연계주문 점검',1,1);if(ok)S.lkRows=[...new Map(out.map(r=>[r.id,r])).values()]}catch(e){if(e.message==='LOGIN'||e.message==='CENTER'||e.message==='ABORT'||e.name==='AbortError')throw e}}
/* v107: 약속일이 다른 짝을 찾을 자료 = 받아 둔 교체출고·교체회수 전부(나중에 받은 값이 앞섬) + 옛 짝(lkFar) */
const lkOk=r=>(r.m==='교체출고'||r.m==='교체회수')&&!r.x&&!r.k&&!r.rb&&r.rc&&r.ap&&!/^CANCEL/.test(r.o||'')&&!/^CANCEL|^RETURNING$|^RETURN_COMPLETED$/.test(r.w||'')&&(!S.seller||r.v===sname()),
 lkCk=r=>r.v+'|'+String(r.rc).replace(/[\s-]/g,'').toUpperCase();
function lkPool(){const M=new Map();for(const L of [S.lkFar&&S.lkFar.L,S.rows,S.lkRows,S.asRows])for(const r of L||[])M.set(r.id,r);return [...M.values()].filter(lkOk)}
/* 재약속된 교체회수의 짝이 받아 둔 자료에 없을 때만 오늘−60~−11일 약속일을 한 번 더 받음. 하루 동안은 새 차량번호가 생겼을 때만 다시 받음(서버 부담). 실패해도 나머지 화면은 그대로 */
async function lkFar(){const t0=today(),F=S.lkFar&&S.lkFar.d===t0&&S.lkFar.s===S.seller&&S.lkFar.c===sc()?S.lkFar:(S.lkFar=null),U=lkPool(),O=new Set(U.filter(r=>r.m==='교체출고').map(lkCk)),
  K=[...new Set(U.filter(r=>r.m==='교체회수'&&!r.g&&!r.e&&(r.rs>0||r.od)&&r.ap<=asMax()).map(lkCk))].filter(k=>!O.has(k)&&!(F&&F.K.has(k)));if(!K.length)return;
 const ks=new Set([...(F?F.K:[]),...K]),L=[];try{let p=1,tp=1;do{if(p>1)await new Promise(z=>setTimeout(z,300));chk();const d=await api('',qs()+'&size=1000&from='+addD(t0,-60)+'&to='+addD(t0,-LKD[0]-1)+'&dateType=orderAppointedDate&page='+p);tp=Math.min(d.totalPages||1,30);for(const it of d.items||[]){const r=slim(it);if(lkOk(r)&&ks.has(lkCk(r)))L.push(r)}p++}while(p<=tp);
  fixA(L);S.lkFar={d:t0,s:S.seller,c:sc(),K:ks,L:L}}catch(e){if(e.message==='LOGIN'||e.message==='CENTER'||e.message==='ABORT'||e.name==='AbortError')throw e}}
async function loadAll(force){
 S.tdRows=null;
 lpStart(['전체 데이터','연계주문 점검']);stp('전체 데이터',0,1);
 const d1=await api('',qs()+'&page=1'),tp=(S.capHit=S.capHit||(d1.totalPages||1)>200,Math.min(d1.totalPages||1,200)),T=d1.totalItems||0,sz=d1.pageSize||1000,top=(d1.items||[])[0];
 const full=force===true||needFull()||!top||+top.rowNum!==T;
 let pages=[];
 if(full){for(let p=2;p<=tp;p++)pages.push(p)}
 else{const cut=addD(today(),-10),st=new Set();for(const r of S.cache.values()){if((!r.x&&!r.e)||(r.dt&&r.dt>=cut)){const p=Math.ceil((T-r.rn+1)/sz);if(p>1&&p<=tp)st.add(p)}}pages=[...st].sort((a,b)=>a-b)}
 const M=full?new Map():S.cache,add=d=>{for(const it of d.items||[]){const x=slim(it);M.set(x.id,x)}};add(d1);
 LP.n+=(d1.items||[]).length;let i=1;for(const p of pages){stp('전체 데이터',i,pages.length+1);i++;await new Promise(z=>setTimeout(z,300));const dd=await api('',qs()+'&page='+p);LP.n+=(dd.items||[]).length;add(dd)}
 S.cache=M;S.rows=[...M.values()];S.lc=sc();fixA(S.rows);
 if(full){S.fullAt=Date.now();S.noRn=S.rows.some(r=>!r.rn);if(Date.now()-S.openAt>=5*3600e3)S.did5=true}
 S.pgInfo=full?'전체 '+tp+'페이지 받음':tp+'페이지 중 '+(pages.length+1)+'페이지만 받음'}
async function vwLoad(){if(S.busy||S.dead)return;S.busy=true;S.err='';$('#re').disabled=true;lpStart([]);tick();
 try{await TA.load();const L=TA.rows().map(slim);S.rows=[...new Map(L.map(r=>[r.id,r])).values()];fixA(S.rows);S.last=new Date(TA.at);S.lc='';await asLoad();fixA(S.rows);S.AV=TA.asg||{};S.doneAt=Date.now()}
 catch(e){S.err='새 자료를 받지 못했습니다 ('+(e.message||e)+').'+(S.rows.length?' 이전에 받은 자료를 표시합니다.':'')}
 S.busy=false;$('#re').disabled=false;S.next=Date.now()+5*60e3;draw();wtLoad()}
async function load(force){if(VW)return vwLoad();
 if(S.busy||S.dead)return;if(S.pb==='ap'&&S.apDef){const R=defR('ap');if(R[0]!==S.from||R[1]!==S.to){S.from=R[0];S.to=R[1];$('#df').value=S.from;$('#dt').value=S.to;reset()}}if(S.pb==='dt'&&S.fol&&S.to&&S.to!==today()){const n=S.from?spanD(S.from,S.to)-1:0;S.to=today();if(S.from)S.from=addD(S.to,-n);$('#df').value=S.from;$('#dt').value=S.to;reset()}S.busy=true;S.err='';S.capHit=false;S.ac=new AbortController();$('#re').disabled=true;lpStart([]);if(S.rows.length)$('#app').classList.add('dim');tick();
 try{S.part=0;const run=async()=>{await (S.from||S.to?loadRange():loadAll(force));S.part=1;await lkLoad();await asLoad();await lkFar();if((S.from||S.to)&&!S.tdLeak&&S.lkRows){const y=addD(today(),-1),t0=today();S.tdRows=S.lkRows.filter(r=>r.ap===y||r.ap===t0)}};try{await run()}catch(e){if(e.message!=='CENTER')throw e;S.cache=null;await run()}
  fixA(S.rows);fixA(S.tdRows);fixA(S.dvRows);fixA(S.lkRows);S.lc=sc();if(S.d1&&S.d2&&S.d1<=S.d2&&(S.from||S.to))setTimeout(detail,0);S.last=new Date();if(!S.seller)S.ALL=S.capHit?null:{k:allKey(S.lc),rows:S.rows,td:S.tdRows,lk:S.lkRows,last:S.last,pg:S.pgInfo,cache:S.cache,tdLeak:S.tdLeak,lc:S.lc};S.fresh=true;S.doneAt=Date.now();setTimeout(tick,2600)}
 catch(e){const ab=e.name==='AbortError'||e.message==='ABORT';if(ab){S.cache=null}S.err=ab?(S.part?'불러오기를 중단했습니다. 주문 데이터는 새 조건으로 받았지만 연계주문 점검은 받지 못해, 연계주문 누락·오늘·전일 현황은 비어 있을 수 있습니다. [새로고침]을 누르세요.':S.rows.length?'불러오기를 중단했습니다. 화면은 이전에 받은 데이터입니다. 거래처·기간·센터를 확인한 뒤 [새로고침]을 누르세요.':'불러오기를 중단했습니다. 거래처·기간·센터를 확인한 뒤 [새로고침]을 누르세요.'):e.message==='LOGIN'?'로그인이 만료되었습니다. FlowFix 관리자 화면에 다시 로그인한 뒤 [새로고침]을 눌러주세요.':'데이터를 불러오지 못했습니다 ('+e.message+'). 이전 수치를 그대로 표시합니다.'}
 S.busy=false;S.ac=null;$('#re').disabled=false;$('#app').classList.remove('dim');arm();draw();otLoad();wtLoad()}
async function detail(){
 const my=S.dvSeq=(S.dvSeq||0)+1,D1=S.d1,D2=S.d2;S.dvRows=null;S.dvMsg='';if(!(D1&&D2&&D1<=D2)||!(S.from||S.to)){draw();return}
 {const a=addD(today(),-LKD[0]),b=addD(today(),LKD[1]);if(S.lkRows&&S.lc===sc()&&S.d1>=a&&S.d2<=b){S.dvRows=S.lkRows.filter(r=>r.ap&&r.ap>=S.d1&&r.ap<=S.d2);draw();return}}
 S.dvRows=[];S.dvMsg='불러오는 중…';draw();
 try{const out=[];let p=1,tp=1,ok=true;
  do{if(p>1)await new Promise(z=>setTimeout(z,300));const d=await api('',qs()+'&from='+D1+'&to='+D2+'&dateType=orderAppointedDate&page='+p);if(my!==S.dvSeq)return;tp=Math.min(d.totalPages||1,50);const sl=(d.items||[]).map(slim);
   if(sl.some(r=>!r.ap||r.ap<D1||r.ap>D2)){ok=false;break}out.push(...sl);p++}while(p<=tp);
  if(ok){const U=[...new Map(out.map(r=>[r.id,r])).values()];fixA(U);S.dvRows=U;S.dvMsg=''}else{S.dvRows=null;S.dvMsg='서버에서 약속일 기간 조회가 확인되지 않아, 지금 불러온 데이터 안에서만 찾았습니다.'}}
 catch(e){if(my!==S.dvSeq)return;if(e.message==='CENTER')return detail();S.dvRows=null;S.dvMsg='상세 조회에 실패해 지금 불러온 데이터 안에서만 찾았습니다.'}
 draw()}
const PWH='679f9f99c52694e00f4259f5cf2cbe53afe13130f28df773d70bab8a859910ae';
function spanD(fr,to){return fr&&to?Math.round((new Date(to)-new Date(fr))/864e5)+1:Infinity}
function gap(){return S.dup||spanD(S.from,S.to)>mx()?0:S.min}
function arm(){const g=gap();S.next=g?Date.now()+g*60000:0}
function sname(){if(!S.seller)return '전체 거래처';const x=S.sellers.find(x=>x.id===S.seller);return x?x.name:'거래처 '+S.seller}
function fillSel(){$('#sel').innerHTML='<option value="">전체 거래처</option>'+S.sellers.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===S.seller?' selected':'')+'>'+esc(x.name)+'</option>').join('');$('#sel').value=S.seller}
async function sellers(){const tk=token();if(!tk)return;
 for(const c of ['?supplierType=SELLER','?supplierType=SALES','?supplierType=SALE','?supplierType=SELLING','']){
  try{const r=await rf(SUP+c,{headers:{Authorization:'Bearer '+tk}});if(!r.ok)continue;const j=await r.json(),d=j.data,arr=Array.isArray(d)?d:d&&(d.items||d.content||d.list)||[];
   const L=arr.map(x=>({id:String(x.id??x.supplierId??x.sellerId??''),name:String(x.name??x.supplierName??x.sellerName??'')})).filter(x=>x.id&&x.name);
   if(!L.length)continue;const tc=L.some(x=>x.id===String(SELLER)&&x.name.indexOf('레드캡')>=0);
   if(!tc&&c&&c!=='?supplierType=SELLER'&&c!=='')continue;
   S.sellers=L.sort((a,b)=>a.name.localeCompare(b.name,'ko'));S.selOk=true;
   const op=tc?'tc':'op'+L.map(x=>x.id).sort().join('-');if(op!==S.op){S.op=op;S.cens=new Set(tc?TC_CENS:[]);S.seller=tc?String(SELLER):(L.length===1?L[0].id:'');S.center='';restore()}
   if(S.seller&&!S.sellers.some(x=>x.id===S.seller))S.seller=tc?String(SELLER):(L.length===1?L[0].id:'');
   fillSel();return}catch(e){}}
 S.selOk=false;fillSel();if(S.rows.length)draw()}
function addD(d,n){const p=x=>String(x).padStart(2,'0'),t=new Date(d+'T00:00:00');t.setDate(t.getDate()+n);return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate())}
function today(){const p=n=>String(n).padStart(2,'0'),d=new Date();return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function wd(d){return d.slice(5)+' ('+WK[new Date(d+'T00:00:00').getDay()]+')'}
/* 약속일 오늘, 출고 전: 미배정 na · 일정 미확정 ns · 확정 후 미출고 ng */
function agg(rows){const a={n:0,x:0,s:0,a:0,g:0,e:0};for(const r of rows){a.n++;if(r.x){a.x++;continue}if(r.s)a.s++;if(r.a)a.a++;if(r.g)a.g++;if(r.e)a.e++}a.live=a.n-a.x;return a}
function group(rows,k){const m=new Map();for(const r of rows){const v=typeof k==='function'?k(r):r[k];if(!m.has(v))m.set(v,[]);m.get(v).push(r)}return m}
const cv=(m,x)=>x?'<span class="cv"><span>'+m+'</span><span>'+x+'</span></span>':m;
const nv=(m,x)=>x?'<span class="nv"><span>'+m+'</span><span>'+x+'</span></span>':m;
function rate(a,b){const p=pct(a,b);return '<span class="rate"><i><u style="width:'+p+'%"></u></i>'+p+'%</span>'}
function draw(){if(S.dead)return;
 for(const r of S.rows)if(r.c!=='센터 미지정')S.cens.add(r.c);if(S.center)S.cens.add(S.center);const cens=[...S.cens].sort((a,b)=>a.localeCompare(b,'ko'));if(S.op!=='tc')try{localStorage.setItem(LK('rcDashCens'),JSON.stringify(cens))}catch(e){}
 $('#cen').innerHTML='<option value="">전체</option>'+cens.map(c=>'<option'+(c===S.center?' selected':'')+'>'+esc(c)+'</option>').join('');
 const inP=r=>{const d=pk(r);return (!S.from||(d&&d>=S.from))&&(!S.to||(d&&d<=S.to))};
 const RBX=r=>!!(r.rb&&r.e&&!r.x),OUTX=r=>RBX(r)||(r.rtc&&!r.x),R000=S.rows.filter(r=>(!S.center||r.c===S.center)&&inP(r)),TB=R000.filter(r=>!OUTX(r));
 {const P=new Set(),C=new Set(),M=new Set();for(const r of TB){P.add(tpP(r));C.add(tcN(r));M.add(r.m)}S.prod=S.prod.filter(k=>P.has(k));S.tsc=S.tsc.filter(k=>C.has(k));S.tmt=S.tmt.filter(k=>M.has(k))}
 const R00=R000.filter(tkF),RB0=R00.filter(RBX),RT0=R00.filter(r=>r.rtc&&!r.x&&!RBX(r)),R=TB.filter(r=>tkF(r)&&tpF(r)),T=agg(R);
 const tire=x=>/타이어|TIRE/i.test(x),U=(S.prod.length?S.prod.every(tire):R.length>0&&R.every(r=>tire(r.p)))?'본':'건';
 const orders=new Set(R.map(r=>r.on)).size;
 const td=today(),flt=r=>(!S.center||r.c===S.center)&&tkF(r)&&tpF(r)&&!OUTX(r);
 const flA=r=>(!S.center||r.c===S.center)&&tpF(r)&&!OUTX(r),WA=S.rows.filter(r=>flA(r)&&(inP(r)||(S.from&&pk(r)&&pk(r)<S.from&&!r.x&&!r.e))),RA=S.rows.filter(r=>flA(r)&&inP(r));
 const OLD=S.from?S.rows.filter(r=>flt(r)&&pk(r)&&pk(r)<S.from&&!r.x&&!r.e):[],W=R.concat(OLD);
 const stg=r=>r.g?'g':!r.a?'na':!r.s?'ns':'sc';
 /* 상단 버튼의 건수 = 다른 줄에서 고른 것까지 적용했을 때 그 버튼을 누르면 남는 건수. 단위는 [운송장 | 주문] */
 const tn=L=>tpO()?new Set(L.map(r=>r.on?'o:'+r.on:'w:'+r.id)).size:L.length,TL={p:TB.filter(r=>tkF(r)&&tmF(r)),c:TB.filter(r=>tkO(r)&&tpF(r)),m:TB.filter(r=>tkF(r)&&prF(tpP(r))),t:TB.filter(r=>tcF(r)&&tpF(r))};
 const DD={},seg=()=>'<span class="seg" title="택배 = 작업유형이 택배로 시작(택배배송·택배회수 등)">'+[['all','전체',TL.t],['ex','택배 제외',TL.t.filter(r=>!r.k)],['only','택배만',TL.t.filter(r=>r.k)]].map(([v,l,L])=>'<button data-tkm="'+v+'" class="'+(v==='all'?'all ':'')+(S.tkm===v?'on':'')+'">'+l+' '+f(tn(L))+'</button>').join('')+'</span>',
  tun='<span class="seg tun" title="상단 버튼의 건수를 세는 단위. 주문 기준 = 주문번호 하나를 한 건으로, 품목은 그 주문에서 가장 빠른 운송장번호의 품목 하나(엔진오일 1 + 필터 2 = 엔진오일 1건). 아래 항목의 단위는 항목마다 [운송장으로 보기 | 주문으로 보기]로 고릅니다">'+[['w','운송장 기준'],['o','주문 기준']].map(([v,l])=>'<button data-tpo="'+v+'" class="'+(S.tpo===v?'on':'')+'">'+l+'</button>').join('')+'</span>',
  tord=(O,g)=>[...g.keys()].sort((a,b)=>{const x=O.indexOf(a),y=O.indexOf(b);return (x<0?99:x)-(y<0?99:y)||g.get(b).length-g.get(a).length||KOC(a,b)}),
  trow=(lab,at,O,L,k,T,tip)=>{const g=group(L,k);const G=group(TB,k);return '<div class="fbar tpr"><span class="tpn" title="'+tip+'">'+lab+'</span><button '+at+'="" class="all '+(T.length?'':'on')+'">전체 '+f(tn(L))+'</button>'+/* 다른 줄 때문에 0건이 된 버튼도 자리를 지킴 */tord(O,G).map(x=>'<button '+at+'="'+esc(x)+'" class="'+(T.includes(x)?'on':'')+'">'+esc(x)+' '+f(tn(g.get(x)||[]))+'</button>').join('')};
 const N=(key,label,rows,o)=>{const c=o&&o.c!=null?o.c:rows.length;if(!c)return o&&o.t?'0':'<span class="z">·</span>';const od=!!(rows.length&&rows[0].L);DD[key]={l:(S.tk&&rows.every(r=>r.k)?'[택배] ':'')+label+(o&&o.sl&&!o.lk?' · '+o.sl:''),rows:od?rows.flatMap(r=>r.L):rows,c:c,lk:!!(o&&o.lk)};
  return '<button class="num'+(o&&o.cls?' '+o.cls:'')+'" data-dd="'+esc(key)+'"'+(od||(o&&o.od)?' data-od="1"':'')+' title="눌러서 내역 보기">'+f(c)+'</button>'};
 const lv=r=>!r.x,F=(rows,fn)=>rows.filter(fn);
 let h=S.err?'<div class="msg">'+esc(S.err)+'</div>':'';
 if(S.selOk===false)h+='<p class="note">판매처 목록을 불러오지 못해 지금은 레드캡과 전체 거래처만 선택할 수 있습니다.</p>';
 /* v101 대표(2026-12-25): 조건 고르는 줄은 묶어서 줄 수를 줄임(자료가 더 많이 보이게) — 묶음들이 자리 있는 만큼 한 줄에 들어감. 조회 기간 글은 아래 '입고된 주문 진도' 줄 왼쪽으로 */
 const PER='<span class="per">'+esc(sname())+' · '+(S.from||S.to?PBL()+' '+esc(S.from||'처음')+' ~ '+esc(S.to||'현재'):'전체 기간 · '+f(S.rows.length)+'건')+(!S.seller&&S.min&&S.min<10?' · 전체 거래처는 10분 간격 갱신':'')+(S.pgInfo?' · '+S.pgInfo+(S.lc?' · '+esc(S.lc)+'만 받음':S.center&&S.cOk===false?' · 서버가 센터 조건을 받지 않아 전체 센터를 받아 화면에서 거름':'')+(S.from||S.to?'':' <button class="lnk" data-act="full" title="오래된 종결 건까지 전부 다시 받습니다">전체 다시 받기</button>'):'')+'</span>',MT=' 여러 개를 함께 고를 수 있습니다',
  cx=(k,t)=>'<button data-clr="'+k+'" title="이 조건 풀기">'+esc(t)+' ✕</button>',CX=(S.prod.length?cx('p',S.prod.join('·')):'')+(S.tsc.length?cx('tsc',S.tsc.join('·')):'')+(S.tkm!=='all'?cx('tkm',S.tkm==='ex'?'택배 제외':'택배만'):'')+(S.tmt.length?cx('tmt',S.tmt.length>2?S.tmt[0]+' 외 '+(S.tmt.length-1):S.tmt.join('·')):'');
 /* v101 대표: 새 작업유형은 알리고, 정하기 전까지 루티 주문유형 값대로 셈 */
 const NT=wtNew(TB);if(NT.length)h+='<div class="msg wtn"><b>배송·회수를 아직 정하지 않은 작업유형: '+NT.map(x=>esc(x.m)+' '+f(x.n)+'건('+(x.t==='col'?'회수로':'배송으로')+' 세는 중)').join(', ')+'</b> <button data-act="wt">정하기</button></div>';
 h+='<div class="tps">'+trow('품목','data-p',['타이어','엔진오일','배터리','기타'],TL.p,tpP,S.prod,MT.trim())+'</div>'+trow('배송·회수','data-tsc',TSC,TL.c,tcN,S.tsc,DCT)+'</div><div class="fbar tpr">'+seg()+'</div><div class="fbar tpr">'+tun+'</div>'+
  trow('작업유형','data-tmt',AS_TO,TL.m,r=>r.m,S.tmt,MT.trim()+'. 기사배정 목록에는 적용되지 않습니다(그 항목 안의 작업유형 버튼을 씁니다)')+(S.tmt.length?'':'<span class="mhint">여러 개 선택 가능</span>')+'</div>'+'</div>';
 const isD=r=>r.t==='out';
 const sv=k=>{const v=(S.sf||{})[k];return v==='a'||v==='d'||v==='c'?v:''},sfx=k=>{const v=sv(k);return v==='a'?(()=>true):v==='d'?(r=>r.t==='out'):v==='c'?(r=>r.t==='col'):tkF},/* v104 대표(2026-12-28): 오늘 할 일·지금 문제·기사배정 목록에도 [모두|배송|회수]. 기사배정 목록은 상단과 무관하므로 '상단 따름'이 없고 안 고르면 모두 */sfb=k=>{const own=k==='asg',v=sv(k)||(own?'a':''),TKL={all:'전체',ex:'택배 제외',only:'택배만'};return (own&&v==='a'?'':'<span class="sft">'+(v?'이 항목만 · '+(v==='a'?'전체':v==='d'?'배송':'회수'):'상단 따름 · '+TKL[S.tkm||'all']+(S.tsc.length?' · '+esc(S.tsc.join('·')):''))+'</span>')+'<span class="sfb'+(v||(S.tkm==='all'&&!S.tsc.length)?'':' off')+'" title="'+(own?'이 항목에만 적용. 배송·회수를 고르면 그쪽 작업유형만 보여 줌. ':'항목 버튼은 상단의 택배·주문유형 대신 이 항목에만 적용(모두 = 택배 포함 전체). 안 고르면 회색 = 상단을 따름. 상단의 품목·작업유형은 늘 적용. ')+DCT+'">'+[['a','모두','all'],['d','배송','sd'],['c','회수','sc']].map(([x,l,c])=>'<button data-sf="'+k+'" data-sv="'+x+'" class="'+c+(v===x||(!v&&x==='a'&&(S.tkm||'all')==='all'&&!S.tsc.length)?' on':'')+'">'+l+'</button>').join('')+'</span>'};
 /* v97 대표 요청(2026-12-24): 각 항목에 [운송장으로 보기|주문으로 보기](항목마다 따로). 주문으로 보기 = 주문번호 하나(배송·회수 따로)를 한 건으로: 안 끝난 운송장이 모두 그 단계에 이르러야 그 단계, 하나라도 미배정이면 미배정(오늘·전일 현황의 주문 기준과 같은 규칙), 모두 종결이어야 종결, 살아 있는 운송장이 있으면 취소로 안 셈. 약속일·센터·기사·상태는 가장 덜 진행된 운송장(같으면 약속일·운송장번호 빠른 것), 품목은 v96 규칙. r.L = 그 주문의 운송장들 → N 이 목록을 열 때 펼침 */
 const om=k=>{const v=(S.so||{})[k];return v==='o'||v==='w'?v:k==='td'?'':'w'},
  ordL=rows=>{const M=opIdx(),lv=r=>r.e?4:r.g?3:!r.a?0:!r.s?1:2;return [...group(rows,r=>(r.on?'o:'+r.on:'w:'+r.id)+(r.t==='col'?'|c':'|d')).values()].map(A=>{const V=A.filter(r=>!r.x),L=V.length?V:A,Q=L.filter(r=>!r.e),P=Q.length?Q:L,b=P.reduce((x,y)=>(lv(y)-lv(x)||KOC(y.ap||'9',x.ap||'9')||KOC(y.wb||'~',x.wb||'~'))<0?y:x),q=M.get(b.on);
   return Object.assign({},b,{L:L,p:(!S.prod.length||tpO())&&q?q.p:b.p,a:P.every(r=>r.a),s:P.every(r=>r.s),g:P.every(r=>r.g),e:!Q.length})})},
  oby=(k,rows)=>om(k)==='o'?ordL(rows):rows,
  /* 오늘 할 일·지금 문제·기사배정 목록·연계주문: 그 목록에 든 운송장의 주문번호 수(해당 운송장이 하나라도 있으면 한 건) */uq=L=>new Set(L.map(r=>r.on?'o:'+r.on:'w:'+r.id)).size,un=(k,L)=>om(k)==='o'?uq(L):L.length,ou=(k,L,o)=>{const v=sv(k),x={...o,sl:v==='d'?'배송':v==='c'?'회수':''};return om(k)==='o'?{...x,c:uq(L),od:1}:x},uu=k=>om(k)==='o'?'건':'\u0001',
  sob=k=>'<span class="sob" title="이 항목만 바뀝니다. 주문으로 보기 = 주문번호 하나를 한 건으로 셈(운송장이 모두 끝나야 종결, 하나라도 미배정이면 미배정)'+(k==='td'?'. 안 고르면 두 기준을 함께 보여 주고, 고른 단추를 다시 누르면 함께 보기로 돌아갑니다':'')+'">'+[['w','운송장으로 보기'],['o','주문으로 보기']].map(([v,l])=>'<button data-so="'+k+'" data-sov="'+v+'" class="'+(om(k)===v?'on':'')+'">'+l+'</button>').join('')+'</span>',
  /* v97 대표: 항목 제목 줄 오른쪽 순서 통일 — 보기 · 날짜(센터) 선택 · 모두/배송/회수(맨 오른쪽) · 숨기기 */hct=(k,mid,end)=>'<span class="hct">'+sob(k)+(mid||'')+'<span class="hcs">'+sfb(k)+'</span>'+(end||'')+'</span>';
 /* v100 대표(점검 2번): 상단을 주문 기준으로 바꾸면 요약 카드도 주문으로 셈 — ordL 규칙(안 끝난 운송장이 모두 그 단계여야 그 단계) */
 const kO=tpO(),KU=kO?'건':'\u0001',RK=kO?ordL(R).map(o=>Object.assign(o,{stk:o.L.every(x=>x.stk)})):R,TK=agg(RK),kn=(k,l,L,o)=>N(k,l,L,kO?{...o,c:uq(L),od:1}:o);
 const rem=F(RK,r=>!r.x&&!r.e),crL=F(rem,r=>/^CANCEL/.test(r.o||'')||/^CANCEL/.test(r.w||'')),unasL=F(rem,r=>!r.g&&!r.a),doneL=F(RK,r=>!r.x&&r.e),outL=F(RK,r=>!r.x&&r.t!=='col'),colL=F(RK,r=>!r.x&&r.t==='col');
 const kpi=(l,key,rows,d,big,sp)=>'<div class="kpi'+(big?' big':'')+'"><div class="l">'+l+'</div><div class="v">'+N('kpi:'+key,l,rows,{t:1})+'<small>'+KU+'</small></div>'+(sp&&!S.tk?'<div class="sp" title="'+DCT+'">배송 '+N('kpi:'+key+':o',l+' · 배송',rows.filter(r=>!r.x&&isD(r)),{t:1})+' · 회수 '+N('kpi:'+key+':c',l+' · 회수',rows.filter(r=>!r.x&&!isD(r)),{t:1})+'</div>':'')+'<div class="d">'+d+'</div></div>';
 const ag=L=>{const a=agg(L);return '종결 '+f(a.e)+' · '+pct(a.e,a.live)+'%'};
 const lkA=addD(td,-LKD[0]),lkB=addD(td,LKD[1]),nrc=x=>String(x).replace(/[\s-]/g,'').toUpperCase(),LKA=[],LKG=[],lkS=k=>!S.tk||!!sv(k);S.LK={};
 if(lkS('todo')||lkS('prob')){const src=(S.lkRows||S.rows).filter(r=>(!S.center||r.c===S.center)&&!r.k&&!r.x&&r.ap&&r.ap>=lkA&&r.ap<=lkB&&r.rc&&!r.rb&&(r.m==='교체출고'||r.m==='교체회수'));
  for(const L of group(src,r=>r.v+'|'+nrc(r.rc)+'|'+r.ap).values()){const O=L.filter(r=>r.m==='교체출고'&&r.w!=='RETURNING'&&r.w!=='RETURN_COMPLETED'),C=L.filter(r=>r.m==='교체회수');if(!O.length||!C.length)continue;
   const wk=x=>x.wb?String(x.wb).padStart(24,'0'):'~',wbs=(a,b)=>wk(a)<wk(b)?-1:wk(a)>wk(b)?1:0;O.sort(wbs);C.sort(wbs);
   for(const [me,ot] of [[O,C],[C,O]]){const okG=x=>x.g||x.e,okA=x=>x.a||x.g||x.e,used=new Set();me.forEach((r,i)=>{const m=ot[i];if(!(r.g||r.e)&&m&&(r.a?okG:okA)(m))used.add(m)});
    me.forEach((r,i)=>{if(r.g||r.e)return;const m=ot[i],pick=ok=>(m&&ok(m))?m:(ot.find(x=>ok(x)&&!used.has(x))||ot.find(ok));
     if(!r.a){const q=pick(okA);if(q){used.add(q);S.LK[r.id]={k:'배정 누락',p:q,since:String(q.g||q.e?(q.od||q.ad||r.ap):(q.ad||r.ap)).slice(0,10)};LKA.push(r)}}
     else{const q=pick(okG);if(q){used.add(q);S.LK[r.id]={k:'출고 누락',p:q,since:String(q.od||r.ap).slice(0,10)};LKG.push(r)}}})}}}
 /* v107 대표(2026-12-28 카드): 재약속으로 짝의 약속일이 서로 달라진 건도 누락에 표시. 같은 약속일 짝이 없는 쪽끼리만, 판매처·차량번호가 같은 가장 가까운 약속일과 1:1로 묶음(이미 끝난 회수도 먼저 제 짝을 가져감) */
 const LKM=[];if(lkS('todo')||lkS('prob')){const dn=r=>r.g||r.e,U=lkPool(),gapD=(a,b)=>Math.abs(new Date(a)-new Date(b));
  for(const L of group(U,r=>r.v+'|'+nrc(r.rc)).values()){const D=group(L,r=>r.ap),od=[],cd=[];for(const [d,g] of D){const o=g.some(r=>r.m==='교체출고'),c=g.some(r=>r.m==='교체회수');if(o&&!c)od.push(d);else if(c&&!o)cd.push(d)}
   if(!od.length||!cd.length)continue;const P=[];for(const c of cd)for(const o of od)P.push([gapD(c,o),c,o]);P.sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1));const uc=new Set(),uo=new Set();
   for(const [,c,o] of P){if(uc.has(c)||uo.has(o))continue;uc.add(c);uo.add(o);const wb=(a,b)=>String(a.wb||'~').padStart(24,'0')<String(b.wb||'~').padStart(24,'0')?-1:1,C=D.get(c).slice().sort(wb),O=D.get(o).slice().sort(wb),me=C.some(r=>!dn(r))?C:O,ot=me===C?O:C;
    me.forEach((r,i)=>{if(dn(r)||r.ap>asMax()||(S.center&&r.c!==S.center))return;const q=ot[i]||ot[0];S.LK[r.id]={k:'약속일 다름',p:q,pd:q.ap,since:String(dn(q)?q.od||q.ap:q.ap).slice(0,10)};LKM.push(r)})}}}
 const lkAll=LKA.concat(LKG,LKM);
 const LKI=S.prod.length||S.tsc.length||S.tmt.length?'상단 품목·유형과 무관':'';/* 점검 3번: 연계주문은 상단 품목·유형을 따르지 않음 — 상단에서 골랐을 때만 알림 */
 const lkSf=k=>/[dc]/.test(sv(k))?'배송·회수 버튼과 무관(짝으로 봄)':'',lkRow=!lkS('prob')?'':'<div class="pr lkk '+(lkAll.length?'crit':'none')+'" title="약속일 '+lkA.slice(5)+' ~ '+lkB.slice(5)+' · 판매처·수취인(차량번호)·약속일이 같은 교체출고·교체회수 중 한쪽만 기사배정 또는 출고된 건 · 약속일 다름 = 재약속 등으로 짝의 약속일이 서로 달라진 건(약속일 범위와 무관, 3개월 뒤까지) · 연기로 반납중·반납완료된 기존 교체출고는 빼고 새 교체출고와 기존 교체회수를 묶음 · 기사명 반출/폐기(거래처 반송) 건은 세트가 아닐 수 있어 판정에서 뺌'+(S.lkRows?'':' · 서버에서 따로 받지 못해 지금 불러온 데이터 안에서만 찾음')+'"><span>연계주문 누락<small>'+(LKI?LKI+'<br>':'')+(lkSf('prob')?lkSf('prob')+'<br>':'')+'배정 누락 '+N('lk:a','연계주문 누락 · 배정 누락',LKA,ou('prob',LKA,{t:1,lk:1}))+' · 출고 누락 '+N('lk:g','연계주문 누락 · 출고 누락',LKG,ou('prob',LKG,{t:1,lk:1}))+' · 약속일 다름 '+N('lk:m','연계주문 누락 · 약속일 다름',LKM,ou('prob',LKM,{t:1,lk:1}))+'</small></span><b>'+(lkAll.length?N('kpi:lk','연계주문 누락',lkAll,ou('prob',lkAll,{lk:1}))+'<small>'+uu('prob')+'</small>':'없음')+'</b></div>';
 const RB=RB0.filter(tpF),RBO=F(RB,r=>r.t==='out'),RBC=F(RB,r=>r.t!=='out');
 const rbCard='<div class="kpi rbk" title="기사명이 &#39;반출/폐기&#39;로 시작하는 배송(출고) 작업유형의 작업완료 건 = 거래처로 반송시킨 제품(실제 교체작업 완료가 아님). 종결·전체 운송장 등 다른 수치에서는 모두 뺌 · '+(S.from||S.to?PBL()+' '+esc(S.from||'처음')+' ~ '+esc(S.to||'현재'):'전체 기간')+'"><div class="l">거래처 반송</div><div class="v">'+kn('kpi:rb','거래처 반송',RBO,{t:1})+'<small>'+KU+'</small></div><div class="d">기사명 반출/폐기 · 작업완료'+(RBC.length?' · 그 밖 작업유형 '+kn('rb:c','거래처 반송 · 배송 외 작업유형',RBC,{t:1}):'')+'</div></div>';
 /* v101: 고른 조건 · 조회 기간 · [입고된 주문 진도]를 한 줄로, 요약 칸 바로 위 */if(S.ibV==null)try{S.ibV=localStorage.getItem(LK('rcDashIbV'))==='1'}catch(e){S.ibV=false}
  h+='<div class="ibt">'+(CX?'<div class="fbar tcx"><span class="tpn">고른 조건</span>'+CX+'<button data-clr="*" class="clr">모두 풀기</button></div>':'')+PER+'<button class="ibb" data-act="soall" title="아래 모든 항목의 [운송장으로 보기 | 주문으로 보기]를 상단과 같은 기준으로 한 번에 맞춥니다. 뒤에 항목마다 따로 바꿀 수 있습니다">'+SOL()+'</button>'+'<button class="ibb'+(S.ibV?' on':'')+'" data-act="ib" title="거점에 제품이 입고된 배송 주문만 따로 진도를 봅니다(회수 제외)">입고된 주문 진도 '+(S.ibV?'▴ 접기':'▾ 보기')+'</button></div>';
 h+='<div class="kpis">'+kpi('남은 물량','rem',rem,'취소·종결 제외'+(crL.length?' · 취소요청 '+kn('kpi:rem:x','남은 물량 · 취소요청',crL,{t:1})+' 포함':''),1,1)+kpi('기사 미배정','una',unasL,'남은 물량의 '+pct(unasL.length,rem.length)+'%',1,1)+kpi('종결','done',doneL,'진도율 '+pct(TK.e,TK.live)+'%',0,1)+kpi(kO?'전체 주문':'전체 운송장','all',RK,(kO?'운송장 '+f(R.length):'주문 '+f(orders))+'건 · 취소 '+f(TK.x)+(RT0.filter(tpF).length?' · 반납완료 '+kn('kpi:rt','반납완료 (집계 제외)',RT0.filter(tpF),{t:1})+' 제외':''),0,1)+kpi('배송','out',outL,ag(outL))+kpi('회수','col',colL,ag(colL))+rbCard+'</div>';
 {
  const B=F(RK,r=>!r.x&&r.t==='out'),BP=F(B,r=>r.pk),BR=F(B,r=>!r.pk&&r.w==='RETURNING'),BB=F(B,r=>!r.pk&&r.w!=='RETURNING'),IN=F(BB,r=>r.stk),NO=F(BB,r=>!r.stk),INe=F(IN,r=>r.e),INr=F(IN,r=>!r.e),oa=r=>r.g||r.w==='REDISPATCH_WAITING'||r.il==='기사',INh=F(INr,r=>!oa(r)),INo=F(INr,oa),INu=F(INh,r=>!r.a),INw=F(INh,r=>r.a);
  if(S.ibV)h+='<div class="kpis ibk" title="대상 = 배송 작업유형(회수·취소·반납완료·거래처 반송 제외) 중 거점에 제품이 입고된 운송장. 입고됨 = 이미 출고·완료됐거나, 운송장 상태가 입고완료·기사출고대기 이후거나, 재고위치가 FDC(거점). 픽업설치는 거점을 거치지 않아 뺌(대표 결정). 반납중(연기로 되돌아오는 기존 출고)도 뺌. 재배차대기(기사 보유)는 출고 후로 봄">'+
   kpi('입고된 배송','ib',IN,'배송 '+f(BB.length)+(kO?'건':'본')+' 중 '+pct(IN.length,BB.length)+'%',1)+
   kpi('종결','ib:e',INe,'진도율 '+pct(INe.length,IN.length)+'%',1)+
   kpi('남은 물량','ib:r',INr,'거점 보관 '+N('ib:h','입고 · 출고 전',INh,{t:1})+' · 출고 후 '+N('ib:o','입고 · 출고 후 미완료',INo,{t:1}))+
   kpi('기사 미배정','ib:u',INu,'거점 보관 중 '+pct(INu.length,INh.length)+'%')+
   kpi('배정 · 출고 전','ib:w',INw,'기사 배정됨, 아직 출고 안 함')+
   kpi('미입고 배송','ib:n',NO,'진도 대상 아님'+(BP.length?' · 픽업설치 '+N('ib:p','픽업설치 (입고 진도 제외)',BP,{t:1})+' 별도':'')+(BR.length?' · 반납중 '+N('ib:rt','반납중 (연기로 되돌아오는 출고, 입고 진도 제외)',BR,{t:1})+' 제외':''))+'</div>'}
 if(VW){const am=S.last?Math.floor((Date.now()-S.last)/60e3):0;h=(S.err?'<div class="msg">'+esc(S.err)+'</div>':'')+(am>=75?'<div class="msg">자료가 '+(am<120?am+'분':Math.floor(am/60)+'시간')+'째 새로 올라오지 않았습니다. 수집 PC의 크롬과 확장을 확인해 주세요.</div>':'')+asHTML(N,DD,{o:om('asg')==='o',uq:uq,bt:hct('asg'),sd:sv('asg'),ou:(L,o)=>ou('asg',L,o)});S.DD=DD;$('#app').innerHTML=h.replace(/\u0001/g,U);drawPane();tick();return}
 h+='\u0002BAND\u0002';h+=asHTML(N,DD,{o:om('asg')==='o',uq:uq,bt:hct('asg'),sd:sv('asg'),ou:(L,o)=>ou('asg',L,o)});
 {const src=(S.tdRows||S.rows).filter(flA).filter(sfx('td')),exact=!!S.tdRows||!(S.from||S.to),yd=addD(td,-1),KS=['n','na','a','s','g','ng','e','u','x'],KL={n:'약속 건수',na:'미배정 전체',a:'배정',s:'일정 확정',g:'출고',ng:'미출고',e:'완료',u:'미완료',x:'취소'},hot=new Date().getHours()>=10;
  const mkb=()=>{const o={};for(const k of KS)o[k]={c:0,r:[]};return o},ad=(b,L,n)=>{b.c+=n;for(const r of L)b.r.push(r)};
  const st=rows=>{const o=mkb();for(const r of rows){const one=[r];if(r.x){ad(o.x,one,1);continue}ad(o.n,one,1);if(r.a||r.g||r.e)ad(o.a,one,1);else ad(o.na,one,1);if(r.s||r.g||r.e)ad(o.s,one,1);if(r.g||r.e)ad(o.g,one,1);else ad(o.ng,one,1);if(r.e)ad(o.e,one,1);else ad(o.u,one,1)}return o};
  const so=rows=>{const o=mkb();for(const L of group(rows,r=>r.on||r.id).values()){const v=L.filter(lv);if(!v.length){ad(o.x,L,1);continue}ad(o.n,v,1);if(v.every(r=>r.a||r.g||r.e))ad(o.a,v,1);else ad(o.na,v,1);if(v.every(r=>r.s||r.g||r.e))ad(o.s,v,1);if(v.every(r=>r.g||r.e))ad(o.g,v,1);else ad(o.ng,v,1);if(v.every(r=>r.e))ad(o.e,v,1);else ad(o.u,v,1)}return o};
  const tr=(lab,o,past,first,day,key,name)=>{const cl=k=>N('td:'+key+':'+k,name+' · '+lab+' · '+KL[k],o[k].r,{c:o[k].c,od:om('td')==='o',cls:(past&&(k==='na'||k==='u'))||(k==='ng'&&(past||hot))?'up':''});
   return '<tr class="'+(day===td?'now':'')+(/o$/.test(key)?' ord':'')+'">'+(first?'<td rowspan="'+(om('td')?2:4)+'">'+first+'</td>':'')+'<td class="k">'+lab+'</td><td><b>'+N('td:'+key+':n',name+' · '+lab+' · 약속 건수',o.n.r,{c:o.n.c,t:1,od:om('td')==='o'})+'</b></td><td>'+cl('na')+'</td><td>'+cl('a')+'</td><td>'+cl('s')+'</td><td>'+cl('g')+'</td><td'+(o.ng.c?' class="ngc'+(past||hot?'':' cold')+'"':'')+'>'+nv(cl('ng'),o.ng.c?'⚠':'')+'</td><td>'+cl('e')+'</td><td>'+cl('u')+'</td><td>'+cl('x')+'</td><td>'+rate(o.e.c,o.n.c)+'</td></tr>'};
  const blk=(d,name,past)=>{const L=src.filter(r=>r.ap===d),O=L.filter(r=>r.t!=='col'),C=L.filter(r=>r.t==='col'),nm=name+' '+d.slice(5);const mo=om('td'),hd=name+'<span class="sub">'+wd(d)+'</span>';return (mo==='o'?'':tr('배송 : 운송장 기준',st(O),past,hd,d,d+':ow',nm))+(mo==='w'?'':tr('배송 : 주문 기준',so(O),past,mo==='o'?hd:'',d,d+':oo',nm))+(mo==='o'?'':tr('회수 : 운송장 기준',st(C),past,'',d,d+':cw',nm))+(mo==='w'?'':tr('회수 : 주문 기준',so(C),past,'',d,d+':co',nm))};
  h+='<section class="tdy"><h2>오늘·전일 현황 <small>약속일 기준 · 조회 기간과 무관'+(exact?'':' — 서버에서 따로 받지 못해 지금 불러온 데이터 안에서만 집계')+'</small>'+hct('td')+'</h2><div class="tw"><table><thead><tr><th>약속일</th><th style="text-align:left">기준 <span style="font-weight:400;color:var(--mute)">(음영 = 주문 기준)</span></th><th>약속 건수</th><th title="기사가 없는 건 모두(배정 조건과 무관). 지금 배정할 수 있는 건만 센 것은 배정 대기">미배정 전체</th><th>배정</th><th>일정 확정</th><th>출고</th><th class="hk" title="취소·완료 제외, 아직 기사 출고 전. 오늘은 10시부터 빨강">⚠ 미출고</th><th>완료</th><th>미완료</th><th>취소</th><th>완료율</th></tr></thead><tbody>'+blk(td,'오늘',0)+blk(yd,'전일',1)+'</tbody></table></div><p class="note">배정·일정 확정·출고·완료는 누적입니다(완료 건은 앞 단계에도 포함). 배송과 회수는 따로 셉니다(배송 = 픽업설치·교체출고 등 지정 목록, 그 밖은 회수). 주문 기준은 주문번호 하나에 딸린 같은 쪽 운송장이 모두 그 단계에 이르렀을 때 센 것이고, 하나라도 미배정이면 미배정입니다. 취소는 약속 건수에서 제외합니다.</p></section>'}
 const CK2=['late',td,addD(td,1),addD(td,2),addD(td,3),'wk','fut','none'],wkHi=addD(td,10);
 const ck=r=>!r.ap?'none':r.ap<td?'late':r.ap<=CK2[4]?r.ap:r.ap<=wkHi?'wk':'fut';
 const cn=k=>k==='late'?'지연':k===td?'오늘':k==='wk'?'D+4~10':k==='fut'?'D+11 이후':k==='none'?'약속일 없음':k==='sum'?'합계':'D+'+(CK2.indexOf(k)-1)+' ('+k.slice(5)+')';
 const BM=new Map(),TOT={};
 const okA=r=>!!(r.L?r.L.every(y=>y.e||y.g||asRule(y)):asRule(r)),bput=(o,k,r)=>{const c=o[k]=o[k]||{n:[],na:[]};c.n.push(r);if(!r.e&&!r.g&&!r.a)c.na.push(r)};
 const PWA=(fP=>oby('plan',WA.filter(r=>!r.x&&fP(r))))(sfx('plan'));{for(const r of PWA){const k=ck(r);if((k==='late'||k==='none')&&r.e)continue;if(!BM.has(r.c))BM.set(r.c,{});bput(BM.get(r.c),k,r);bput(BM.get(r.c),'sum',r);bput(TOT,k,r);bput(TOT,'sum',r)}}
 const cols=CK2.filter(k=>k!=='none'||TOT.none);
 const hd=k=>k==='late'?'<th class="late">⚠ 지연<span class="sub">어제까지</span></th>':k===td?'<th class="today">오늘<span class="sub">'+wd(k)+'</span></th>':k==='wk'?'<th>D+4~10<span class="sub">'+addD(td,4).slice(5)+' ~ '+wkHi.slice(5)+'</span></th>':k==='fut'?'<th>D+11 이후<span class="sub">'+addD(td,11).slice(5)+' ~</span></th>':k==='none'?'<th>약속일 없음</th>':'<th>D+'+(CK2.indexOf(k)-1)+'<span class="sub">'+wd(k)+'</span></th>';
 const HOT=new Date().getHours()>=10,cell=(c,k,cen,sum)=>{if(!c||!c.n.length)return '<td'+(sum?' class="sum"':'')+'><span class="z">·</span></td>';/* v81 대표: 날짜 칸은 배정 계획만 — 미배정/전체 한 줄(미출고 줄 뺌), 빨강·노랑도 미배정 기준 */const cls=c.na.length?(k==='late'||(k===td&&HOT)?'crit':'warn'):'ok',lab='배정 계획판 · '+(cen||'전체 센터')+' · '+cn(k),key='bd:'+cen+':'+k;
  return '<td class="'+cls+(sum?' sum':'')+'"><span class="bdn"><b>'+(c.na.length?N(key+':na',lab+' · 기사 미배정',c.na):'0')+'</b><small>/ '+N(key+':n',lab+' · 전체',c.n)+'</small></span><u><i style="width:'+pct(c.n.length-c.na.length,c.n.length)+'%"></i></u></td>'};
 /* v76 대표 요청: 합계 칸을 3열로 — 기한초과 미출고(약속일 어제까지·출고 전, 빨강) · 미출고(약속일 오늘 이후·없음, 출고 전, 노랑) — 대표: 오늘 건은 기한초과 아님 · 전체 합계 */
 const s3=(c,cen)=>{const z=k=>'<td class="'+k+'"><span class="z">·</span></td>';if(!c||!c.n.length)return z('sum s3a')+z('s3b')+z('s3g')+z('s3c');const lab='배정 계획판 · '+(cen||'전체 센터')+' · 합계',key='bd:'+cen+':s3',ov=c.n.filter(r=>!r.x&&!r.g&&!r.e&&r.ap&&r.ap<td),un=c.n.filter(r=>!r.x&&!r.g&&!r.e&&!(r.ap&&r.ap<td)),rd=c.na.filter(okA);/* v78 대표: 출고가능 = 기사배정 목록 조건(asRule) 충족 미배정, 계획판에 보이는 전체 약속일 */
  return (ov.length?'<td class="sum s3a crit"><b>'+N(key+':ov',lab+' · 기한초과 미출고(약속일 어제까지·출고 전)',ov)+'</b></td>':z('sum s3a'))+(un.length?'<td class="s3b warn"><b>'+N(key+':un',lab+' · 미출고(약속일 오늘 이후·출고 전)',un)+'</b></td>':z('s3b'))+(rd.length?'<td class="s3g ok"><b>'+N(key+':rd',lab+' · 배정 대기(기사배정 목록 조건 충족·미배정)',rd)+'</b></td>':z('s3g'))+'<td class="s3c"><b>'+N(key+':n',lab+' · 전체',c.n)+'</b><u><i style="width:'+pct(c.n.length-c.na.length,c.n.length)+'%"></i></u></td>'};
 if(S.bc&&!BM.has(S.bc))S.bc='';
 const bcs=[...BM.keys()].sort((a,b)=>a.localeCompare(b,'ko')),brows=[...BM.entries()].filter(x=>!S.bc||x[0]===S.bc).sort((a,b)=>(b[1].sum.na.length-a[1].sum.na.length)||a[0].localeCompare(b[0],'ko'));
 const PM=new Map();for(const r of PWA){if(S.bc&&r.c!==S.bc)continue;const k=ck(r);if((k==='late'||k==='none')&&r.e)continue;if(!PM.has(r.p))PM.set(r.p,{});bput(PM.get(r.p),k,r);bput(PM.get(r.p),'sum',r)}
 const PO=['타이어','엔진오일','배터리','기타'],prows=[...PM.entries()].sort((a,b)=>{const x=PO.indexOf(a[0]),y=PO.indexOf(b[0]);return (x<0?9:x)-(y<0?9:y)||a[0].localeCompare(b[0],'ko')});
 {if(S.drcH==null)try{S.drcH=localStorage.getItem(LK('rcDashDrcHide'))==='1'}catch(e){S.drcH=false}const hid=!!S.drcH;const fG=sfx('drc'),GM=new Map(),GT={},gp=(o,k,r)=>{if(!o[k])o[k]={d:new Set(),r:[]};o[k].d.add(r.d);o[k].r.push(r)};
  for(const r of oby('drc',WA.filter(r=>!r.x&&fG(r)))){if(!r.a||!r.d)continue;let k=ck(r);if(k==='wk'||k==='fut')k='p4';if((k==='late'||k==='none')&&r.e)continue;if(!GM.has(r.c))GM.set(r.c,{});const o=GM.get(r.c);gp(o,k,r);gp(GT,k,r);if(k==='late'||k===td){gp(o,'sum',r);gp(GT,'sum',r)}}
  const drr=(rs,lt,fu)=>{const n=rs.length;if(!n)return '';const g=rs.filter(r=>r.g||r.e).length,e=rs.filter(r=>r.e).length,pg=Math.round(g*100/n),pe=Math.round(e*100/n),pm=100-pg,sg=(w,c)=>w>0?'<span class="'+c+'" style="width:'+w+'%"></span>':'';
   return '<span class="drb'+(fu?' fu':'')+'" title="배정 '+n+'건 · 출고 '+g+'건'+(lt?'':' · 완료 '+e+'건')+' · 미출고 '+(n-g)+'건"><span class="br">'+sg(pe,'e')+sg(pg-pe,'g')+sg(pm,'m')+'</span><span class="lb"><span class="g">출고 '+pg+'%</span>'+(lt?'':'<span class="e">완료 '+pe+'%</span>')+'<span class="m">미출고 '+pm+'%</span></span></span>'};
  const gc=(o,k,cen)=>{const c=o&&o[k];if(!c)return '<td'+(k==='sum'?' class="sum"':'')+'><span class="z">·</span></td>';const nm=[...c.d].sort((a,b)=>a.localeCompare(b,'ko'));return '<td class="'+(k==='sum'?'sum':'')+'" title="'+esc(nm.join(', '))+'"><span class="dcw"><b>'+N('dc:'+cen+':'+k,'배정 기사 · '+(cen||'전체 센터')+' · '+(k==='p4'?'D+4 이후':cn(k))+' · '+nm.length+'명',c.r,{c:nm.length})+'<small>명</small></b>'+drr(c.r,k==='late',k!=='late'&&k!==td&&k!=='sum'||k==='late'&&c.r.every(r=>r.g||r.e))+'</span></td>'};
  const dcols=cols.filter(k=>k!=='wk'&&k!=='fut');dcols.splice(dcols.indexOf(CK2[4])+1,0,'p4');
  const gr=[...GM.entries()].sort((a,b)=>a[0].localeCompare(b[0],'ko'));
  h+='<section class="drc"><h2>센터별 배정 기사 수 <small>약속일 기준 · 기사배정된 물량의 메인기사 인원(중복 없이) · 지연은 미종결만 · 막대 = 완료·출고·미출고 비율 · 합계는 오늘까지 · 숫자 누르면 물량, 올리면 기사 이름</small>'+(b=>hid?b:hct('drc','',b))('<button class="lnk" data-act="drc" style="margin-left:'+(hid?'auto':'8px')+'">'+(hid?'▸ 보이기':'▾ 숨기기')+'</button>')+'</h2>'+(hid?'':gr.length?'<div class="tw"><table class="bd dcb"><thead><tr><th>센터</th>'+dcols.map(k=>k==='p4'?'<th>D+4 이후<span class="sub">'+addD(td,4).slice(5)+' ~</span></th>':hd(k)).join('')+'<th class="sum">합계<span class="sub">오늘까지(지연+오늘)</span></th></tr></thead><tbody>'+gr.map(([c,o])=>'<tr><td>'+esc(c)+'</td>'+dcols.map(k=>gc(o,k,c)).join('')+gc(o,'sum',c)+'</tr>').join('')+(gr.length>1?'<tr class="tot"><td>합계</td>'+dcols.map(k=>gc(GT,k,'')).join('')+gc(GT,'sum','')+'</tr>':'')+'</tbody></table></div>':'<p class="note">배정된 기사가 없습니다.</p>')+'</section>'}
 h+='<div class="top"><div><h2>배정 계획판 <small>약속일 기준 · 날짜 칸 = 기사 미배정 / 그날 전체 · 막대 = 배정률</small>'+hct('plan','<select id="bc" title="배정 계획판에서 볼 센터"><option value="">전체 센터</option>'+bcs.map(c=>'<option'+(c===S.bc?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>')+'</h2>'+(brows.length?'<div class="tw"><table class="bd"><thead><tr><th>센터</th>'+cols.map(hd).join('')+'<th class="sum s3a">⚠ 기한초과 미출고<span class="sub">약속일 어제까지</span></th><th class="s3b">미출고<span class="sub">오늘 이후</span></th><th class="s3g" title="기사배정 목록과 같은 조건: 입고완료, 회수 접수확정(교체회수는 짝 교체출고 있을 때), 방문설치 직송확정, 설치 접수확정+택배 도착 · 약속일 오늘+3개월까지 — 미배정만">배정 대기<span class="sub">지금 배정 가능</span></th><th class="s3c">전체 합계</th></tr></thead><tbody>'+brows.map(([c,o])=>'<tr><td>'+esc(c)+'</td>'+cols.map(k=>cell(o[k],k,c)).join('')+s3(o.sum,c)+'</tr>').join('')+(brows.length>1?'<tr class="tot"><td>합계</td>'+cols.map(k=>cell(TOT[k],k,'')).join('')+s3(TOT.sum,'')+'</tr>':'')+prows.map(([p,o],i)=>{const nm='품목 '+p+(S.bc?' · '+S.bc:'');return '<tr class="prd'+(i?'':' first')+'"><td>'+cv(esc(p),'<span class="sub">품목별 합계'+(S.bc?' · '+esc(S.bc):'')+'</span>')+'</td>'+cols.map(k=>cell(o[k],k,nm)).join('')+s3(o.sum,nm)+'</tr>'}).join('')+'</tbody></table></div>':'<p class="note">표시할 물량이 없습니다.</p>')+'<p class="note">지연·약속일 없음 열은 미종결 물량만 셉니다. 취소는 제외합니다. 숫자를 누르면 맨 아래에 내역이 나옵니다.</p></div>';
 const cat=r=>{const o=[];if(r.x||r.e)return o;if(r.g){const d=r.od||r.ap;if(d&&d<td)o.push(r.t==='col'?'f':'d')}else if(r.ap&&r.ap<td)o.push(!r.a?'a':!r.s?'b':'c');else if(r.ap===td)o.push('h');if(r.rq&&r.rq<td&&r.ap!==r.rq&&!r.g&&r.ap!==td)o.push('e');return o};
 const IL={h:'오늘 약속 미출고',a:'경과 미배정',b:'경과 일정 미확정',c:'경과 미출고',d:'이전 출고 미완료(배송)',f:'이전 출고 미완료(회수)',e:'지정일 경과 미반영'};
 const catOf=rows=>{const o={h:[],a:[],b:[],c:[],d:[],f:[],e:[]};for(const r of rows)for(const k of cat(r))o[k].push(r);return o};
 /* v104: 받은 자료 전체(WA)로 한 번 나누고 항목마다 고른 쪽만 거름(안 고르면 tkF = 상단 따름 = 예전 W). ▲▼ 비교 값은 네 가지(모두·배송·회수·상단 따름)를 다 기억해, 버튼을 바꿔도 가짜 증감이 안 생김 */
 const CA=catOf(WA),pick=(C,fn)=>{const o={};for(const k in C)o[k]=C[k].filter(fn);return o},CW=pick(CA,sfx('todo')),CP=pick(CA,sfx('prob')),PW=sv('prob')?WA.filter(sfx('prob')):W,POLD=S.from?PW.filter(r=>pk(r)&&pk(r)<S.from&&!r.x&&!r.e):[];
 const c2=L=>[L.length,uq(L)],c4=(L,base)=>({a:c2(L),d:c2(L.filter(isD)),c:c2(L.filter(r=>!isD(r))),'':c2(L.filter(base||tkF))}),cur={};for(const k of ['h','a','b','c','d','f'])cur[k]=c4(CA[k]);if(S.fresh){S.pq=S.cq;S.fresh=false}S.cq=cur;
 const dl=(k,s)=>{const q=S.pq&&S.pq[k];if(!q||!cur[k])return '';const i=om(s)==='o'?1:0,v=sv(s),d=cur[k][v][i]-q[v][i];return d?' <small class="'+(d>0?'up':'dn')+'">'+(d>0?'▲':'▼')+f(Math.abs(d))+'</small>':''};
 {const fT=sfx('todo'),fB=sv('todo')?fT:tcF,TNA=WA.filter(r=>!r.x&&!r.e&&!r.g&&r.ap===td&&!r.a),TN=TNA.filter(fT),TA=WA.filter(r=>!r.x&&r.ap===td&&fT(r)),DF=CW.d.concat(CW.f);cur.lk=lkS('todo')?c4(lkAll,()=>true):null;if(cur.lk)cur.lk.d=cur.lk.c=cur.lk.a;cur.tn=c4(TNA);cur.df=c4(CA.d.concat(CA.f));const tn=L=>f(un('todo',L));
   /* v70 택배배송 문제(일요일·공휴일 빼고): 주문일 D+1 지나도 송장 없음 · 송장 있는데 주문일 D+2 지나도 배송조회 값 없음. 기한 당일은 '오늘 기한'으로만 셈 */
   /* v72 대표 규칙: 운송장상태가 택배사완료(또는 다른 종결 단계)면 배송 끝 — 배송조회 API 값보다 운송장상태가 우선(택배사완료를 파일 업로드로 처리하는 경우도 있음). 문제는 '끝나지 않았는데 정보가 없는 것'만 */
   const TKA=WA.filter(r=>!r.x&&r.m==='택배배송'&&!r.wt),TKB=TKA.filter(fB),odk=r=>r.ord||r.dt,isN=r=>!r.dwn,isR=r=>r.dwn&&!r.dts,TNN=TKB.filter(isN),TNR=TKB.filter(isR),lN=r=>bizAdd(odk(r),1)<td,lR=r=>bizAdd(odk(r),2)<td,
    TKN=TNN.filter(lN),TKNt=TNN.filter(r=>bizAdd(odk(r),1)===td),TKR=TNR.filter(lR),TKRt=TNR.filter(r=>bizAdd(odk(r),2)===td),
    showTK=(sv('todo')||S.tkm!=='ex')&&TKB.length>0,VSW=WA.filter(r=>!r.x&&r.m==='방문설치'),VSA=VSW.filter(fB),isU=r=>r.w==='INBOUND_COMPLETED'&&!r.a,VSU=VSA.filter(isU),VSH=VSU.filter(r=>r.ap&&r.ap<=td),showVS=(sv('todo')||S.tkm!=='only')&&VSA.length>0,tm1=addD(td,1);
   cur.tkn=c4(TKA.filter(r=>isN(r)&&lN(r)),tcF);cur.tkr=c4(TKA.filter(r=>isR(r)&&lR(r)),tcF);/* v103 대표(2026-12-28): 큰 숫자는 약속일 오늘인 건만, 지남(빨간 글자)·내일·모레 이후는 아래 작은 숫자로 — 숫자마다 눌러서 그 건만 봄. 오늘이 0건이어도 '없음'이 아니라 0건(v70 때 내일 건이 안 보인다고 하신 지적) */
   const VST=VSU.filter(r=>r.ap===td),vsn=(k,l,L)=>'<span class="vn'+(k==='late'?' vlt':'')+'">'+l+' '+N('vs:'+k,'방문설치 · 입고완료 미배정 · 약속일 '+l,L,ou('todo',L,{t:1}))+'</span>',vsd=()=>vsn('late','지남',VSU.filter(r=>r.ap&&r.ap<td))+' · '+vsn('d1','내일',VSU.filter(r=>r.ap===tm1))+' · '+vsn('d2','모레 이후',VSU.filter(r=>r.ap>tm1))+(VSU.some(r=>!r.ap)?' · '+vsn('none','없음',VSU.filter(r=>!r.ap)):'');
   cur.vsu=c4(VSW.filter(r=>isU(r)&&r.ap===td),tcF);
  const top=rows=>{const g=group(rows,'c');let b='',n=0;for(const [c,L] of g){const q=un('todo',L);if(q>n){n=q;b=c}}return !rows.length?'':g.size>1?'최다 '+esc(b)+' '+f(n):esc(b)};
  const cell=(k,l,rows,sub,key,o,hot)=>'<div class="tc'+(rows.length?(hot?' hot':''):' none')+'"><div class="l">'+l+'</div><div class="v">'+(rows.length?N(key,l,rows,ou('todo',rows,o))+'<small>'+(o&&o.u?o.u:uu('todo'))+'</small>'+dl(k,'todo'):'없음')+'</div><div class="d">'+sub+'</div></div>';
  h=h.replace('\u0002BAND\u0002','<div class="todo"><h2>오늘 할 일 <small>'+(S.pq?'▲▼ = 지난 새로고침 대비 증감':'다음 새로고침부터 ▲▼ 증감을 표시합니다')+' · 숫자를 누르면 맨 아래에 내역</small>'+hct('todo')+'</h2><div class="tcs">'+
   (showTK?cell('tkn','택배 · 송장 없음',TKN,'택배사완료 전 · 주문일 D+1 지남(일·공휴일 빼고) · 오늘 기한 '+tn(TKNt),'tk:n',{u:'건'},1)+cell('tkr','택배 · 배송조회 없음',TKR,'택배사완료 전 · 송장 있음 · 주문일 D+2 지남 · 오늘 기한 '+tn(TKRt),'tk:r',{u:'건'},1):'')+(showVS?'<div class="tc'+(VSH.length?' hot':'')+'"><div class="l">방문설치 · 입고완료 미배정</div><div class="v">'+N('vs:::n','방문설치 · 입고완료 미배정 · 약속일 오늘',VST,ou('todo',VST,{t:1}))+'<small>건 · 오늘 약속</small>'+dl('vsu','todo')+'</div><div class="d">약속일 '+vsd()+'</div></div>':'')+
   cell('a','경과 · 기사 미배정',CW.a,top(CW.a),'pr:a',null,1)+cell('b','경과 · 일정 미확정',CW.b,top(CW.b),'pr:b',null,1)+
   (!lkS('todo')?'':cell('lk','연계주문 누락',lkAll,(LKI?LKI+' · ':'')+(lkSf('todo')?lkSf('todo')+' · ':'')+'배정 누락 '+tn(LKA)+' · 출고 누락 '+tn(LKG)+' · 약속일 다름 '+tn(LKM),'kpi:lk',{t:1,lk:1},1))+
   cell('h','오늘 약속 · 미출고',CW.h,'오늘 약속 '+tn(TA)+'건 중 · 배정·확정 후 대기 '+tn(CW.h.filter(r=>r.a&&r.s))+(HOT?'':' · 10시 전'),'pr:h',null,HOT)+cell('tn','오늘 약속 · 미배정',TN,'오늘 약속 '+tn(TA)+'건 중','td:tn',{t:1},0)+
   cell('df','출고 후 미완료',DF,'어제까지 출고 · 출고 '+tn(CW.d)+' · 회수 '+tn(CW.f),'td:df',{t:1},1)+otCell()+'</div></div>'+otSection())}
 const pn=L=>f(un('prob',L)),pr=(k,l,sub,cls)=>'<div class="pr '+(CP[k].length?cls:'none')+'"><span>'+l+'<small>'+sub+'</small></span><b>'+(CP[k].length?N('pr:'+k,'지금 문제 · '+l,CP[k],ou('prob',CP[k]))+'<small>'+uu('prob')+'</small>'+dl(k,'prob'):'없음')+'</b></div>';
 const oc={g:[],na:[],ns:[],sc:[]};for(const r of POLD)oc[stg(r)].push(r);
 const ML=PW.filter(r=>!r.x&&!r.e&&!r.g&&r.rq&&r.rq!==r.ap);
 const tg=[[],[]],te=[[],[]];for(const r of PW){if(r.x||r.od!==td)continue;const i=r.t==='col'?1:0;tg[i].push(r);if(r.e)te[i].push(r)}
 const lateL=PW.filter(r=>!r.x&&r.e&&r.od&&r.wd&&r.wd>r.od),t1={t:1};
 h+='<div><h2>지금 문제 <small>오늘 '+td+' · 약속일 오늘 미출고 + 경과 미종결</small>'+hct('prob')+'</h2>'+
 pr('h','오늘 약속 · 아직 미출고','배정·확정 후 출고대기 '+pn(CP.h.filter(r=>r.a&&r.s))+' · 미확정 '+pn(CP.h.filter(r=>r.a&&!r.s))+' · 미배정 '+pn(CP.h.filter(r=>!r.a))+(HOT?' — 10시 지남':' — 10시부터 경고'),HOT?'crit':'warn')+
 pr('a','경과 · 기사 미배정','오늘 약속분 미배정 '+pn(CP.h.filter(r=>!r.a)),'crit')+
 pr('b','경과 · 일정 미확정','오늘 약속분 미확정 '+pn(CP.h.filter(r=>r.a&&!r.s)),'crit')+
 pr('c','경과 · 일정 확정 후 미출고','오늘 약속분 미출고 '+pn(CP.h.filter(r=>r.a&&r.s)),'crit')+
 pr('d','어제까지 출고 · 미완료 (배송)','배송 작업유형(픽업설치·교체출고 등) — 출고일이 지났는데 미종결','crit')+
 pr('f','어제까지 출고 · 미완료 (회수)','그 밖의 작업유형 — 출고일이 지났는데 미종결','crit')+lkRow+
 '<div class="ex" style="margin-top:8px"><span>오늘 출고 진행 <small style="display:inline;flex-basis:auto">완료 / 출고</small></span><b>배송 '+N('tp:eo','오늘 출고분 완료 (배송)',te[0],ou('prob',te[0],t1))+' / '+N('tp:go','오늘 출고분 (배송)',tg[0],ou('prob',tg[0],t1))+' · 회수 '+N('tp:ec','오늘 출고분 완료 (회수)',te[1],ou('prob',te[1],t1))+' / '+N('tp:gc','오늘 출고분 (회수)',tg[1],ou('prob',tg[1],t1))+'</b><small>오늘 출고한 건은 진행 중으로 보고 문제에 넣지 않습니다</small></div>'+
 '<div class="ex"><span>약속일 ≠ 지정일 (미출고)</span><b>'+N('ml','약속일 ≠ 지정일 (미출고)',ML,ou('prob',ML,t1))+''+uu('prob')+'</b><small>그중 지정일 경과 '+N('ml:p','약속일 ≠ 지정일 · 지정일 경과',F(ML,r=>r.rq<td),ou('prob',F(ML,r=>r.rq<td),t1))+' · 기사 미배정 '+N('ml:u','약속일 ≠ 지정일 · 기사 미배정',F(ML,r=>!r.a),ou('prob',F(ML,r=>!r.a),t1))+' · 종결 건 제외</small></div>'+
 '<div class="ex"><span>출고 다음날 이후 완료</span><b>'+N('late','출고 다음날 이후 완료',lateL,ou('prob',lateL,t1))+''+uu('prob')+'</b><small>종결 건 누적</small></div>'+
 (S.from?'<div class="ex"><span>'+PBL()+' '+esc(S.from.slice(5))+' 이전 미처리</span><b>'+N('old',PBL()+' '+S.from+' 이전 미처리',POLD,ou('prob',POLD,t1))+''+uu('prob')+'</b><small>미배정 '+N('old:na','이전 미처리 · 미배정',oc.na,ou('prob',oc.na,t1))+' · 일정 미확정 '+N('old:ns','이전 미처리 · 일정 미확정',oc.ns,ou('prob',oc.ns,t1))+' · 미출고 '+N('old:sc','이전 미처리 · 미출고',oc.sc,ou('prob',oc.sc,t1))+' · 출고 후 미완료 '+N('old:g','이전 미처리 · 출고 후 미완료',oc.g,ou('prob',oc.g,t1))+' — 계획판·문제·일자별 현황에 포함</small></div>':'')+'</div></div>';
 const sbar=rows=>{const n=rows.length,e=F(rows,r=>r.e).length,g=F(rows,r=>r.g&&!r.e).length,k=F(rows,r=>!r.g&&!r.e&&r.ap&&r.ap<=td).length;return '<span class="rate"><span class="sbar" title="초록 종결 · 파랑 출고 후 진행 · 빨강 약속일 오늘·경과 미출고"><i class="e" style="width:'+pct(e,n)+'%"></i><i class="g" style="width:'+pct(g,n)+'%"></i><i class="r" style="width:'+pct(k,n)+'%"></i></span>'+pct(e,n)+'%</span>'};
 const lo=addD(td,-10),hi=addD(td,10),FK=['n','as','na','rd','ns','sc','g','rt','cl','rb','e','df'],FL={n:'건수',as:'기사 배정',na:'미배정 전체',rd:'배정 대기',ns:'일정 미확정',sc:'일정 확정',g:'출고',rt:'반납중',cl:'회수중',rb:'반출대기',e:'종결',df:'약속일≠지정일'},mk=()=>{const o={};for(const k of FK)o[k]=[];return o};
 const put=(o,r)=>{o.n.push(r);if(r.w==='RETURNING')o.rt.push(r);else if(r.w==='COLLECTING')o.cl.push(r);if(r.rb&&!r.e)o.rb.push(r);(r.a?o.as:o.na).push(r);/* v97 대표 A안(2026-12-24): '배정 대기'(v100 이름) = 기사배정 목록 조건을 채운 미배정(배정 계획판 배정 대기와 같은 판정) */if(!r.a&&!r.g&&!r.e&&okA(r))o.rd.push(r);if(r.e)o.e.push(r);else{const k=stg(r);if(k!=='na')o[k].push(r);if(!r.g&&r.rq&&r.rq!==r.ap)o.df.push(r)}};
 const B={old:mk(),past:mk(),fut:mk(),none:mk()},days={},pd={};for(let i=1;i<=3;i++)pd[addD(td,-i)]=mk();for(let i=0;i<=10;i++)days[addD(td,i)]=mk();
 {const fD=sfx('day');for(const r of oby('day',WA.filter(r=>!r.x&&fD(r)))){const d=r.ap;if(!d){if(!r.e)put(B.none,r)}else if(d<lo){if(!r.e)put(B.old,r)}else if(d<td){if(!r.e)put(pd[d]||B.past,r)}else if(d>hi)put(B.fut,r);else put(days[d],r)}}
 const drow=(lab,o,cls,key,name)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+(i=>i<0?lab:cv(lab.slice(0,i),lab.slice(i+1)))(lab.indexOf(' <span class="pill'))+'</td>'+FK.slice(0,11).map(k=>'<td'+(k==='rd'?' class="rdc"':'')+'>'+N(key+':'+k,name+' · '+FL[k],o[k],{t:cls==='tot'&&k==='n'})+'</td>').join('')+'<td>'+(o.df.length?'<span class="pill crit">'+N(key+':df',name+' · 약속일≠지정일',o.df)+'</span>':'<span class="z">·</span>')+'</td></tr>';
 const DH='<thead><tr><th>약속일</th><th>건수</th><th>기사 배정</th><th title="기사가 없는 건 모두(배정 조건과 무관). 지금 배정할 수 있는 건만 센 것은 배정 대기">미배정 전체</th><th class="rdc" title="미배정 중 지금 바로 기사배정할 수 있는 건 — 기사배정 목록과 같은 조건(입고완료, 회수 접수확정, 방문설치 직송확정, 택배 도착 등). 기사배정 목록의 미배정과 같은 뜻">배정 대기</th><th>일정 미확정</th><th>일정 확정</th><th>출고</th><th>반납중</th><th>회수중</th><th title="기사명이 &#39;반출/폐기&#39;로 시작하는데 아직 작업완료 전인 건(배정·출고대기·기사출고 등) — 거래처 반송 진행 중">반출대기</th><th>종결</th><th>약속일≠지정일</th></tr></thead>';
 h+='<section><h2>일자별 미처리 현황 <small>약속일 기준 · '+(om('day')==='o'?'주문':'운송장')+' 건수 · 지난 날짜는 미종결만 · 기사 배정 + 미배정 = 건수 · 약속일≠지정일은 출고 전 건'+(S.amd===2?'':' · <span style="color:var(--warn)">'+(S.amd===1?'기사배정일 항목을 찾지 못해 메인기사명만으로 배정 판정':'메인기사명 항목을 찾지 못해 기존 배정상태 값으로 판정')+'</span>')+'</small>'+hct('day')+'</h2><div class="tw"><table>'+DH+'<tbody>'+
 drow('D-11 이전 미처리 <span class="sub">~ '+addD(lo,-1)+'</span>',B.old,B.old.n.length?'bad':'','dy:old','약속일 D-11 이전 미처리')+drow('D-10 ~ D-4 미처리 <span class="sub">'+lo+' ~ '+addD(td,-4)+'</span>',B.past,B.past.n.length?'bad':'','dy:past','약속일 D-10~D-4 미처리')+[3,2,1].map(i=>{const d=addD(td,-i);return drow(wd(d)+' <span class="pill'+(pd[d].n.length?' crit':'')+'">D-'+i+' 미처리</span>',pd[d],pd[d].n.length?'bad':'','dy:'+d,'약속일 '+d+' 미처리')}).join('')+
 Object.keys(days).map((d,i)=>drow(wd(d)+' '+(i?'<span class="pill">D+'+i+'</span>':'<span class="pill now">오늘</span>'),days[d],i?'':'now','dy:'+d,'약속일 '+d)).join('')+
 drow('D+11 이후 <span class="sub">'+addD(hi,1)+' ~</span>',B.fut,'','dy:fut','약속일 D+11 이후')+(B.none.n.length?drow('약속일 미입력 미처리',B.none,'','dy:none','약속일 미입력 미처리'):'')+'</tbody></table></div>';
 h+='</section>'; {const fS=sfx('dsp'),p0=addD(td,-14),V0=WA.filter(r=>!r.x&&fS(r)),V=oby('dsp',V0),hasD=r=>r.a&&r.d;
  const pool=new Map(),blC=new Map(),blD=new Map();for(const r of V0)if(hasD(r)&&r.ap&&r.ap>=p0&&r.ap<=td){if(!pool.has(r.c))pool.set(r.c,new Set());pool.get(r.c).add(r.d)}for(const r of V){if(r.ap&&r.ap<td&&!r.e){if(!blC.has(r.c))blC.set(r.c,[]);blC.get(r.c).push(r);if(hasD(r)){const k=r.c+'\u0002'+r.d;if(!blD.has(k))blD.set(k,[]);blD.get(k).push(r)}}}
  const build=(a,b)=>{const M=new Map();for(const r of V){if(!r.ap||r.ap<a||r.ap>b)continue;if(!M.has(r.c))M.set(r.c,{n:[],na:[],dr:new Map()});const o=M.get(r.c);o.n.push(r);if(!hasD(r))o.na.push(r);else{if(!o.dr.has(r.d))o.dr.set(r.d,[]);o.dr.get(r.d).push(r)}}return M};
  const ngk=L=>F(L,r=>!r.g&&!r.e&&r.ap<=td),ngC=(key,nm,L)=>{const G=F(L,r=>!r.g&&!r.e),K=ngk(G);return nv(N(key+':ng',nm+' · 미출고',G),K.length?'<span class="rk">⚠ '+N(key+':ngk',nm+' · 미출고 · 약속일 오늘·경과',K)+'</span>':'')};
  const dtab=(c,o,rl,kk)=>{const pl=[...(pool.get(c)||[])],ds=[...((o&&o.dr)||new Map()).entries()].sort((x,y)=>(ngk(y[1]).length-ngk(x[1]).length)||(y[1].length-x[1].length)),idle=pl.filter(d=>!(o&&o.dr.has(d))).sort((x,y)=>x.localeCompare(y,'ko'));
   return '<table><thead><tr><th>기사</th><th>배정</th><th>출고</th><th>종결</th><th>미처리</th><th>미출고</th><th>이월 미처리<span class="sub">어제까지 약속</span></th><th>진도</th></tr></thead><tbody>'+(ds.length?ds.map(([d,L])=>{const nm=c+' · '+d+' · '+rl,k=kk+':'+d,B=blD.get(c+'\u0002'+d)||[];return '<tr'+(ngk(L).length?' class="risk"':'')+'><td>'+esc(d)+'</td><td>'+N(k+':n',nm+' · 배정',L,{t:1})+'</td><td>'+N(k+':g',nm+' · 출고',F(L,r=>r.g))+'</td><td>'+N(k+':e',nm+' · 종결',F(L,r=>r.e))+'</td><td>'+N(k+':o',nm+' · 미처리',F(L,r=>!r.e))+'</td><td>'+ngC(k,nm,L)+'</td><td>'+N(k+':bl',c+' · '+d+' · 이월 미처리',B)+'</td><td>'+sbar(L)+'</td></tr>'}).join(''):'<tr><td colspan="8" class="z">배정된 기사가 없습니다</td></tr>')+'</tbody></table>'+(idle.length?'<p class="note">'+esc(rl)+' 배정 없는 기사 <b>'+idle.length+'명</b> (최근 2주 이 센터 배정 이력 기준 · 추정): '+idle.map(d=>'<span class="idle">'+esc(d)+((blD.get(c+'\u0002'+d)||[]).length?' · 이월 '+f(blD.get(c+'\u0002'+d).length):'')+'</span>').join('')+'</p>':'')};
  let ds='<section class="ds"><h2>센터별 기사 배정 현황 <small>약속일 기준 · 취소 제외 · 센터 기사 총수는 루티에 없어 최근 2주 배정 이력이 있는 기사를 센터 기사로 봅니다(추정)</small>';
  {const RG={td:[td,td,'오늘'],t1:[addD(td,1),addD(td,1),'내일'],t2:[addD(td,2),addD(td,2),'모레'],wk:[td,addD(td,6),'7일(오늘~D+6)']};if(!RG[S.dsr])S.dsr='td';const [a,b,rl]=RG[S.dsr],M=build(a,b),cs=[...new Set([...M.keys(),...pool.keys(),...blC.keys()])].filter(c=>c!=='센터 미지정'||M.has(c)),E={n:[],na:[],dr:new Map()},get=c=>M.get(c)||E;
   const rows=cs.map(c=>{const o=get(c);return [c,o,ngk(F(o.n,r=>!r.g&&!r.e)).length]}).sort((x,y)=>(y[2]-x[2])||(y[1].n.length-x[1].n.length)||x[0].localeCompare(y[0],'ko'));if(!S.dsx)S.dsx={};
   ds+=hct('dsp','<span class="chips">'+Object.keys(RG).map(k=>'<button data-dsr="'+k+'" class="'+(k===S.dsr?'on':'')+'">'+(k==='td'?'오늘':k==='t1'?'내일 '+wd(RG[k][0]):k==='t2'?'모레 '+wd(RG[k][0]):'7일')+'</button>').join('')+'</span>')+'</h2>';
   ds+=rows.length?'<div class="tw"><table><thead><tr><th>센터 <span class="sub">눌러서 기사별 펼치기</span></th><th>배정 기사</th><th>배정 물량</th><th>기사당</th><th title="기사가 없는 건 모두(배정 조건과 무관)">미배정 전체</th><th>종결</th><th>미처리</th><th>미출고</th><th>이월 미처리<span class="sub">어제까지 약속</span></th><th>센터 기사<span class="sub">최근 2주·추정</span></th><th>배정 없는 기사<span class="sub">추정 여유</span></th></tr></thead><tbody>'+rows.map(([c,o,rk])=>{const nd=o.dr.size,as=o.n.length-o.na.length,pl=(pool.get(c)||new Set()),idle=[...pl].filter(d=>!o.dr.has(d)).length,k='ds:'+c+':'+S.dsr,nm=c+' · '+rl,op=!!S.dsx[c];
    return '<tr'+(rk?' class="risk"':'')+'><td><button class="dsx" data-dsx="'+esc(c)+'">'+(op?'▾ ':'▸ ')+esc(c)+'</button></td><td><b>'+f(nd)+'</b>명</td><td>'+N(k+':n',nm+' · 배정 물량',F(o.n,r=>hasD(r)))+'</td><td>'+(nd?(as/nd).toFixed(1):'·')+'</td><td>'+N(k+':na',nm+' · 미배정',o.na,{cls:o.na.length?'up':''})+'</td><td>'+N(k+':e',nm+' · 종결',F(o.n,r=>r.e))+'</td><td>'+N(k+':o',nm+' · 미처리',F(o.n,r=>!r.e))+'</td><td>'+ngC(k,nm,o.n)+'</td><td>'+N('ds:'+c+':bl',c+' · 이월 미처리',blC.get(c)||[])+'</td><td>'+(pl.size?f(pl.size)+'명':'·')+'</td><td>'+(idle?'<span class="idle">'+idle+'명</span>':'·')+'</td></tr>'+(op?'<tr class="dsn"><td colspan="11">'+dtab(c,o,rl,k)+'</td></tr>':'')}).join('')+'</tbody></table></div>':'<p class="note">표시할 물량이 없습니다.</p>'}
  h+=ds+'</section>'}
 {const own=!!(S.d1||S.d2),dfl=!own&&S.pb==='ap'&&S.from&&S.to,v1=own?S.d1:dfl?S.from:'',v2=own?S.d2:dfl?S.to:'',dc=dfl?' class="dfl" title="지정하지 않아 상단 약속일 구간이 적용 중입니다"':'';
 h+='<section><div class="dv" style="margin-top:0"><b>기간별 상세보기</b><label>약속일 <input type="date" id="v1" value="'+esc(v1)+'"'+dc+'> ~ <input type="date" id="v2" value="'+esc(v2)+'"'+dc+'></label>'+(own?'<button id="vx">닫기</button>':'')+'<small>'+(own?(S.from||S.to?'조회 기간과 관계없이 서버에서 따로 불러옵니다(종결 건 포함)':'불러온 전체 데이터에서 찾습니다'):dfl?'지정 안 함 · 상단 약속일 구간이 적용 중 · 날짜를 바꾸면 그 기간을 서버에서 따로 불러옵니다(종결 건 포함)':S.from||S.to?'지정 안 함 · 상단 '+PBL()+' 구간('+esc(S.from)+' ~ '+esc(S.to)+') 물량이 적용 중 · 약속일을 넣으면 그 기간을 따로 불러옵니다':'지정 안 함 · 불러온 전체 데이터가 적용 중')+'</small>'+hct('dv')+'</div>'}if(S.dvMsg)h+='<p class="note">'+esc(S.dvMsg)+'</p>';
 if(S.d1&&S.d2&&S.d1<=S.d2){const dd={};{const fV=sfx('dv');for(const r of oby('dv',(S.dvRows||S.rows).filter(r=>!r.x&&flA(r)&&fV(r)&&r.ap&&r.ap>=S.d1&&r.ap<=S.d2))){put(dd[r.ap]=dd[r.ap]||mk(),r)}}const ks=Object.keys(dd).sort(),tt=mk();for(const k of ks)for(const q of FK)for(const r of dd[k][q])tt[q].push(r);
  h+=ks.length?'<div class="tw" style="margin-top:8px"><table>'+DH+'<tbody>'+ks.map(d=>drow(esc(d)+' ('+(WK[new Date(d+'T00:00:00').getDay()]||'?')+')',dd[d],d===td?'now':'','dv:'+d,'상세 · 약속일 '+d)).join('')+drow('합계',tt,'tot','dv:tot','상세 · 약속일 '+S.d1+'~'+S.d2)+'</tbody></table></div>':'<p class="note">선택한 기간에 약속일이 있는 물량이 없습니다.</p>'}
 h+='</section>';
 const DVA=S.d1&&S.d2&&S.d1<=S.d2&&S.dvMsg!=='불러오는 중…'?(S.dvRows||S.rows).filter(r=>flA(r)&&r.ap&&r.ap>=S.d1&&r.ap<=S.d2):null,DV=DVA&&DVA.filter(tkF);
 const fT=sfx('tab'),R2w=(DVA||RA).filter(fT),R2=oby('tab',R2w),W2=oby('tab',(DVA||WA).filter(fT)),tO=om('tab')==='o',P=[];
 const ig=group(W2,'c'),lkT=lkAll.filter(fT),lkG=group(S.tk?[]:lkT,'c'),icen=[...new Set([...ig.keys(),...lkG.keys()])].sort().map(c=>[c,catOf(ig.get(c)||[])]).filter(x=>Object.keys(IL).some(k=>x[1][k].length)||lkG.has(x[0])),ICT=catOf(W2);/* v97: 합계도 이 항목 버튼(배송·회수, 주문)을 따름 — 예전에는 버튼과 무관하게 전체였음 */
 const hsub=L=>{const x=[['확정',L.filter(r=>r.a&&r.s).length],['미확정',L.filter(r=>r.a&&!r.s).length],['미배정',L.filter(r=>!r.a).length]].filter(y=>y[1]);return x.length?'<small>'+x.map(y=>y[0]+' '+f(y[1])).join(' · ')+'</small>':''};
 const irow=(c,name,q,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+(q.h.length&&!cls?' class="risk"':'')+'><td>'+esc(name)+'</td>'+Object.keys(IL).map(k=>k==='h'?'<td class="hk'+(HOT?'':' cold')+'">'+nv(N('is:'+c+':'+k,(c||'전체 센터')+' · '+IL[k],q[k],{t:!!cls,cls:q[k].length&&HOT?'up':''}),hsub(q[k]))+'</td>':'<td>'+N('is:'+c+':'+k,(c||'전체 센터')+' · '+IL[k],q[k],{t:!!cls})+'</td>').join('')+(S.tk?'':'<td class="lkc">'+N('is:'+c+':lk',(c||'전체 센터')+' · 연계주문 누락',c?(lkG.get(c)||[]):lkT,{...ou('tab',c?(lkG.get(c)||[]):lkT),t:!!cls,lk:1,cls:(c?(lkG.get(c)||[]):lkT).length?'up':''})+'</td>')+'</tr>';
 P.push(['iss','센터별 문제',icen.length?'<div class="tw"><table><thead><tr><th>센터</th>'+Object.keys(IL).map(k=>k==='h'?'<th class="hk'+(HOT?'':' cold')+'" title="약속일이 오늘인데 아직 기사 출고 전인 건. 10시부터 빨간색">⚠ '+IL[k]+'</th>':'<th>'+IL[k]+'</th>').join('')+(S.tk?'':'<th class="lkc">연계주문 누락</th>')+'</tr></thead><tbody>'+icen.map(([c,q])=>irow(c,c,q,'')).join('')+(icen.length>1?irow('','합계',ICT,'tot'):'')+'</tbody></table></div>':'<p class="note">문제 건이 없습니다.</p>']);
 const NG=(key,name,rows,o)=>{const L=F(rows,r=>!r.x&&!r.g&&!r.e),K=F(L,r=>r.ap&&r.ap<=td);return '<td>'+nv(N(key+':ng',name+' · 미출고',L,o),K.length?'<span class="rk" title="약속일이 오늘이거나 지난 미출고">⚠ '+N(key+':ngk',name+' · 미출고 · 약속일 오늘·경과',K)+'</span>':'')+'</td>'};
 const prog=(key,name,rows,cls)=>{const a=agg(rows),t=!!cls,o={t:t},L=(s,l,fn)=>'<td>'+N(key+':'+s,name+' · '+l,F(rows,fn),o)+'</td>';
  return '<td>'+N(key+':n',name+' · 전체',rows,{t:1})+'</td>'+L('o','배송',r=>r.t!=='col')+L('c','회수',r=>r.t==='col')+L('a','기사 배정',r=>!r.x&&r.a)+L('s','일정 확정',r=>!r.x&&r.s)+L('g','기사 출고',r=>!r.x&&r.g)+NG(key,name,rows,o)+L('oe','배송 완료',r=>!r.x&&r.e&&r.t!=='col')+L('ce','회수 완료',r=>!r.x&&r.e&&r.t==='col')+L('x','취소',r=>r.x)+'<td>'+rate(a.e,a.live)+'</td>'};
 const NGH='<th title="기사 출고 전(종결 제외). ⚠ = 약속일이 오늘이거나 지난 건"><span style="color:var(--crit)">⚠오늘·경과</span> 미출고</th>',PH='<th>전체</th><th>배송</th><th>회수</th><th>기사 배정</th><th>일정 확정</th><th>기사 출고</th>'+NGH+'<th>배송 완료</th><th>회수 완료</th><th>취소</th><th>진도율</th>';
 const cg=group(R2,'c');
 P.push(['cen','센터별 진도','<div class="tw"><table><thead><tr><th>센터</th>'+PH+'</tr></thead><tbody>'+[...cg.keys()].sort().map(c=>'<tr><td>'+esc(c)+'</td>'+prog('cn:'+c,c,cg.get(c),'')+'</tr>').join('')+'<tr class="tot"><td>합계</td>'+prog('cn:*','전체 센터',R2,'tot')+'</tr></tbody></table></div><p class="note">'+(tO?'주문 1건 기준(운송장이 모두 그 단계에 이르러야 셈)':'운송장 1건 기준(타이어는 1건 = 1본)')+'. 진도율 = 종결 ÷ (전체 − 취소).</p>']);
 const dg=group(R2.filter(r=>r.d&&!r.x),r=>r.d+'\u0002'+r.c),dk=L=>L.filter(r=>!r.g&&!r.e&&r.ap&&r.ap<=td).length,drows=[...dg.entries()].sort((x,y)=>(dk(y[1])-dk(x[1]))||(y[1].length-x[1].length));
 P.push(['drv','기사별 진도',(drows.length?'<div class="tw"><table><thead><tr><th>기사</th><th>배정</th><th>배송</th><th>회수</th><th>일정 확정</th><th>기사 출고</th>'+NGH+'<th>작업·회수 중</th><th>배송 완료</th><th>회수 완료</th><th>진도율</th></tr></thead><tbody>'+drows.map(([k,rows])=>{const [d,c]=k.split('\u0002'),nm='기사 '+d,L=(s,l,fn)=>'<td>'+N('dr:'+k+':'+s,nm+' · '+l,F(rows,fn))+'</td>';
  return '<tr'+(dk(rows)?' class="risk"':'')+'><td>'+cv(esc(d),'<span class="sub">'+esc(c)+'</span>')+'</td><td>'+N('dr:'+k+':n',nm+' · 배정',rows,{t:1})+'</td>'+L('o','배송',r=>r.t!=='col')+L('c','회수',r=>r.t==='col')+L('s','일정 확정',r=>r.s)+L('g','기사 출고',r=>r.g)+NG('dr:'+k,nm,rows,{})+L('i','작업·회수 중',r=>r.w==='WORK_IN_PROGRESS'||r.w==='COLLECTING')+L('oe','배송 완료',r=>r.e&&r.t!=='col')+L('ce','회수 완료',r=>r.e&&r.t==='col')+'<td>'+sbar(rows)+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="note">배정된 기사가 없습니다.</p>')+'<p class="note">기사가 배정된 물량만 집계합니다(취소 제외). 약속일이 오늘이거나 지났는데 아직 출고 전인 기사가 위로 오고 빨간 줄로 표시됩니다. 막대: 초록 종결 · 파랑 출고 후 진행 · 빨강 오늘·경과 미출고.</p>']);
 const simple=(key,name,rows)=>{const a=agg(rows),L=(s,l,fn)=>'<td>'+N(key+':'+s,name+' · '+l,F(rows,fn))+'</td>';return '<td>'+N(key+':n',name+' · 전체',rows,{t:1})+'</td>'+L('a','기사 배정',r=>!r.x&&r.a)+L('s','일정 확정',r=>!r.x&&r.s)+L('g','기사 출고',r=>!r.x&&r.g)+L('e','종결',r=>!r.x&&r.e)+L('x','취소',r=>r.x)+'<td>'+rate(a.e,a.live)+'</td>'};
 const SH='<th>전체</th><th>기사 배정</th><th>일정 확정</th><th>기사 출고</th><th>종결</th><th>취소</th><th>진도율</th>';
 if(!S.seller){const vg=group(R2,'v');P.push(['sel','거래처별 진도','<div class="tw"><table><thead><tr><th>거래처</th>'+SH+'</tr></thead><tbody>'+[...vg.entries()].sort((x,y)=>y[1].length-x[1].length).map(([v,rows])=>'<tr><td>'+esc(v)+'</td>'+simple('vd:'+v,v,rows)+'</tr>').join('')+'</tbody></table></div>'])}
 const funnel=(k,name)=>{const rows=F(R2,r=>(r.t==='col')===(k==='col')),a=agg(rows);if(!a.n)return '';
  const row=(s,l,fn,end)=>{const L=F(rows,fn);return '<div class="st'+(end?' end':'')+'"><span>'+l+'</span><span class="bar"><i style="width:'+pct(L.length,a.live)+'%"></i></span><span class="n">'+N('fn:'+k+':'+s,name+' · '+l,L,{t:1})+'<small>'+pct(L.length,a.live)+'%</small></span></div>'};
  return '<div><h4>'+name+' · 유효 '+f(a.live)+'\u0001 <span style="font-weight:400;color:var(--mute)">(취소 '+f(a.x)+'\u0001 제외)</span></h4>'+row('a','기사 배정',r=>!r.x&&r.a)+row('s','일정 확정',r=>!r.x&&r.s)+row('g','기사 출고',r=>!r.x&&r.g)+row('e','종결',r=>!r.x&&r.e,1)+'</div>'};
 P.push(['fun','진행 현황','<div class="fl">'+TYPES.map(([k,n])=>funnel(k,n)).join('')+'</div><p class="note">종결 = 주문상태 완료 + 운송장상태가 종결 단계. 운송장 종결 단계 — 회수 유형(교체·교환·불량·변심·택배 회수): 회수완료 / 그 밖: 작업완료·반납완료·택배사완료. 주문상태 완료에 작업 완료일이 입력된 건도 종결로 봅니다. 연기로 반납완료된 교체출고(최초 주문)는 주문상태와 관계없이 종결로 봅니다. 비율은 취소를 뺀 물량 대비.</p>']);
 const matrix=(key,dict,pre,ttl)=>{const lab=k=>dict[k]||(key==='w'?wsl(k):k),ix=new Map();for(const r of R2){const a=r.c+'\u0002'+r[key];if(!ix.has(a))ix.set(a,[]);ix.get(a).push(r)}
  const CG=group(R2,'c'),KG=group(R2,key),cen=[...CG.keys()].sort(),seen=new Set(KG.keys()),cs=Object.keys(dict).filter(k=>seen.has(k)).concat([...seen].filter(k=>!(k in dict))),get=(c,k)=>ix.get(c+'\u0002'+k)||[];
  const mx=Math.max(1,...cen.flatMap(c=>cs.map(k=>k==='CANCELLED'?0:get(c,k).length)));
  const hc=(c,k)=>{const L=get(c,k),v=L.length,b=N(pre+':'+c+':'+k,c+' · '+ttl+' '+lab(k),L);if(!v||k==='CANCELLED')return '<td>'+b+'</td>';const q=v/mx,g=q>.66?4:q>.33?3:q>.1?2:1;return '<td style="background:var(--h'+g+')'+(g===4?';color:#fff':'')+'">'+b+'</td>'};
  return '<div class="tw"><table><thead><tr><th>센터</th>'+cs.map(k=>'<th title="'+esc(k)+'">'+esc(lab(k))+'</th>').join('')+'<th>합계</th></tr></thead><tbody>'+cen.map(c=>'<tr><td>'+esc(c)+'</td>'+cs.map(k=>hc(c,k)).join('')+'<td>'+N(pre+':'+c+':*',c+' · 전체',CG.get(c),t1)+'</td></tr>').join('')+
  '<tr class="tot"><td>합계</td>'+cs.map(k=>'<td>'+N(pre+':*:'+k,'전체 센터 · '+ttl+' '+lab(k),(KG.get(k)||[]),t1)+'</td>').join('')+'<td>'+N(pre+':*:*','전체',R2,t1)+'</td></tr></tbody></table></div>'};
 P.push(['ws','운송장 상태',matrix('w',WS,'ws','운송장상태')]);P.push(['os','주문 상태',matrix('o',OS,'os','주문상태')]);
 const mg=group(R2,'m');
 P.push(['typ','작업유형','<div class="tw"><table><thead><tr><th>작업유형</th>'+SH+'</tr></thead><tbody>'+[...mg.entries()].sort((x,y)=>y[1].length-x[1].length).map(([m,rows])=>'<tr><td>'+esc(m)+'</td>'+simple('ty:'+m,'작업유형 '+m,rows)+'</tr>').join('')+'</tbody></table></div>']);
 const POS=['FR','FL','RR','RL'],col=R2w.filter(r=>r.m==='교체회수'&&!r.x),noPos=col.filter(r=>POS.indexOf(r.at)<0),dupL=[];let dup=0;
 for(const rows of group(col,'on').values()){const s=new Set();let d=false;for(const r of rows){if(POS.indexOf(r.at)<0)continue;if(s.has(r.at))d=true;s.add(r.at)}if(d){dup++;for(const r of rows)dupL.push(r)}}
 const e1=R2w.filter(r=>!r.x&&r.wt&&r.o!=='COMPLETED'),e2=R2w.filter(r=>!r.x&&!r.wt&&!r.e&&r.o==='COMPLETED'),rt=RT0.filter(tpF),nwb=R2w.filter(r=>!r.wn);
 P.push(['chk','데이터 점검',(tO?'<p class="note">데이터 점검은 운송장 하나하나를 보는 표라 늘 운송장 기준입니다.</p>':'')+'<div class="chk"><div>교체출고 − 교체회수 (취소 제외)<b>'+f(R2w.filter(r=>!r.x&&r.m==='교체출고').length-R2w.filter(r=>!r.x&&r.m==='교체회수').length)+'\u0001</b><small>0이 아니면 출고·회수 수량 불일치</small></div><div>회수 위치 표기 없음·비표준<b>'+N('ck:np','회수 위치 표기 없음·비표준',noPos,t1)+'\u0001</b><small>FR·FL·RR·RL 이외</small></div><div>한 주문 안에서 위치 중복<b>'+N('ck:dp','한 주문 안에서 위치 중복',dupL,{c:dup,t:1})+'건</b><small>주문 기준</small></div><div>운송장번호 미발번<b>'+N('ck:nw','운송장번호 미발번',nwb,t1)+'\u0001</b><small>접수대기 단계</small></div><div>운송장 종결인데 주문상태 미완료<b>'+N('ck:e1','운송장 종결인데 주문상태 미완료',e1,t1)+'\u0001</b><small>상태 불일치 오류 · 미종결로 집계</small></div><div>주문상태 완료인데 운송장 미종결<b>'+N('ck:e2','주문상태 완료인데 운송장 미종결',e2,t1)+'\u0001</b><small>상태 불일치 · 미종결로 집계</small></div><div>기사 배정 판정과 배정상태 값 불일치<b>'+N('ck:am','기사 배정 판정과 배정상태 값 불일치',F(R2w,r=>!r.x&&r.a!==r.la),t1)+'\u0001</b><small>'+(S.amd===2?'판정: 메인기사명 + 기사배정일('+esc(S.adk)+') 둘 다 있을 때 배정':S.amd===1?'기사배정일 항목을 서버 데이터에서 찾지 못해 메인기사명만으로 판정':'메인기사명 항목을 찾지 못해 기존 배정상태 값으로 판정')+'</small></div><div>완료 기사 항목<b>'+(S.cdk?'확인':'미확인')+'</b><small>'+(S.cdk?'서버 항목 '+esc(S.cdk)+' 사용':'전용 항목을 찾지 못해 완료 건의 기사명 값을 표시')+'</small></div><div>반납완료 건의 입고 상태<b>'+N('ck:rt','반납완료 건',rt,t1)+'\u0001</b><small>'+(rt.length?esc([...group(rt,r=>r.inb||'값 없음').entries()].map(([k,v])=>k+' '+v.length).join(' · ')):'해당 없음')+'</small></div></div>']);
 if(!P.some(p=>p[0]===S.tab))S.tab='cen';
 h+='<section>'+(DV?'<div class="msg dvb">아래 표는 약속일 '+esc(S.d1)+' ~ '+esc(S.d2)+' 물량 '+f(DV.length)+'\u0001 기준입니다. <button class="lnk" id="vx">원래대로</button></div>':'')+'<div class="tabs">'+P.map(p=>'<button data-tab="'+p[0]+'" class="'+(p[0]===S.tab?'on':'')+'">'+p[1]+'</button>').join('')+hct('tab')+'</div>'+P.map(p=>'<div class="tp"'+(p[0]===S.tab?'':' hidden')+'><h3>'+p[1]+'</h3>'+p[2]+'</div>').join('')+'</section>';
 S.DD=DD;$('#app').innerHTML=h.replace(/\u0001/g,U);secHide();drawPane();tick()}
/* v81 대표: 모든 구역 제목에 [숨기기] — 제목 글자로 PC마다 기억(센터별 배정 기사 수는 원래 버튼 그대로) */
function secHide(){let H={};try{H=JSON.parse(localStorage.getItem('rcDashHide')||'{}')||{}}catch(e){}
 document.querySelectorAll('#app h2').forEach(h=>{const box=h.parentNode;if(!box||box.id==='app'||h.closest('#ddl')||h.querySelector('[data-act="drc"]'))return;const t=h.firstChild&&h.firstChild.nodeType===3?h.firstChild.textContent.trim():'';if(!t)return;const hid=!!H[t],b=document.createElement('button');b.className='lnk';b.dataset.sh=t;b.style.marginLeft=h.querySelector('.sfb,select,.seg')?'8px':'auto';b.textContent=hid?'▸ 보이기':'▾ 숨기기';(h.querySelector('.hct')||h).appendChild(b);box.classList.toggle('shid',hid)})}
/* v67 목록 보기 제목 눌러 정렬(기본 목록만). 빈 값은 방향과 상관없이 맨 아래 */
const wsTxt=r=>{const t=wsl(r.w)||'-';return (!r.x&&!r.e&&!r.g&&!r.a&&!/미배정/.test(t))?t+' · 미배정':t};// 화면에 보이는 운송장상태 문구(정렬·엑셀 공통, v82)
/* v90 대표: 기사배정 목록 열 너비 고정(작업유형·품목 등 거르기·정렬·보기 전환에도 열 위치·너비 그대로) *//* 처음 그린 표(자동 너비)를 재서 그 너비로 고정 — 목록을 닫을 때까지 유지 */const asCWok=O=>{if(S.asCWk!==(S.dd&&S.dd.k))return false;return O.every(i=>S.asCW&&S.asCW[i])},asFixS=O=>'table-layout:fixed;width:'+O.reduce((a,i)=>a+S.asCW[i],0)+'px',asFixC=O=>'<colgroup>'+O.map(i=>'<col style="width:'+S.asCW[i]+'px">').join('')+'</colgroup>',ASCAP={30:[110,190],26:[170,260],22:[90,200],24:[80,150],2:[60,140],4:[60,130],5:[60,130],13:[140,200],29:[180,420]};
/* v91 대표 지적(두 번째): 기사 거르기에 일부 기사만 나옴 — 이 목록에 배정이 있는 기사만 넣었기 때문. 루티 전체 기사 명단(drvLoad, 50명 제한을 글자별 조회로 넘음)을 넣고 배정 없는 기사는 0, 이름을 쳐서 찾기 */
/* v94 대표 승인(2026-12-24): 이름이 같은 기사는 '이름 · 센터'로 나눔(센터까지 같으면 차량번호도) — 줄의 메인기사 id(mdi)로 구별. drvLab = 같은 이름 기사 id→표시 이름, drvCen = 표시 이름→센터 */
function drvIdx(L){const c=(k,m)=>m.set(k,(m.get(k)||0)+1),N=new Map(),NC=new Map(),nc=d=>d.n+' · '+(d.c||'센터 없음');L=L.filter(d=>d.n);for(const d of L){c(d.n,N);c(nc(d),NC)}
 S.drvLab=new Map();S.drvCen=new Map();for(const d of L){const v=N.get(d.n)<2?d.n:NC.get(nc(d))<2?nc(d):nc(d)+' · '+(d.v||d.id);if(v!==d.n)S.drvLab.set(String(d.id),v);S.drvCen.set(v,d.c)}S.drvAll=[...S.drvCen.keys()]}
const cenK=c=>String(c||'').replace(/\(.*?\)|\s/g,'');// 거점 비교: 괄호·공백 무시 — 주문 '원주FDC(B2B)' = 기사 '원주FDC'
/* v94 대표 요청: 기사 칸 오른쪽 [거점 기사만] — 기본 꺼짐(전체 기사). 켜면 지금 목록에 보이는 주문의 거점(CS) 소속 기사만. 기사 고르기 목록만 줄고 주문 줄은 그대로 */
function asDsel(DC,CS){const pf=S.pf||{};if((!TA||EW)&&!S.drvAllT){S.drvAllT=1;drvLoad().then(L=>{drvIdx(L);if(ASM())drawPane()}).catch(e=>{S.drvAllE=e.message||'기사 명단을 못 읽음';S.drvAllT=0})}
 /* v91 대표: 순서는 이름 오름차순 하나로, 배정이 있는 기사는 색으로 구분 — 기본 선택 상자는 항목 색이 안 먹어 자체 목록 */
 const M=new Map(DC),CK=new Set([...CS].map(cenK)),on=!!S.asCen&&!!S.drvAll,names=[...new Set([...M.keys()].filter(k=>k!=='(미배정)').concat(S.drvAll||[]))].filter(n=>!on||(S.drvCen.get(n)&&CK.has(cenK(S.drvCen.get(n))))).sort((a,b)=>a.localeCompare(b,'ko')),it=(v,lab,n)=>'<div class="asdo'+(n?' has':'')+(pf.a===v?' on':'')+'" data-asdv="'+esc(v)+'">'+esc(lab)+' <small>'+f(n||0)+'</small></div>';
 return '<span class="asdw"><input type="search" class="asdi" autocomplete="off" value="'+esc(pf.a||'')+'" placeholder="'+(on?(CS.size===1?esc([...CS][0]):'거점 '+f(CS.size)+'곳'):'전체')+' 기사 '+f(names.length)+'명 · 이름 입력" title="'+(S.drvAll?'루티 전체 기사 '+f(S.drvAll.length)+'명. 색 있는 이름 = 이 목록에 배정이 있는 기사. 지우면 전체':VW?'이 목록에 배정이 있는 기사. 지우면 전체':esc(S.drvAllE||'루티 전체 기사 명단을 읽는 중…'))+'"><div class="asdd" hidden>'+it('','전체',0).replace(' <small>0</small>','')+it('(미배정)','(미배정)',M.get('(미배정)')||0)+names.map(n=>it(n,n,M.get(n)||0)).join('')+'</div></span>'+(RO?'':'<label class="asdc" title="체크하면 지금 목록에 보이는 주문의 거점 소속 기사만 고르기 목록에 나옵니다'+(on?' — '+esc([...CS].sort().join(', ')):'')+'"><input type="checkbox" data-asdc="1"'+(S.asCen?' checked':'')+'>거점 기사만</label>')}
function asdF(i){const d=i.parentNode.querySelector('.asdd');if(!d)return;const q=i.value.trim();d.hidden=false;d.querySelectorAll('.asdo').forEach(o=>{o.hidden=!!q&&!o.dataset.asdv.includes(q)&&o.dataset.asdv!==''})}
function asdSet(v){if(!S.pf)S.pf={q:'',c:'',a:'',g:'',s:''};S.pf.a=v;drawPane()}
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('asdi'))asdF(t)});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('asdi')){if(!t.value&&(S.pf||{}).a)asdSet('');else asdF(t)}});
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('asdi'))setTimeout(()=>{const d=t.parentNode&&t.parentNode.querySelector('.asdd');if(d)d.hidden=true},150)});
document.addEventListener('mousedown',e=>{const o=e.target.closest&&e.target.closest('.asdo');if(o){e.preventDefault();asdSet(o.dataset.asdv)}});
document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('asdi')&&e.key==='Enter'){e.preventDefault();const q=t.value.trim(),v=[...t.parentNode.querySelectorAll('.asdo:not([hidden])')].filter(o=>o.dataset.asdv);asdSet(v.length===1?v[0].dataset.asdv:q)}});
/* 목록 표 열 정의(화면·정렬 공통): h 제목 · k 정렬 값 · td 칸. 번호(자리)를 stdCols·ASCAP·LKT·정렬(S.ps.i)이 쓰므로 순서를 바꾸지 말고 새 열은 끝에 추가 */
const asgTxt=r=>r.x?'취소':!r.a?'미배정':!r.s?'일정미확정':'일정확정';
const stBadge=r=>{const c=r.x?'cx':r.e?'dn':r.g?'ou':r.a?'wt':'na',t=wsl(r.w)||'-';return '<span class="sb '+c+'">'+esc(t)+(c==='na'&&!/미배정/.test(t)?' · 미배정':'')+'</span>'};
const avOf=r=>S.AV[avKey(r)]||{},tdT=(v,no)=>'<td>'+esc(v||no||'-')+'</td>';
const avCell=(r,at,fld,by,cls,opts)=>{const o=avOf(r),v=o[fld]||'';if(RO)return '<td>'+(v?'<span class="pill '+(cls[v]||'')+'">'+esc(v)+'</span>'+(o[by]?'<small class="mute"> '+esc(o[by])+'</small>':''):'-')+'</td>';return '<td class="avc '+(cls[v]||'')+'"><select data-'+at+'="'+esc(r.id)+'"'+(otOn()?'':' disabled title="⚙ 연결 설정에 처리할 일 키를 넣으면 쓸 수 있습니다"')+'>'+['',...opts].map(x=>'<option value="'+x+'"'+(x===v?' selected':'')+'>'+(x||'—')+'</option>').join('')+'</select>'+(o[by]?'<small class="mute"> '+esc(o[by])+'</small>':'')+'</td>'};
const COL=[
 {h:'운송장번호',k:r=>r.wb,td:r=>{const n=S.ddNC&&S.ddNC.get(r.id);return '<td>'+cv(esc(r.wb||'미발번'),n?'<span class="wn'+(n.length>1?' m':'')+'" title="같은 주문의 운송장 '+n.length+'개: '+esc(n.join(', '))+'">'+n.length+'</span>':'')+'</td>'}},
 {h:'주문번호',k:r=>r.on,td:r=>tdT(r.on)},
 {h:'판매처',k:r=>r.v,td:r=>'<td>'+esc(r.v)+'</td>'},
 {h:'센터',k:r=>r.c,td:r=>'<td>'+esc(r.c)+'</td>'},
 {h:'수취인',k:r=>r.rc,td:r=>tdT(r.rc)},
 {h:'주소',k:r=>r.ra,td:r=>tdT(r.ra)},
 {h:'품목',k:r=>pOf(r),td:r=>'<td>'+esc(pOf(r))+'</td>'},
 {h:'작업유형',k:r=>r.m,td:r=>'<td>'+esc(r.m)+'</td>'},
 {h:'약속일',k:r=>r.ap,td:r=>'<td>'+cv(esc(r.ap||'미입력'),asPill(r))+'</td>'},
 {h:'지정일',k:r=>r.rq,td:r=>'<td>'+cv(esc(r.rq||'-'),r.rq&&r.rq!==r.ap?'<span class="pill crit">불일치</span>':'')+'</td>'},
 {h:'주문상태',k:r=>OS[r.o]||r.o,td:r=>tdT(OS[r.o]||r.o)},
 {h:'운송장상태',k:r=>wsTxt(r),td:r=>'<td>'+stBadge(r)+'</td>'},
 {h:'배정·일정',k:asgTxt,td:r=>'<td>'+asgTxt(r)+'</td>'},
 {h:'배정 기사',k:r=>r.mdn||r.d,td:r=>'<td>'+cv(esc(r.mdn||r.d||'-'),ASM()?aqTag(r):'')+'</td>'},
 {h:'기사배정일',k:r=>r.ad,td:r=>tdT(r.ad)},
 {h:'출고일',k:r=>r.od,td:r=>tdT(r.od)},
 {h:'완료일',k:r=>r.wd,td:r=>tdT(r.wd)},
 {h:'완료 기사',k:r=>r.cd,td:r=>tdT(r.cd)},
 {h:'접수일',k:r=>r.dt,td:r=>tdT(r.dt)},
 {h:'주문일',k:r=>r.ord,td:r=>tdT(r.ord)},
 {h:'택배사',k:r=>r.dco,td:r=>tdT(r.dco)},
 {h:'택배 송장번호',k:r=>r.dwn,td:r=>tdT(r.dwn,'없음')},
 {h:'배송조회',ha:'택배상태',k:r=>r.dts,td:r=>tdT(r.dts,'없음')},
 {h:'재약속',k:r=>r.rs||'',td:r=>'<td>'+(r.rs?r.rs+'회':'-')+'</td>'},
 {h:'배정 조건',k:r=>r.as||r.asn||'조건 미충족',td:r=>tdT(r.as||r.asn,'조건 미충족')},
 {h:'배정계획',k:r=>avOf(r).v||'',td:r=>avCell(r,'asv','v','by',{'확정':'ok','보류':'warn','불가':'crit'},['확정','보류','불가'])},
 {h:'담당의견',k:r=>spTxt(r),td:r=>{const t=spTxt(r);return '<td class="spc">'+(t?'<div class="spt" title="'+esc(t)+'">'+esc(t)+'</div>':'')+(RO?'':'<button class="lnk" data-spo="'+esc(r.id)+'"'+(r.odi?'':' disabled')+' title="담당의견 창 열기 — 새 의견은 루티 특이사항 맨 위에 덧붙습니다">'+(t?'메모추가':'메모입력')+'</button>')+'</td>'}},/* v90 대표: 의견 쓰기→메모추가·쓰기→메모입력, 회색 글자 */
 {h:'선택',k:r=>S.ack.has(r.id)?'1':'',td:r=>'<td><input type="checkbox" data-ack="'+esc(r.id)+'"'+(S.ack.has(r.id)?' checked':'')+'></td>'},
 {h:'우선순위',k:r=>({'클레임':'1','긴급':'2','우선':'3'})[avOf(r).p]||'',td:r=>avCell(r,'asp','p','pby',{'클레임':'crit','긴급':'warn','우선':'ok'},['클레임','긴급','우선'])},
 {h:'상품명',k:r=>r.gn,td:r=>'<td class="gnc"><div class="gnt" title="'+esc(r.gn||'')+'">'+esc(r.gn||'-')+'</div></td>'}];// v96 대표 요청: 루티 상세보기 '상품명'과 같은 값(주문 단위)
COL.push({h:'짝',k:prTxt,td:prCell});// 30 — v104 기사배정 목록만
const LKT=[5,1,2,6,9,10,12,14,15,16,17,18,19];// 연계주문 누락 표의 뒤쪽 열
/* v101 대표(2026-12-25): 연계주문 누락 목록도 제목을 눌러 정렬. 앞쪽 고유 열은 번호 100부터(LKC), 뒤쪽은 COL 번호 그대로 */
const lkZ=r=>S.LK[r.id]||{k:'-',p:null,since:''},lkQ=(r,g)=>{const q=lkZ(r).p;return q?g(q):''},lkDay=d=>d?Math.round((new Date(today()+'T00:00:00')-new Date(d+'T00:00:00'))/864e5):null;
const LKC=[{h:'구분',k:r=>lkZ(r).k},{h:'차량번호',k:r=>r.rc},{h:'약속일',k:r=>r.ap},{h:'기준 유형',k:r=>lkQ(r,q=>q.m)},{h:'기준 운송장',k:r=>lkQ(r,q=>q.wb)},{h:'기준 상태',k:r=>lkQ(r,q=>wsl(q.w))},{h:'기준 처리일',k:r=>lkZ(r).since},{h:'누락 유형',k:r=>r.m},{h:'누락 운송장',k:r=>r.wb},{h:'누락 상태',k:r=>wsl(r.w)},{h:'누락 배정 기사',k:r=>r.mdn||r.d},{h:'경과',k:r=>{const d=lkDay(lkZ(r).since);return d==null?'':d+1e5}},{h:'센터',k:r=>r.c}],psC=i=>i>=100?LKC[i-100]:COL[i];
/* 같은 차량·약속일 줄은 정렬해도 한 묶음으로 붙어 있음: 묶음 차례는 그 묶음에서 가장 앞서는 줄이 정함 */
function lkSort(L){if(!S.ps)return L;const G=new Map();for(const r of psort(L)){const k=String(r.rc).replace(/[\s-]/g,'').toUpperCase()+'|'+r.ap;let g=G.get(k);if(!g)G.set(k,g=[]);g.push(r)}return [].concat(...G.values())}
const srtB=(i,h)=>{const on=S.ps&&S.ps.i===i;return '<button class="srt'+(on?' on':'')+'" data-ps="'+i+'" title="눌러서 정렬: 오름차순 → 내림차순 → 기본 순서">'+h+'<i>'+(on?(S.ps.d>0?'▲':'▼'):'↕')+'</i></button>'};
/* v101 대표(2026-12-25): 이름이 같은 기사를 모든 목록에서 '이름 · 센터'로 나눔. 전체 기사 명단(약 150회 호출)은 받지 않고, 받아 둔 자료에 같은 이름·다른 기사 id 가 있을 때만 그 이름을 한 번 찾음 */
function dpIdx(){const A=[S.rows,S.asRows,S.lkRows,S.tdRows,S.dvRows],C=S.dpC;if(TA||(C&&A.every((x,i)=>x===C.A[i]&&(x||[]).length===C.n[i])))return;S.dpC={A:A,n:A.map(x=>(x||[]).length)};S.dpLab=S.dpLab||new Map();S.dpT=S.dpT||new Set();
 const M=new Map();for(const L of A)for(const r of L||[])if(r.mdi&&r.mdn){let s=M.get(r.mdn);if(!s)M.set(r.mdn,s=new Set());s.add(r.mdi)}
 for(const [n,s] of M){if(s.size<2||S.dpT.has(n))continue;S.dpT.add(n);drvOne(n).then(L=>{const D=L.filter(d=>d.n===n),lab=d=>n+' · '+(d.c||'센터 없음');if(D.length<2)return;for(const d of D)S.dpLab.set(String(d.id),D.filter(x=>lab(x)===lab(d)).length>1?lab(d)+' · '+(d.v||d.id):lab(d));if(S.pf&&S.pf.a===n)S.pf.a='';if(S.dd&&!ASM())drawPane()}).catch(()=>{S.dpT.delete(n);S.dpC=null})}}
const drvD=r=>(r.mdi&&((ASM()&&S.drvLab&&S.drvLab.get(r.mdi))||(S.dpLab&&S.dpLab.get(r.mdi))))||r.mdn||r.d;
const ASM=()=>!!(S.dd&&/^as:/.test(S.dd.k)),VWX=RO?[27]:[]/* v109 대표(2026-12-28): 외부 화면도 열 구성·순서를 운영 기사배정 목록과 똑같이. 조회용은 체크칸만 없음 */,stdCols=KX=>ASM()?[27,0,1,2,3,4,5,6,7,30,8,9,14,13,23,28,25,26,10,11,18,24,20,22,19,29].filter(i=>!VW||!VWX.includes(i))/* v96 대표: 상품명은 맨 오른쪽 *//* v90 대표: 거르기에 따라 열이 생기거나 없어지지 않게 택배 열도 항상 *//* v89 대표 열 순서: 약속일·지정일·기사배정일·배정 기사·재약속·우선순위·배정계획·담당의견·주문상태·운송장상태·접수일·배정 조건(택배사 왼쪽)·택배사·택배상태·주문일 */:[...Array(20).keys()].concat(KX?[20,21,22]:[]),asPill=r=>ASM()&&r.ap&&r.ap<today()?' <span class="pill crit">사고건</span>':''; const KXC=L=>L.some(r=>r.dco||r.dwn||r.dts);
/* v96 대표 규칙(2026-12-24): 주문으로 보기의 품목 = 그 주문에서 가장 빠른 운송장번호의 품목(루티 상세보기 제품구분과 같은 값) 하나. 거르기 전, 받아 둔 모든 자료에서 찾음 → 세트 주문(엔진오일+기타)이 품목마다 겹쳐 세지지 않음. 운송장으로 보기는 운송장별 품목 그대로 */
/* v97: 주문으로 보기 항목의 숫자를 누르면 목록도 주문으로 열림(목록에서 바꾸면 그 선택) */const byO=()=>S.dd&&S.dd.bo!=null?S.dd.bo:!!S.byOrd;
function opIdx(){const A=[S.rows,S.asRows,S.lkRows,S.tdRows,S.dvRows],C=S.opC;if(C&&A.every((x,i)=>x===C.A[i]&&(x||[]).length===C.n[i]))return C.M;const M=new Map();for(const L of A)for(const r of L||[]){if(!r.on)continue;const q=M.get(r.on);if(!q||(r.wb&&(!q.wb||KOC(r.wb,q.wb)<0)))M.set(r.on,r)}S.opC={A:A,n:A.map(x=>(x||[]).length),M:M};return M}
const pOf=r=>{const q=S.ddBQ&&r.on?opIdx().get(r.on):null;return (q||r).p};
const KOC=new Intl.Collator('ko',{numeric:true}).compare;// localeCompare(…,'ko',{numeric:true})와 같은 순서, 많은 줄에서 빠름
function psort(L){const p=S.ps;if(!p||!psC(p.i))return L;const k=psC(p.i).k,v=r=>{const x=k(r);return x==null?'':String(x).trim()};return L.map((r,j)=>[v(r),j,r]).sort((a,b)=>(!a[0])-(!b[0])||p.d*KOC(a[0],b[0])||a[1]-b[1]).map(x=>x[2])}
function paneHTML(){const td=today(),nrc=x=>String(x).replace(/[\s-]/g,'').toUpperCase(),DD=S.DD;let h='';
 /* v82 대표: 기사배정 목록(as:)만 컬럼 순서·항목 따로 — 배정·일정·출고일·완료일·완료 기사·택배 송장번호 뺌, 배송조회→택배상태, 접수일·주문일 맨 끝 */
 const stdTab=L=>{const AS=ASM(),O=stdCols(KXC(L)),fix=AS&&asCWok(O);if(AS)S.asO=O;
  const th=i=>{return i===27?'<th><input type="checkbox" data-acka="1" title="화면에 보이는 줄만 모두 선택(500줄까지). 끄면 이 목록의 체크를 모두 풉니다"'+(L.length&&L.every(r=>S.ack.has(r.id))?' checked':'')+'></th>':'<th>'+srtB(i,AS&&COL[i].ha||COL[i].h)+'</th>'};
  return '<div class="tw"><table class="dtt'+(AS?' asx':'')+'"'+(fix?' style="'+asFixS(O)+'"':'')+'>'+(fix?asFixC(O):'')+'<thead><tr>'+O.map(th).join('')+'</tr></thead><tbody>'+L.map(r=>'<tr>'+O.map(i=>COL[i].td(r)).join('')+'</tr>').join('')+'</tbody></table></div>'};
 const lkTab=L=>{let pv='',pg='';const dday=lkDay;
  return '<div class="tw"><table class="dtt lkt"><thead><tr class="h1"><th rowspan="2">'+srtB(100,'구분')+'</th><th rowspan="2">'+srtB(101,'차량번호')+'</th><th rowspan="2">'+srtB(102,'약속일')+'</th><th colspan="4" class="bz">기준 주문 (처리됨)</th><th rowspan="2" class="ar"></th><th colspan="4" class="mz">누락 주문 (처리 필요)</th><th rowspan="2">'+srtB(111,'경과')+'</th><th rowspan="2">'+srtB(112,'센터')+'</th>'+LKT.map(i=>'<th rowspan="2">'+srtB(i,COL[i].h)+'</th>').join('')+'</tr><tr class="h2"><th class="bz">'+srtB(103,'유형')+'</th><th class="bz">'+srtB(104,'운송장')+'</th><th class="bz">'+srtB(105,'상태')+'</th><th class="bz">'+srtB(106,'처리일')+'</th><th class="mz">'+srtB(107,'유형')+'</th><th class="mz">'+srtB(108,'운송장')+'</th><th class="mz">'+srtB(109,'상태')+'</th><th class="mz">'+srtB(110,'배정 기사')+'</th></tr></thead><tbody>'+
  L.map(r=>{const z=S.LK[r.id]||{k:'-',p:null,since:''},q=z.p,v=nrc(r.rc)+'|'+r.ap,g=v+'|'+(q?q.wb:''),nv=v!==pv,ng=g!==pg,dd=dday(z.since);pv=v;pg=g;
   return '<tr class="'+(nv?'grp':'')+'"><td>'+(nv?'<span class="pill crit">'+esc(z.k)+'</span>':'')+'</td><td class="'+(nv?'vk':'rep')+'">'+(nv?esc(r.rc||'-'):'〃')+'</td><td class="'+(nv?'':'rep')+'">'+(nv?esc(r.ap||'-')+(z.pd?'<br><small>짝 '+esc(z.pd)+'</small>':''):'〃')+'</td>'+
    '<td class="bz">'+esc(q?q.m:'-')+'</td><td class="bz'+(ng?' vk':'')+'">'+esc(q?q.wb||'미발번':'-')+'</td><td class="bz">'+(q?stBadge(q):'-')+'</td><td class="bz">'+esc(z.since||'-')+'</td>'+
    '<td class="ar">→</td><td class="mz">'+esc(r.m)+'</td><td class="mz vk">'+esc(r.wb||'미발번')+'</td><td class="mz">'+stBadge(r)+'</td><td class="mz">'+esc(r.mdn||r.d||'-')+'</td><td'+(dd>=2?' class="up"':'')+'>'+(dd==null?'-':dd>0?dd+'일':dd===0?'오늘':'D'+dd)+'</td><td>'+esc(r.c)+'</td>'+LKT.map(i=>COL[i].td(r)).join('')+'</tr>'}).join('')+'</tbody></table></div>'};
 S.cp=[];
 if(S.dd){dpIdx();const e=DD[S.dd.k],LKm=!!(e&&e.lk),lki=r=>S.LK[r.id]||{k:'-',p:null,since:''},gk=r=>{const z=lki(r);return z.since+'|'+nrc(r.rc)+'|'+r.ap+'|'+(z.p?z.p.wb:'')},L0=(e?e.rows.slice():[]).sort((a,b)=>(LKm?(gk(a)<gk(b)?-1:gk(a)>gk(b)?1:0):0)||(a.ap<b.ap?-1:a.ap>b.ap?1:0)||(a.wb<b.wb?-1:a.wb>b.wb?1:0)),MAX=500;const BQ=S.ddBQ=!LKm&&byO(),okey=r=>r.on?'o:'+r.on:'w:'+r.id,uc=L=>BQ?new Set(L.map(okey)).size:L.length;/* v77 대표: 주문으로 보기면 목록 안 버튼 숫자도 주문 건수 */const MC={},MS={};L0.forEach(r=>{(MS[r.m]=MS[r.m]||[]).push(r)});for(const k in MS)MC[k]=MS[k].length;const MK=Object.keys(MC).sort((a,b)=>MC[b]-MC[a]||(a<b?-1:1));S.ddM=mfs().filter(k=>MS[k]);/* v100 대표: 작업유형은 여러 개 함께 고름 *//* v101 점검 6·7번: 품목도 여러 개, 모든 일반 목록에. 버튼 자리는 목록 전체 기준으로 고정, 숫자는 검색·센터·기사 등 다른 조건까지 적용한 건수(MC·PC, 아래) */const PA=!LKm,PS={},pq=r=>pOf(r)||'기타',okM=r=>!S.ddM.length||S.ddM.includes(r.m),okP=r=>!PA||!S.ddP.length||S.ddP.includes(pq(r));if(PA)L0.forEach(r=>{PS[pq(r)]=(PS[pq(r)]||0)+1});const PK=Object.keys(PS).sort((a,b)=>PS[b]-PS[a]||(a<b?-1:1));S.ddP=(S.ddP||[]).filter(k=>PS[k]);const L1=L0.filter(r=>okM(r)&&okP(r));
  const pf=S.pf||(S.pf={q:'',c:'',a:'',g:'',s:''}),/* v81 대표: 오늘 약속·아직 미출고 목록은 택배 빼고 시작, [택배 포함]으로 켬 */KXm=(pf.k=pf.k||'',!LKm&&S.dd.k==='pr:h')&&L1.some(r=>r.k),KXo=KXm&&pf.k!=='y',KXn=KXm?uc(L1.filter(r=>r.k)):0,lkz=r=>S.LK[r.id]||{},drv=r=>LKm?((lkz(r).p&&drvD(lkz(r).p))||'(기사 없음)'):(drvD(r)||'(미배정)'),
   agd=r=>{const b=LKm?lkz(r).since:r.ap;if(!b)return '';const d=Math.round((new Date(td+'T00:00:00')-new Date(b+'T00:00:00'))/864e5);return LKm?(d<0?'pre':d===0?'t0':d<=2?'t1':'t3'):(d>0?'past':d===0?'t0':d===-1?'n1':'n2')},
   avv=r=>(S.AV[avKey(r)]||{}).v||'미정',qn=pf.q.replace(/[\s-]/g,'').toUpperCase(),nz=v=>String(v||'').replace(/[\s-]/g,'').toUpperCase(),
   pass=(r,sk)=>(!KXo||!r.k)&&(sk==='q'||!qn||[r.rc,r.wb,r.on,LKm&&lkz(r).p?lkz(r).p.wb:''].some(v=>v&&nz(v).includes(qn)))&&(sk==='c'||!pf.c||r.c===pf.c)&&(sk==='a'||!pf.a||drv(r)===pf.a||(ASM()&&pf.a!=='(미배정)'&&!(S.drvAll||[]).includes(pf.a)&&drv(r).includes(pf.a)))&&(sk==='g'||!pf.g||agd(r)===pf.g)&&(sk==='s'||!pf.s||(LKm&&lkz(r).p&&(wsl(lkz(r).p.w)||'-')===pf.s))&&(sk==='v'||!pf.v||!pf.v.length||!ASM()||pf.v.includes(avv(r))),
   L=LKm?lkSort(L1.filter(r=>pass(r))):psort(L1.filter(r=>pass(r))),fon=!!(pf.q||pf.c||pf.a||pf.g||pf.s||(ASM()&&pf.v&&pf.v.length)),
   LQ=L0.filter(r=>pass(r)),LQm=LQ.filter(okP),LQp=LQ.filter(okM),gc=(L,k)=>{const m={};for(const r of L){const v=k(r);(m[v]=m[v]||[]).push(r)}for(const v in m)m[v]=uc(m[v]);return m},PC=PA?gc(LQp,pq):{},nil=Object.assign(MC,Object.fromEntries(MK.map(k=>[k,0])),gc(LQm,r=>r.m)),
   cnt=(sk,fn)=>{const m=new Map();for(const r of L1)if(pass(r,sk)){const v=fn(r);if(v){if(!m.has(v))m.set(v,new Set());m.get(v).add(BQ?okey(r):r.id)}}return [...m.entries()].map(([k,v])=>[k,v.size]).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))},
   CC=cnt('c',r=>r.c),DC=cnt('a',drv),SC2=LKm?cnt('s',r=>lkz(r).p?(wsl(lkz(r).p.w)||'-'):''):[],GC=new Map(cnt('g',agd)),
   chip=(k,v,lab,n)=>'<button data-pfk="'+k+'" data-pfv="'+esc(v)+'" class="'+(lab==='전체'?'all ':'')+(pf[k]===v?'on':'')+'">'+esc(lab)+(n!=null?' '+f(n):'')+'</button>',
   opt=(k,list,allLab)=>'<select data-pf="'+k+'"><option value="">'+allLab+'</option>'+list.map(([v,n])=>'<option value="'+esc(v)+'"'+(pf[k]===v?' selected':'')+'>'+esc(v)+' ('+f(n)+')</option>').join('')+(pf[k]&&!list.some(x=>x[0]===pf[k])?'<option value="'+esc(pf[k])+'" selected>'+esc(pf[k])+' (0)</option>':'')+'</select>',
   dnm=L=>L.slice().sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'ko')),gks=(LKm?['pre','t0','t1','t3']:['past','t0','n1','n2']).filter(k=>GC.get(k)||pf.g===k),/* v88 대표: 하루치 기사배정 목록에서 [전체|내일]은 같은 수라 뜻 없음 — 약속일 칸이 하나뿐이면 숨김(v101: 모든 목록) */gch=gks.length<2&&!pf.g?'':gks.map(k=>chip('g',k,GL[k],GC.get(k)||0)).join(''),
   fg=(lab,x,c)=>'<div class="fbar pf'+(c?' '+c:'')+'">'+(lab?'<span>'+lab+'</span>':'')+x+'</div>',mb=(at,K,T,C,n)=>['',...K].map(k=>'<button '+at+'="'+esc(k)+'" class="'+(k?'':'all ')+((k?T.includes(k):!T.length)?'on':'')+'">'+esc(k||'전체')+' '+f(k?C[k]||0:n)+'</button>').join(''),
   /* v101 대표: 조건 줄을 묶음으로 — 한 줄에 들어가는 만큼 나란히(기사배정 목록은 아래 asgrid) */FB=!L0.length?'':ASM()?'<div class="fbar pf"><input id="pfq" type="search" placeholder="차량번호·운송장·주문번호 검색" value="'+esc(pf.q)+'"><span>센터</span>'+opt('c',CC,'전체')+'<span>기사</span>'+asDsel(DC,new Set(L1.filter(r=>pass(r,'a')).map(r=>r.c)))+(fon?'<button data-pfk="*" data-pfv="" class="clr">필터 해제</button>':'')+'</div>':
    '<div class="pfl">'+fg('','<input id="pfq" type="search" placeholder="차량번호·운송장·주문번호 검색" value="'+esc(pf.q)+'">'+(LKm?'':'<span>센터</span>'+opt('c',CC,'전체')+'<span>기사</span>'+opt('a',dnm(DC),'전체')))+
    (gch?fg(LKm?'경과(연계 처리일부터)':'약속일',chip('g','','전체')+gch):'')+(KXm?fg('택배',chip('k','','빼고 보기',null)+chip('k','y','포함 '+f(KXn),null)):'')+
    (LKm?fg('기준 주문 상태',chip('s','','전체',null)+SC2.map(([v,n])=>chip('s',v,v,n)).join(''))+fg('센터',chip('c','','전체',null)+CC.map(([v,n])=>chip('c',v,v,n)).join(''))+fg('기준 주문 기사',chip('a','','전체',null)+dnm(DC.slice(0,15)).map(([v,n])=>chip('a',v,v,n)).join('')+(DC.length>15?'<select data-pf="a" title="건수가 적은 기사"><option value="">외 '+f(DC.length-15)+'명</option>'+dnm(DC.slice(15)).map(([v,n])=>'<option value="'+esc(v)+'"'+(pf.a===v?' selected':'')+'>'+esc(v)+' ('+f(n)+')</option>').join('')+'</select>':'')):'')+
    (MK.length>1?fg('작업유형',mb('data-mf',MK,mfs(),MC,uc(LQm))+(mfs().length?'':'<span class="mhint">여러 개 선택 가능</span>'),'mf'):'')+(PK.length>1?fg('품목',mb('data-mfp',PK,S.ddP,PC,uc(LQp))):'')+
    (fon?fg('','<button data-pfk="*" data-pfv="" class="clr">필터 해제</button>'):'')+(LKm||VW||!L.length?'':fg('루티에서 열기',cpBar(L),'cpb'))+'</div>';if(e)S.dd.l=e.l;S.cp=[...new Set(L.map(r=>r.wb).filter(Boolean))];
  const BO=BQ;let LV=L,NC=null;if(BO){const G=new Map();for(const r of L){const k=r.on?'o:'+r.on:'w:'+r.id;let g=G.get(k);if(!g)G.set(k,g=[]);g.push(r)}NC=new Map();LV=[];for(const g of G.values()){const gs=g.slice().sort((a,b)=>(!a.wb)-(!b.wb)||KOC(String(a.wb),String(b.wb)));NC.set(gs[0].id,gs.map(x=>x.wb||'미발번'));LV.push(gs[0])}LV=psort(LV)}
  S.ddL=LV;S.ddNC=NC;S.ddLK=LKm;S.ddT=tpT(S.dd.k,L0,LKm);h+='<section id="ddl"><h2>'+esc(S.dd.l)+(S.ddT?' <span class="tpl" title="화면 맨 위에서 고른 조건">상단: '+esc(S.ddT)+'</span>':'')+(mfs().length?' · '+esc(mfs().join('·')):'')+(S.ddP.length?' · '+esc(S.ddP.join('·')):'')+' <span class="ascnt">'+(BO?'주문 '+f(LV.length)+'건 · ':'')+'운송장 '+f(L.length)+'건'+'</span><small>'+/* v90 대표: 건수는 제목보다 한 단계 크게·색(v101: 모든 목록) */(fon?' (필터 전 '+(BQ?'주문 '+f(uc(L1)):f(L1.length))+'건)':'')+(!BQ&&!fon&&!KXo&&!mfs().length&&!S.ddP.length&&e&&e.c!==L.length?' (주문 '+f(e.c)+'건)':'')+(KXo?' · 택배 '+f(KXn)+'건 빼고 봄':'')+(LV.length>MAX?' 중 '+(S.ps?'정렬 순':'약속일 빠른 순')+' '+MAX+'건 표시':'')+(S.ps?' · '+psC(S.ps.i).h+(S.ps.d>0?' 오름차순':' 내림차순'):'')+' · '+(S.last?[S.last.getHours(),S.last.getMinutes(),S.last.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':')+' 기준':'')+'</small>'+(L.length&&!LKm?'<span class="seg bo" title="주문으로 보기: 같은 주문번호는 운송장번호가 가장 앞선 것 한 줄로, 옆 숫자 = 이 목록 안 같은 주문의 운송장 수. 품목은 그 주문에서 가장 빠른 운송장번호의 품목 하나"><button data-act="bo0" class="'+(BO?'':'on')+'">운송장으로 보기</button><button data-act="bo1" class="'+(BO?'on':'')+'">주문으로 보기</button></span>':'')+(ASM()?'<span class="asfb">'+FB+'</span>':'')/* v90 대표 시안: 검색·센터·기사를 제목 줄로 */+(ASM()?'':(BO&&L.length?(S.cpo=[...new Set(LV.map(r=>r.on).filter(Boolean))],'<button class="lnk" data-act="cpo">주문번호 복사 '+f(S.cpo.length)+'</button>'):'')+(L.length?'<button class="lnk" data-act="cp">운송장번호 복사 '+f(S.cp.length)+'</button><button class="lnk" data-act="xl" title="이 목록 전체를 엑셀(.xlsx)로 받기">엑셀 받기</button>':''))+'<button class="lnk" data-act="ddx">닫기</button></h2>'+
  /* v88 대표 '메뉴정리'(2026-12-23): 기사배정 목록은 일하는 순서 — 찾기·거르기(검색·센터·기사 / 작업유형·품목 / 배정값) → 체크한 건 처리 → 루티에 반영 → 아래에 복사·엑셀·루티에서 열기 */(ASM()?'<div class="asgrid">'+(gch?amRow('약속일',amChip('data-pfk="g" data-pfv','','all','전체',!pf.g)+gks.map(k=>amChip('data-pfk="g" data-pfv',k,'',GL[k]+' '+f(GC.get(k)||0),pf.g===k)).join(''),'w2'):'')+
   (amRow('작업유형',['',...(MK.length>1?MK:[])].map(k=>amChip('data-mf',k,k?'':'all',(k||'전체')+' '+f(k?MC[k]:uc(LQm)),k?mfs().includes(k):!mfs().length)).join('')+(MK.length>1&&!mfs().length?mHint([]):'')))+amRow('품목',['',...PK].map(k=>amChip('data-mfp',k,k?'':'all',(k||'전체')+' '+f(k?PC[k]||0:uc(LQp)),k?S.ddP.includes(k):!S.ddP.length)).join(''))+
   (S.asV=LV.slice(0,MAX)/* 이름 주의: S.asA·S.asB 는 약속일 구간 날짜(v92~v93 에서 겹쳐 구간이 깨졌음) */,asFlt(new Map(cnt('v',avv))))+asOut(L)+'</div>'+asBar():
   FB)+
  (L.length?(LKm?lkTab(L.slice(0,MAX)):stdTab(LV.slice(0,MAX))):'<p class="note">'+(fon?'조건에 맞는 건이 없습니다. <button data-pfk="*" data-pfv="" class="clr">필터 해제</button>':'지금은 해당 건이 없습니다.')+'</p>')+'</section>'}
 return h}
/* v77 루티 검색칸은 한 번에 50개까지(루티 화면 제한) → 50개씩 묶음. [루티에서 열기] = 주문번호 50개까지를 조건으로 담은 루티 주문 화면 주소(orderNumberKeyword 반복, 2026-12-22 실화면 확인) */
const RT50=50;function cpChunks(L){const on=[...new Set(L.map(r=>r.on).filter(Boolean))],O=[];for(let i=0;i<on.length;i+=RT50){const o=on.slice(i,i+RT50),z=new Set(o);O.push({o:o,n:L.filter(r=>z.has(r.on)).length})}return O}
const rtUrl=o=>ADM+'/order?'+'driverUnassignedOnly=false&'/* v90 대표 지적: 루티에서 열기 때 '기사배정 미처리 주문' 체크가 켜져 배정된 건이 안 보임 — v78부터 기사배정 목록이 이 조건을 주소에 넣었음, v84 이후 배정완료도 목록에 있으므로 항상 끔 */+'orderNumberSearchType=orderNumber'+o.map(x=>'&orderNumberKeyword='+encodeURIComponent(x)).join('');
/* v101 대표(2026-12-25): '운송장번호 50개씩 복사'는 [루티에서 열기]와 겹쳐 모든 목록에서 삭제(v88 에는 기사배정 목록에서만 뺐음). 묶음이 4개 넘으면 한 단추 안에 접어 줄 수를 줄임 */
function cpBar(L){if(VW)return '';const O=cpChunks(L);if(!O.length)return '';const h=O.slice(0,20).map((x,i)=>'<a class="rto" target="_blank" rel="noopener" href="'+esc(rtUrl(x.o))+'" title="이 주문들만 걸러진 루티 주문 화면을 새 탭으로 엽니다(루티 제한으로 주문번호 최대 50개씩)">'+(O.length>1?(i+1)+' · ':'')+'주문 '+x.o.length+' · 운송장 '+x.n+' ↗</a>').join('')+(O.length>20?'<span class="mute">외 '+f(O.length-20)+'묶음 — 센터 등으로 줄이세요</span>':'');
 return O.length<4?h:'<details class="rtd"><summary>50주문씩 '+f(O.length)+'묶음 ▾</summary><div>'+h+'</div></details>'}
function drawPane(){if(VW&&!S.dd)S.dd={k:'as:sel',l:'기사배정 목록 · 배정가능',bo:(S.so||{}).asg==='o'};const o=$('#pane'),oK=o?o.dataset.k:'',oB=o&&o.querySelector('.pb'),oS=oB?oB.scrollTop:0,oX=oB?oB.scrollLeft:0;if(o)o.remove();
 document.querySelectorAll('#app .num.on').forEach(b=>b.classList.remove('on'));const ph=paneHTML();if(ph)$('#app').insertAdjacentHTML('beforeend',ph);pane();
 const pn=$('#pane');if(!pn||!S.dd)return;pn.dataset.k=S.dd.k;
 const t=pn.querySelector('.lkt tr.h1 th.bz'),c1=pn.querySelector('.lkt tbody td');if(t)pn.style.setProperty('--h1h',(t.getBoundingClientRect().height-8)+'px');if(c1)pn.style.setProperty('--c1w',c1.getBoundingClientRect().width+'px');
 if(ASM()){asFix(pn);asWid(pn)}
 if(oK===S.dd.k){const pb=pn.querySelector('.pb');if(pb){pb.scrollTop=oS;pb.scrollLeft=oX}}}
/* v90 열 너비 고정: 처음 그린 표(자동 너비)를 재서 바로 그 표에 적용. 뒤에 다시 그릴 때는 stdTab 이 같은 너비를 씀 */
function asFix(pn){const O=S.asO,tb=pn.querySelector('table.asx');if(!O||!tb||asCWok(O)||!tb.querySelector('tbody tr'))return;const th=[...tb.querySelectorAll('thead th')];if(th.length!==O.length)return;
 const W={};O.forEach((i,k)=>{let w=Math.ceil(th[k].getBoundingClientRect().width)+2;const c=ASCAP[i];if(c)w=Math.min(c[1],Math.max(c[0],w));W[i]=w});S.asCW=W;S.asCWk=S.dd.k;tb.setAttribute('style',asFixS(O));tb.insertAdjacentHTML('afterbegin',asFixC(O))}
function asWid(pn){const it=pn.querySelector('.pb>*');if(it)pn.style.setProperty('--asw',it.getBoundingClientRect().width+'px')}
/* v92: 체크·배정계획 고르기는 목록 위 막대와 체크 칸만 바꿈 — 표(최대 500줄×24열)를 다시 그리지 않음 */
function ackDraw(){const pn=$('#pane'),g=pn&&pn.querySelector('.amt'),V=S.asV;if(!g||!V||!ASM()){drawPane();return}
 const fo=document.activeElement;if(fo&&pn.contains(fo))fo.blur();// 전처럼 누른 뒤 초점을 풀어 Esc 로 닫히게
 g.outerHTML=asBar();const ao=pn.querySelector('.amo');if(ao&&S.asL)ao.outerHTML=asOut(S.asL);
 pn.querySelectorAll('[data-ack]').forEach(x=>{x.checked=S.ack.has(x.dataset.ack)});const al=pn.querySelector('[data-acka]');if(al)al.checked=V.length>0&&V.every(r=>S.ack.has(r.id));asWid(pn)}
const GL={pre:'예정',t0:'오늘',t1:'1~2일',t3:'3일+',past:'오늘 이전',n1:'내일',n2:'D+2 이상'};const XLURL='https://hanunpark.github.io/zonescan/xlsx-style.min.js';
async function xl(btn){const L=S.ddL||[],LK=S.ddLK,lab=(S.dd?S.dd.l:'목록')+(S.ddT?' · '+S.ddT:'')+(mfs().length?' · '+mfs().join('·'):'')+(S.ddP&&S.ddP.length?' · 품목 '+S.ddP.join('·'):'')+(S.pf?(S.pf.c?' · '+S.pf.c:'')+(S.pf.a?' · 기사 '+S.pf.a:'')+(S.pf.g?(LK?' · 경과 ':' · 약속일 ')+GL[S.pf.g]:'')+(ASM()&&S.pf.v&&S.pf.v.length?' · 배정계획 '+S.pf.v.join('·'):'')+(S.pf.s?' · 기준 '+S.pf.s:'')+(S.pf.q?' · 검색 '+S.pf.q:''):'');if(!L.length||btn.disabled)return;const o=btn.textContent;btn.disabled=true;btn.textContent='만드는 중…';
 const td=today(),dd=d=>d?Math.round((new Date(td+'T00:00:00')-new Date(d+'T00:00:00'))/864e5):'',st=wsTxt,
  ag=asgTxt,mm=r=>r.rq&&r.rq!==r.ap?'불일치':'';
 let H,R;
 if(LK){H=['누락 구분','차량번호','약속일','기준 유형','기준 운송장','기준 상태','기준 처리일','누락 유형','누락 운송장','누락 상태','배정 기사','경과(일)','센터','주소','주문번호','판매처','품목','지정일','지정일 불일치','주문상태','배정·일정','기사배정일','출고일','완료일','완료 기사','접수일','주문일'];
  R=L.map(r=>{const z=S.LK[r.id]||{k:'',p:null,since:''},q=z.p;return [z.k+(z.pd?'(짝 '+z.pd+')':''),r.rc||'',r.ap||'',q?q.m:'',q?q.wb||'미발번':'',q?st(q):'',z.since||'',r.m,r.wb||'미발번',st(r),r.mdn||r.d||'',dd(z.since),r.c,r.ra||'',r.on||'',r.v,r.p,r.rq||'',mm(r),OS[r.o]||r.o||'',ag(r),r.ad||'',r.od||'',r.wd||'',r.cd||'',r.dt||'',r.ord||'']})}
 else{H=['운송장번호','주문번호','판매처','센터','수취인','주소','품목','작업유형','약속일','지정일','지정일 불일치','주문상태','운송장상태','배정·일정','배정 기사','기사배정일','출고일','완료일','완료 기사','접수일','주문일'];
  R=L.map(r=>[r.wb||'미발번',r.on||'',r.v,r.c,r.rc||'',r.ra||'',pOf(r),r.m,r.ap||'',r.rq||'',mm(r),OS[r.o]||r.o||'',st(r),ag(r),r.mdn||r.d||'',r.ad||'',r.od||'',r.wd||'',r.cd||'',r.dt||'',r.ord||'']);if(KXC(L)){H=H.concat(['택배사','택배 송장번호','배송조회']);R=R.map((x,i)=>x.concat([L[i].dco||'',L[i].dwn||'',L[i].dts||'']))}if(ASM()){H=H.concat(['짝','사고건','재약속 횟수','배정 조건','우선순위','배정계획','담당의견','상품명']);R=R.map((x,i)=>x.concat([prTxt(L[i]),L[i].ap&&L[i].ap<td?'사고건':'',L[i].rs||'',L[i].as||L[i].asn||'조건 미충족',(S.AV[avKey(L[i])]||{}).p||'',(S.AV[avKey(L[i])]||{}).v||'',spTxt(L[i]),L[i].gn||'']))}if(ASM()){/* v82 기사배정 목록 엑셀 = 화면 컬럼 순서 */const W=['운송장번호','주문번호','판매처','센터','수취인','주소','품목','작업유형','짝','약속일','지정일','지정일 불일치','기사배정일','배정 기사','사고건','재약속 횟수','우선순위','배정계획','담당의견','주문상태','운송장상태','접수일','배정 조건','택배사','배송조회','주문일','상품명'].map(n=>H.indexOf(n)).filter(k=>k>=0);H=W.map(k=>H[k]==='배송조회'?'택배상태':H[k]);R=R.map(x=>W.map(k=>x[k]))}if(S.ddNC){H.splice(1,0,'같은 주문 운송장 수');R=R.map((x,i)=>{const n=S.ddNC.get(L[i].id);x.splice(1,0,n?n.length:1);return x})}}
 const t=S.last||new Date(),p=n=>String(n).padStart(2,'0'),stamp=t.getFullYear()+p(t.getMonth()+1)+p(t.getDate())+'_'+p(t.getHours())+p(t.getMinutes()),
  base=lab.replace(/\[택배\]\s*/,'택배_').replace(/\s*·\s*/g,'_').replace(/[^0-9A-Za-z가-힣_]+/g,'')+'_'+stamp,
  save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
 try{if(!window.__XLS){const r=await fetch(XLURL,{cache:'force-cache'});if(!r.ok)throw Error('HTTP '+r.status);window.__XLS=(new Function((await r.text())+';return XLSX'))()}
  const X=window.__XLS,ws=X.utils.aoa_to_sheet([H].concat(R));
  ws['!cols']=H.map((h,i)=>{let w=h.length*2+2;for(const x of R.slice(0,400)){const v=x[i]==null?'':String(x[i]);let n=0;for(const ch of v)n+=ch.charCodeAt(0)>255?2:1;if(n+2>w)w=n+2}return {wch:Math.min(w,40)}});
  {const E=X.utils.encode_cell,nr=x=>String(x||'').replace(/[\s-]/g,'').toUpperCase(),thin={style:'thin',color:{rgb:'E6E8EF'}},gb={style:'medium',color:{rgb:'565B70'}},
    SC={na:['D23B3A','FFFFFF'],wt:['F2B52B','3D2A00'],ou:['4B5FE0','FFFFFF'],dn:['0F8A45','FFFFFF'],cx:['E6E8EF','8B90A3']},stc=r=>r.x?'cx':r.e?'dn':r.g?'ou':r.a?'wt':'na',
    zn=i=>LK?(i>=3&&i<=6?'b':i>=7&&i<=10?'m':''):'',ZF={b:'E6F6EC',m:'FDEAEA'},ZT={b:'0A7D3C',m:'C0302F'},cell=(r,c)=>{const k=E({r:r,c:c});if(!ws[k])ws[k]={t:'s',v:''};return ws[k]};
   H.forEach((h,i)=>{const z=zn(i);cell(0,i).s={font:{bold:true,color:{rgb:z?ZT[z]:'171A26'}},fill:{fgColor:{rgb:z?ZF[z]:'F1F3F8'}},border:{bottom:gb},alignment:{vertical:'center'}}});
   let pv=null,band=false;
   L.forEach((r,j)=>{const z0=LK?(S.LK[r.id]||{}):null,v=nr(r.rc)+(LK?'|'+r.ap:''),nv=v!==pv;if(nv&&j)band=!band;pv=v;
    const OF=!LK&&S.ddNC?1:0,stI=LK?{5:z0&&z0.p,9:r}:{[12+OF]:r};
    for(let i=0;i<H.length;i++){const z=zn(i),o={font:{},fill:{fgColor:{rgb:z?ZF[z]:(band?'F1F3F8':'FFFFFF')}},border:{bottom:thin}};if(nv&&j)o.border.top=gb;
     if(stI[i]){const c=SC[stc(stI[i])];o.fill={fgColor:{rgb:c[0]}};o.font={bold:true,color:{rgb:c[1]}}}
     if(LK&&i===0)o.font={bold:true,color:{rgb:'C0302F'}};
     if((LK&&i===8)||(!LK&&i===0)||(i===(LK?1:4+OF)&&nv))o.font.bold=true;
     if(LK&&i===11&&typeof R[j][11]==='number'&&R[j][11]>=2)o.font={bold:true,color:{rgb:'C0302F'}};
     cell(j+1,i).s=o}});
   ws['!rows']=[{hpt:20}]}
  ws['!autofilter']={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:R.length,c:H.length-1}})};
  const info=X.utils.aoa_to_sheet([['목록',lab+(!LK&&S.ddNC?' · 주문으로 보기':'')],[!LK&&S.ddNC?'건수(주문)':'건수(운송장)',R.length],['기준 시각',t.toLocaleString('ko-KR',{hour12:false})],['거래처',sname()],['조회 기간('+PBL()+')',S.from||S.to?(S.from||'')+' ~ '+(S.to||''):'전체'],['센터',S.center||'전체'],...(S.dd&&/^a[st]:/.test(S.dd.k)?[['상단 거르기','적용 안 됨(기사배정 목록은 상단 기간·품목·유형과 무관)']]:LK?[['상단 거르기','품목·주문유형·작업유형 적용 안 됨(연계주문 누락은 상단 품목·유형과 무관)']]:[['상단 거르기',tpS(L)||'전체']]),['대시보드',(($('#ver')||{}).textContent||'')]].concat(LK?[['연계주문 기준','판매처·수취인(차량번호)·약속일이 같은 교체출고·교체회수 중 한쪽만 기사배정(배정 누락) 또는 출고(출고 누락)된 건(연기로 반납중·반납완료된 기존 교체출고는 빼고 새 교체출고와 묶음), 약속일 오늘−'+LKD[0]+'일 ~ +'+LKD[1]+'일']]:[]));info['!cols']=[{wch:16},{wch:60}];
  const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,'목록');X.utils.book_append_sheet(wb,info,'조건');
  save(new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),base+'.xlsx');btn.textContent='받음 ✓'}
 catch(e){const q=v=>{v=v==null?'':String(v);if(typeof v==='string'&&/^[=+@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  save(new Blob(['\ufeff'+[H].concat(R).map(x=>x.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),base+'.csv');btn.textContent='CSV로 받음';btn.title='엑셀 도구를 받지 못해 CSV로 저장했습니다('+(e.message||e)+'). 엑셀에서 바로 열립니다.'}
 setTimeout(()=>{btn.disabled=false;btn.textContent=o},2500)}
function pane(){const sec=$('#ddl');document.body.classList.toggle('pnon',!!sec);document.body.classList.toggle('pnbig',!!(sec&&S.pnBig));if(!sec)return;
 const P=document.createElement('div');P.id='pane';P.setAttribute('role','region');P.setAttribute('aria-label','운송장 내역');sec.parentNode.insertBefore(P,sec);P.appendChild(sec);
 const h2=sec.querySelector('h2');h2.classList.add('ph');const pb=document.createElement('div');pb.className='pb';while(h2.nextSibling)pb.appendChild(h2.nextSibling);sec.appendChild(pb);
 h2.querySelectorAll('.lnk').forEach(b=>{b.classList.remove('lnk');if(b.dataset.act==='ddx'){b.textContent=VW?'✕ 배정가능 목록으로':'✕ 닫기';b.title=VW?'처음 목록으로 (Esc)':'닫기 (Esc)';if(VW&&S.dd&&S.dd.k==='as:sel')b.hidden=true}});
 const sp=document.createElement('span');sp.className='sp';const cp=h2.querySelector('[data-act=cp]'),x=h2.querySelector('[data-act=ddx]');h2.insertBefore(sp,cp||x);
 const big=document.createElement('button');big.dataset.act='big';big.textContent=S.pnBig?'⤡ 작게':'⤢ 크게';if(!VW)h2.insertBefore(big,x);
 if(S.ddBack&&S.ddBack.length){const bk=document.createElement('button');bk.dataset.act='back';bk.title='이전 목록';bk.textContent='← 뒤로';h2.insertBefore(bk,h2.firstChild)}
 if(S.dd)document.querySelectorAll('[data-dd]').forEach(b=>{if(b.dataset.dd===S.dd.k)b.classList.add('on')})}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.pf){if(!S.pf)S.pf={q:'',c:'',a:'',g:'',s:''};S.pf[t.dataset.pf]=t.value;drawPane()}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='pfq'){clearTimeout(S.pfT);S.pfT=setTimeout(()=>{if(!S.pf)S.pf={q:'',c:'',a:'',g:'',s:''};S.pf.q=t.value;const ps=t.selectionStart;drawPane();const n=$('#pfq');if(n){n.focus();try{n.setSelectionRange(ps,ps)}catch(x){}}},250)}});
document.addEventListener('keydown',e=>{const tg=e.target&&e.target.tagName;if(e.key==='Escape'&&/^(INPUT|SELECT|TEXTAREA)$/.test(tg||'')){if(e.target.id==='pfq'&&e.target.value){e.target.value='';if(S.pf){S.pf.q='';drawPane();const n=$('#pfq');if(n)n.focus()}}return}if(e.key==='Escape'&&S.dd){S.dd=null;S.ddBack=[];drawPane()}});
/* v82 대표: 14시 기준 익일 배정대상 마감 — 14시가 되면(그날 아직 확인 안 했으면) 팝업, [확인]을 눌러야 닫힘. PC마다 하루 한 번 */
function close14(){if(VW||document.querySelector('#c14m'))return;const n=new Date(),td=today();if(n.getHours()<14)return;let k='';try{k=localStorage.getItem('rcDashC14')||''}catch(e){}if(k===td)return;
 const m=document.createElement('div');m.id='c14m';m.innerHTML='<div class="c14b" role="alertdialog" aria-modal="true"><h3>익일 배정리스트 마감 시작</h3><p>14시가 되었습니다. 내일('+esc(addD(td,1))+') 기사배정 대상 목록을 마감합니다.</p><button type="button" id="c14ok">확인</button></div>';document.body.appendChild(m);
 m.querySelector('#c14ok').onclick=()=>{try{localStorage.setItem('rcDashC14',td)}catch(e){}m.remove()};m.querySelector('#c14ok').focus()}
function tick(){if(S.dead)return;close14();const el=$('#stamp'),pb=$('#pb');if(!el)return;
 if(S.busy){const cur=LP.plan.find(k=>LP.st[k].s==='now')||LP.plan.find(k=>LP.st[k].s==='wt')||'',x=LP.st[cur]||{},pc=lpPct();
  el.className='busy';el.innerHTML='<button class="stopx" data-stop="1" title="불러오기 중단">중단</button><span class="ldsp"></span>불러오는 중'+(cur?'<span class="ldx"> · '+esc(cur)+(x.t>1?' '+Math.min(x.d+1,x.t)+'/'+x.t:'')+'</span>':'')+' · '+pc+'%';el.title=cur;
  if(pb){pb.hidden=false;pb.firstChild.style.width=Math.max(pc,3)+'%'}
  if(!S.rows.length){const sec=Math.round((Date.now()-LP.t0)/1000);
   $('#app').innerHTML='<div class="ldf"><div class="ldbig"></div><h3>데이터를 불러오는 중입니다</h3><p>'+esc(sname())+(S.center?' · '+esc(S.center):'')+' · '+(S.from||S.to?PBL()+' '+esc(S.from||'처음')+' ~ '+esc(S.to||'현재'):'전체 기간')+'</p><div class="ldbar"><i style="width:'+Math.max(pc,3)+'%"></i></div><div class="ldst">'+LP.plan.map((k,i)=>{const y=LP.st[k];return '<div class="'+(y.s==='now'?'ldcur':'')+'"><span class="ldck '+y.s+'">'+(y.s==='ok'?'✓':i+1)+'</span>'+esc(k)+'<span class="ldr">'+(y.s==='wt'?'대기':y.t?Math.min(y.d+(y.s==='ok'?0:1),y.t)+' / '+y.t:'')+'</span></div>'}).join('')+'</div><p class="ldft">받은 건수 '+f(LP.n)+'건 · 경과 '+sec+'초</p><button class="stopb" data-stop="1">불러오기 중단</button><p class="ldft">거래처·기간·센터를 잘못 골랐다면 중단한 뒤 바꾸거나, 위에서 바로 바꾸면 지금 불러오기를 멈추고 새로 받습니다.</p></div>'}
  return}
 el.className=S.err?'err':'';el.title='';if(pb)pb.hidden=true;
 const p2=n=>String(n).padStart(2,'0'),L=S.last,sameDay=L&&L.toDateString()===new Date().toDateString(),t=L?(sameDay?'':p2(L.getMonth()+1)+'-'+p2(L.getDate())+' ')+p2(L.getHours())+':'+p2(L.getMinutes())+':'+p2(L.getSeconds()):'-',am=L?Math.floor((Date.now()-L.getTime())/60000):0,ago=!L?'':am<1?'방금':am<60?am+'분 전':Math.floor(am/60)+'시간 '+(am%60)+'분 전';if(!S.err&&L&&am>=30)el.className='old';
 let n=S.dup?'중복 탭 · 자동 꺼짐':spanD(S.from,S.to)>mx()&&S.min?mx()+'일 초과 · 자동 꺼짐':'자동 꺼짐';if(S.next&&document.hidden)n='탭 복귀 시 갱신';else if(S.next){const s=Math.max(0,Math.round((S.next-Date.now())/1000));n='다음 '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
 const rc=S.doneAt&&Date.now()-S.doneAt<2500&&!S.err;el.innerHTML='<i></i>'+(rc?'<b class="okb">'+(VW?'확인함':'갱신됨')+'</b> ':'')+(VW?'루티 자료 기준':'최종 갱신')+' <b class="lut">'+t+'</b>'+(ago&&!rc?'<span class="ago">'+ago+'</span>':'')+(n==='자동 꺼짐'?'':'<span class="nx">'+n+'</span>')}
const reset=()=>{S.pq=S.cq=null},/* 상단 택배·배송회수를 바꾸면 항목 버튼은 처음으로 — 기사배정 목록은 상단과 무관해 그대로 둠 */sfK=()=>S.sf&&S.sf.asg?{asg:S.sf.asg}:{};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-stop]'))stopLoad()});
$('#re').onclick=()=>{const a=$('#df').value,b=$('#dt').value;if(rT&&(a!==S.from||b!==S.to)&&!((a&&a<'2020-01-01')||(b&&b<'2020-01-01')||(a&&b&&a>b))){clearTimeout(rT);rT=0;setRange(a,b)}else load()};
// v69 처리할 일: 거르기·새 할 일·연결 설정·줄 눌러 열기
$('#app').addEventListener('click',e=>{const b=e.target.closest('[data-otf],[data-otn],[data-otc],[data-otid]');if(!b)return;if(b.dataset.otf){const i=b.dataset.otf.indexOf('|');S.T.f[b.dataset.otf.slice(0,i)]=b.dataset.otf.slice(i+1);draw()}else if(b.dataset.otn)otModal('');else if(b.dataset.otc)otCfgModal();else if(b.dataset.otid)otModal(b.dataset.otid)});
$('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.sh!==undefined){let H={};try{H=JSON.parse(localStorage.getItem('rcDashHide')||'{}')||{}}catch(x){}if(H[b.dataset.sh])delete H[b.dataset.sh];else H[b.dataset.sh]=1;try{localStorage.setItem('rcDashHide',JSON.stringify(H))}catch(x){}draw();return}
 if(b.dataset.tkm){S.tkm=b.dataset.tkm;S.tk=S.tkm==='only';S.sf=sfK();try{localStorage.setItem('rcDashTkm',S.tkm);localStorage.setItem(LK('rcDashSf'),JSON.stringify(S.sf))}catch(x){}reset();draw()/* v101 점검 8번: 열어 둔 목록은 닫지 않고 새 조건으로 다시 거름 */}
  else if(b.dataset.clr){const k=b.dataset.clr,z=k==='*';if(z||k==='p')S.prod=[];if(z||k==='tsc')S.tsc=[];if(z||k==='tmt')S.tmt=[];if(z||k==='tkm'){S.tkm='all';S.tk=false;try{localStorage.setItem('rcDashTkm','all')}catch(x){}}reset();draw()}
  else if(b.dataset.act==='wt')wtModal();
  else if(b.dataset.act==='soall'){S.so={};for(const k of SOK)S.so[k]=S.tpo;S.byOrd=S.tpo==='o';if(S.dd)S.dd.bo=S.byOrd;try{localStorage.setItem(LK('rcDashSo'),JSON.stringify(S.so));localStorage.setItem(LK('rcDashByOrd'),S.byOrd?'1':'0')}catch(x){}draw();const q=$('[data-act="soall"]');if(q){q.textContent='✓ 모든 항목을 '+(S.tpo==='o'?'주문':'운송장')+' 기준으로 바꿈';setTimeout(()=>{if(q.isConnected)q.textContent=SOL()},2500)}}
  else if(b.dataset.vsu){const u='https://hanunpark.github.io/zonescan/dash.html#s='+encodeURIComponent(S.seller||'')+'&c='+encodeURIComponent(b.dataset.vsu);const ok=()=>{b.textContent='✓ 복사됨';setTimeout(()=>{b.textContent='주소'},2500)};try{navigator.clipboard.writeText(u).then(ok,()=>{window.prompt('주소를 복사하세요',u)})}catch(x){window.prompt('주소를 복사하세요',u)}}
 else if(b.dataset.tpo){S.tpo=b.dataset.tpo;try{localStorage.setItem(LK('rcDashTpo'),S.tpo)}catch(x){}reset();draw()}
 else if(b.dataset.tsc!==undefined){S.tsc=mTog(S.tsc,b.dataset.tsc);S.sf=sfK();try{localStorage.setItem(LK('rcDashSf'),JSON.stringify(S.sf))}catch(x){}reset();draw()}
 else if(b.dataset.tmt!==undefined){S.tmt=mTog(S.tmt,b.dataset.tmt);reset();draw()}
 else if(b.dataset.p!==undefined){S.prod=mTog(S.prod,b.dataset.p);reset();draw()}
 else if(b.dataset.tab){S.tab=b.dataset.tab;try{localStorage.setItem('rcDashTab',S.tab)}catch(x){}const tp=document.querySelectorAll('#app .tp');document.querySelectorAll('#app .tabs button[data-tab]').forEach((x,i)=>{const on=x.dataset.tab===S.tab;x.classList.toggle('on',on);if(tp[i])tp[i].hidden=!on})}
 else if(b.dataset.mf!==undefined){S.ddM=mTog(mfs(),b.dataset.mf);drawPane()}else if(b.dataset.mfp!==undefined){S.ddP=mTog(S.ddP||[],b.dataset.mfp);drawPane()}
 else if(b.dataset.ps!==undefined){const i=+b.dataset.ps;S.ps=!S.ps||S.ps.i!==i?{i:i,d:1}:S.ps.d>0?{i:i,d:-1}:null;drawPane()}
 else if(b.dataset.pfk!==undefined){if(b.dataset.pfk==='*')S.pf=null;else{if(!S.pf)S.pf={q:'',c:'',a:'',g:'',s:''};S.pf[b.dataset.pfk]=b.dataset.pfk==='v'?mTog(S.pf.v||[],b.dataset.pfv):b.dataset.pfv}drawPane()}
 else if(b.dataset.sf!==undefined){if(!S.sf)S.sf={};S.sf[b.dataset.sf]=b.dataset.sv;try{localStorage.setItem(LK('rcDashSf'),JSON.stringify(S.sf))}catch(x){}draw()}
 else if(b.dataset.so!==undefined){const k=b.dataset.so,v=b.dataset.sov;if(!S.so)S.so={};S.so[k]=k==='td'&&S.so[k]===v?'':v;if(VW&&S.dd)S.dd.bo=v==='o';try{localStorage.setItem(LK('rcDashSo'),JSON.stringify(S.so))}catch(x){}draw()}
 else if(b.dataset.dd!==undefined){const k=b.dataset.dd;S.ddM=[];S.ddP=[];S.pf=null;S.ps=null;if(!S.ddBack)S.ddBack=[];if(S.dd&&S.dd.k!==k)S.ddBack.push(S.dd);else if(!S.dd)S.ddBack=[];S.dd={k:k,l:(S.DD[k]||{}).l||''};if(b.dataset.od)S.dd.bo=true;drawPane();if(VW)$('#pane').scrollIntoView({block:'start'})}
  else if(b.dataset.act==='big'){S.pnBig=!S.pnBig;drawPane()}
  else if(b.dataset.act==='back'){S.ddM=[];S.ddP=[];S.pf=null;S.dd=(S.ddBack||[]).pop()||null;drawPane()}
 else if(b.dataset.asm){S.asM=b.dataset.asm;draw()}
 else if(b.dataset.ast!==undefined){S.asT=mTog(S.asT||[],b.dataset.ast);draw()}
 else if(b.dataset.ass){S.asSel=b.dataset.ass==='1';draw()}
 else if(b.dataset.act==='asr'){if(S.busy||S.asBusy)return;S.asBusy=true;draw();asQuick().catch(()=>{}).then(()=>{S.asBusy=false;draw()})}
 else if(b.dataset.act==='xl')xl(b);
 else if(b.dataset.act==='asd')asDrv(b);
 else if(b.dataset.act==='asg')asgModal();else if(b.dataset.act==='cxl')asCxl();else if(b.dataset.act==='aql')aqList();else if(b.dataset.act==='aqa')aqApply();else if(b.dataset.act==='aqx'){const ks=[...new Set((S.ddL||[]).filter(r=>S.ack.has(r.id)).map(aqKey))].filter(k=>AQ.items[k]);if(ks.length)cfm('체크한 주문 '+ks.length+'건을 루티전송 대기에서 뺄까요? (루티에는 영향 없음)','빼기').then(ok=>{if(ok){aqDel(ks);S.aqMsg='전송 대기에서 '+ks.length+'건 뺐습니다';drawPane()}})}
 else if(b.dataset.spo!==undefined){const r=(S.ddL||[]).find(x=>x.id===b.dataset.spo);if(r)spModal(r)}
 else if(b.dataset.asb!==undefined){S.asPick=S.asPick===b.dataset.asb?null:b.dataset.asb;ackDraw()}
 else if(b.dataset.act==='asap'){const L=(S.ddL||[]).filter(r=>S.ack.has(r.id));if(!L.length||S.asPick==null)return;const v=S.asPick;/* v88 대표: 확정·보류·불가·지우기 누르면 확인 창 *//* v88 대표 '추천대로 변경': [배정계획 저장]·'배정계획' 문구 */cfm('선택한 '+f(L.length)+'건의 배정계획을 '+(v?"'"+v+"'"+(v==='확정'?'으로':'로')+' 저장하':'지우')+'시겠습니까? (루티에는 전송되지 않습니다)','확인').then(ok=>{if(!ok)return;b.disabled=true;avSet(L,v).then(n=>{S.ack.clear();S.asPick=null;drawPane()},x=>{b.disabled=false;alert('배정 값 저장 실패: '+x.message)})})}
 else if(b.dataset.act==='bo0'||b.dataset.act==='bo1'){S.byOrd=b.dataset.act==='bo1';if(S.dd)S.dd.bo=S.byOrd;try{localStorage.setItem(LK('rcDashByOrd'),S.byOrd?'1':'0')}catch(x){}drawPane()}
 else if(b.dataset.act==='ddx'){S.dd=null;S.ddBack=[];S.ddM=[];S.ddP=[];S.pf=null;drawPane()}
 else if(b.dataset.act==='cpo'){const L=S.cpo||[],t=L.join('\n'),ok=()=>{b.textContent='복사됨 ('+L.length+'건)'};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{});else{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
 else if(b.dataset.act==='cp'){const t=S.cp.join('\n'),ok=()=>{b.textContent='복사됨 ('+S.cp.length+'건)'};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{});else{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
 else if(b.dataset.act==='full'){load(true)}
 else if(b.dataset.act==='ib'){S.ibV=!S.ibV;try{localStorage.setItem(LK('rcDashIbV'),S.ibV?'1':'0')}catch(x){}draw()}
 else if(b.dataset.act==='drc'){S.drcH=!S.drcH;try{localStorage.setItem(LK('rcDashDrcHide'),S.drcH?'1':'0')}catch(x){}draw()}
 else if(b.dataset.dsr){S.dsr=b.dataset.dsr;draw()}
 else if(b.dataset.dsx!==undefined){if(!S.dsx)S.dsx={};S.dsx[b.dataset.dsx]=!S.dsx[b.dataset.dsx];draw()}
 else if(b.id==='vx'){S.d1=S.d2='';S.dvRows=null;S.dvMsg='';draw()}};
$('#app').onchange=e=>{if(e.target.id==='asa'||e.target.id==='asb'){const a=$('#asa').value,b=$('#asb').value;if(a&&b&&a>='2020-01-01'&&b>='2020-01-01'){const o=e.target.id==='asa';S.asM='rg';S.asA=!o&&a>b?b:a;S.asB=o&&a>b?a:b;draw()}return}if(e.target.id==='bc'){S.bc=e.target.value;draw();return}if(e.target.id!=='v1'&&e.target.id!=='v2')return;S.d1=$('#v1').value;S.d2=$('#v2').value;if((S.d1&&S.d2)||(!S.d1&&!S.d2))detail()};
$('#sel').onchange=async e=>{const v=e.target.value;if(S.busy){await stopLoad();S.err=''}
 {const A=S.ALL;if(A&&A.k===allKey('')&&Date.now()-A.last.getTime()<60*60e3){const nm=(S.sellers.find(x=>String(x.id)===String(v))||{}).name,hasId=A.rows.some(r=>r.sid),fs=L=>!L?L:!v?L:L.filter(r=>hasId?r.sid===String(v):r.v===nm);const R=fs(A.rows);
  if(!v||R.length){S.seller=v;S.center='';try{localStorage.setItem(LK('rcDashCenter'),'');localStorage.setItem(LK('rcDashSeller'),JSON.stringify({id:S.seller,name:sname()}))}catch(x){}reset();
   S.rows=R;S.tdRows=fs(A.td);S.lkRows=fs(A.lk);S.tdLeak=A.tdLeak;S.cache=v?null:A.cache;S.lc=A.lc;S.last=A.last;S.dvRows=null;S.dvMsg='';S.dvSeq=(S.dvSeq||0)+1;S.err='';
   S.pgInfo=v?'전체 거래처로 받은 데이터('+[A.last.getHours(),A.last.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':')+')에서 걸러 표시 — 다시 받지 않음':A.pg;$('#cen').value='';arm();draw();if(S.d1&&S.d2&&S.d1<=S.d2&&(S.from||S.to))setTimeout(detail,0);return}}}
 S.seller=v;S.center='';try{localStorage.setItem(LK('rcDashCenter'),'')}catch(x){}reset();try{localStorage.setItem(LK('rcDashSeller'),JSON.stringify({id:S.seller,name:sname()}))}catch(x){}S.rows=[];S.cache=null;S.tdRows=S.lkRows=S.dvRows=null;S.dvMsg='';S.dvSeq=(S.dvSeq||0)+1;S.lc=null;S.pgInfo='';$('#app').innerHTML='';load()};
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function askPw(){return new Promise(res=>{const m=document.createElement('div');m.id='pwm';m.innerHTML='<form><h3>마스터 관리자 확인</h3><p>'+mx()+'일을 넘는 기간(전체 기간 포함)은 서버 부담이 커서 마스터 관리자만 조회할 수 있습니다. 비밀번호를 입력해 주세요.</p><input type="password" autocomplete="off" placeholder="비밀번호"><p class="er"></p><div><button type="button">취소</button><button type="submit" class="pri">확인</button></div></form>';document.body.appendChild(m);const i=m.querySelector('input'),done=v=>{m.remove();res(v)};i.focus();m.querySelector('button[type=button]').onclick=()=>done(false);m.querySelector('form').onsubmit=async e=>{e.preventDefault();let ok=false;try{ok=await sha('rc|'+i.value)===PWH}catch(x){}if(ok)done(true);else{m.querySelector('.er').textContent='비밀번호가 맞지 않습니다.';i.value='';i.focus()}}})}
async function setRange(fr,to){if(S.busy)await stopLoad();
 if(spanD(fr,to)>mx()&&!S.master){if(!await askPw()){$('#df').value=S.from;$('#dt').value=S.to;return}S.master=true}
 S.from=fr;S.to=to;S.fol=S.pb==='dt'&&!!to&&to===today();{const R=defR('ap');S.apDef=S.pb==='ap'&&fr===R[0]&&to===R[1]}$('#df').value=fr;$('#dt').value=to;reset();S.cache=null;load()}
let rT=0;const rDeb=()=>{clearTimeout(rT);rT=setTimeout(()=>{const a=$('#df').value,b=$('#dt').value;if((a&&a<'2020-01-01')||(b&&b<'2020-01-01')||(a&&b&&a>b)){$('#df').value=S.from;$('#dt').value=S.to;return}if(a!==S.from||b!==S.to)setRange(a,b)},800)};$('#df').onchange=rDeb;$('#dt').onchange=rDeb;
$('#dx').onclick=()=>setRange('','');
$('#cen').onchange=async e=>{const v=e.target.value;if(S.busy){await stopLoad();S.err=''}S.center=v;try{localStorage.setItem(LK('rcDashCenter'),S.center)}catch(x){}reset();S.dd=null;if(sc()!==S.lc)S.cache=null;
 if((S.lc===''&&S.center)||(S.lc!==null&&S.lc===sc())){draw();return}
 load()};
$('#iv').onchange=e=>{S.min=+e.target.value;try{localStorage.setItem('rcDashMin2',String(S.min))}catch(x){}arm();if(S.rows.length)draw();else tick()};
$('#cfg').onclick=()=>wtModal();
$('#snap').onclick=()=>{const sb=$('#snap'),sm=$('#snapmsg'),p2=n=>String(n).padStart(2,'0'),now=new Date(),hm=p2(now.getHours())+':'+p2(now.getMinutes())+':'+p2(now.getSeconds()),say=(k,t)=>{if(!sm)return;clearTimeout(sm._t);sm.className=k;sm.textContent=t;void sm.offsetWidth;sm.classList.add('fl');sm._t=setTimeout(()=>{sm.textContent='';sm.className=''},k==='bad'?15000:8000)};
 if(!S.rows.length&&!S.last){say('bad','⚠ 아직 불러온 자료가 없어 저장하지 않았습니다');return}
 sb.disabled=true;try{const d=document.documentElement.cloneNode(true);d.querySelectorAll('script,.ctl,.tabs,.lnk,.dv,#ddl,#pane,#pb,#odt,.odtc,#tmd').forEach(n=>n.remove());d.querySelectorAll('.tp').forEach(n=>{n.removeAttribute('hidden');const t=n.querySelector('h3');if(t)t.style.display='block'});
 const st=d.querySelector('#stamp');if(st&&S.last)st.textContent='스냅샷 '+S.last.toLocaleString('ko-KR',{hour12:false})+(S.center?' · '+S.center:'');
 const a=document.createElement('a'),p=n=>String(n).padStart(2,'0'),t=S.last||new Date();a.href=URL.createObjectURL(new Blob(['<!doctype html>'+d.outerHTML],{type:'text/html'}));a.download=sname().replace(/[^0-9A-Za-z가-힣]+/g,'')+'_대시보드_'+t.getFullYear()+p(t.getMonth()+1)+p(t.getDate())+'_'+p(t.getHours())+p(t.getMinutes())+'.html';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
 say('ok','✓ 저장했습니다 · '+a.download+' · '+hm+' (내려받기 폴더)')}catch(e){say('bad','⚠ 저장하지 못했습니다: '+(e&&e.message||e))}finally{setTimeout(()=>{sb.disabled=false},800)}};
fillSel();const ready=VW?Promise.resolve():sellers();
const IV=setInterval(()=>{if(S.next&&Date.now()>=S.next&&!S.busy&&!document.hidden)load();else tick()},1000);
let bc=null;if(!VW)try{bc=new BroadcastChannel('rcDash');bc.onmessage=e=>{if(e.data==='hello'&&!S.dup)bc.postMessage('here');else if(e.data==='here'&&!S.last&&!S.busy)S.dup=true};bc.postMessage('hello')}catch(e){}
setTimeout(()=>{if(S.dup){$('#iv').disabled=true;$('#app').innerHTML='<div class="dupn"><h3>이 대시보드가 다른 탭에 이미 열려 있습니다</h3><p>서버 부담을 줄이기 위해 이 탭은 자동으로 조회하지 않습니다.<br>먼저 열어 둔 탭을 사용하시고, 꼭 필요할 때만 오른쪽 위 [새로고침]을 눌러 주세요.</p></div>';tick()}else ready.then(()=>{fillSel();load()},()=>load())},bc?400:0);
window.__rcKill=()=>{S.dead=true;clearInterval(IV);try{if(bc)bc.close()}catch(e){}if(S.ac)S.ac.abort()};
}

if(window.TC_APP_BOOT){window.TC_APP_BOOT(dash);return}
if(location.host!=='admin-staging.flowfix.co.kr'){alert('스테이징용 주문현황입니다. 루티 스테이징(admin-staging.flowfix.co.kr)에 로그인한 탭에서 눌러주세요.');return}
var w=window.__RC_SAME_TAB?window:(window.__RC_W&&!window.__RC_W.closed?window.__RC_W:window.open('','redcapDashStg'));window.__RC_W=null;
if(!w){alert('팝업이 차단되었습니다. 주소창 오른쪽의 팝업 차단 아이콘에서 허용한 뒤 다시 눌러주세요.');return}
var ic=(document.querySelector('link[rel~="icon"]')||{}).href||(location.origin+'/favicon.ico');
w.document.open();w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>[스테이징] 주문현황 대시보드</title><link rel="icon" href="'+String(ic).replace(/["<>]/g,'')+'"></head><body><script>('+dash.toString()+')()<\/script></body></html>');w.document.close();
if(window.__RCC){try{var x=w.document.getElementById('ver');if(x)x.textContent+=' · 저장본(서버 연결 안 됨)'}catch(e){}}window.__RCC=0;
})()