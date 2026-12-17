import {historyBySession, summarize, exportRows} from './ratingHistory.js';

const $ = id => document.getElementById(id);
const page = $('servereceiveStatsPage');
const {teamName,teamPath} = page.dataset;
const focus = $('focusPlayer'), compare = $('comparePlayer'), period = $('period'), metric = $('metric');
const metrics = {
    passAvg:['Pass average',3,'Mean of rated passes, from 0 to 3. Missed serves are excluded.'],
    positive:['Positive pass %',100,'Share of passes rated 2 or 3.'],
    perfect:['Perfect pass %',100,'Share of passes rated 3.'],
    serveAvg:['Serve average',3,'Mean of all serve ratings, including a 0 for each miss.'],
    serveIn:['Serves in %',100,'Share of serves that were not missed.'],
    passes:['Passes'], serves:['Serves'], misses:['Missed serves']
};
const label = id => id === 'team' ? 'Team' : history.players.get(id);
const fmt = (key,n) => n == null ? '–' : metrics[key][1] === 100 ? n.toFixed(1)+'%' :
    metrics[key][1] === 3 ? n.toFixed(2) : String(n);
function element(tag,text,className) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (className) el.className = className;
    return el;
}
for (const [key,[name]] of Object.entries(metrics)) metric.add(new Option(name,key));
let history, selection = new Set(), selected = [], series = [], point = 0;
const active = () => history.sessions.filter(s=>selection.has(s.id));
const playerSessions = (id) => selected.map(s=>summarize([s.scores.get(id)]));
function options(select,entries,preferred) {
    select.replaceChildren(...entries.map(([id,name])=>new Option(name,id)));
    if (entries.some(([id])=>id===preferred)) select.value=preferred;
}
function updateCompare(preferred) {
    const choices = [['team','Team'], ...history.players].filter(([id])=>id!==focus.value);
    options(compare,[['','None'],...choices],preferred);
}
function setPeriod() {
    if (period.value==='custom') {
        $('chooseSessions').open=true;
        return;
    }
    selection=new Set(history.sessions.slice(period.value==='all'?0:-Number(period.value)).map(s=>s.id));
    for (const input of $('statsSessions').querySelectorAll('input')) input.checked=selection.has(input.value);
    render();
}
function sessionList() {
    $('statsSessions').replaceChildren(...history.sessions.slice().reverse().map(s=>{
        const item=element('label'), input=element('input');
        input.type='checkbox';
        input.value=s.id;
        input.checked=selection.has(s.id);
        input.onchange=()=>{
            period.value='custom';
            if (input.checked) selection.add(s.id);
            else selection.delete(s.id);
            render();
        };
        item.append(input,document.createTextNode(s.sessionName));
        return item;
    }));
}
function render() {
    selected=active();
    $('selectionCount').textContent=selected.length+' of '+history.sessions.length+' sessions selected';
    $('report').hidden=!selected.length;
    $('statsEmpty').hidden=!!selected.length;
    if (!selected.length) {
        $('statsEmpty').textContent=history.sessions.length?'Select a session to see results.':'Create a session and record reps to start tracking trends.';
        return;
    }
    series=[focus.value,compare.value].filter(Boolean).map(id=>({name:label(id),rows:playerSessions(id)}));
    point=selected.length-1;
    const totals=summarize(series[0].rows);
    const cards=[
        ['Pass average',fmt('passAvg',totals.passAvg),totals.passes+' passes'],
        ['Positive passes',fmt('positive',totals.positive),(totals.pass[2]+totals.pass[3])+' rated 2 or 3'],
        ['Serve average',fmt('serveAvg',totals.serveAvg),totals.serves+(focus.value==='team'?' total reps':' serves')],
        ['Serves in',fmt('serveIn',totals.serveIn),totals.misses+' missed']
    ];
    $('overallStats').replaceChildren(...cards.map(([title,value,note])=>{
        const card=element('div',null,'stat-card');
        card.append(element('span',title),element('strong',value),element('small',note));
        return card;
    }));
    $('distribution').replaceChildren();
    for (const [skill,heading] of [['pass','Passing'],['serve','Serving']]) {
        const count=skill==='pass'?totals.passes:totals.serves;
        const group=element('div');
        group.append(element('h3',heading+' · '+count));
        for (let i=3;i>=0;i--) {
            const n=totals[skill][i], pct=count?100*n/count:0;
            const bar=element('div',null,'rating-bar'), track=element('div'), fill=element('span');
            fill.style.width=pct+'%';
            track.append(fill);
            bar.append(element('b',i),track,element('span',n),element('span',count?Math.round(pct)+'%':'–'));
            group.append(bar);
        }
        $('distribution').append(group);
    }
    draw();
    const players=[];
    for (const [id,name] of history.players) {
        const stats=summarize(selected.map(s=>s.scores.get(id)));
        if (stats.serves || stats.passes) players.push({id,name,...stats});
    }
    $('sessionHeading').textContent='Sessions · '+label(focus.value);
    table('player',players);
    table('session',selected.map((s,i)=>({name:s.sessionName,...series[0].rows[i]})).reverse());
}

