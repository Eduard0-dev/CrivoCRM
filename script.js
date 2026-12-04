new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})

{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const brl=n=>fmt.format(+n||0);
const pad=n=>String(n).padStart(2,'0');
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const fdata=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'—';
const fdt=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString('pt-BR')+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const byNome=(a,b)=>String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR');
const byVence=(a,b)=>(a.vence||'9999').localeCompare(b.vence||'9999');
const ETAPAS=['Novo lead','Em contato','Interessado','Documentação','Pedido enviado','Ativado / Matriculado','Perdido'];
const WIN='Ativado / Matriculado',LOST='Perdido';
const etapaOf=n=>ETAPAS.includes(n.etapa)?n.etapa:ETAPAS[0];
const aberto=n=>{const e=etapaOf(n);return e!==WIN&&e!==LOST};
const STATUS=['Lead','Em contato','Cliente','Inativo'];
const ORIGENS=['Indicação','Porta a porta','Ligação ativa','WhatsApp','Instagram','Facebook','Panfleto','Base / lista','Loja / ponto','Outro'];
const TIPOS=['Ligação','WhatsApp','Visita','Reunião','E-mail','Instalação','Pós-venda','Outro'];
const PADRAO=['Claro','TIM','ENS','Estácio'];
let PRODUTOS=[...PADRAO];
const NOME={clientes:'cliente',negocios:'venda',tarefas:'tarefa'};
const F={
 clientes:[{k:'nome',l:'Nome',t:'text',req:1},{k:'cpf',l:'CPF / CNPJ',t:'text'},{k:'telefone',l:'Telefone / WhatsApp',t:'tel'},{k:'email',l:'E-mail',t:'email'},{k:'endereco',l:'Endereço (para instalação ou cadastro)',t:'text',full:1},{k:'cidade',l:'Cidade / bairro',t:'text'},{k:'origem',l:'Origem do lead',t:'select',o:ORIGENS},{k:'status',l:'Status',t:'select',o:STATUS},{k:'tags',l:'Interesse (ex.: fibra, pós-pago, EAD)',t:'text'},{k:'obs',l:'Observações',t:'textarea',full:1}],
 negocios:[{k:'clienteId',l:'Cliente',t:'cliente',full:1},{k:'produto',l:'Produto',t:'select',o:()=>PRODUTOS},{k:'plano',l:'Plano / curso',t:'text'},{k:'valor',l:'Valor do plano ou mensalidade (R$)',t:'number'},{k:'comissao',l:'Sua comissão (R$)',t:'number'},{k:'etapa',l:'Etapa',t:'select',o:ETAPAS},{k:'fechamento',l:'Data prevista',t:'date'},{k:'protocolo',l:'Nº do pedido / protocolo / matrícula',t:'text',full:1},{k:'obs',l:'Observações',t:'textarea',full:1}],
 tarefas:[{k:'titulo',l:'O que fazer',t:'text',req:1,full:1},{k:'tipo',l:'Tipo',t:'select',o:TIPOS},{k:'vence',l:'Vencimento',t:'date'},{k:'clienteId',l:'Cliente',t:'cliente',full:1},{k:'obs',l:'Observações',t:'textarea',full:1}]
};
const S={clientes:[],negocios:[],tarefas:[]};
let db=null,ro=false,ready=false,stale=false,offline=false;
let q='',fst='Todos',ord='rec',tf='Pendentes',pfil='Todos',drawerId=null,modalBack=null,dragId=null;
const view=()=>{const h=location.hash.slice(1);return ['inicio','clientes','funil','tarefas'].includes(h)?h:'inicio'};
const cli=id=>S.clientes.find(c=>c.id===id);
const cliNome=id=>{const c=cli(id);return c?c.nome:''};
const negTit=n=>[n.produto,n.plano].filter(Boolean).join(' · ')||n.titulo||'Venda';
const com=list=>list.reduce((s,n)=>s+(+n.comissao||0),0);
const doMes=n=>etapaOf(n)===WIN&&(n.ganhoEm||n.fechamento||'').slice(0,7)===hoje().slice(0,7);
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

const LS='crivocrm:dados';
function lsSave(){try{localStorage.setItem(LS,JSON.stringify({clientes:S.clientes,negocios:S.negocios,tarefas:S.tarefas,produtos:PRODUTOS}))}catch(e){}}
function lsLoad(){try{const d=JSON.parse(localStorage.getItem(LS)||'null');if(!d)return;['clientes','negocios','tarefas'].forEach(c=>{if(Array.isArray(d[c]))S[c]=d[c]});if(Array.isArray(d.produtos))PRODUTOS=d.produtos.map(String).slice(0,40)}catch(e){}}
async function put(col,id,body){
 body={...body};delete body.id;body.atualizado=new Date().toISOString();
 if(!db){const a=S[col],i=a.findIndex(x=>x.id===id),o={id,...body};i<0?a.push(o):a[i]=o;lsSave();render();return true}
 try{await db.collection(col).doc(id).set(body);return true}catch(e){fail(e);return false}
}
async function del(col,id){
 if(!db){S[col]=S[col].filter(x=>x.id!==id);lsSave();render();return true}
 try{await db.collection(col).doc(id).delete();return true}catch(e){fail(e);return false}
}
function fail(e){
 if(e&&e.code==='invalid_argument'){ro=true;toast('Você não tem permissão para alterar estes dados.');render()}
 else if(e&&e.code==='quota_exceeded')toast('O banco de dados está cheio. Apague registros antigos para continuar.');
 else toast('Não foi possível salvar agora. Tente de novo.');
}

const pill=s=>s?`<span class="pill p-${esc(String(s).split(' ')[0])}">${esc(s)}</span>`:'';
const dueCls=v=>!v?'':v<hoje()?' late':v===hoje()?' today':'';
const dueTxt=v=>!v?'Sem data':v===hoje()?'Hoje':fdata(v);
const ecls=e=>e===WIN?' g':e===LOST?' l':'';
const empty=(t,p,col,lbl)=>`<div class="empty"><h3 style="justify-content:center">${t}</h3><p>${p}</p>${col&&!ro?`<button class="btn" data-new="${col}">${lbl}</button>`:''}</div>`;
const taskLi=t=>`<li class="${t.feito?'done':''}"><input type="checkbox" data-tk="${esc(t.id)}" aria-label="Concluir tarefa"${t.feito?' checked':''}${ro?' disabled':''}><button class="t" data-edit="tarefas:${esc(t.id)}"><b>${esc(t.titulo)}</b><small>${esc(t.tipo||'')}${t.clienteId&&cli(t.clienteId)?' · '+esc(cliNome(t.clienteId)):''}</small></button><span class="due${t.feito?'':dueCls(t.vence)}">${dueTxt(t.vence)}</span></li>`;
const bar=(lbl,val,mx,txt,cls)=>`<div class="fb${cls||''}"><span>${esc(lbl)}</span><div class="tr"><i style="width:${(val/Math.max(1,mx)*100).toFixed(1)}%"></i></div><span>${txt}</span></div>`;

function vInicio(){
 const H=hoje();
 const vendas=S.negocios.filter(doMes);
 const abertos=S.negocios.filter(aberto);
 const leads=S.clientes.filter(c=>c.status==='Lead'||c.status==='Em contato').length;
 const pend=S.tarefas.filter(t=>!t.feito);
 const atras=pend.filter(t=>t.vence&&t.vence<H).length;
 const por=ETAPAS.map(e=>{const ds=S.negocios.filter(n=>etapaOf(n)===e);return{e,n:ds.length,c:com(ds)}});
 const mxE=Math.max(...por.map(p=>p.n));
 const prods=[...new Set([...PRODUTOS,...vendas.map(n=>n.produto).filter(Boolean)])].map(p=>{const ds=vendas.filter(n=>n.produto===p);return{p,n:ds.length,c:com(ds)}});
 const mxP=Math.max(...prods.map(p=>p.n));
 const exemplo=[...S.clientes,...S.negocios,...S.tarefas].some(x=>x.exemplo);
 const rec=[...S.clientes].sort((a,b)=>String(b.criado||'').localeCompare(String(a.criado||''))).slice(0,5);
 const pl=(n,s,p)=>n+' '+(n===1?s:p);
 return `${exemplo?`<div class="note"><p>Estes registros são <b>dados de exemplo</b> para você ver como tudo funciona. Quando quiser começar de verdade, apague-os.</p>${ro?'':'<button class="btn ghost" data-act="limpar">Apagar exemplos</button>'}</div>`:''}
 <img class="capa" src="img/capa-inicio.jpg" alt="CrivoCRM: clientes, vendas e comissões em um só lugar" width="2400" height="480">
 <div class="bar"><div><h1>Resumo da operação</h1><p class="mut">${new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</p></div><span class="sp"></span>${ro?'':'<button class="btn ghost" data-new="tarefas">+ Tarefa</button><button class="btn ghost" data-new="clientes">+ Cliente</button><button class="btn" data-new="negocios">+ Venda</button>'}</div>
 <div class="kpis">
  <div class="kpi"><span>Vendas no mês</span><b>${vendas.length}</b><small>ativadas ou matriculadas</small></div>
  <div class="kpi"><span>Comissão no mês</span><b>${brl(com(vendas))}</b><small>das vendas concluídas</small></div>
  <div class="kpi"><span>Em andamento</span><b>${abertos.length}</b><small>${brl(com(abertos))} de comissão prevista</small></div>
  <div class="kpi"><span>Leads para trabalhar</span><b>${leads}</b><small>${pl(S.clientes.length,'contato','contatos')} no total</small></div>
  <div class="kpi${atras?' alert':''}"><span>Tarefas atrasadas</span><b>${atras}</b><small>${pl(pend.length,'pendente','pendentes')}</small></div>
 </div>
 <div class="grid2">
  <section class="panel"><h2>Vendas do mês por produto<span class="sp"></span>${ro?'':'<button class="lnk" data-act="prod">Editar produtos</button>'}</h2>
   ${prods.map(p=>bar(p.p,p.n,mxP,`${pl(p.n,'venda','vendas')} · ${brl(p.c)}`,' g')).join('')}
  </section>
  <section class="panel"><h2>Próximas tarefas<span class="sp"></span><a class="lnk" href="#tarefas">Ver todas</a></h2>
   ${pend.length?`<ul class="tl">${[...pend].sort(byVence).slice(0,6).map(taskLi).join('')}</ul>`:'<p class="none">Nenhuma tarefa pendente.</p>'}
  </section>
  <section class="panel"><h2>Funil de aquisição<span class="sp"></span><a class="lnk" href="#funil">Abrir funil</a></h2>
   ${por.map(p=>bar(p.e,p.n,mxE,`${p.n} · ${brl(p.c)}`,ecls(p.e))).join('')}
  </section>
  <section class="panel"><h2>Clientes recentes<span class="sp"></span><a class="lnk" href="#clientes">Ver todos</a></h2>
   ${rec.length?`<ul class="mini">${rec.map(c=>`<li><button data-open="${esc(c.id)}"><b>${esc(c.nome)}</b> <span class="mut">${esc(c.cidade||'')}</span></button>${pill(c.status)}</li>`).join('')}</ul>`:'<p class="none">Nenhum cliente ainda.</p>'}
  </section>
 </div>`;
}

function vClientes(){
 const cnt=s=>S.clientes.filter(c=>s==='Todos'||c.status===s).length;
 const nq=norm(q),dq=q.replace(/\D/g,'');
 const list=S.clientes.filter(c=>(fst==='Todos'||c.status===fst)&&(!nq||norm([c.nome,c.email,c.telefone,c.tags,c.cidade,c.cpf,c.endereco].join(' ')).includes(nq)||(dq.length>=4&&String((c.cpf||'')+' '+(c.telefone||'')).replace(/\D/g,'').includes(dq))));
 list.sort(ord==='nome'?byNome:(a,b)=>String(b.criado||'').localeCompare(String(a.criado||'')));
 return `<div class="bar"><h1>Clientes</h1><span class="sp"></span>${ro?'':'<button class="btn ghost" data-act="imp">Importar CSV</button>'}<button class="btn ghost" data-act="exp">Copiar para planilha</button>${ro?'':'<button class="btn" data-new="clientes">+ Cliente</button>'}</div>
 <div class="tools"><input type="search" id="q" placeholder="Buscar por nome, CPF, telefone, cidade ou interesse" value="${esc(q)}" aria-label="Buscar clientes"><select id="ord" aria-label="Ordenar"><option value="rec"${ord==='rec'?' selected':''}>Mais recentes</option><option value="nome"${ord==='nome'?' selected':''}>Nome (A–Z)</option></select></div>
 <div class="chips">${['Todos',...STATUS].map(s=>`<button class="chip${s===fst?' on':''}" data-st="${s}">${s}<b>${cnt(s)}</b></button>`).join('')}</div>
 ${!S.clientes.length?empty('Nenhum cliente cadastrado','Cadastre o primeiro ou importe sua lista de leads em CSV (do Excel ou do Google Planilhas).','clientes','+ Cadastrar cliente')
 :list.length?`<div class="tbl"><table class="stack"><thead><tr><th>Nome</th><th>Contato</th><th>Status</th><th>Origem</th><th>Vendas</th><th>Cadastro</th></tr></thead><tbody>${list.map(c=>{const vs=S.negocios.filter(n=>n.clienteId===c.id);return `<tr data-open="${esc(c.id)}" tabindex="0"><td><b>${esc(c.nome)}</b><small>${esc(c.cidade||'')}</small></td><td class="nw">${esc(c.telefone||'')}<small>${esc(c.cpf||'')}</small></td><td>${pill(c.status)}</td><td>${esc(c.origem||'')}</td><td>${esc([...new Set(vs.map(n=>n.produto).filter(Boolean))].join(', '))}</td><td class="nw">${c.criado?new Date(c.criado).toLocaleDateString('pt-BR'):''}</td></tr>`}).join('')}</tbody></table></div><p class="mut" style="margin-top:10px;font-size:14px">${list.length} de ${S.clientes.length} cliente${S.clientes.length===1?'':'s'}</p>`
 :empty('Nada encontrado','Tente outra busca ou outro filtro de status.')}`;
}

function vFunil(){
 const prods=[...new Set([...PRODUTOS,...S.negocios.map(n=>n.produto).filter(Boolean)])];
 const base=S.negocios.filter(n=>pfil==='Todos'||n.produto===pfil);
 const ab=base.filter(aberto);
 return `<div class="bar"><div><h1>Funil de aquisição</h1><p class="mut">${ab.length} em andamento · ${brl(com(ab))} de comissão prevista · arraste os cartões entre as etapas</p></div><span class="sp"></span>${ro?'':'<button class="btn ghost" data-act="prod">Produtos</button><button class="btn" data-new="negocios">+ Venda</button>'}</div>
 <div class="chips">${['Todos',...prods].map(p=>`<button class="chip${p===pfil?' on':''}" data-pf="${esc(p)}">${esc(p)}<b>${S.negocios.filter(n=>(p==='Todos'||n.produto===p)&&aberto(n)).length}</b></button>`).join('')}</div>
 <div class="kb">${ETAPAS.map(e=>{const ds=base.filter(n=>etapaOf(n)===e).sort((a,b)=>String(a.fechamento||'9').localeCompare(String(b.fechamento||'9')));
  return `<section class="col${ecls(e)}" data-drop="${esc(e)}"><header><b>${esc(e)}</b><span>${ds.length} · ${brl(com(ds))}</span></header>${ds.map(n=>`<button class="nc" draggable="${!ro}" data-neg="${esc(n.id)}" data-edit="negocios:${esc(n.id)}"><b>${esc(negTit(n))}</b><small>${esc(cliNome(n.clienteId)||'Sem cliente')}</small>${n.protocolo?`<small>Nº ${esc(n.protocolo)}</small>`:''}<div><span class="val">${brl(n.comissao)}</span><span class="mut">${n.fechamento?fdata(n.fechamento):''}</span></div></button>`).join('')||'<p class="none">Nada aqui</p>'}</section>`}).join('')}</div>`;
}

function vTarefas(){
 const H=hoje();
 const fl={Pendentes:t=>!t.feito,Atrasadas:t=>!t.feito&&t.vence&&t.vence<H,Hoje:t=>!t.feito&&t.vence===H,'Concluídas':t=>t.feito,Todas:()=>true};
 const list=S.tarefas.filter(fl[tf]).sort(byVence);
 return `<div class="bar"><h1>Tarefas</h1><span class="sp"></span>${ro?'':'<button class="btn" data-new="tarefas">+ Tarefa</button>'}</div>
 <div class="chips">${Object.keys(fl).map(k=>`<button class="chip${k===tf?' on':''}" data-tf="${k}">${k}<b>${S.tarefas.filter(fl[k]).length}</b></button>`).join('')}</div>
 ${!S.tarefas.length?empty('Nenhuma tarefa','Anote retornos, visitas e instalações para não deixar nenhum lead esfriar.','tarefas','+ Criar tarefa')
 :list.length?`<div class="panel"><ul class="tl">${list.map(taskLi).join('')}</ul></div>`:empty('Tudo em dia','Nenhuma tarefa neste filtro.')}`;
}

function render(){
 const v=view();
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
 document.querySelectorAll('.strip [data-new]').forEach(b=>b.hidden=ro);
 const app=$('#app');
 if(!ready&&!offline){app.innerHTML='<p class="mut">Carregando seus dados…</p>';return}
 const ae=document.activeElement,fid=ae&&app.contains(ae)?ae.id:'',ss=fid&&ae.selectionStart;
 const banner=!db?'<div class="note"><p><b>Modo local:</b> seus dados ficam salvos só neste navegador. Em outro computador ou navegador a lista começa vazia.</p></div>'
  :stale?'<div class="note"><p>Ainda não consegui falar com o banco de dados. O que aparece pode estar desatualizado.</p></div>':'';
 app.innerHTML=banner+({inicio:vInicio,clientes:vClientes,funil:vFunil,tarefas:vTarefas}[v])();
 if(fid){const el=document.getElementById(fid);if(el){el.focus();if(ss!=null&&el.setSelectionRange)try{el.setSelectionRange(ss,ss)}catch(e){}}}
 if(drawerId)drawDrawer();
}

const ov=$('#ov'),box=$('#box');
function openModal(html){box.innerHTML=html;ov.classList.add('on');const f=box.querySelector('input:not([type=hidden]),select,textarea,button');f&&f.focus()}
function hide(){ov.classList.remove('on');drawerId=null;modalBack=null;box.innerHTML=''}
function closeModal(){if(modalBack&&cli(modalBack)){const b=modalBack;modalBack=null;openDrawer(b)}else hide()}

function field(f,v){
 v=v??'';const id='f_'+f.k;let inp;
 if(f.t==='select'){let o=typeof f.o==='function'?f.o():f.o;if(v&&!o.includes(v))o=[...o,v];inp=`<select id="${id}" name="${f.k}">${o.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select>`}
 else if(f.t==='cliente')inp=`<select id="${id}" name="${f.k}"><option value="">— sem cliente —</option>${[...S.clientes].sort(byNome).map(c=>`<option value="${esc(c.id)}"${c.id===v?' selected':''}>${esc(c.nome)}${c.cpf?' · '+esc(c.cpf):''}</option>`).join('')}</select>`;
 else if(f.t==='textarea')inp=`<textarea id="${id}" name="${f.k}" rows="3">${esc(v)}</textarea>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t}" value="${esc(v)}"${f.t==='number'?' min="0" step="0.01" inputmode="decimal"':''}${f.req?' required':''}>`;
 return `<label class="fld${f.full?' full':''}" for="${id}"><span>${esc(f.l)}${f.req?' *':''}</span>${inp}</label>`;
}
function form(col,obj,preset){
 if(ro&&!obj)return;
 const isNew=!obj,o={...(preset||{}),...(obj||{})};
 modalBack=drawerId;drawerId=null;
 openModal(`<h2>${isNew?(col==='negocios'?'Nova':col==='tarefas'?'Nova':'Novo'):'Editar'} ${NOME[col]}</h2><form id="fm" class="form">${F[col].map(f=>field(f,o[f.k])).join('')}
 <div class="acts full">${!isNew&&!ro?'<button type="button" class="btn ghost danger" id="fdel">Excluir</button>':''}<span class="sp"></span><button type="button" class="btn ghost" data-close>Cancelar</button>${ro?'':'<button class="btn">Salvar</button>'}</div></form>`);
 if(ro)box.querySelectorAll('#fm input,#fm select,#fm textarea').forEach(e=>e.disabled=true);
 $('#fm').onsubmit=async e=>{
  e.preventDefault();const fd=new FormData(e.target),body={...o};
  F[col].forEach(f=>{let v=fd.get(f.k);v=typeof v==='string'?v.trim():'';body[f.k]=f.t==='number'?(v===''?0:Math.max(0,+v.replace(',','.')||0)):v});
  if(isNew){body.criado=new Date().toISOString();delete body.exemplo}
  if(col==='negocios'&&body.etapa===WIN&&o.etapa!==WIN)body.ganhoEm=hoje();
  if(col==='tarefas'&&isNew)body.feito=false;
  const btn=e.target.querySelector('button:not([type])');btn.disabled=true;
  if(await put(col,o.id||uid(),body)){toast(isNew?'Cadastrado':'Alterações salvas');closeModal()}else btn.disabled=false;
 };
 const fdel=$('#fdel');if(fdel)fdel.onclick=()=>askDel(col,o.id,col==='negocios'?negTit(o):(o.nome||o.titulo));
}
function askDel(col,id,nome){
 const back=modalBack;
 openModal(`<h2>Excluir ${NOME[col]}?</h2><p>“${esc(nome)}” será apagado de vez. Isso não pode ser desfeito.</p><div class="acts"><span class="sp"></span><button class="btn ghost" id="dn">Cancelar</button><button class="btn" id="dy" style="background:var(--bad)">Excluir</button></div>`);
 $('#dn').onclick=()=>{modalBack=back;closeModal()};
 $('#dy').onclick=async()=>{if(await del(col,id)){toast('Excluído');modalBack=col==='clientes'&&back===id?null:back;closeModal()}};
}
function openDrawer(id){modalBack=null;drawerId=id;box.innerHTML='';ov.classList.add('on');drawDrawer();box.querySelector('button')?.focus()}
function drawDrawer(){
 const c=cli(drawerId);if(!c){hide();return}
 const ta=$('#nota'),keep=ta?ta.value:'',foc=ta&&document.activeElement===ta;
 const ng=S.negocios.filter(n=>n.clienteId===c.id),tk=S.tarefas.filter(t=>t.clienteId===c.id).sort((a,b)=>(a.feito-b.feito)||byVence(a,b));
 const dig=String(c.telefone||'').replace(/\D/g,''),wa=dig.length>=10?'https://wa.me/'+(dig.length<=11?'55'+dig:dig):'';
 const ns=[...(Array.isArray(c.notas)?c.notas:[])].reverse();
 box.innerHTML=`<div class="dh"><div><h2>${esc(c.nome)}</h2><p class="mut">${esc(c.cidade||'')}</p></div>${pill(c.status)}</div>
 <div class="acts" style="margin-top:14px">${ro?'':`<button class="btn" data-edit="clientes:${esc(c.id)}">Editar</button><button class="btn ghost" data-new="negocios" data-cli="${esc(c.id)}">+ Venda</button>`}${wa?`<a class="btn ghost" href="${wa}" target="_blank" rel="noopener">Abrir WhatsApp</a>`:''}<span class="sp"></span><button class="btn ghost" data-close>Fechar</button></div>
 <dl class="info">${[['Telefone',c.telefone],['CPF / CNPJ',c.cpf],['E-mail',c.email],['Origem',c.origem],['Interesse',c.tags],['Cadastro',c.criado?new Date(c.criado).toLocaleDateString('pt-BR'):'']].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v||'—')}</dd></div>`).join('')}${c.endereco?`<div style="grid-column:1/-1"><dt>Endereço</dt><dd>${esc(c.endereco)}</dd></div>`:''}</dl>
 ${c.obs?`<p class="obs">${esc(c.obs)}</p>`:''}
 <h3>Vendas${ro?'':`<button class="lnk" data-new="negocios" data-cli="${esc(c.id)}">+ nova</button>`}</h3>
 ${ng.length?`<ul class="mini">${ng.map(n=>`<li><button data-edit="negocios:${esc(n.id)}"><b>${esc(negTit(n))}</b> <span class="mut">${esc(etapaOf(n))}</span></button><span class="val">${brl(n.comissao)}</span></li>`).join('')}</ul>`:'<p class="mut">Nenhuma venda para este cliente ainda.</p>'}
 <h3>Tarefas${ro?'':`<button class="lnk" data-new="tarefas" data-cli="${esc(c.id)}">+ nova</button>`}</h3>
 ${tk.length?`<ul class="tl">${tk.map(taskLi).join('')}</ul>`:'<p class="mut">Nenhuma tarefa para este cliente.</p>'}
 <h3>Histórico de contato</h3>
 ${ro?'':`<textarea id="nota" rows="2" placeholder="Ex.: Liguei, pediu para retornar sexta depois das 18h" aria-label="Nova anotação"></textarea><div class="acts"><span class="sp"></span><button class="btn ghost" data-act="addnota">Registrar anotação</button></div>`}
 ${ns.length?`<ul class="notas">${ns.map(n=>`<li><small>${fdt(n.em)}</small>${esc(n.t)}</li>`).join('')}</ul>`:'<p class="mut">Nenhuma anotação ainda.</p>'}`;
 const nt=$('#nota');if(nt){nt.value=keep;if(foc)nt.focus()}
}

function produtos(){
 openModal(`<h2>Produtos que você vende</h2><p class="mut">Aparecem no cadastro de vendas, no filtro do funil e no resumo do mês.</p>
 <ul class="mini" style="margin-top:12px">${PRODUTOS.map((p,i)=>`<li><b>${esc(p)}</b>${ro?'':`<button class="lnk" data-rmp="${i}">Remover</button>`}</li>`).join('')||'<li class="mut">Nenhum produto.</li>'}</ul>
 ${ro?'':'<form id="pform" class="acts" style="margin-top:12px"><input id="np" class="inp" maxlength="40" placeholder="Novo produto (ex.: Vivo, Unopar)" aria-label="Novo produto" style="flex:1 1 220px;width:auto"><button class="btn">Adicionar</button></form>'}
 <div class="acts" style="margin-top:16px"><span class="sp"></span><button class="btn ghost" data-close>Fechar</button></div>`);
 const f=$('#pform');
 if(f){$('#np').focus();f.onsubmit=e=>{e.preventDefault();const v=$('#np').value.trim();if(!v)return;if(PRODUTOS.some(p=>norm(p)===norm(v))){toast('Esse produto já está na lista.');return}salvarProdutos([...PRODUTOS,v])}}
}
async function salvarProdutos(list){
 if(db){try{await db.doc('config/geral').set({produtos:list})}catch(e){fail(e);return}}
 PRODUTOS=list;if(!db)lsSave();produtos();render();
}

function parseCSV(t){
 const first=t.split('\n')[0]||'',sep=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':',';
 const rows=[];let r=[],f='',qt=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(qt){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else qt=false}else f+=c}
  else if(c==='"')qt=true;else if(c===sep){r.push(f);f=''}else if(c==='\n'){r.push(f);rows.push(r);r=[];f=''}else if(c!=='\r')f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 return rows.filter(x=>x.some(y=>y.trim()));
}
const MAP={nome:'nome',name:'nome',cliente:'nome','nome completo':'nome',cpf:'cpf',cnpj:'cpf','cpf/cnpj':'cpf',documento:'cpf',email:'email','e-mail':'email',telefone:'telefone',celular:'telefone',whatsapp:'telefone',phone:'telefone',fone:'telefone',endereco:'endereco',cidade:'cidade',bairro:'cidade',city:'cidade',origem:'origem',status:'status',interesse:'tags',tags:'tags',obs:'obs',observacoes:'obs',observacao:'obs',notas:'obs'};
async function importar(file){
 const rows=parseCSV((await file.text()).replace(/^﻿/,''));
 if(rows.length<2){toast('O arquivo não tem linhas para importar.');return}
 const keys=rows[0].map(h=>MAP[norm(h).trim()]||null);
 if(!keys.includes('nome')){toast('Não achei a coluna "Nome" no arquivo.');return}
 let ok=0;const tot=rows.length-1;
 for(const r of rows.slice(1)){
  const b={criado:new Date().toISOString(),status:'Lead',origem:'Base / lista'};
  keys.forEach((k,i)=>{if(k&&r[i]&&r[i].trim())b[k]=r[i].trim().slice(0,2000)});
  if(!STATUS.includes(b.status))b.status='Lead';
  if(!b.nome)continue;
  if(!(await put('clientes',uid(),b)))break;
  ok++;if(ok%10===0)toast(`Importando… ${ok} de ${tot}`);
 }
 toast(`${ok} cliente${ok===1?'':'s'} importado${ok===1?'':'s'}`);
}
function exportar(){
 const cols=['nome','cpf','telefone','email','endereco','cidade','origem','status','tags','obs'];
 const clean=v=>String(v??'').replace(/[\t\r\n]+/g,' ');
 const tsv=[['Nome','CPF/CNPJ','Telefone','E-mail','Endereço','Cidade','Origem','Status','Interesse','Observações'].join('\t'),...[...S.clientes].sort(byNome).map(c=>cols.map(k=>clean(c[k])).join('\t'))].join('\n');
 openModal(`<h2>Copiar clientes para planilha</h2><p class="mut">Copie e cole numa célula do Excel ou do Google Planilhas — cada campo cai na sua coluna.</p><textarea id="tsv" rows="8" style="width:100%;margin-top:12px;font:13px/1.4 ui-monospace,monospace;border:1.5px solid var(--line);background:var(--bg);padding:10px" readonly></textarea><div class="acts"><span class="sp"></span><button class="btn ghost" data-close>Fechar</button><button class="btn" id="cp">Copiar ${S.clientes.length} cliente${S.clientes.length===1?'':'s'}</button></div>`);
 $('#tsv').value=tsv;
 $('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(tsv);toast('Copiado! Agora é só colar na planilha.')}catch(e){$('#tsv').select();toast('Selecionei o texto: use Ctrl+C para copiar.')}};
}
async function limparExemplos(){
 for(const col of ['tarefas','negocios','clientes'])for(const x of S[col].filter(x=>x.exemplo))if(!(await del(col,x.id)))return;
 toast('Exemplos apagados. Agora é com você!');
}

document.addEventListener('click',async e=>{
 const t=e.target.closest('button,a,tr[data-open]');
 if(e.target===ov){closeModal();return}
 if(!t)return;
 if(t.matches('[data-close]')){closeModal();return}
 if(t.dataset.new){const pre=t.dataset.cli?{clienteId:t.dataset.cli}:{};if(t.dataset.new==='tarefas')pre.vence=hoje();if(t.dataset.new==='negocios'&&pfil!=='Todos'&&view()==='funil')pre.produto=pfil;form(t.dataset.new,null,pre);return}
 if(t.dataset.open){openDrawer(t.dataset.open);return}
 if(t.dataset.edit){const[col,id]=t.dataset.edit.split(':');const o=S[col].find(x=>x.id===id);if(o)form(col,o);return}
 if(t.dataset.st){fst=t.dataset.st;render();return}
 if(t.dataset.tf){tf=t.dataset.tf;render();return}
 if(t.dataset.pf){pfil=t.dataset.pf;render();return}
 if(t.dataset.rmp!=null){const i=+t.dataset.rmp;salvarProdutos(PRODUTOS.filter((_,j)=>j!==i));return}
 const a=t.dataset.act;
 if(a==='imp')$('#fi').click();
 else if(a==='exp')exportar();
 else if(a==='prod')produtos();
 else if(a==='limpar'){t.disabled=true;await limparExemplos()}
 else if(a==='addnota'){const c=cli(drawerId),ta=$('#nota'),txt=ta&&ta.value.trim();if(!c||!txt)return;
  t.disabled=true;const notas=[...(Array.isArray(c.notas)?c.notas:[]),{t:txt.slice(0,4000),em:new Date().toISOString()}].slice(-200);
  if(await put('clientes',c.id,{...c,notas})){ta.value='';toast('Anotação registrada');drawDrawer()}else t.disabled=false}
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.dataset.tk){const o=S.tarefas.find(x=>x.id===t.dataset.tk);if(o){t.disabled=true;await put('tarefas',o.id,{...o,feito:t.checked,feitoEm:t.checked?new Date().toISOString():''});t.disabled=false}}
 else if(t.id==='ord'){ord=t.value;render()}
 else if(t.id==='fi'&&t.files[0]){const f=t.files[0];t.value='';importar(f)}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;render()}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&ov.classList.contains('on'))closeModal();
 if(e.key==='Enter'&&e.target.matches('tr[data-open]'))openDrawer(e.target.dataset.open);
});
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('.nc');if(!c||ro)return;dragId=c.dataset.neg;e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dragId)}catch(x){}});
document.addEventListener('dragover',e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(!c||!dragId)return;e.preventDefault();document.querySelectorAll('.col.over').forEach(x=>x!==c&&x.classList.remove('over'));c.classList.add('over')});
document.addEventListener('dragend',()=>{dragId=null;document.querySelectorAll('.col.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('drop',async e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(!c||!dragId)return;e.preventDefault();
 const o=S.negocios.find(x=>x.id===dragId),et=c.dataset.drop;dragId=null;c.classList.remove('over');
 if(o&&etapaOf(o)!==et){const b={...o,etapa:et};if(et===WIN)b.ganhoEm=hoje();if(await put('negocios',o.id,b))toast(`Movido para ${et}`)}});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});

async function boot(){
 try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){db=null}
 if(!db){lsLoad();offline=true;render();return}
 try{const u=await window.claude.use('user');const w=u&&u.can?await u.can('data.write'):null;if(w===false)ro=true}catch(e){}
 const got={};
 const timer=setTimeout(()=>{stale=true;offline=true;render()},10000);
 db.doc('config/geral').onSnapshot(s=>{const p=s.exists&&s.data().produtos;PRODUTOS=Array.isArray(p)?p.map(String).slice(0,40):[...PADRAO];if(ready)render()},()=>{});
 ['clientes','negocios','tarefas'].forEach(col=>{
  db.collection(col).onSnapshot(snap=>{
   S[col]=snap.docs.map(d=>({...d.data(),id:d.id}));
   if(!snap.metadata.fromCache)got[col]=true;
   if(Object.keys(got).length===3&&!ready){ready=true;stale=false;clearTimeout(timer)}
   if(!ready&&snap.metadata.fromCache)offline=true;
   render();
  },err=>{got[col]=true;clearTimeout(timer);ready=true;if(err&&err.code!=='revoked')toast('A conexão com o banco caiu. Recarregue a página.');render()});
 });
}
render();boot();
}
