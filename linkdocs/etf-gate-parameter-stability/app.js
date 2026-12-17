(async()=>{
'use strict';
const assetRoot=window.RESEARCH_BASE||new URL('.',document.currentScript.src).href;
await window.RESEARCH_CATALOG_READY;
const $=id=>document.getElementById(id),C=window.RESEARCH_CATALOG,root=assetRoot;
const colors=['#299d8d','#3e83b1','#c57153','#c6a04b','#8f70af','#749251','#56a3b8','#c88d9f','#77695c','#718e9b'];let A=null,token=0,revision=0;
const num=x=>Number.isFinite(x)?x.toFixed(2):'—',pct=x=>Number.isFinite(x)?(100*x).toFixed(2)+'%':'—';
const rows=(columns)=>columns?Array.from({length:Object.values(columns)[0]?.length||0},(_,i)=>Object.fromEntries(Object.entries(columns).map(([k,v])=>[k,v[i]]))):[];
function table(items,keys){const t=document.createElement('table'),head=document.createElement('tr');for(const [key,label]of keys){const c=document.createElement('th');c.textContent=label;head.append(c);}t.append(head);for(const item of items){const tr=document.createElement('tr');for(const [key]of keys){const td=document.createElement('td'),v=item[key];td.textContent=v==null?'—':typeof v==='number'?num(v):String(v);tr.append(td);}t.append(tr);}$('detail').replaceChildren(t);}
const caption=$('interpretation');
const metricNames={sharpe:'夏普',ann_return:'年化收益',max_drawdown:'最大回撤',exposure:'平均仓位',median_excess:'超额收益中位数',win_base:'跑赢原策略的比例'};
function screenNote(traces,kind){
  const data=traces.flatMap(t=>t.x.map((x,i)=>[x,t.y[i]])).filter(pair=>pair.every(Number.isFinite));
  const n=data.length;
  if(!n)return '当前筛选得到 0 个有效点，放宽筛选条件可扩大样本。';
  const count=fn=>data.filter(([x,y])=>fn(x,y)).length;
  const above=count((x,y)=>y>x), both=count((x,y)=>x>0&&y>0);
  const text={
    sharpe:`${above} 个账户的夏普高于原策略，占 ${pct(above/n)}`,
    tradeoff:`${both} 个账户同时提高年化收益、缩小回撤，另有 ${count((x,y)=>x<0&&y>0)} 个账户以较低的收益换来较浅的回撤`,
    exposure:`${count(x=>x<0)} 个账户降低了平均仓位，其中 ${count((x,y)=>x<0&&y>0)} 个同时提高了夏普`,
    equal:`平均仓位拉齐后，${both} 个账户的年化收益和夏普同时高于原策略，占 ${pct(both/n)}`,
    t:`${count(x=>x>0)} 个账户持仓期间平均赚钱，其中 ${count((x,y)=>x>0&&y<0)} 个账户的日均收益低于原策略`
  };
  return `筛选出的 ${n.toLocaleString('zh-CN')} 个账户里，${text[kind]}。`.replace(/\b\d{4,}\b/g,v=>Number(v).toLocaleString('zh-CN'));
}
function scanNote(view,S,sel,trace,key){
  const fmt=key==='sharpe'?num:pct,v=S.values,label=metricNames[key];
  if(view==='sensitivity'){
    const good=v.stable.filter(Boolean).length;
    if(sel)return `所选的 ${sel.parameter_label} 位于 ${sel.component_size} 个相邻稳定中心组成的区域内，对应的${label}为 ${fmt(sel[key])}。`;
    const values=v[key].filter(Number.isFinite);
    if(!values.length)return `这组参数的${label}有效值为 0 个。`;
    return `${v.parameter.length} 组参数中有 ${good} 个中心通过稳定性检验，全部有效参数的${label}介于 ${fmt(Math.min(...values))} 和 ${fmt(Math.max(...values))} 之间。`;
  }
  const annual=view==='annual';
  const line=trace.y.map((y,i)=>{
    const row=trace.z[i].filter(Number.isFinite).sort((a,b)=>a-b),mid=Math.floor(row.length/2);
    return {unit:y+(annual?' 年':' 日'),value:row.length?(row[mid]+row[(row.length-1)>>1])/2:null};
  }).filter(x=>Number.isFinite(x.value));
  if(!line.length)return '当前视图的有效观测数为 0，切换规则可查看其他样本。';
  const desc=`各档${label}的中位数`;
  if(annual){
    line.sort((a,b)=>a.value-b.value);
    const low=line[0],high=line.at(-1);
    return low.value===high.value?`图中各年${desc}均为 ${fmt(low.value)}。`:`${desc}在 ${high.unit}最高（${fmt(high.value)}），在 ${low.unit}最低（${fmt(low.value)}）。`;
  }
  const a=line[0],b=line.at(-1);
  const subject=key==='win_base'?'各档跑赢比例的中位数':'超额收益中位数为正的阈值占比';
  const stat=item=>{
    if(key==='win_base')return pct(item.value);
    const row=trace.z[trace.y.indexOf(item.unit.split(' ')[0])].filter(Number.isFinite);
    return pct(row.filter(x=>x>0).length/row.length);
  };
  return line.length===1?`持有 ${a.unit}，${subject}为 ${stat(a)}。`:`持有 ${a.unit}时，${subject}为 ${stat(a)}，持有 ${b.unit}时为 ${stat(b)}。`;
}
if(window.frameElement?.closest('#etf-stability-explorer')){
  new ResizeObserver(()=>{window.frameElement.style.height=Math.ceil(document.querySelector('main').getBoundingClientRect().height+8)+'px';}).observe(document.querySelector('main'));
}
function draw(traces,layout,title){caption.textContent='';if(!traces.length){$('hint').textContent='';$('detail').replaceChildren();$('status').textContent='';}const mobile=window.innerWidth<650;const l={title:{text:title,font:{size:mobile?12:17},x:0,xanchor:'left'},font:{family:'system-ui,Microsoft YaHei',size:11,color:'#264c5c'},paper_bgcolor:'#fff',plot_bgcolor:'#fff',margin:{l:mobile?58:80,r:20,t:85,b:65},height:700,hovermode:'closest',legend:{orientation:'h',y:1.04,font:{size:10}},xaxis:{gridcolor:'#e9eff2',zerolinecolor:'#bdccd2'},yaxis:{gridcolor:'#e9eff2',zerolinecolor:'#bdccd2'},...layout};Plotly.react('chart',traces,l,{responsive:true,displaylogo:false}).then(()=>{window.viewerRevision=++revision;});}
function pickEtfs(){const old=$('etf').value,q=$('search').value.trim().toLowerCase(),cat=$('category').value;const index=C.codes.map((_,i)=>i).filter(i=>(!q||(C.codes[i]+C.names[i]).toLowerCase().includes(q))&&(!cat||C.category_index[C.code_index.indexOf(i)]===Number(cat)));$('etf').replaceChildren(...index.map(i=>new Option(C.names[i]+' '+C.codes[i],C.codes[i])));if(index.some(i=>C.codes[i]===old))$('etf').value=old;else if(index.some(i=>C.codes[i]==='159995.SZ'))$('etf').value='159995.SZ';load();}
function load(){const code=$('etf').value;if(!code){++token;A=null;draw([],{},'匹配的 ETF 数量为 0');$('hint').textContent='可按代码或中文简称重新筛选。';return;}const id=++token,script=document.createElement('script');script.src=root+'data/'+code+'.js';$('status').textContent='正在读取本地分区…';script.onload=async()=>{const asset=await window.RESEARCH_ASSET_READY;if(id===token){A=asset;render();}script.remove();};script.onerror=()=>{$('status').textContent='本地数据读取出错，请检查 data 目录';script.remove();};document.body.append(script);}
function screen(){const base=+$('base').value,family=$('family').value,cat=$('category').value,q=$('search').value.toLowerCase();const spec={sharpe:['base_sharpe','sharpe','原策略夏普','门控后夏普'],tradeoff:['delta_ann_return','drawdown_saved','年化收益变化','最大回撤减少'],exposure:['exposure_delta','delta_sharpe','平均仓位变化','夏普变化'],equal:['delta_ann_return_equal','delta_sharpe_equal','较等仓原策略年化收益变化','较等仓原策略夏普变化'],t:['held_t_hac20','incremental_t_hac20','持仓收益 HAC20 t','相对原策略增量 HAC20 t']}[$('scatter').value];const traces=[];let count=0;
for(let f=0;f<10;f++){if(family!==''&&+family!==f)continue;const ids=C.code_index.map((_,i)=>i).filter(i=>C.base_index[i]===base&&C.family_index[i]===f&&(!$('eligible').checked||C.coarse.ranking_eligible[i])&&(cat===''||C.category_index[i]===+cat)&&(!q||(C.codes[C.code_index[i]]+C.names[C.code_index[i]]).toLowerCase().includes(q)));count+=ids.length;traces.push({type:'scattergl',mode:'markers',x:ids.map(i=>C.coarse[spec[0]][i]),y:ids.map(i=>C.coarse[spec[1]][i]),name:C.families[f],marker:{size:6,color:colors[f],opacity:.5},customdata:ids.map(i=>i),text:ids.map(i=>C.names[C.code_index[i]]+' '+C.codes[C.code_index[i]]+'<br>'+C.levels[f][C.tier[i]-1]+'<br>'+C.period[i]+'<br>持仓 '+C.coarse.held_days[i]+'日，年换手 '+num(C.coarse.annual_turnover[i])+'倍'),hovertemplate:'%{text}<br>x=%{x:.4f}<br>y=%{y:.4f}<extra>%{fullData.name}</extra>'});}
draw(traces,{xaxis:{title:spec[2]},yaxis:{title:spec[3]},shapes:$('scatter').value==='sharpe'?[{type:'line',x0:-2,y0:-2,x1:5,y1:5,line:{dash:'dot',color:'#72909c'}}]:[]},'ETF门控初筛 · '+C.bases[base]+' · '+count+'条候选');caption.textContent=screenNote(traces,$('scatter').value);$('status').textContent='缩放查看散点，点击选择 ETF';$('hint').textContent='每个点对应一只 ETF、一条规则和一档参数，悬停可查看区间和换手。下方解读统计当前筛选范围内的全部有效点。';$('detail').replaceChildren();$('chart').once('plotly_click',e=>{const i=e.points[0].customdata;if(i==null)return;$('etf').value=C.codes[C.code_index[i]];$('family').value=C.family_index[i];load();});}
function findscan(){if(!A)return null;const base=+$('base').value,fam=$('family').value;let list=A.scans.filter(s=>s.base===base);if(fam!=='')list=list.filter(s=>s.family===+fam);return list[0]||null;}
function sensitivity(view){const S=findscan();if(!S){draw([],{},(A?.name||'ETF')+' · 当前规则的细扫记录为 0 条');$('hint').textContent='每种用法最多选三条规则细扫，要求至少两档样本有效且夏普提高。选择“全部规则”可查看入选结果。';table([],[]);return;}const v=S.values,f=S.family,base=S.base,metric=$('metric').value,sel=A.selected.find(x=>x.base===C.bases[base]&&x.family_index===f),title=A.name+' '+A.code+' · '+C.bases[base]+'＋'+C.families[f];$('status').textContent=S.period+' · 每格实际阈值可悬停';let traces=[],layout={},shownKey;
if(view==='sensitivity'&&f!==1){const key=['sharpe','ann_return','max_drawdown','exposure'].includes(metric)?metric:'sharpe';shownKey=key;const x=v.parameter.map(x=>[0,4,6,9].includes(f)?x:100*x);traces=[{x,y:v[key],mode:'lines',name:key,line:{color:'#299d8d'}},{x:x.filter((_,i)=>v.stable[i]),y:v[key].filter((_,i)=>v.stable[i]),mode:'markers',name:'通过稳定邻域筛选',marker:{color:'#c6a04b',size:6}}];layout={xaxis:{title:({0:'反弹确认幅度（格）',4:'前高距离（历史分位点）',6:'拟合度阈值 R²',9:'半衰期上限（交易日）'})[f]||'阈值（%）'},yaxis:{title:key}};
}else if(view==='sensitivity'){const key=['sharpe','ann_return','max_drawdown','exposure'].includes(metric)?metric:'sharpe';shownKey=key;traces=[{type:'heatmap',x:Array.from({length:49},(_,i)=>i+51),y:Array.from({length:49},(_,i)=>i+1),z:Array.from({length:49},(_,i)=>v[key].slice(i*49,(i+1)*49)),colorscale:'Viridis',hovertemplate:'下界P%{y}<br>上界P%{x}<br>'+key+' %{z:.4f}<extra></extra>'}];layout={xaxis:{title:'高赔率持有分位点'},yaxis:{title:'低赔率空仓分位点'}};
}else{const annual=view==='annual',data=annual?S.annual:S.holding,key=annual?(metric==='sharpe'?'sharpe':'ann_return'):(metric==='win_base'?'win_base':'median_excess'),ys=annual?[...new Set(data.year)].sort():[20,60,120,252,504],upper=sel?.parameter_upper||80;shownKey=key;const ids=f===1?v.param_index.filter((_,i)=>v.parameter_upper[i]===upper):v.param_index;const xs=ids.map(i=>[0,4,6,9].includes(f)||f===1?v.parameter[i]:v.parameter[i]*100);let map=new Map();for(let i=0;i<data.param_index.length;i++)map.set((annual?data.year[i]:data.horizon[i])+':'+data.param_index[i],data[key][i]);traces=[{type:'heatmap',x:xs,y:ys.map(String),z:ys.map(y=>ids.map(i=>map.get(y+':'+i)??null)),colorscale:key==='win_base'?'RdYlGn':'RdBu',zmid:key==='win_base'?.5:0,hovertemplate:'阈值 %{x}<br>年份/持有日数 %{y}<br>'+key+' %{z:.4f}<extra></extra>'}];layout={xaxis:{title:'实际阈值'+(f===1?'（上界固定P'+upper+'，完整上下界热图见敏感性视角）':'')},yaxis:{title:annual?'年份':'持有交易日数'}};}
draw(traces,layout,title+' · '+metricNames[shownKey]);
caption.textContent=scanNote(view,S,sel,traces[0],shownKey);
$('hint').textContent=view==='annual'?'每行对应一年，按该年实际样本日数年化。每列对应一档固定阈值。':view==='holding'?'每行对应一个完整持有期限，累计超额收益按门控策略与原策略的收益之差计算。':f===1?'每格代表一对赔率上下界。低于下界空仓，中间按原策略择时，高于上界持有。':'计算窗口固定，逐档调整阈值。金色点标出通过稳定性筛选的中心参数。';if(sel)table([sel],[['family','所选规则族'],['parameter_label','参数'],['component_size','连续区间中心数'],['local_r2_sharpe','局部夏普R²'],['local_r2_return','局部收益R²'],['sharpe','全样本夏普'],['ann_return','全样本年化（小数）']]);else table([],[]);}
function ledger(o,c,p){let capital=1;const nav=[];for(let i=0;i<o.length;i++){nav.push(capital*(1+p[i]*(c[i]/o[i]-1)));capital*=1+p[i]*(i+1<o.length?o[i+1]/o[i]-1:c[i]/o[i]-1);}return nav;}
function shapes(p,d){let start=-1,out=[];for(let i=0;i<=p.length;i++){if(i<p.length&&p[i]>0&&start<0)start=i;if(start>=0&&(i===p.length||!p[i])){out.push({type:'rect',xref:'x',yref:'y domain',x0:d[start],x1:i<d.length?d[i]:new Date(new Date(d.at(-1)).getTime()+86400000).toISOString().slice(0,10),y0:0,y1:1,fillcolor:'#299d8d',opacity:.12,line:{width:0},layer:'below'});start=-1;}}return out;}
function nav(){const base=+$('base').value,oos=$('oos').checked,daily=A?.[oos?'walk_daily':'full_daily'];if(!daily||!daily['p_'+base]){draw([],{},(oos?'滚动验证':'稳定参数')+'净值记录为 0 条');return;}const d=daily.d,p=daily['p_'+base],bp=daily['base_'+base],o=daily.open,c=daily.close,labels=['买入持有','原策略','门控策略'];const traces=[new Array(p.length).fill(1),bp,p].map((v,i)=>({x:d,y:ledger(o,c,v),name:labels[i],mode:'lines',line:{color:['#a2adb3','#3e83b1','#299d8d'][i],width:i===2?1.8:1.1}}));const end=new Date(new Date(d.at(-1)).getTime()+86400000).toISOString().slice(0,10);traces.push({type:'heatmap',x:[...d,end],y:['原策略','实际持仓'],z:[bp,p.map(x=>x?2:0)],colorscale:[[0,'white'],[.24,'white'],[.25,'#3e83b1'],[.74,'#3e83b1'],[.75,'#299d8d'],[1,'#299d8d']],zmin:0,zmax:2,showscale:false,xaxis:'x2',yaxis:'y2',ygap:6,hovertemplate:'%{y}<br>仓位条带 %{z}<extra></extra>'});draw(traces,{hovermode:'x unified',shapes:shapes(p,d),xaxis:{domain:[0,1],anchor:'y',matches:'x2',showticklabels:false},yaxis:{domain:[.23,1],type:'log',title:'净值（对数）'},xaxis2:{domain:[0,1],anchor:'y2',range:[d[0],end],tickformat:'%Y-%m'},yaxis2:{domain:[0,.13],autorange:'reversed',showgrid:false}},A.name+' · '+C.bases[base]+' · '+(oos?'历史滚动验证':'全样本稳定候选'));$('status').textContent=d[0]+' 至 '+d.at(-1);$('hint').textContent='绿色底纹与下方实际持仓对齐。全样本候选固定参数，滚动验证每年用前三年重选，候选集为空时执行原策略。';const m=(oos?A.walk_stats:A.selected).filter(x=>x.base===C.bases[base]);if(m.length)caption.textContent=`这段时间内，门控账户持仓 ${m[0].held_days} 天，年化收益为 ${pct(m[0].ann_return)}，最大回撤为 ${pct(m[0].max_drawdown)}。`;table(m,[['base','用法'],['ann_return','年化（小数）'],['sharpe','夏普'],['max_drawdown','最大回撤（小数）'],['held_days','持仓日数'],['held_t_hac20','持仓HAC20 t'],['incremental_t_hac20','增量HAC20 t'],['final_pass','绩效门槛通过']]);}
function kde(values,x){const n=values.length,m=values.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(values.reduce((a,b)=>a+(b-m)**2,0)/(n-1)),bw=Math.max(sd*Math.pow(n,-.2),1e-6);return x.map(q=>values.reduce((a,b)=>a+Math.exp(-.5*((q-b)/bw)**2),0)/(n*bw*Math.sqrt(2*Math.PI)));}
function rolling(){const base=C.bases[+$('base').value],r=A?.rolling?.[base],h=+$('horizon').value;if(!r){draw([],{},'滚动持有样本为 0 组');return;}const ix=r.horizon.flatMap((v,i)=>v===h?[i]:[]);if(!ix.length){draw([],{},h+' 日完整窗口为 0 个');return;}const vals=['strategy_return','base_return','hold_return'].map(k=>ix.map(i=>r[k][i]));const sorted=vals.flat().sort((a,b)=>a-b),lo=sorted[Math.floor(sorted.length*.01)],hi=sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.99))],x=Array.from({length:180},(_,i)=>lo+(hi-lo)*i/179),traces=[];for(let j=0;j<3;j++){const name=['滚动优选策略','原策略','买入持有'][j],color=['#299d8d','#3e83b1','#a2adb3'][j];traces.push({type:'histogram',x:vals[j],histnorm:'probability density',name:name+'直方图',opacity:.15,marker:{color},nbinsx:45});if(vals[j].length>2)traces.push({x,y:kde(vals[j],x),name:name+' PDF',mode:'lines',line:{color,width:1.6}});}draw(traces,{barmode:'overlay',xaxis:{title:'累计收益',tickformat:'.0%',range:[lo,hi]},yaxis:{title:'概率密度'}},A.name+' · '+base+' · 任意日期进入持有'+h+'日');$('status').textContent=ix.length+'个完整起点 · '+r.entry[ix[0]]+' 至 '+r.exit[ix.at(-1)];$('hint').textContent='每个可交易日开盘进入，最后一日收盘估值，初始空仓也计入。直方图和概率密度曲线都使用完整窗口，相邻窗口共享交易日。';const tab=A.holding.filter(x=>x.strategy===base&&x.horizon===h);if(tab.length)caption.textContent=`持有 ${h} 日，收益中位数为 ${pct(tab[0].median)}，最差窗口收益为 ${pct(tab[0].worst)}，跑赢原策略的窗口占 ${pct(tab[0].win_base)}。`;table(tab,[['horizon','持有日数'],['windows','完整窗口'],['median','收益中位数（小数）'],['p05','P5收益'],['worst','最差收益'],['win_base','跑赢原策略比例'],['median_excess','超额中位数（小数）']]);}
function render(){if(!A)return;const view=$('view').value;if(view==='screen')screen();else if(['sensitivity','annual','holding'].includes(view))sensitivity(view);else if(view==='nav')nav();else rolling();}
for(const [i,name]of C.categories.entries())$('category').add(new Option(name,i));for(const [i,name]of C.families.entries())$('family').add(new Option(name,i));
for(const id of ['view','base','family','scatter','metric','horizon','eligible','oos'])$(id).addEventListener('change',render);for(const id of ['search','category'])$(id).addEventListener(id==='search'?'input':'change',pickEtfs);$('etf').addEventListener('change',load);$('export').addEventListener('click',()=>Plotly.downloadImage('chart',{format:'png',width:1600,height:1000,filename:'ETF参数稳定性_'+$('view').value}));pickEtfs();
})();