const columns = ['passAvg','passes','positive','perfect','serveAvg','serves','serveIn','misses'];
const sorts = {};
function table(kind,rows) {
    const players=kind==='player';
    const target=$(players?'statsPlayersTable':'statsSessionsTable');
    const headers=[players?'Player':'Session',...columns.map(k=>metrics[k][0])];
    const keys=['name',...columns];
    const {key,dir}=sorts[kind] || {};
    if (key) rows.sort((a,b)=>{
        if (a[key]==null || b[key]==null) return Number(a[key]==null)-Number(b[key]==null);
        return dir*(key==='name'?a.name.localeCompare(b.name):a[key]-b[key]);
    });
    const head=element('thead'), tr=element('tr'), body=element('tbody');
    for (const [i,title] of headers.entries()) {
        const th=element('th'), active=keys[i]===key;
        const button=element('button',title+(active?(dir===1?' ↑':' ↓'):''));
        if (active) th.setAttribute('aria-sort',dir===1?'ascending':'descending');
        button.onclick=()=>{
            sorts[kind]={key:keys[i],dir:active?-dir:i===0?1:-1};
            table(kind,rows);
            target.querySelectorAll('th button')[i].focus({preventScroll:true});
        };
        th.append(button);
        tr.append(th);
    }
    head.append(tr);
    for (const row of rows) {
        const line=element('tr'), title=element('th'), link=element(players?'button':'a',row.name);
        title.scope='row';
        if (players) {
            link.onclick=()=>{
                focus.value=row.id;
                focus.onchange();
                focus.focus();
            };
        } else link.href=teamPath+'/'+encodeURIComponent(row.name);
        title.append(link);
        line.append(title,...columns.map(k=>element('td',fmt(k,row[k]))));
        body.append(line);
    }
    if (!rows.length) {
        const cell=element('td','No reps in the selected sessions.');
        cell.colSpan=keys.length;
        body.insertRow().append(cell);
    }
    target.replaceChildren(head,body);
    const download=$(kind+'Export');
    download.disabled=!rows.length;
    download.onclick=()=>{
        const bins = ['Pass 0','Pass 1','Pass 2','Pass 3','Serve 0','Serve 1','Serve 2','Serve 3'];
        const csv=exportRows([[...headers,...bins],...rows.map(r=>[
            r.name,...columns.map(k=>r[k]==null?'':fmt(k,r[k])),...r.pass,...r.serve
        ])]);
        const link=element('a');
        link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
        link.download=teamName+'-'+(players?'players':label(focus.value)+'-sessions')+'.csv';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    };
}

