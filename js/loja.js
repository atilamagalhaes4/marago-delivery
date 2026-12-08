/* Telas de quem compra: rua de anúncios, lojas, produto, sacola, pedidos, conversas e conta. */
const VISTAS = {};
const filtros = { ordem: 'padrao', gratis: false, abertas: false, favs: false };

/* ---------- Início ---------- */
const TELHADOS = [
  'M0 60V34h40V22h50V8h120v14h50v12h40v26z',
  'M0 60V36h30c30 0 30-26 60-28C110 6 130 2 150 2s40 4 60 6c30 2 30 28 60 28h30v24z',
  'M0 60V30h20L150 4l130 26h20v30z',
  'M0 60V26h14V10h14v16h108V8h28v18h108V10h14v16h14v34z'
];
function fachada(a, i, previa = false) {
  const l = loja(a.lojaId), cor = a.cor || l.cor;
  const dentro = `<svg class="telhado" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="${TELHADOS[i % 4]}"/></svg>
    <span class="parede"><span class="placa">${esc(l.nome)}</span><span class="arco arco${i % 3}">${foto(a.img || l.capa)}</span>
    <strong>${esc(a.titulo)}</strong><span class="fala">${esc(a.texto)}</span></span>`;
  return previa ? `<div class="fachada" style="${varCor(cor)}">${dentro}</div>` : `<a class="fachada" style="${varCor(cor)}" href="#/loja/${l.id}" data-ac="abrir-anuncio" data-id="${a.id}">${dentro}</a>`;
}
function cartaoLoja(l) {
  const ab = aberta(l), fav = eu()?.favs.includes(l.id);
  return `<li class="loja ${ab ? '' : 'fechada'}"><a href="#/loja/${l.id}">${logo(l)}<span class="dados">
    <span class="nome">${esc(l.nome)}</span>
    <span class="meta">${notaHTML(l.id)}<span>${esc(l.cat)}</span><span>${esc(l.bairro)}</span></span>
    <span class="meta">${ab ? `<span>${l.tempo[0]} a ${l.tempo[1]} min</span><span class="${l.frete ? '' : 'gratis'}">${l.frete ? 'Entrega ' + brl(l.frete) : 'Entrega grátis'}</span>` : `<span class="fech">Fechada agora</span>${l.modo === 'auto' ? `<span>Abre às ${esc(l.abre)}</span>` : ''}`}${patrocinada(l.id) ? '<span class="patro">Patrocinado</span>' : ''}</span>
    </span></a><button class="fav ${fav ? 'on' : ''}" data-ac="favoritar" data-id="${l.id}" aria-pressed="${!!fav}" aria-label="Favoritar ${esc(l.nome)}">${ico('coracao')}</button></li>`;
}
function listaLojas(base) {
  let v = base.filter(l => (!filtros.gratis || !l.frete) && (!filtros.abertas || aberta(l)) && (!filtros.favs || eu()?.favs.includes(l.id)));
  const por = { nota: (a, b) => nota(b.id).media - nota(a.id).media, tempo: (a, b) => a.tempo[0] - b.tempo[0], frete: (a, b) => a.frete - b.frete,
    padrao: (a, b) => patrocinada(b.id) - patrocinada(a.id) }[filtros.ordem];
  v = [...v].sort((a, b) => aberta(b) - aberta(a) || por(a, b));
  return v.length ? `<ul class="lojas">${v.map(cartaoLoja).join('')}</ul>` : vazio('Nenhuma loja com esses filtros', 'Tire um filtro para ver mais opções.', '<button class="btn claro" data-ac="limpar-filtros">Limpar filtros</button>');
}
const barraFiltros = () => `<div class="filtros"><label class="sel">Ordenar por <select data-mu="ordem">${[['padrao', 'Destaques'], ['nota', 'Melhor avaliação'], ['tempo', 'Mais rápida'], ['frete', 'Menor entrega']].map(([v, t]) => `<option value="${v}" ${filtros.ordem === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  ${[['gratis', 'Entrega grátis'], ['abertas', 'Abertas agora'], ['favs', 'Favoritas']].map(([k, t]) => `<button class="chip ${filtros[k] ? 'on' : ''}" aria-pressed="${filtros[k]}" data-ac="filtro" data-k="${k}">${t}</button>`).join('')}</div>`;
function cartaoProduto(l, x, comLoja = true) {
  const pi = precoInicial(x);
  return `<button class="prod" data-ac="produto" data-loja="${l.id}" data-id="${x.id}"><span class="pfoto">${foto(x.img)}</span><span class="pdados"><span class="pnome">${esc(x.nome)}</span>
    ${comLoja ? `<span class="pdesc">${esc(l.nome)}</span>` : `<span class="pdesc">${esc(x.desc)}</span>`}
    <span class="preco ${x.de ? 'promo' : ''}">${variaPreco(x) ? '<small>a partir de</small> ' : ''}${brl(pi)}${x.de ? ` <s>${brl(x.de)}</s>` : ''}${x.maior18 ? ' <span class="m18">18+</span>' : ''}</span></span></button>`;
}
VISTAS.inicio = () => {
  const ads = DB.anuncios.filter(a => a.plano === 'fachada' && anuncioNoAr(a));
  const promos = visiveis().flatMap(l => l.produtos.filter(x => x.ativo && x.de).map(x => [l, x]));
  return `${ads.length ? `<section class="rua" aria-label="Anúncios"><div class="largura ruatopo"><h1>O que tem de bom na rua hoje</h1><span class="linha"><a href="#/anuncie">Publicidade</a>
      <button class="seta" data-ac="rolar" data-d="-1" aria-label="Anúncios anteriores">${ico('voltar')}</button><button class="seta" data-ac="rolar" data-d="1" aria-label="Próximos anúncios">${ico('avancar')}</button></span></div>
      <div class="casas">${ads.map((a, i) => fachada(a, i)).join('')}</div></section>` : ''}
    <div class="largura">
    <nav class="cats" aria-label="Categorias">${CATEGORIAS.map(([c, f]) => `<a href="#/c/${encodeURIComponent(c)}"><img src="img/p/${f}.webp" alt="" width="76" height="76">${c}</a>`).join('')}</nav>
    ${promos.length ? `<section><h2>Baixou o preço</h2><div class="trilho">${promos.map(([l, x]) => cartaoProduto(l, x)).join('')}</div></section>` : ''}
    <section><h2>Lojas</h2>${barraFiltros()}<div id="lista">${listaLojas(visiveis())}</div></section></div>`;
};
VISTAS.c = (cat) => `<div class="largura"><a class="volta" href="#/">${ico('voltar')} Início</a><h1>${esc(cat)}</h1>${barraFiltros()}<div id="lista" data-cat="${esc(cat)}">${listaLojas(visiveis().filter(l => l.cat === cat))}</div></div>`;
VISTAS.buscar = (q = '') => {
  const t = semAcento(q.trim());
  if (!t) return `<div class="largura">${vazio('O que você quer comer?', 'Digite um prato ou o nome de uma loja na busca.')}</div>`;
  const ls = visiveis().filter(l => semAcento(l.nome + ' ' + l.cat).includes(t));
  const ps = visiveis().flatMap(l => l.produtos.filter(x => x.ativo && semAcento(x.nome + ' ' + x.desc + ' ' + x.cat).includes(t)).map(x => [l, x]));
  return `<div class="largura"><h1>Busca por “${esc(q)}”</h1>
    ${ps.length ? `<h2>Produtos</h2><div class="grade">${ps.map(([l, x]) => cartaoProduto(l, x)).join('')}</div>` : ''}
    ${ls.length ? `<h2>Lojas</h2><ul class="lojas">${ls.map(cartaoLoja).join('')}</ul>` : ''}
    ${ps.length + ls.length ? '' : vazio('Não achamos nada com esse nome', 'Tente uma palavra mais curta, como “açaí” ou “pizza”.', '<a class="btn" href="#/">Ver todas as lojas</a>')}</div>`;
};
VISTAS.anuncie = () => `<div class="largura estreita"><h1>Sua loja na rua principal</h1><p class="lide">As fachadas no topo da tela inicial são anúncios pagos. Quem tem loja no Maragô pode pedir o seu pelo painel.</p>
  <img class="larga" src="img/capa/maragogipe.webp" alt="Casario colorido na Praça Seabra, em Maragogipe" width="1200" height="400">
  <dl class="planos"><div><dt>Fachada na tela inicial</dt><dd>${brl(DB.config.precoFachada)} por semana. Sua casa na rua, com foto, frase e a cor da sua marca.</dd></div><div><dt>Topo da lista</dt><dd>${brl(DB.config.precoTopo)} por semana. Sua loja aparece antes das outras, com o selo “Patrocinado”.</dd></div></dl>
  <a class="btn" href="${minhaLoja() ? '#/painel/divulgacao' : '#/cadastro/empresa'}">${minhaLoja() ? 'Pedir um anúncio' : 'Cadastrar minha loja'}</a></div>`;

ACOES['abrir-anuncio'] = el => { mudar(d => { const a = d.anuncios.find(a => a.id === el.dataset.id); if (a) a.cliques++; }); location.hash = el.getAttribute('href'); };
ACOES.rolar = el => { const c = $('.casas'); c.scrollBy({ left: +el.dataset.d * c.clientWidth * .7, behavior: 'smooth' }); };
const relistar = () => { const c = $('#lista')?.dataset.cat; $('#lista').innerHTML = listaLojas(visiveis().filter(l => !c || l.cat === c)); };
ACOES.filtro = el => {
  const k = el.dataset.k;
  if (k === 'favs' && !eu()) return pedirEntrada();
  filtros[k] = !filtros[k]; el.classList.toggle('on', filtros[k]); el.setAttribute('aria-pressed', filtros[k]); relistar();
};
ACOES['limpar-filtros'] = () => { Object.assign(filtros, { ordem: 'padrao', gratis: false, abertas: false, favs: false }); desenhar(); };
MUDANCAS.ordem = el => { filtros.ordem = el.value; relistar(); };
ACOES.favoritar = el => {
  const u = eu(); if (!u) return pedirEntrada();
  const id = el.dataset.id;
  mudar(d => { const x = d.usuarios.find(x => x.id === u.id); x.favs = x.favs.includes(id) ? x.favs.filter(f => f !== id) : [...x.favs, id]; });
  const on = eu().favs.includes(id);
  $$(`.fav[data-id="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  aviso(on ? 'Loja nas favoritas' : 'Loja tirada das favoritas');
};
function pedirEntrada() { sessionStorage.setItem('marago:depois', location.hash); aviso('Entre na sua conta para continuar.'); location.hash = '#/entrar'; }

/* ---------- Loja ---------- */
VISTAS.loja = id => {
  const l = loja(id), u = eu(), dono = l && u && (u.lojaId === id || u.tipo === 'admin');
  if (!l || (l.status !== 'ativa' && !dono)) return `<div class="largura">${vazio('Loja não encontrada', 'Ela pode ter saído do ar.', '<a class="btn" href="#/">Ver outras lojas</a>')}</div>`;
  const prods = l.produtos.filter(x => x.ativo), cats = [...new Set(prods.map(x => x.cat))], ab = aberta(l), n = nota(id);
  const cup = DB.cupons.filter(c => c.lojaId === id && c.ativo), fav = u?.favs.includes(id);
  const avs = DB.avaliacoes.filter(a => a.lojaId === id).sort((a, b) => b.em - a.em);
  return `<article class="pagloja" style="${varCor(l.cor)}"><div class="capa">${imgOk(l.capa) ? `<img src="${imgOk(l.capa)}" alt="">` : ''}</div><div class="largura">
    <header class="cabloja">${logo(l, 'grande')}<div class="cabtxt"><h1>${esc(l.nome)}</h1><p>${esc(l.sobre)}</p></div>
      <div class="linha"><button class="fav solto ${fav ? 'on' : ''}" data-ac="favoritar" data-id="${id}" aria-pressed="${!!fav}" aria-label="Favoritar">${ico('coracao')}</button>
      ${u?.lojaId === id ? '<a class="btn claro" href="#/painel/cardapio">Editar cardápio</a>' : `<a class="btn claro" href="#/conversa/${id}">${ico('chat')} Conversar</a>`}</div></header>
    ${l.status !== 'ativa' ? '<p class="faixa">Esta loja ainda não está visível para os clientes.</p>' : ''}
    ${ab ? '' : `<p class="faixa">A loja está fechada agora. ${l.modo === 'auto' ? `Funciona das ${esc(l.abre)} às ${esc(l.fecha)}.` : 'Você pode ver o cardápio e voltar mais tarde.'}</p>`}
    <dl class="fatos"><div><dt>Avaliação</dt><dd>${n.n ? `<button class="linkb" data-ac="ir" data-alvo="avaliacoes">${n.media.toFixed(1).replace('.', ',')} (${n.n})</button>` : 'Ainda sem notas'}</dd></div><div><dt>Entrega</dt><dd>${l.frete ? brl(l.frete) : 'Grátis'}</dd></div><div><dt>Tempo</dt><dd>${l.tempo[0]} a ${l.tempo[1]} min</dd></div><div><dt>Pedido mínimo</dt><dd>${brl(l.min)}</dd></div><div><dt>Horário</dt><dd>${esc(l.abre)} às ${esc(l.fecha)}</dd></div></dl>
    ${cup.length ? `<div class="cupons">${cup.map(c => `<button class="cupom" data-ac="copiar" data-t="${esc(c.codigo)}">${ico('cupom')}<span><b>${esc(c.codigo)}</b> ${textoCupom(c)}</span></button>`).join('')}</div>` : ''}
    ${cats.length ? `<nav class="catnav">${cats.map((c, i) => `<button data-ac="ir" data-alvo="sec${i}">${esc(c)}</button>`).join('')}</nav>` : vazio('O cardápio ainda está vazio', 'Esta loja não cadastrou produtos.')}
    ${cats.map((c, i) => `<section id="sec${i}" class="sec"><h2>${esc(c)}</h2><div class="grade">${prods.filter(x => x.cat === c).map(x => cartaoProduto(l, x, false)).join('')}</div></section>`).join('')}
    <section id="avaliacoes" class="sec"><h2>Avaliações</h2>${avs.length ? `<ul class="avs">${avs.map(a => `<li><span class="linha">${avatar(usuario(a.userId) || { nome: '?' })}<b>${esc(usuario(a.userId)?.nome || 'Cliente')}</b><span class="nota">${ico('estrela')}${a.nota}</span><small>${dataHora(a.em)}</small></span><p>${esc(a.txt)}</p>${a.resposta ? `<p class="resp"><b>Resposta da loja:</b> ${esc(a.resposta)}</p>` : ''}</li>`).join('')}</ul>` : '<p>Ninguém avaliou ainda. Quem recebe um pedido pode dar a primeira nota.</p>'}</section></div></article>`;
};
const textoCupom = c => ({ pct: `${c.valor}% a menos`, fixo: `${brl(c.valor)} a menos`, frete: 'entrega grátis' }[c.tipo]) + (c.min ? `, a partir de ${brl(c.min)}` : '');
ACOES.ir = el => $('#' + el.dataset.alvo)?.scrollIntoView({ behavior: 'smooth' });
ACOES.copiar = async el => { try { await navigator.clipboard.writeText(el.dataset.t); aviso(`${el.dataset.t} copiado`); } catch { aviso(el.dataset.t); } };

/* ---------- Produto com complementos ---------- */
let aberto = null;
ACOES.produto = el => abrirProduto(el.dataset.loja, el.dataset.id);
function abrirProduto(lojaId, pid, editar = null) {
  const l = loja(lojaId), x = l?.produtos.find(y => y.id === pid); if (!x) return;
  aberto = { l, x, qtd: editar?.qtd || 1, editar: editar?.id || '' };
  const marcado = (gr, i) => editar?.sel.some(s => s.g === gr.nome && s.i === i.nome) ? 'checked' : '';
  const regra = gr => gr.modo === 'maior' && gr.max > 1 ? `Escolha até ${gr.max}. Vale o preço do mais caro` : gr.gratis ? `${gr.gratis} grátis, até ${gr.max} no total` : gr.min === gr.max ? `Escolha ${gr.max}` : gr.min ? `Escolha de ${gr.min} a ${gr.max}` : `Opcional, até ${gr.max}`;
  janela(`<form id="fprod" data-form="por-na-sacola"><div class="jfoto">${foto(x.img, x.nome)}</div><div class="jopc">
    <h2>${esc(x.nome)}</h2><p>${esc(x.desc)}</p>${x.maior18 ? '<p class="faixa">Venda só para maiores de 18 anos.</p>' : ''}
    ${x.grupos.map((gr, gi) => `<fieldset data-g="${gi}"><legend><span>${esc(gr.nome)}</span><small>${regra(gr)}</small>${gr.min ? '<em>Obrigatório</em>' : ''}</legend>
      ${gr.itens.map((i, ii) => `<label class="opc"><span>${esc(i.nome)}</span>${i.preco ? `<small>${gr.modo === 'maior' ? '' : '+ '}${brl(i.preco)}</small>` : ''}<input type="${gr.max === 1 && gr.min === 1 ? 'radio' : 'checkbox'}" name="g${gi}" value="${ii}" data-mu="opcao" ${marcado(gr, i)}></label>`).join('')}</fieldset>`).join('')}
    <label class="campo">Alguma observação?<textarea name="obs" maxlength="140" rows="2" placeholder="Ex.: tirar a cebola">${esc(editar?.obs || '')}</textarea></label></div>
    <div class="jpe"><div class="qtd"><button type="button" data-ac="qtd" data-d="-1" aria-label="Diminuir">${ico('menos')}</button><output id="q">1</output><button type="button" data-ac="qtd" data-d="1" aria-label="Aumentar">${ico('mais')}</button></div><button class="btn cheio" id="bprod"></button></div></form>`, 'produto');
  atualizarProduto();
}
const selecaoAtual = () => $$('#fprod fieldset').flatMap((f, gi) => $$('input:checked', f).map(i => ({ g: aberto.x.grupos[gi].nome, i: aberto.x.grupos[gi].itens[+i.value].nome })));
function atualizarProduto() {
  $$('#fprod fieldset').forEach((f, gi) => {
    const gr = aberto.x.grupos[gi], n = $$('input:checked', f).length;
    f.classList.toggle('ok', gr.min > 0 && n >= gr.min);
    if ($('input', f)?.type === 'checkbox') $$('input:not(:checked)', f).forEach(i => { i.disabled = gr.max > 1 && n >= gr.max; });
  });
  $('#q').textContent = aberto.qtd;
  $('#bprod').innerHTML = `<span>${aberto.editar ? 'Salvar' : 'Adicionar'}</span><span>${brl(precoUnit(aberto.x, selecaoAtual()) * aberto.qtd)}</span>`;
}
MUDANCAS.opcao = el => {
  const gr = aberto.x.grupos[+el.closest('fieldset').dataset.g];
  if (gr.max === 1 && el.checked) $$('input', el.closest('fieldset')).forEach(i => { if (i !== el) i.checked = false; });
  atualizarProduto();
};
ACOES.qtd = el => { aberto.qtd = int(aberto.qtd + +el.dataset.d, 1, 50); atualizarProduto(); };
FORMS['por-na-sacola'] = async d => {
  const { l, x, qtd, editar } = aberto, sel = selecaoAtual();
  const falta = x.grupos.findIndex(gr => sel.filter(s => s.g === gr.nome).length < gr.min);
  if (falta >= 0) { const f = $$('#fprod fieldset')[falta]; f.classList.add('falta'); f.scrollIntoView({ behavior: 'smooth', block: 'center' }); return aviso(`Falta escolher: ${x.grupos[falta].nome}`, 'erro'); }
  if (!aberta(l)) return aviso('A loja está fechada agora.', 'erro');
  let s = lerSacola();
  if (s.itens.length && s.lojaId !== l.id) {
    if (!await confirmar('Trocar de loja?', `Sua sacola tem itens de ${loja(s.lojaId)?.nome || 'outra loja'}. Cada pedido é de uma loja só.`, 'Esvaziar e adicionar')) return;
    s = { lojaId: '', itens: [], cupom: '' };
  }
  s.lojaId = l.id;
  const novo = { id: editar || uid(), pid: x.id, sel, qtd, obs: d.obs.trim() };
  if (editar) s.itens = s.itens.map(i => i.id === editar ? novo : i);
  else {
    const igual = s.itens.find(i => i.pid === novo.pid && i.obs === novo.obs && JSON.stringify(i.sel) === JSON.stringify(sel));
    if (igual) igual.qtd = int(igual.qtd + qtd, 1, 50); else s.itens.push(novo);
  }
  gravarSacola(s); fecharJanela(); aviso(editar ? 'Item atualizado' : `${x.nome} na sacola`); topo();
  if (rota()[0] === 'sacola') desenhar();
};

/* ---------- Sacola e fechamento ---------- */
const fecho = { modo: 'entrega', pag: 'Pix', endId: '', troco: '', maior: false };
const resumoSel = sel => Object.entries((sel || []).reduce((o, s) => ((o[s.g] ||= []).push(s.i), o), {})).map(([g2, i]) => `${esc(g2)}: ${i.map(esc).join(', ')}`).join('<br>');
const textoEnd = e => e ? `${esc(e.rua)}, ${esc(e.num)}, ${esc(e.bairro)}${e.ref ? ` (${esc(e.ref)})` : ''}` : '';
VISTAS.sacola = () => {
  const s = lerSacola(), u = eu(), c0 = contaSacola(s);
  if (!s.itens.length || !c0.l) return `<div class="largura">${vazio('Sua sacola está vazia', 'Escolha uma loja e adicione o que der vontade.', '<a class="btn" href="#/">Ver lojas</a>')}</div>`;
  if (!c0.l.retirada) fecho.modo = 'entrega';
  const c = contaSacola(s, fecho.modo), l = c.l;
  if (u && !u.enderecos.some(e => e.id === fecho.endId)) fecho.endId = u.enderecos[0]?.id || '';
  const radio = (nome, v, t, extra = '') => `<label class="escolha"><input type="radio" name="${nome}" value="${esc(v)}" data-mu="fecho" ${String(fecho[nome]) === v ? 'checked' : ''}><span>${t}${extra ? `<small>${extra}</small>` : ''}</span></label>`;
  return `<div class="largura"><h1>Sua sacola</h1><div class="duas"><div>
    <section class="bloco"><div class="linha entre"><a class="linha" href="#/loja/${l.id}">${logo(l, 'mini')}<b>${esc(l.nome)}</b></a><a href="#/loja/${l.id}">Adicionar mais itens</a></div>
      <ul class="itens">${c.linhas.map(i => `<li class="${i.ok ? '' : 'indisp'}"><span class="pfoto">${foto(i.prod?.img)}</span><div><b>${esc(i.prod?.nome || 'Produto removido')}</b><small>${resumoSel(i.sel)}${i.obs ? `<br>Obs.: ${esc(i.obs)}` : ''}</small>
        ${i.ok ? `<span class="linha"><button class="linkb" data-ac="editar-item" data-id="${i.id}">Editar</button><button class="linkb" data-ac="tirar-item" data-id="${i.id}">Remover</button></span>` : `<span class="erro">Este item mudou ou acabou. <button class="linkb" data-ac="tirar-item" data-id="${i.id}">Remover</button></span>`}</div>
        <div class="lado"><b>${brl(i.unit * i.qtd)}</b><div class="qtd peq"><button data-ac="mais-item" data-id="${i.id}" data-d="-1" aria-label="Diminuir">${ico('menos')}</button><output>${i.qtd}</output><button data-ac="mais-item" data-id="${i.id}" data-d="1" aria-label="Aumentar">${ico('mais')}</button></div></div></li>`).join('')}</ul></section>
    ${u ? `<section class="bloco"><h2>Como você quer receber?</h2><div class="escolhas">${radio('modo', 'entrega', 'Entrega', `${l.tempo[0]} a ${l.tempo[1]} min, ${l.frete ? brl(l.frete) : 'grátis'}`)}${l.retirada ? radio('modo', 'retirada', 'Retirar na loja', `${esc(l.bairro)}, sem taxa`) : ''}</div>
      ${fecho.modo === 'entrega' ? `<h3>Endereço</h3><div class="escolhas col">${u.enderecos.map(e => radio('endId', e.id, esc(e.apelido), textoEnd(e))).join('')}</div><button class="btn texto" data-ac="novo-endereco">${ico('mais')} Novo endereço</button>` : ''}</section>
    <section class="bloco"><h2>Pagamento</h2><p class="dica">Você paga direto para a loja.</p><div class="escolhas">${radio('pag', 'Pix', 'Pix', 'A chave aparece no pedido')}${radio('pag', 'Cartão na entrega', 'Cartão', 'Maquininha na entrega')}${radio('pag', 'Dinheiro', 'Dinheiro', 'Pague ao receber')}</div>
      ${fecho.pag === 'Dinheiro' ? `<label class="campo curto">Troco para quanto?<input inputmode="decimal" placeholder="Deixe vazio se não precisa" value="${esc(fecho.troco)}" data-mu="troco"></label>` : ''}</section>` : `<section class="bloco"><h2>Entre para finalizar</h2><p>Sua sacola fica guardada.</p><button class="btn" data-ac="entrar-depois">Entrar ou criar conta</button></section>`}
    </div><aside class="bloco resumo"><h2>Resumo</h2>
      <form class="linha" data-form="cupom"><input name="c" aria-label="Cupom" placeholder="Cupom" value="${esc(s.cupom)}" autocomplete="off"><button class="btn claro">Aplicar</button></form>
      ${c.erroCupom ? `<p class="erro">${esc(c.erroCupom)}</p>` : ''}${c.cupom ? `<p class="gratis">Cupom ${esc(c.cupom.codigo)} aplicado. <button class="linkb" data-ac="tirar-cupom">Tirar</button></p>` : ''}
      <dl class="contas"><div><dt>Itens</dt><dd>${brl(c.sub)}</dd></div><div><dt>Entrega</dt><dd>${c.frete ? brl(c.frete) : 'Grátis'}</dd></div>${c.desc ? `<div class="gratis"><dt>Desconto</dt><dd>- ${brl(c.desc)}</dd></div>` : ''}<div class="total"><dt>Total</dt><dd>${brl(c.total)}</dd></div></dl>
      ${c.linhas.some(i => i.prod?.maior18) ? `<label class="marca"><input type="checkbox" data-mu="maior" ${fecho.maior ? 'checked' : ''}> Tenho 18 anos ou mais</label>` : ''}
      ${c.sub < l.min ? `<p class="faixa">Faltam ${brl(l.min - c.sub)} para o pedido mínimo.</p>` : ''}${aberta(l) ? '' : '<p class="faixa">A loja fechou. Seus itens ficam guardados.</p>'}
      ${u ? `<button class="btn cheio centro" data-ac="finalizar" ${c.sub < l.min || !aberta(l) || c.linhas.some(i => !i.ok) ? 'disabled' : ''}>Fazer pedido</button>` : ''}</aside></div></div>`;
};
const mexerSacola = fn => { const s = lerSacola(); fn(s); gravarSacola(s); topo(); desenhar(); };
ACOES['mais-item'] = el => mexerSacola(s => { const i = s.itens.find(i => i.id === el.dataset.id); if (i) i.qtd += +el.dataset.d; s.itens = s.itens.filter(i => i.qtd > 0 && i.qtd <= 50); });
ACOES['tirar-item'] = el => mexerSacola(s => { s.itens = s.itens.filter(i => i.id !== el.dataset.id); });
ACOES['tirar-cupom'] = () => mexerSacola(s => { s.cupom = ''; });
ACOES['editar-item'] = el => { const s = lerSacola(), i = s.itens.find(i => i.id === el.dataset.id); abrirProduto(s.lojaId, i.pid, i); };
ACOES['entrar-depois'] = pedirEntrada;
FORMS.cupom = d => {
  const cod = d.c.trim().toUpperCase(), s = lerSacola();
  if (cod && !DB.cupons.some(c => c.lojaId === s.lojaId && c.codigo === cod && c.ativo)) return aviso('Esse cupom não existe nesta loja.', 'erro');
  mexerSacola(s => { s.cupom = cod; });
};
MUDANCAS.fecho = el => { fecho[el.name] = el.value; desenhar(); };
MUDANCAS.troco = el => { fecho.troco = el.value; };
MUDANCAS.maior = el => { fecho.maior = el.checked; };
ACOES.finalizar = () => {
  const u = eu(); if (!u) return pedirEntrada();
  carregar();
  const s = lerSacola(), c = contaSacola(s, fecho.modo), end = u.enderecos.find(e => e.id === fecho.endId);
  if (!c.l || c.l.status !== 'ativa' || !aberta(c.l) || c.sub < c.l.min || c.linhas.some(i => !i.ok)) { desenhar(); return aviso('Algo mudou na loja. Confira a sacola.', 'erro'); }
  if (fecho.modo === 'entrega' && !end) { aviso('Cadastre um endereço para a entrega.', 'erro'); return ACOES['novo-endereco'](); }
  if (c.linhas.some(i => i.prod.maior18) && !fecho.maior) return aviso('Confirme que você tem 18 anos ou mais.', 'erro');
  const troco = fecho.pag === 'Dinheiro' ? num(fecho.troco) : 0;
  if (troco && troco < c.total) return aviso('O troco precisa ser para um valor maior que o total.', 'erro');
  const id = uid(), em = Date.now();
  const ok = mudar(d => { d.pedidos.push({ id, num: d.proxPedido++, lojaId: c.l.id, userId: u.id, cliente: u.nome, tel: u.tel,
    itens: c.linhas.map(i => ({ pid: i.pid, nome: i.prod.nome, img: imgOk(i.prod.img).startsWith('img/') ? i.prod.img : '', qtd: i.qtd, unit: i.unit, sel: i.sel, obs: i.obs })),
    sub: c.sub, frete: c.frete, desc: c.desc, cupom: c.cupom?.codigo || '', total: c.total, modo: fecho.modo, end: fecho.modo === 'entrega' ? end : null, pag: fecho.pag, troco, status: 'pendente', em, hist: [{ s: 'pendente', em }], avaliado: false }); });
  if (!ok) return;
  gravarSacola({ itens: [] }); fecho.troco = ''; fecho.maior = false;
  location.hash = '#/pedido/' + id; aviso('Pedido enviado para a loja');
};
ACOES['novo-endereco'] = el => {
  const e = eu().enderecos.find(e => e.id === el?.dataset.id) || {};
  janela(`<form class="jcorpo" data-form="endereco"><h2>${e.id ? 'Editar endereço' : 'Novo endereço'}</h2><input type="hidden" name="id" value="${esc(e.id)}">
    <label class="campo">Nome do lugar<input name="apelido" required maxlength="20" value="${esc(e.apelido || 'Casa')}"></label><div class="par"><label class="campo">Rua<input name="rua" required maxlength="80" value="${esc(e.rua)}" autocomplete="address-line1"></label><label class="campo n">Número<input name="num" required maxlength="10" value="${esc(e.num)}"></label></div>
    <label class="campo">Bairro<input name="bairro" required maxlength="50" value="${esc(e.bairro)}"></label><label class="campo">Ponto de referência<input name="ref" maxlength="80" value="${esc(e.ref)}"></label><div class="acoes"><button class="btn">Salvar endereço</button></div></form>`, 'media');
};
FORMS.endereco = d => {
  const id = d.id || uid(), u = eu();
  if (!mudar(b => { const x = b.usuarios.find(x => x.id === u.id), e = { ...d, id }; x.enderecos = d.id ? x.enderecos.map(y => y.id === id ? e : y) : [...x.enderecos, e]; })) return;
  fecho.endId = id; fecharJanela(); aviso('Endereço salvo'); desenhar();
};

/* ---------- Pedidos ---------- */
VISTAS.pedidos = () => {
  const u = eu(); if (!u) return precisaEntrar('ver seus pedidos');
  const v = DB.pedidos.filter(x => x.userId === u.id).sort((a, b) => b.em - a.em);
  const linha = x => { const l = loja(x.lojaId) || { nome: 'Loja removida', cor: '#777777' }; return `<li><a href="#/pedido/${x.id}">${logo(l)}<span class="dados"><span class="nome">${esc(l.nome)}</span><span class="pdesc">${x.itens.map(i => `${i.qtd}x ${esc(i.nome)}`).join(', ')}</span><span class="meta"><span class="st ${x.status}">${STATUS[x.status]}</span><span>${dataHora(x.em)}</span></span></span><b>${brl(x.total)}</b></a></li>`; };
  const and = v.filter(x => emAndamento(x.status)), ant = v.filter(x => !emAndamento(x.status));
  return `<div class="largura estreita"><h1>Pedidos</h1>${v.length ? '' : vazio('Você ainda não fez pedidos', 'Quando fizer, acompanha tudo por aqui.', '<a class="btn" href="#/">Ver lojas</a>')}
    ${and.length ? `<h2>Em andamento</h2><ul class="linhas">${and.map(linha).join('')}</ul>` : ''}${ant.length ? `<h2>Anteriores</h2><ul class="linhas">${ant.map(linha).join('')}</ul>` : ''}</div>`;
};
const detalhePedido = x => `<ul class="itens simples">${x.itens.map(i => `<li><div><b>${i.qtd}x ${esc(i.nome)}</b><small>${resumoSel(i.sel)}${i.obs ? `<br>Obs.: ${esc(i.obs)}` : ''}</small></div><span>${brl(i.unit * i.qtd)}</span></li>`).join('')}</ul>
  <dl class="contas"><div><dt>Itens</dt><dd>${brl(x.sub)}</dd></div><div><dt>Entrega</dt><dd>${x.modo === 'retirada' ? 'Retirada' : x.frete ? brl(x.frete) : 'Grátis'}</dd></div>${x.desc ? `<div class="gratis"><dt>Desconto ${esc(x.cupom)}</dt><dd>- ${brl(x.desc)}</dd></div>` : ''}<div class="total"><dt>Total</dt><dd>${brl(x.total)}</dd></div></dl>
  <p><b>Pagamento:</b> ${esc(x.pag)}${x.troco ? `, troco para ${brl(x.troco)}` : ''}<br><b>${x.modo === 'retirada' ? 'Retirada na loja' : 'Entregar em:'}</b> ${textoEnd(x.end)}</p>`;
VISTAS.pedido = id => {
  const u = eu(); if (!u) return precisaEntrar('ver este pedido');
  const x = DB.pedidos.find(y => y.id === id && y.userId === u.id);
  if (!x) return `<div class="largura">${vazio('Pedido não encontrado', 'Confira a lista dos seus pedidos.', '<a class="btn" href="#/pedidos">Ver pedidos</a>')}</div>`;
  const l = loja(x.lojaId), ruim = ['cancelado', 'recusado'].includes(x.status);
  const passos = ruim ? x.hist.map(h => h.s) : ['pendente', 'preparo', x.modo === 'retirada' ? 'pronto' : 'saiu', 'entregue'];
  const nomes = { ...STATUS, pendente: 'Pedido enviado', entregue: x.modo === 'retirada' ? 'Retirado' : 'Entregue' };
  return `<div class="largura estreita"><a class="volta" href="#/pedidos">${ico('voltar')} Pedidos</a><div class="linha entre"><h1>Pedido ${x.num}</h1>${l ? `<a class="btn claro" href="#/conversa/${l.id}">${ico('chat')} Conversar</a>` : ''}</div>
    <ol class="passos">${passos.map(s => { const h = x.hist.find(h => h.s === s); return `<li class="${h ? 'feito' : ''} ${x.status === s ? 'atual' : ''}"><b>${nomes[s]}</b>${h ? `<small>${hora(h.em)}</small>` : ''}</li>`; }).join('')}</ol>
    ${x.motivo ? `<p class="faixa">Motivo: ${esc(x.motivo)}</p>` : ''}
    ${x.status === 'pendente' ? `<p>${esc(l?.nome || 'A loja')} precisa aceitar o pedido. Até lá, você pode cancelar.</p>` : ''}
    ${x.pag === 'Pix' && emAndamento(x.status) && l?.pix ? `<div class="bloco linha entre"><span>Chave Pix da loja<br><b>${esc(l.pix)}</b></span><button class="btn claro" data-ac="copiar" data-t="${esc(l.pix)}">Copiar chave</button></div>` : ''}
    <section class="bloco"><a class="linha" href="#/loja/${x.lojaId}">${l ? logo(l, 'mini') : ''}<b>${esc(l?.nome || 'Loja removida')}</b></a>${detalhePedido(x)}</section>
    ${x.status === 'entregue' && !x.avaliado && l ? `<form class="bloco" data-form="avaliar"><h2>Como foi?</h2><input type="hidden" name="id" value="${x.id}"><div class="estrelas" role="radiogroup" aria-label="Nota">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="nota" id="n${n}" value="${n}" required><label for="n${n}"><span class="sr">${n} estrelas</span>${ico('estrela')}</label>`).join('')}</div><label class="campo">Comentário<textarea name="txt" maxlength="240" rows="2"></textarea></label><button class="btn">Enviar avaliação</button></form>` : ''}
    <div class="acoes">${x.status === 'pendente' ? `<button class="btn perigo" data-ac="cancelar-pedido" data-id="${x.id}">Cancelar pedido</button>` : ''}${!emAndamento(x.status) && l ? `<button class="btn" data-ac="repetir" data-id="${x.id}">Pedir de novo</button>` : ''}</div></div>`;
};
function mudarStatus(id, s, motivo = '') {
  return mudar(d => { const x = d.pedidos.find(x => x.id === id); if (!x || !emAndamento(x.status)) return; x.status = s; x.hist.push({ s, em: Date.now() }); if (motivo) x.motivo = motivo; });
}
ACOES['cancelar-pedido'] = async el => {
  if (!await confirmar('Cancelar o pedido?', 'A loja será avisada e o pedido não será preparado.', 'Cancelar pedido')) return;
  carregar();
  if (DB.pedidos.find(x => x.id === el.dataset.id)?.status !== 'pendente') aviso('A loja já aceitou. Fale com ela pela conversa.', 'erro');
  else { mudarStatus(el.dataset.id, 'cancelado'); aviso('Pedido cancelado'); }
  desenhar();
};
ACOES.repetir = async el => {
  const x = DB.pedidos.find(x => x.id === el.dataset.id), l = loja(x.lojaId), s = lerSacola();
  const ok = x.itens.filter(i => { const pr = l.produtos.find(y => y.id === i.pid); return pr?.ativo && selecaoValida(pr, i.sel || []); });
  if (!ok.length) return aviso('Esses itens não estão mais no cardápio.', 'erro');
  if (s.itens.length && !await confirmar('Trocar a sacola?', 'Os itens que estão na sacola agora serão removidos.', 'Trocar')) return;
  gravarSacola({ lojaId: l.id, cupom: '', itens: ok.map(i => ({ id: uid(), pid: i.pid, sel: i.sel || [], qtd: i.qtd, obs: i.obs })) });
  if (ok.length < x.itens.length) aviso('Alguns itens saíram do cardápio e ficaram de fora.');
  location.hash = '#/sacola';
};
FORMS.avaliar = d => {
  const u = eu();
  mudar(b => { const x = b.pedidos.find(x => x.id === d.id && x.userId === u.id); if (!x || x.avaliado) return; x.avaliado = true; b.avaliacoes.push({ id: uid(), lojaId: x.lojaId, userId: u.id, nota: int(d.nota, 1, 5), txt: d.txt.trim(), resposta: '', em: Date.now() }); });
  aviso('Avaliação enviada'); desenhar();
};

/* ---------- Conversas (mesma peça para cliente e loja) ---------- */
function telaConversas(lado, atual) {
  const u = eu(), minhas = DB.conversas.filter(c => lado === 'loja' ? c.lojaId === u.lojaId : c.userId === u.id).sort((a, b) => (b.msgs.at(-1)?.em || 0) - (a.msgs.at(-1)?.em || 0));
  const outro = c => lado === 'loja' ? { nome: usuario(c.userId)?.nome || 'Cliente', img: avatar(usuario(c.userId) || { nome: '?' }) } : { nome: loja(c.lojaId)?.nome || 'Loja', img: loja(c.lojaId) ? logo(loja(c.lojaId), 'redondo') : '' };
  const link = c => lado === 'loja' ? `#/painel/conversas/${c.userId}` : `#/conversa/${c.lojaId}`;
  return `<div class="conversas ${atual ? 'aberta' : ''}"><ul class="clista">${minhas.map(c => { const o = outro(c), n = naoLidas(c, lado), m = c.msgs.at(-1); return `<li><a href="${link(c)}" class="${atual?.id === c.id ? 'on' : ''}">${o.img}<span class="dados"><b>${esc(o.nome)}</b><span class="pdesc">${esc(m?.txt)}</span></span>${n ? `<span class="bola">${n}</span>` : ''}</a></li>`; }).join('') || `<li class="nada">${lado === 'loja' ? 'Quando um cliente escrever, a conversa aparece aqui.' : 'Abra uma loja e toque em Conversar.'}</li>`}</ul>
    ${atual ? `<section class="papo"><header><a class="sovolta" href="${lado === 'loja' ? '#/painel/conversas' : '#/conversas'}" aria-label="Voltar">${ico('voltar')}</a>${outro(atual).img}<b>${esc(outro(atual).nome)}</b></header><div class="msgs" id="msgs" role="log" aria-label="Mensagens">${bolhas(atual, lado)}</div>
      <form data-form="mensagem" data-lado="${lado}" data-loja="${esc(atual.lojaId)}" data-user="${esc(atual.userId)}"><input name="txt" maxlength="400" autocomplete="off" placeholder="Escreva uma mensagem" aria-label="Mensagem" required><button class="btn" aria-label="Enviar">${ico('enviar')}</button></form></section>` : '<section class="papo nenhuma"><p>Escolha uma conversa para ler.</p></section>'}</div>`;
}
const bolhas = (c, lado) => c.msgs.map(m => `<p class="msg ${(m.de === 'cliente') === (lado === 'cliente') ? 'minha' : ''}">${m.de === 'auto' ? '<small>Resposta automática</small>' : ''}${esc(m.txt)}<time>${hora(m.em)}</time></p>`).join('') || `<p class="nada">Mande a primeira mensagem.</p>`;
const acharConversa = (lojaId, userId) => DB.conversas.find(c => c.lojaId === lojaId && c.userId === userId) || { id: `${lojaId}:${userId}`, lojaId, userId, msgs: [], lidoCliente: 0, lidoLoja: 0 };
function marcarLida(c, lado) { if (naoLidas(c, lado)) mudar(d => { const x = d.conversas.find(x => x.id === c.id); if (x) x[lado === 'loja' ? 'lidoLoja' : 'lidoCliente'] = Date.now(); }); }
const fimDoPapo = () => { const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight; };
function atualizarPapo() {
  const f = $('form[data-form=mensagem]'); if (!f) return false;
  const c = acharConversa(f.dataset.loja, f.dataset.user);
  marcarLida(c, f.dataset.lado); $('#msgs').innerHTML = bolhas(c, f.dataset.lado); fimDoPapo(); topo();
  return true;
}
VISTAS.conversas = () => eu() ? `<div class="largura"><h1>Conversas</h1>${telaConversas('cliente', null)}</div>` : precisaEntrar('ver suas conversas');
VISTAS.conversa = lojaId => {
  const u = eu(); if (!u) return precisaEntrar('conversar com a loja');
  if (!loja(lojaId) || u.lojaId === lojaId) return VISTAS.conversas();
  const c = acharConversa(lojaId, u.id); marcarLida(c, 'cliente');
  return `<div class="largura"><h1 class="some">Conversas</h1>${telaConversas('cliente', c)}</div>`;
};
FORMS.mensagem = (d, f) => {
  const txt = d.txt.trim(), { lado, loja: lojaId, user } = f.dataset, u = eu();
  if (!txt || !u || (lado === 'loja' ? u.lojaId !== lojaId : u.id !== user)) return;
  mudar(b => {
    let c = b.conversas.find(c => c.lojaId === lojaId && c.userId === user);
    if (!c) b.conversas.push(c = acharConversa(lojaId, user));
    const em = Date.now(), ult = c.msgs.at(-1)?.em || 0;
    c.msgs.push({ de: lado, txt, em });
    c[lado === 'loja' ? 'lidoLoja' : 'lidoCliente'] = em + 2;
    const auto = b.lojas.find(l => l.id === lojaId)?.autoMsg;
    if (lado === 'cliente' && auto && em - ult > 6 * 36e5) c.msgs.push({ de: 'auto', txt: auto, em: em + 1 });
    c.msgs = c.msgs.slice(-150);
  });
  f.reset(); atualizarPapo(); $('input', f).focus();
};