const plot=$('plot');
let left,step;
function draw() {
    if (!series.length || !selected.length || !plot.clientWidth) return;
    const key=metric.value, [title,scale,note]=metrics[key];
    const width=plot.clientWidth, height=205, bottom=height+10;
    left=scale===100?46:36;
    step=(width-left-14)/Math.max(1,selected.length-1);
    const x=i=>left+step*(selected.length===1 ? 0.5 : i);
    const top=scale || 4*Math.max(1,Math.ceil(series.reduce((max,s)=>s.rows.reduce((m,r)=>Math.max(m,r[key]),max),0)/4));
    const y=n=>bottom-height*n/top;
    const ticks=scale===3?3:4;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox',`0 0 ${width} ${bottom+30}`);
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',title+' by session, oldest to newest. Use the arrows below for individual values.');
    function add(tag,attrs,text) {
        const node=document.createElementNS(svg.namespaceURI,tag);
        for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
        if (text!=null) node.textContent=text;
        svg.append(node);
        return node;
    }
    for(let i=0;i<=ticks;i++) {
        const n=i*top/ticks;
        add('line',{x1:left,y1:y(n),x2:width-10,y2:y(n)});
        add('text',{x:left-8,y:y(n)+4,'text-anchor':'end'},n+(scale===100?'%':''));
    }
    const skip=Math.max(1,Math.ceil(66/step));
    selected.forEach((s,i)=>{
        if (i%skip && i!==selected.length-1) return;
        if (i!==selected.length-1 && x(selected.length-1)-x(i)<58) return;
        const date=new Date(s.createdAt);
        const text=s.createdAt && Number.isFinite(+date)?date.toLocaleDateString('en-US',{month:'short',day:'numeric'}):'#'+(i+1);
        add('text',{x:Math.min(x(i),width-23),y:bottom+22,'text-anchor':'middle'},text);
    });
    add('line',{id:'guide',y1:8,y2:bottom});
    let samples=0;
    series.forEach(({rows},index)=>{
        let path='',connected=false;
        rows.forEach((row,i)=>{
            const value=row[key];
            if (value==null) {connected=false;return;}
            samples++;
            path+=(connected?'L':'M')+x(i)+' '+y(value);
            connected=true;
        });
        add('path',{d:path,class:'series line'+index});
        rows.forEach((row,i)=>{
            if (row[key]==null) return;
            if (step<11 && rows[i-1]?.[key]!=null && rows[i+1]?.[key]!=null) return;
            add('circle',{cx:x(i),cy:y(row[key]),r:index?3:4,class:'dot line'+index});
        });
    });
    $('legend').replaceChildren(...series.map((s,i)=>element('span',s.name,'line'+i)));
    plot.replaceChildren(svg);
    $('chartNote').textContent=(!samples?'No attempts for this metric. ':selected.length===1?'Select more sessions to see a trend. ':'')+
        (note || 'Total per session.')+' Sessions run oldest to newest.';
    inspect(point);
}
function inspect(index) {
    point=Math.min(Math.max(index,0),selected.length-1);
    const guide=$('guide');
    if (!guide || !selected.length) return;
    const x=left+step*(selected.length===1 ? 0.5 : point);
    guide.setAttribute('x1',x);
    guide.setAttribute('x2',x);
    const session=selected[point];
    const values=series.map((s,i)=>{
        const row=s.rows[point], key=metric.value;
        const attempts=['passAvg','positive','perfect'].includes(key)?row.passes:row.serves;
        const sample=metrics[key][1]?' ('+attempts+(attempts===1?' attempt)':' attempts)'):'';
        return element('span',s.name+' '+fmt(key,row[key])+sample,'line'+i);
    });
    $('point').replaceChildren(element('b',session.sessionName),...values);
    $('prevPoint').disabled=point===0;
    $('nextPoint').disabled=point===selected.length-1;
}
function track(event) {
    if (event.pointerType==='touch' && !event.buttons) return;
    const index=Math.round((event.clientX-plot.getBoundingClientRect().left-left)/step);
    if (selected.length && Number.isFinite(index) && index!==point) inspect(index);
}
plot.onpointermove=plot.onpointerdown=track;
$('prevPoint').onclick=()=>inspect(point-1);
$('nextPoint').onclick=()=>inspect(point+1);
new ResizeObserver(draw).observe(plot);
metric.onchange=draw;
period.onchange=setPeriod;
compare.onchange=render;
focus.onchange=()=>{
    updateCompare(focus.value==='team'?'':'team');
    render();
};
$('pickAll').onclick=()=>{period.value='all';setPeriod();};
$('pickNone').onclick=()=>{
    period.value='custom';
    selection.clear();
    sessionList();
    render();
};

let request;
async function load() {
    if (request) return;
    const controller=request=new AbortController();
    $('refreshStatsButton').disabled=true;
    $('statsStatus').textContent='Loading sessions…';
    try {
        if (!await ensureAccessToken() || controller.signal.aborted) return;
        const query=new URLSearchParams({teamName,view:'history'});
        const response=await fetch('/api/servereceive/stats?'+query,{
            headers:{Authorization:'Bearer '+App.accessToken},signal:controller.signal
        });
        if (!response.ok) throw new Error('Stats unavailable');
        const data=await response.json();
        if (controller.signal.aborted) return;
        history=historyBySession(data);
        options(focus,[['team','Team'],...history.players],focus.value);
        updateCompare(compare.value);
        $('statsContent').hidden=false;
        if (period.value!=='custom') setPeriod();
        else {
            selection=new Set(active().map(s=>s.id));
            render();
        }
        sessionList();
        $('statsStatus').textContent='';
    } catch {
        if (!controller.signal.aborted) $('statsStatus').textContent='Could not update stats. Use Refresh to try again.';
    } finally {
        if (request===controller) {
            request=null;
            $('refreshStatsButton').disabled=false;
        }
    }
}
$('refreshStatsButton').onclick=load;
window.addEventListener('loggedIn',load);
window.addEventListener('loggedOut',()=>{
    request?.abort();
    request=null;
    $('statsContent').hidden=true;
    history=null;
    selection.clear();
    selected=[];
    series=[];
    period.value='all';
});
if (App.accessToken) load();