/* ---------- Entrar, cadastro e conta ---------- */
const precisaEntrar = oque => { sessionStorage.setItem('marago:depois', location.hash); return `<div class="largura">${vazio('Entre na sua conta', `Você precisa entrar para ${oque}.`, '<a class="btn" href="#/entrar">Entrar</a>')}</div>`; };
VISTAS.entrar = () => `<div class="porta"><form data-form="entrar"><h1>Entrar</h1><label class="campo">Login<input name="login" required autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="campo">Senha<input type="password" name="senha" required autocomplete="current-password"></label>
  <label class="marca"><input type="checkbox" name="manter"> Continuar conectado neste aparelho</label><p class="erro" id="erro" role="alert"></p><button class="btn cheio centro">Entrar</button><p>Ainda não tem conta? <a href="#/cadastro">Criar conta</a></p></form></div>`;
FORMS.entrar = async (d, f) => {
  carregar();
  const u = DB.usuarios.find(u => u.login === d.login.trim().toLowerCase());
  if (!u || await hashSenha(d.senha, u.salt) !== u.hash) { $('#erro').textContent = 'Login ou senha não conferem.'; f.senha.value = ''; return f.senha.focus(); }
  if (u.bloqueado) { $('#erro').textContent = 'Esta conta está bloqueada. Fale com a administração.'; return; }
  abrirSessao(u.id, !!d.manter);
  const dep = sessionStorage.getItem('marago:depois'); sessionStorage.removeItem('marago:depois');
  location.hash = dep && !/entrar|cadastro/.test(dep) ? dep : { admin: '#/admin', empresa: '#/painel' }[u.tipo] || '#/';
};
VISTAS.cadastro = tipo => {
  const emp = tipo === 'empresa';
  return `<div class="porta"><form data-form="cadastro" data-tipo="${emp ? 'empresa' : 'cliente'}"><h1>${emp ? 'Cadastrar minha loja' : 'Criar conta'}</h1><nav class="abas2"><a href="#/cadastro" class="${emp ? '' : 'on'}">Quero pedir</a><a href="#/cadastro/empresa" class="${emp ? 'on' : ''}">Quero vender</a></nav>
    <label class="campo">${emp ? 'Nome da empresa' : 'Seu nome'}<input name="nome" required maxlength="40" autocomplete="${emp ? 'organization' : 'name'}"></label>
    ${emp ? `<div class="par"><label class="campo">O que você vende?<select name="cat">${CATEGORIAS.map(c => `<option>${c[0]}</option>`).join('')}</select></label><label class="campo">Bairro<input name="bairro" required maxlength="40"></label></div>` : ''}
    <label class="campo">Telefone<input name="tel" type="tel" maxlength="20" autocomplete="tel"></label>
    <div class="par"><label class="campo">Login<input name="login" required minlength="3" maxlength="20" pattern="[A-Za-z0-9._\\-]+" title="Use letras sem acento, números, ponto ou hífen" autocapitalize="none" autocomplete="username"></label><label class="campo">Senha<input type="password" name="senha" required minlength="6" autocomplete="new-password"></label></div>
    <small>Site de demonstração: não use uma senha que você usa em outro lugar.</small><p class="erro" id="erro" role="alert"></p><button class="btn cheio centro">${emp ? 'Cadastrar loja' : 'Criar conta'}</button><p>Já tem conta? <a href="#/entrar">Entrar</a></p></form></div>`;
};
FORMS.cadastro = async (d, f) => {
  const login = d.login.trim().toLowerCase(), emp = f.dataset.tipo === 'empresa', nome = d.nome.trim();
  if (!nome) { $('#erro').textContent = 'Preencha o nome.'; return; }
  const s = await novaSenha(d.senha), id = 'u-' + uid();
  carregar();
  if (DB.usuarios.some(u => u.login === login)) { $('#erro').textContent = 'Esse login já existe. Escolha outro.'; return f.login.focus(); }
  const ok = mudar(b => {
    const u = { id, tipo: emp ? 'empresa' : 'cliente', login, ...s, nome, foto: '', tel: d.tel.trim(), enderecos: [], favs: [], bloqueado: false, criado: Date.now() };
    if (emp) {
      const base = semAcento(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'loja';
      u.lojaId = b.lojas.some(l => l.id === base) ? `${base}-${uid().slice(-4)}` : base;
      b.lojas.push({ id: u.lojaId, donoId: id, nome, cat: d.cat, cor: '#1D45C9', glifo: 'loja', logo: '', capa: '', sobre: '', bairro: d.bairro.trim(), tel: u.tel, pix: '', frete: 5, min: 15, tempo: [30, 45], abre: '10:00', fecha: '22:00', modo: 'auto', retirada: true, status: b.config.aprovarLojas ? 'pendente' : 'ativa', criado: Date.now(), autoMsg: 'Oi! Recebemos sua mensagem e já vamos responder.', produtos: [] });
    }
    b.usuarios.push(u);
  });
  if (!ok) return;
  abrirSessao(id, false);
  const dep = sessionStorage.getItem('marago:depois'); sessionStorage.removeItem('marago:depois');
  aviso(emp ? 'Loja cadastrada. Agora monte o cardápio.' : `Conta criada. Boas compras, ${nome.split(' ')[0]}!`);
  location.hash = emp ? '#/painel/loja' : dep || '#/';
};
VISTAS.conta = () => {
  const u = eu(); if (!u) return precisaEntrar('ver sua conta');
  return `<div class="largura estreita"><div class="linha entre"><h1>Minha conta</h1><button class="btn claro" data-ac="sair">${ico('sair')} Sair</button></div>
    ${u.tipo === 'empresa' ? `<p class="faixa neutra">A foto e o nome que os clientes veem ficam em <a href="#/painel/loja">Minha loja</a>.</p>` : ''}
    <form class="bloco" data-form="perfil">${campoFoto('foto', u.foto, 'Sua foto', 1, 'redonda')}<div class="par"><label class="campo">Nome<input name="nome" required maxlength="40" value="${esc(u.nome)}"></label><label class="campo">Telefone<input name="tel" type="tel" maxlength="20" value="${esc(u.tel)}"></label></div><button class="btn">Salvar dados</button></form>
    <section class="bloco"><h2>Endereços</h2>${u.enderecos.length ? `<ul class="linhas">${u.enderecos.map(e => `<li><div><b>${esc(e.apelido)}</b><br><small>${textoEnd(e)}</small></div><span class="linha"><button class="icb" data-ac="novo-endereco" data-id="${esc(e.id)}" aria-label="Editar">${ico('lapis')}</button><button class="icb" data-ac="apagar-endereco" data-id="${esc(e.id)}" aria-label="Apagar">${ico('lixo')}</button></span></li>`).join('')}</ul>` : '<p>Nenhum endereço salvo.</p>'}<button class="btn claro" data-ac="novo-endereco">${ico('mais')} Novo endereço</button></section>
    <form class="bloco" data-form="trocar-senha"><h2>Trocar senha</h2><input class="sr" type="text" autocomplete="username" value="${esc(u.login)}" tabindex="-1" aria-hidden="true" readonly><div class="par"><label class="campo">Senha atual<input type="password" name="atual" required autocomplete="current-password"></label><label class="campo">Nova senha<input type="password" name="nova" required minlength="6" autocomplete="new-password"></label></div><button class="btn">Trocar senha</button></form></div>`;
};
FORMS.perfil = d => { const id = eu().id; if (mudar(b => { Object.assign(b.usuarios.find(u => u.id === id), { nome: d.nome.trim() || 'Sem nome', tel: d.tel.trim(), foto: imgOk(d.foto) }); })) { aviso('Dados salvos'); desenhar(); } };
FORMS['trocar-senha'] = async (d, f) => {
  const u = eu();
  if (await hashSenha(d.atual, u.salt) !== u.hash) return aviso('A senha atual não confere.', 'erro');
  const s = await novaSenha(d.nova);
  if (mudar(b => { Object.assign(b.usuarios.find(x => x.id === u.id), s); })) { f.reset(); aviso('Senha trocada'); }
};
ACOES['apagar-endereco'] = async el => { if (!await confirmar('Apagar endereço?', 'Os pedidos antigos continuam com ele.', 'Apagar')) return; const id = eu().id; mudar(b => { const u = b.usuarios.find(u => u.id === id); u.enderecos = u.enderecos.filter(e => e.id !== el.dataset.id); }); desenhar(); };
ACOES.sair = () => { fecharSessao(); location.hash = '#/'; desenhar(); aviso('Você saiu da conta'); };
