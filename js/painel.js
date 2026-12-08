/* Painel da empresa e área do administrador. */
const moldura = (titulo, base, abas, atual, corpo) => `<div class="largura painel"><nav class="abas" aria-label="${titulo}">${abas.map(([k, t, i, n]) => `<a href="#/${base}/${k}" class="${k === atual ? 'on' : ''}" ${k === atual ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span>${n ? `<b class="bola">${n}</b>` : ''}</a>`).join('')}</nav><div class="conteudo">${corpo}</div></div>`;
const numeros = v => `<dl class="fatos largos">${v.map(([t, n]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>`;
const chave = (ac, id, on, rotulo) => `<button class="chave ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${esc(rotulo)}" data-ac="${ac}" data-id="${esc(id)}"><i></i></button>`;
const doDia = t => new Date(t).toDateString() === new Date().toDateString();

/* ================= EMPRESA ================= */
const PAINEL = {};
VISTAS.painel = (aba = 'pedidos', extra) => {
  const u = eu(), l = minhaLoja();
  if (!u) return precisaEntrar('abrir o painel da loja');
  if (!l) return `<div class="largura">${vazio('Esta conta não tem loja', 'Para vender, crie uma conta de empresa.', '<a class="btn" href="#/cadastro/empresa">Cadastrar loja</a>')}</div>`;
  if (!PAINEL[aba]) aba = 'pedidos';
  const nov = DB.pedidos.filter(x => x.lojaId === l.id && x.status === 'pendente').length;
  const abas = [['pedidos', 'Pedidos', 'recibo', nov], ['cardapio', 'Cardápio', 'cardapio'], ['loja', 'Minha loja', 'loja'], ['cupons', 'Cupons', 'cupom'], ['conversas', 'Conversas', 'chat', totalNaoLidas('loja')], ['avaliacoes', 'Avaliações', 'estrela'], ['divulgacao', 'Divulgação', 'mega']];
  const st = { pendente: 'Sua loja está em análise. Você já pode montar o cardápio; ela aparece para os clientes quando a administração aprovar.', suspensa: 'Sua loja está suspensa e não aparece para os clientes. Fale com a administração.' }[l.status];
  return moldura('Painel da loja', 'painel', abas, aba, (st ? `<p class="faixa">${st}</p>` : '') + PAINEL[aba](l, extra));
};
const naLoja = fn => { const id = minhaLoja().id; return mudar(d => fn(d.lojas.find(l => l.id === id), d)); };

/* Pedidos */
PAINEL.pedidos = l => {
  const v = DB.pedidos.filter(x => x.lojaId === l.id).sort((a, b) => b.em - a.em), dia = v.filter(x => doDia(x.em) && !['cancelado', 'recusado'].includes(x.status));
  const col = (t, st, nada) => { const c = v.filter(x => st.includes(x.status)); return `<section class="coluna"><h2>${t} <span>${c.length}</span></h2>${c.map(cartaoPedido).join('') || `<p class="nada">${nada}</p>`}</section>`; };
  const fim = v.filter(x => !emAndamento(x.status)).slice(0, 30);
  return `<div class="linha entre"><h1>Pedidos</h1><label class="sel">A loja está <select data-mu="modo-loja">${[['aberta', 'aberta agora'], ['fechada', 'fechada agora'], ['auto', 'seguindo o horário']].map(([k, t]) => `<option value="${k}" ${l.modo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    ${numeros([['Pedidos hoje', dia.length], ['Vendas hoje', brl(dia.reduce((t, x) => t + x.total, 0))], ['Nota', nota(l.id).n ? nota(l.id).media.toFixed(1).replace('.', ',') : 'Sem notas']])}
    <div class="quadro">${col('Novos', ['pendente'], 'Nenhum pedido novo.')}${col('Em preparo', ['preparo'], 'Nada na cozinha.')}${col('A caminho ou prontos', ['saiu', 'pronto'], 'Nada saindo agora.')}</div>
    ${fim.length ? `<h2>Finalizados</h2><ul class="linhas">${fim.map(x => `<li><button class="cru" data-ac="ver-pedido" data-id="${x.id}"><span><b>Pedido ${x.num}</b>, ${esc(x.cliente)}<br><small>${dataHora(x.em)}</small></span><span class="st ${x.status}">${STATUS[x.status]}</span><b>${brl(x.total)}</b></button></li>`).join('')}</ul>` : ''}`;
};
function cartaoPedido(x) {
  const prox = { pendente: ['preparo', 'Aceitar'], preparo: x.modo === 'retirada' ? ['pronto', 'Pronto para retirar'] : ['saiu', 'Saiu para entrega'], saiu: ['entregue', 'Marcar como entregue'], pronto: ['entregue', 'Cliente retirou'] }[x.status];
  return `<article class="ped"><button class="cru" data-ac="ver-pedido" data-id="${x.id}"><span><b>Pedido ${x.num}</b><small>${hora(x.em)}</small></span><b>${brl(x.total)}</b></button><p>${esc(x.cliente)}, ${x.modo === 'retirada' ? 'vai retirar' : esc(x.end?.bairro)}</p><ul>${x.itens.map(i => `<li>${i.qtd}x ${esc(i.nome)}${i.sel?.length ? `<small>${i.sel.map(s => esc(s.i)).join(', ')}</small>` : ''}${i.obs ? `<small class="obs">${esc(i.obs)}</small>` : ''}</li>`).join('')}</ul>
    <div class="linha"><button class="btn peq" data-ac="andar" data-id="${x.id}" data-de="${x.status}" data-s="${prox[0]}">${prox[1]}</button>${x.status === 'pendente' ? `<button class="btn texto peq" data-ac="recusar" data-id="${x.id}">Recusar</button>` : ''}<a class="icb" href="#/painel/conversas/${x.userId}" aria-label="Conversar com ${esc(x.cliente)}">${ico('chat')}</a></div></article>`;
}
ACOES['ver-pedido'] = el => {
  const x = DB.pedidos.find(x => x.id === el.dataset.id), u = eu();
  if (!x || (u.tipo !== 'admin' && x.lojaId !== u.lojaId)) return;
  janela(`<div class="jcorpo"><h2>Pedido ${x.num}</h2><p><span class="st ${x.status}">${STATUS[x.status]}</span> ${dataHora(x.em)}</p><p><b>${esc(x.cliente)}</b>${x.tel ? `, ${esc(x.tel)}` : ''}<br>${esc(loja(x.lojaId)?.nome || '')}</p>${detalhePedido(x)}${x.motivo ? `<p>Motivo: ${esc(x.motivo)}</p>` : ''}</div>`, 'media');
};
ACOES.andar = el => {
  carregar();
  if (DB.pedidos.find(x => x.id === el.dataset.id)?.status !== el.dataset.de) aviso('Esse pedido já mudou. A tela foi atualizada.');
  else { mudarStatus(el.dataset.id, el.dataset.s); aviso(STATUS[el.dataset.s]); }
  desenhar();
};
ACOES.recusar = el => janela(`<form class="jcorpo" data-form="recusar"><h2>Recusar pedido</h2><input type="hidden" name="id" value="${esc(el.dataset.id)}"><label class="campo">Conte o motivo ao cliente<select name="motivo"><option>Um item acabou</option><option>Não entregamos nesse endereço</option><option>Estamos com muitos pedidos</option><option>A loja está fechando</option></select></label><div class="acoes"><button class="btn perigo">Recusar pedido</button></div></form>`, 'pequena');
FORMS.recusar = d => { mudarStatus(d.id, 'recusado', d.motivo); fecharJanela(); aviso('Pedido recusado'); desenhar(); };
MUDANCAS['modo-loja'] = el => { naLoja(l => { l.modo = el.value; }); aviso(aberta(minhaLoja()) ? 'A loja está aberta' : 'A loja está fechada'); };

/* Cardápio */
PAINEL.cardapio = l => {
  const cats = [...new Set(l.produtos.map(x => x.cat))];
  return `<div class="linha entre"><h1>Cardápio</h1><button class="btn" data-ac="editar-produto">${ico('mais')} Novo produto</button></div><p class="dica">${l.produtos.length} de ${DB.config.maxProdutos} produtos. Sua loja ocupa ${tamanhoKB(l)} KB.</p>
    ${cats.map(c => `<h2>${esc(c)}</h2><ul class="linhas">${l.produtos.filter(x => x.cat === c).map(x => `<li class="${x.ativo ? '' : 'apagado'}"><span class="pfoto">${foto(x.img)}</span><div class="cresce"><b>${esc(x.nome)}</b><br><small>${variaPreco(x) ? 'A partir de ' : ''}${brl(precoInicial(x))}${x.grupos.length ? `, ${x.grupos.length} ${x.grupos.length > 1 ? 'grupos' : 'grupo'} de complementos` : ''}${x.ativo ? '' : ', pausado'}</small></div>${chave('pausar-produto', x.id, x.ativo, 'Produto à venda: ' + x.nome)}<button class="icb" data-ac="editar-produto" data-id="${x.id}" aria-label="Editar ${esc(x.nome)}">${ico('lapis')}</button><button class="icb" data-ac="apagar-produto" data-id="${x.id}" aria-label="Apagar ${esc(x.nome)}">${ico('lixo')}</button></li>`).join('')}</ul>`).join('') || vazio('Seu cardápio está vazio', 'Cadastre o primeiro produto com foto, preço e complementos.')}`;
};
ACOES['pausar-produto'] = el => { naLoja(l => { const x = l.produtos.find(x => x.id === el.dataset.id); x.ativo = !x.ativo; }); desenhar(); };
ACOES['apagar-produto'] = async el => {
  const x = minhaLoja().produtos.find(x => x.id === el.dataset.id);
  if (!await confirmar(`Apagar ${x.nome}?`, 'O produto sai do cardápio. Para esconder por um tempo, use a chave de pausar.', 'Apagar produto')) return;
  naLoja(l => { l.produtos = l.produtos.filter(y => y.id !== x.id); }); aviso('Produto apagado'); desenhar();
};
let edG = [];
ACOES['editar-produto'] = el => {
  const l = minhaLoja(), x = l.produtos.find(y => y.id === el.dataset.id) || { nome: '', desc: '', cat: '', preco: '', de: 0, img: '', grupos: [], maior18: false };
  if (!x.id && l.produtos.length >= DB.config.maxProdutos) return aviso(`O limite é de ${DB.config.maxProdutos} produtos por loja.`, 'erro');
  edG = structuredClone(x.grupos);
  const outros = l.produtos.filter(y => y.grupos.length && y.id !== x.id);
  janela(`<form class="jcorpo" data-form="produto"><h2>${x.id ? 'Editar produto' : 'Novo produto'}</h2><input type="hidden" name="id" value="${esc(x.id)}">${campoFoto('img', x.img, 'Foto do produto', 4 / 3)}
    <label class="campo">Nome<input name="nome" required maxlength="60" value="${esc(x.nome)}"></label><label class="campo">Descrição<textarea name="desc" rows="2" maxlength="180">${esc(x.desc)}</textarea></label>
    <div class="par tres"><label class="campo">Seção do cardápio<input name="cat" required maxlength="30" list="secoes" value="${esc(x.cat)}" placeholder="Ex.: Bebidas"></label><datalist id="secoes">${[...new Set(l.produtos.map(y => y.cat))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <label class="campo">Preço (R$)<input name="preco" required inputmode="decimal" pattern="\\d+([.,]\\d{1,2})?" title="Ex.: 12,50" value="${String(x.preco).replace('.', ',')}"></label><label class="campo">Preço antigo (R$)<input name="de" inputmode="decimal" pattern="\\d+([.,]\\d{1,2})?" title="Ex.: 15,90" value="${x.de ? String(x.de).replace('.', ',') : ''}" placeholder="Só se for promoção"></label></div>
    <label class="marca"><input type="checkbox" name="maior18" ${x.maior18 ? 'checked' : ''}> Venda só para maiores de 18 anos</label>
    <h3>Complementos</h3><p class="dica">Tamanhos, sabores, caldas, adicionais. Use “grátis” para dar alguns sem cobrar.</p><div id="grupos">${htmlGrupos()}</div>
    <div class="linha"><button type="button" class="btn claro peq" data-ac="add-grupo">${ico('mais')} Novo grupo</button>${outros.length ? `<select data-mu="copiar-grupos" aria-label="Copiar complementos de outro produto"><option value="">Copiar de outro produto</option>${outros.map(y => `<option value="${y.id}">${esc(y.nome)}</option>`).join('')}</select>` : ''}</div>
    <div class="acoes"><button type="button" class="btn claro" data-ac="fechar">Cancelar</button><button class="btn">Salvar produto</button></div></form>`, 'grandej');
};
const htmlGrupos = () => edG.map((gr, gi) => `<div class="grupo" data-gi="${gi}"><div class="linha"><input data-c="nome" aria-label="Nome do grupo" placeholder="Nome do grupo, ex.: Frutas" value="${esc(gr.nome)}" maxlength="40"><button type="button" class="icb" data-ac="del-grupo" aria-label="Apagar grupo">${ico('lixo')}</button></div>
  <div class="regras"><label>Mínimo<input type="number" min="0" max="20" data-c="min" value="${gr.min}"></label><label>Máximo<input type="number" min="1" max="20" data-c="max" value="${gr.max}"></label><label>Grátis<input type="number" min="0" max="20" data-c="gratis" value="${gr.gratis || 0}"></label><label>Cobrança<select data-c="modo"><option value="soma">Soma os itens</option><option value="maior" ${gr.modo === 'maior' ? 'selected' : ''}>Só o mais caro (meio a meio)</option></select></label></div>
  ${gr.itens.map((i, ii) => `<div class="linha item" data-ii="${ii}"><input data-n aria-label="Nome do item" placeholder="Item" maxlength="40" value="${esc(i.nome)}"><input class="vl" data-p inputmode="decimal" aria-label="Preço do item" placeholder="R$ 0" value="${i.preco ? String(i.preco).replace('.', ',') : ''}"><button type="button" class="icb" data-ac="del-item" aria-label="Apagar item">${ico('x')}</button></div>`).join('')}<button type="button" class="btn texto peq" data-ac="add-item">${ico('mais')} Novo item</button></div>`).join('');
function lerGrupos() {
  edG = $$('#grupos .grupo').map(g2 => {
    const v = c => $(`[data-c=${c}]`, g2).value, max = int(v('max'), 1, 20);
    return { nome: v('nome').trim(), max, min: int(v('min'), 0, max), gratis: int(v('gratis'), 0, max), modo: v('modo') === 'maior' ? 'maior' : 'soma', itens: $$('.item', g2).map(i => ({ nome: $('[data-n]', i).value.trim(), preco: num($('[data-p]', i).value) })) };
  });
}
const mexerGrupos = fn => { lerGrupos(); fn(); $('#grupos').innerHTML = htmlGrupos(); };
const gi = el => +el.closest('.grupo').dataset.gi;
ACOES['add-grupo'] = () => { mexerGrupos(() => edG.push({ nome: '', min: 0, max: 1, gratis: 0, modo: 'soma', itens: [{ nome: '', preco: 0 }] })); $('#grupos .grupo:last-child input').focus(); };
ACOES['del-grupo'] = el => mexerGrupos(() => edG.splice(gi(el), 1));
ACOES['add-item'] = el => { const k = gi(el); mexerGrupos(() => edG[k].itens.push({ nome: '', preco: 0 })); $$(`.grupo[data-gi="${k}"] [data-n]`).at(-1).focus(); };
ACOES['del-item'] = el => mexerGrupos(() => edG[gi(el)].itens.splice(+el.closest('.item').dataset.ii, 1));
MUDANCAS['copiar-grupos'] = el => { const x = minhaLoja().produtos.find(y => y.id === el.value); if (x) mexerGrupos(() => edG.push(...structuredClone(x.grupos))); el.value = ''; };
FORMS.produto = d => {
  lerGrupos();
  const grupos = edG.map(gr => ({ ...gr, itens: gr.itens.filter(i => i.nome) })).filter(gr => gr.nome || gr.itens.length);
  for (const gr of grupos) {
    if (!gr.nome) return aviso('Dê um nome para cada grupo de complementos.', 'erro');
    if (gr.itens.length < Math.max(1, gr.min)) return aviso(`O grupo ${gr.nome} precisa de mais itens.`, 'erro');
    if (new Set(gr.itens.map(i => i.nome)).size < gr.itens.length) return aviso(`O grupo ${gr.nome} tem itens com o mesmo nome.`, 'erro');
  }
  if (new Set(grupos.map(gr => gr.nome)).size < grupos.length) return aviso('Há dois grupos com o mesmo nome.', 'erro');
  const x = { nome: d.nome.trim(), desc: d.desc.trim(), cat: d.cat.trim(), preco: num(d.preco), de: num(d.de), img: imgOk(d.img), maior18: !!d.maior18, grupos };
  if (!precoInicial(x)) return aviso('O produto precisa ter um preço.', 'erro');
  if (x.de && x.de <= precoInicial(x)) return aviso('O preço antigo precisa ser maior que o atual.', 'erro');
  if (!naLoja(l => { const i = l.produtos.findIndex(y => y.id === d.id); if (i >= 0) l.produtos[i] = { ...l.produtos[i], ...x }; else l.produtos.push({ id: uid(), ativo: true, ...x }); })) return;
  fecharJanela(); aviso('Produto salvo'); desenhar();
};

/* Minha loja */
PAINEL.loja = l => `<div class="linha entre"><h1>Minha loja</h1><a class="btn claro" href="#/loja/${l.id}">Ver como cliente</a></div><form data-form="loja">
  <section class="bloco"><h2>Aparência</h2>${campoFoto('logo', l.logo, 'Foto da loja', 1)}${campoFoto('capa', l.capa, 'Foto de capa', 3, 'larga')}<label class="campo curto">Cor da marca<input type="color" name="cor" value="${corOk(l.cor)}"></label></section>
  <section class="bloco"><h2>Dados</h2><label class="campo">Nome da empresa<input name="nome" required maxlength="40" value="${esc(l.nome)}"></label><label class="campo">Frase de apresentação<input name="sobre" maxlength="120" value="${esc(l.sobre)}"></label><div class="par"><label class="campo">Categoria<select name="cat">${CATEGORIAS.map(c => `<option ${c[0] === l.cat ? 'selected' : ''}>${c[0]}</option>`).join('')}</select></label><label class="campo">Bairro<input name="bairro" required maxlength="40" value="${esc(l.bairro)}"></label></div><div class="par"><label class="campo">Telefone<input name="tel" type="tel" maxlength="20" value="${esc(l.tel)}"></label><label class="campo">Chave Pix<input name="pix" maxlength="80" value="${esc(l.pix)}"></label></div></section>
  <section class="bloco"><h2>Entrega e horário</h2><div class="par"><label class="campo">Taxa de entrega (R$)<input name="frete" inputmode="decimal" value="${String(l.frete).replace('.', ',')}"></label><label class="campo">Pedido mínimo (R$)<input name="min" inputmode="decimal" value="${String(l.min).replace('.', ',')}"></label></div><div class="par quatro"><label class="campo">Tempo mínimo (min)<input type="number" name="t1" min="5" max="180" required value="${l.tempo[0]}"></label><label class="campo">Tempo máximo (min)<input type="number" name="t2" min="5" max="240" required value="${l.tempo[1]}"></label><label class="campo">Abre às<input type="time" name="abre" required value="${esc(l.abre)}"></label><label class="campo">Fecha às<input type="time" name="fecha" required value="${esc(l.fecha)}"></label></div><label class="marca"><input type="checkbox" name="retirada" ${l.retirada ? 'checked' : ''}> O cliente pode retirar na loja</label></section>
  <section class="bloco"><h2>Conversa</h2><label class="campo">Resposta automática<input name="autoMsg" maxlength="200" value="${esc(l.autoMsg)}" placeholder="Deixe vazio para não enviar"></label></section><div class="acoes fixa"><button class="btn">Salvar loja</button></div></form>`;
FORMS.loja = d => {
  if (!d.nome.trim()) return aviso('Preencha o nome da empresa.', 'erro');
  const u = eu().id, t1 = int(d.t1, 5, 180);
  if (naLoja((l, b) => {
    Object.assign(l, { nome: d.nome.trim(), sobre: d.sobre.trim(), cat: d.cat, bairro: d.bairro.trim(), tel: d.tel.trim(), pix: d.pix.trim(), cor: corOk(d.cor), logo: imgOk(d.logo), capa: imgOk(d.capa), frete: num(d.frete), min: num(d.min), tempo: [t1, Math.max(t1, int(d.t2, 5, 240))], abre: d.abre, fecha: d.fecha, retirada: !!d.retirada, autoMsg: d.autoMsg.trim() });
    b.usuarios.find(x => x.id === u).nome = l.nome;
  })) { aviso('Loja salva'); desenhar(); }
};

/* Cupons */
PAINEL.cupons = l => {
  const v = DB.cupons.filter(c => c.lojaId === l.id);
  return `<h1>Cupons</h1>${v.length ? `<ul class="linhas">${v.map(c => `<li class="${c.ativo ? '' : 'apagado'}"><div class="cresce"><b>${esc(c.codigo)}</b><br><small>${textoCupom(c)}</small></div>${chave('pausar-cupom', c.id, c.ativo, 'Cupom ativo: ' + c.codigo)}<button class="icb" data-ac="apagar-cupom" data-id="${c.id}" aria-label="Apagar ${esc(c.codigo)}">${ico('lixo')}</button></li>`).join('')}</ul>` : '<p>Nenhum cupom ainda. Crie um para aparecer na página da loja.</p>'}
    <form class="bloco" data-form="novo-cupom"><h2>Novo cupom</h2><div class="par quatro"><label class="campo">Código<input name="codigo" required maxlength="15" pattern="[A-Za-z0-9]+" title="Só letras e números" placeholder="Ex.: VOLTA10"></label><label class="campo">Desconto<select name="tipo"><option value="pct">Porcentagem</option><option value="fixo">Valor em reais</option><option value="frete">Entrega grátis</option></select></label><label class="campo">Valor<input name="valor" inputmode="decimal" placeholder="Ex.: 10"></label><label class="campo">Pedido a partir de (R$)<input name="min" inputmode="decimal" value="0"></label></div><button class="btn">Criar cupom</button></form>`;
};
FORMS['novo-cupom'] = d => {
  const lojaId = minhaLoja().id, codigo = d.codigo.toUpperCase(), valor = d.tipo === 'frete' ? 0 : num(d.valor);
  if (DB.cupons.some(c => c.lojaId === lojaId && c.codigo === codigo)) return aviso('Você já tem um cupom com esse código.', 'erro');
  if (d.tipo !== 'frete' && (!valor || (d.tipo === 'pct' && valor > 90))) return aviso('Informe o valor do desconto. Em porcentagem, o limite é 90.', 'erro');
  if (mudar(b => { b.cupons.push({ id: uid(), lojaId, codigo, tipo: d.tipo, valor, min: num(d.min), ativo: true }); })) { aviso('Cupom criado'); desenhar(); }
};
ACOES['pausar-cupom'] = el => { mudar(b => { const c = b.cupons.find(c => c.id === el.dataset.id); c.ativo = !c.ativo; }); desenhar(); };
ACOES['apagar-cupom'] = async el => { if (!await confirmar('Apagar cupom?', 'Os clientes não vão mais conseguir usar esse código.', 'Apagar cupom')) return; mudar(b => { b.cupons = b.cupons.filter(c => c.id !== el.dataset.id); }); desenhar(); };

/* Conversas, avaliações */
PAINEL.conversas = (l, userId) => {
  let c = null;
  if (userId && usuario(userId)) { c = acharConversa(l.id, userId); marcarLida(c, 'loja'); }
  return `<h1 class="${c ? 'some' : ''}">Conversas</h1>${telaConversas('loja', c)}`;
};
PAINEL.avaliacoes = l => {
  const v = DB.avaliacoes.filter(a => a.lojaId === l.id).sort((a, b) => b.em - a.em);
  return `<h1>Avaliações</h1>${v.length ? `<ul class="avs">${v.map(a => `<li><span class="linha"><b>${esc(usuario(a.userId)?.nome || 'Cliente')}</b><span class="nota">${ico('estrela')}${a.nota}</span><small>${dataHora(a.em)}</small></span><p>${esc(a.txt)}</p>${a.resposta ? `<p class="resp"><b>Sua resposta:</b> ${esc(a.resposta)}</p>` : `<form class="linha" data-form="responder"><input type="hidden" name="id" value="${a.id}"><input name="txt" required maxlength="200" placeholder="Responder" aria-label="Responder avaliação"><button class="btn claro">Responder</button></form>`}</li>`).join('')}</ul>` : '<p>As notas dos clientes aparecem aqui depois das entregas.</p>'}`;
};
FORMS.responder = d => { mudar(b => { b.avaliacoes.find(a => a.id === d.id).resposta = d.txt.trim(); }); aviso('Resposta publicada'); desenhar(); };

/* Divulgação */
const ST_AN = { pendente: 'Em análise', ativo: 'No ar', pausado: 'Pausado', recusado: 'Recusado' };
const estadoAn = a => a.status === 'ativo' && a.fim < hoje() ? 'Encerrado' : ST_AN[a.status];
const dataBR = s => s.split('-').reverse().join('/');
PAINEL.divulgacao = l => {
  const v = DB.anuncios.filter(a => a.lojaId === l.id), c = DB.config;
  return `<h1>Divulgação</h1>${v.length ? `<ul class="linhas">${v.map(a => `<li><div class="cresce"><b>${a.plano === 'topo' ? 'Topo da lista' : esc(a.titulo)}</b><br><small>${a.status === 'ativo' ? `Até ${dataBR(a.fim)}` : a.semanas ? `${a.semanas} semana(s), ${brl(a.valor)}` : 'Banner na tela inicial'}${a.plano === 'fachada' ? `, ${a.cliques} cliques` : ''}</small></div><span class="st ${a.status}">${estadoAn(a)}</span></li>`).join('')}</ul>` : '<p>Você ainda não tem anúncios. Peça o primeiro abaixo.</p>'}
    <form class="bloco" data-form="pedir-anuncio"><h2>Pedir um anúncio</h2><div class="escolhas"><label class="escolha"><input type="radio" name="plano" value="fachada" checked data-mu="plano"><span>Banner na tela inicial<small>${brl(c.precoFachada)} por semana</small></span></label><label class="escolha"><input type="radio" name="plano" value="topo" data-mu="plano"><span>Topo da lista<small>${brl(c.precoTopo)} por semana</small></span></label></div>
    <div class="duas anuncio" id="arte"><div><label class="campo">Chamada<input name="titulo" maxlength="32" value="Vem provar" data-previa></label><label class="campo">Detalhe<input name="texto" maxlength="44" value="${esc(l.sobre.slice(0, 44))}" data-previa></label><label class="campo">Foto<select name="img" data-mu="previa"><option value="">Capa da loja</option>${l.produtos.filter(x => x.img).map(x => `<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select></label></div><div id="previa">${banner({ lojaId: l.id, titulo: 'Vem provar', texto: l.sobre.slice(0, 44) }, true)}</div></div>
    <label class="campo curto">Quantas semanas?<input type="number" name="semanas" min="1" max="12" value="1" required></label><p class="dica">A administração confere o pedido, combina o pagamento com você e coloca no ar.</p><button class="btn">Enviar pedido</button></form>`;
};
MUDANCAS.plano = el => { $('#arte').hidden = el.value === 'topo'; };
MUDANCAS.previa = () => { const f = $('[data-form=pedir-anuncio]'), l = minhaLoja(); $('#previa').innerHTML = banner({ lojaId: l.id, titulo: f.titulo.value, texto: f.texto.value, img: l.produtos.find(x => x.id === f.img.value)?.img }, true); };
document.addEventListener('input', e => { if (e.target.matches('[data-previa]')) MUDANCAS.previa(); });
FORMS['pedir-anuncio'] = d => {
  const l = minhaLoja(), s = int(d.semanas, 1, 12), plano = d.plano === 'topo' ? 'topo' : 'fachada';
  if (plano === 'fachada' && !d.titulo.trim()) return aviso('Escreva a chamada do anúncio.', 'erro');
  const valor = s * (plano === 'topo' ? DB.config.precoTopo : DB.config.precoFachada);
  if (mudar(b => { b.anuncios.push({ id: uid(), lojaId: l.id, plano, titulo: plano === 'topo' ? '' : d.titulo.trim(), texto: plano === 'topo' ? '' : d.texto.trim(), img: plano === 'topo' ? '' : l.produtos.find(x => x.id === d.img)?.img || '', status: 'pendente', semanas: s, valor, fim: '', cliques: 0, criado: Date.now() }); })) { aviso(`Pedido enviado: ${brl(valor)}`); desenhar(); }
};

/* ================= ADMINISTRAÇÃO ================= */
const ADMIN = {};
VISTAS.admin = (aba = 'geral') => {
  const u = eu(); if (!u) return precisaEntrar('abrir a administração');
  if (u.tipo !== 'admin') return `<div class="largura">${vazio('Área restrita', 'Só a administração entra aqui.', '<a class="btn" href="#/">Início</a>')}</div>`;
  if (!ADMIN[aba]) aba = 'geral';
  const pl = DB.lojas.filter(l => l.status === 'pendente').length, pa = DB.anuncios.filter(a => a.status === 'pendente').length;
  return moldura('Administração', 'admin', [['geral', 'Visão geral', 'casa'], ['empresas', 'Empresas', 'loja', pl], ['anuncios', 'Anúncios', 'mega', pa], ['contas', 'Contas', 'pessoa'], ['pedidos', 'Pedidos', 'recibo'], ['ajustes', 'Ajustes', 'ajuste']], aba, ADMIN[aba]());
};
const soAdmin = fn => eu()?.tipo === 'admin' && mudar(fn);
ADMIN.geral = () => {
  const ok = DB.pedidos.filter(x => !['cancelado', 'recusado'].includes(x.status)), usado = tamanhoKB(DB), pct = Math.min(100, Math.round(usado / 48));
  const pend = [...DB.lojas.filter(l => l.status === 'pendente').map(l => `<li><span class="cresce"><b>${esc(l.nome)}</b> quer entrar no site</span><a class="btn claro peq" href="#/admin/empresas">Ver empresa</a></li>`), ...DB.anuncios.filter(a => a.status === 'pendente').map(a => `<li><span class="cresce"><b>${esc(loja(a.lojaId)?.nome)}</b> pediu um anúncio</span><a class="btn claro peq" href="#/admin/anuncios">Ver anúncio</a></li>`)];
  return `<h1>Olá, ${esc(eu().nome)}</h1>${numeros([['Empresas no ar', visiveis().length], ['Contas', DB.usuarios.length], ['Pedidos', ok.length], ['Vendas das lojas', brl(ok.reduce((t, x) => t + x.total, 0))], ['Anúncios no ar', DB.anuncios.filter(anuncioNoAr).length]])}
    <h2>Esperando você</h2>${pend.length ? `<ul class="linhas">${pend.join('')}</ul>` : '<p>Nada pendente.</p>'}
    <h2>Lojas que mais venderam</h2><ul class="linhas">${DB.lojas.map(l => [l, ok.filter(x => x.lojaId === l.id)]).sort((a, b) => b[1].reduce((t, x) => t + x.total, 0) - a[1].reduce((t, x) => t + x.total, 0)).slice(0, 5).map(([l, v]) => `<li>${logo(l, 'mini')}<b class="cresce">${esc(l.nome)}</b><span>${v.length} ${v.length === 1 ? 'pedido' : 'pedidos'}</span><b>${brl(v.reduce((t, x) => t + x.total, 0))}</b></li>`).join('')}</ul>
    <h2>Espaço usado neste navegador</h2><meter min="0" max="100" high="80" value="${pct}">${pct}%</meter><p>${usado} KB de cerca de 4.800 KB (${pct}%).</p>`;
};
ADMIN.empresas = () => `<h1>Empresas</h1><ul class="linhas">${[...DB.lojas].sort((a, b) => (b.status === 'pendente') - (a.status === 'pendente')).map(l => `<li>${logo(l)}<div class="cresce"><a href="#/loja/${l.id}"><b>${esc(l.nome)}</b></a><br><small>${esc(l.cat)}, ${l.produtos.length} produtos, ${tamanhoKB(l)} KB, login ${esc(usuario(l.donoId)?.login || '')}</small></div><span class="st ${l.status}">${{ ativa: 'No ar', pendente: 'Em análise', suspensa: 'Suspensa' }[l.status]}</span>
  ${l.status === 'ativa' ? `<button class="btn claro peq" data-ac="st-loja" data-id="${l.id}" data-s="suspensa">Suspender</button>` : `<button class="btn peq" data-ac="st-loja" data-id="${l.id}" data-s="ativa">${l.status === 'pendente' ? 'Aprovar' : 'Reativar'}</button>`}<button class="icb" data-ac="apagar-loja" data-id="${l.id}" aria-label="Apagar ${esc(l.nome)}">${ico('lixo')}</button></li>`).join('')}</ul>`;
ACOES['st-loja'] = async el => {
  const { id, s } = el.dataset;
  if (s === 'suspensa' && !await confirmar('Suspender loja?', `${loja(id).nome} deixa de aparecer para os clientes até você reativar.`, 'Suspender')) return;
  soAdmin(d => { d.lojas.find(l => l.id === id).status = s; }); aviso(s === 'ativa' ? 'Loja no ar' : 'Loja suspensa'); desenhar();
};
ACOES['apagar-loja'] = async el => {
  const id = el.dataset.id;
  if (!await confirmar(`Apagar ${loja(id).nome}?`, 'A loja, o cardápio, os anúncios, as conversas e a conta da empresa somem de vez. Os pedidos antigos continuam no histórico.', 'Apagar loja')) return;
  soAdmin(d => { d.usuarios = d.usuarios.filter(u => u.lojaId !== id); for (const k of ['anuncios', 'cupons', 'conversas', 'avaliacoes']) d[k] = d[k].filter(x => x.lojaId !== id); d.lojas = d.lojas.filter(l => l.id !== id); });
  aviso('Loja apagada'); desenhar();
};
ADMIN.anuncios = () => {
  const ord = { pendente: 0, ativo: 1, pausado: 2, recusado: 3 }, v = DB.anuncios.map((a, i) => ({ a, i })).sort((x, y) => ord[x.a.status] - ord[y.a.status] || x.i - y.i).map(x => x.a);
  return `<div class="linha entre"><h1>Anúncios</h1><button class="btn" data-ac="editar-anuncio">${ico('mais')} Novo anúncio</button></div><p class="dica">Os banners aparecem na tela inicial nesta ordem. Use as setas para mudar.</p><ul class="linhas">${v.map(a => `<li>${a.plano === 'fachada' ? `<span class="pfoto">${foto(a.img || loja(a.lojaId)?.capa)}</span>` : logo(loja(a.lojaId))}<div class="cresce"><b>${a.plano === 'topo' ? 'Topo da lista' : esc(a.titulo)}</b><br><small>${esc(loja(a.lojaId)?.nome)}${a.fim ? `, até ${dataBR(a.fim)}` : ''}${a.semanas ? `, ${a.semanas} semana(s) por ${brl(a.valor)}` : ''}${a.plano === 'fachada' ? `, ${a.cliques} cliques` : ''}</small></div><span class="st ${a.status}">${estadoAn(a)}</span>
    ${a.status === 'pendente' ? `<button class="btn peq" data-ac="st-anuncio" data-id="${a.id}" data-s="ativo">Aprovar</button><button class="btn texto peq" data-ac="st-anuncio" data-id="${a.id}" data-s="recusado">Recusar</button>` : `${a.plano === 'fachada' ? `<button class="icb" data-ac="subir-anuncio" data-id="${a.id}" aria-label="Mostrar antes">${ico('voltar')}</button>` : ''}${chave('alternar-anuncio', a.id, a.status === 'ativo', 'Anúncio no ar')}`}<button class="icb" data-ac="editar-anuncio" data-id="${a.id}" aria-label="Editar">${ico('lapis')}</button><button class="icb" data-ac="apagar-anuncio" data-id="${a.id}" aria-label="Apagar">${ico('lixo')}</button></li>`).join('')}</ul>`;
};
const daquiA = dias => new Date(Date.now() + dias * 864e5).toISOString().slice(0, 10);
const porNoAr = a => { a.status = 'ativo'; if (!a.fim || a.fim < hoje()) a.fim = daquiA(7 * (a.semanas || 1)); };
ACOES['st-anuncio'] = el => { soAdmin(d => { const a = d.anuncios.find(a => a.id === el.dataset.id); el.dataset.s === 'ativo' ? porNoAr(a) : a.status = 'recusado'; }); aviso(el.dataset.s === 'ativo' ? 'Anúncio no ar' : 'Anúncio recusado'); desenhar(); };
ACOES['alternar-anuncio'] = el => { soAdmin(d => { const a = d.anuncios.find(a => a.id === el.dataset.id); a.status === 'ativo' ? a.status = 'pausado' : porNoAr(a); }); desenhar(); };
ACOES['subir-anuncio'] = el => {
  soAdmin(d => { const i = d.anuncios.findIndex(a => a.id === el.dataset.id), eq = d.anuncios.map((a, k) => k).filter(k => k < i && d.anuncios[k].plano === 'fachada' && d.anuncios[k].status === d.anuncios[i].status).pop(); if (eq !== undefined) [d.anuncios[eq], d.anuncios[i]] = [d.anuncios[i], d.anuncios[eq]]; });
  desenhar();
};
ACOES['apagar-anuncio'] = async el => { if (!await confirmar('Apagar anúncio?', 'Ele sai do ar e some da lista.', 'Apagar anúncio')) return; soAdmin(d => { d.anuncios = d.anuncios.filter(a => a.id !== el.dataset.id); }); desenhar(); };
ACOES['editar-anuncio'] = el => {
  const a = DB.anuncios.find(a => a.id === el.dataset.id) || { plano: 'fachada', titulo: '', texto: '', img: '', fim: daquiA(7) };
  janela(`<form class="jcorpo" data-form="anuncio"><h2>${a.id ? 'Editar anúncio' : 'Novo anúncio'}</h2><input type="hidden" name="id" value="${esc(a.id)}"><div class="par"><label class="campo">Empresa<select name="lojaId">${DB.lojas.map(l => `<option value="${l.id}" ${l.id === a.lojaId ? 'selected' : ''}>${esc(l.nome)}</option>`).join('')}</select></label><label class="campo">Formato<select name="plano"><option value="fachada">Banner na tela inicial</option><option value="topo" ${a.plano === 'topo' ? 'selected' : ''}>Topo da lista</option></select></label></div>
    <label class="campo">Chamada<input name="titulo" maxlength="32" value="${esc(a.titulo)}"></label><label class="campo">Detalhe<input name="texto" maxlength="44" value="${esc(a.texto)}"></label>${campoFoto('img', a.img, 'Foto (sem foto, usa a capa da loja)', 4 / 3)}<label class="campo curto">No ar até<input type="date" name="fim" required value="${esc(a.fim || daquiA(7 * (a.semanas || 1)))}"></label><div class="acoes"><button class="btn">Salvar anúncio</button></div></form>`, 'media');
};
FORMS.anuncio = d => {
  if (d.plano === 'fachada' && !d.titulo.trim()) return aviso('Escreva a chamada do anúncio.', 'erro');
  const x = { lojaId: d.lojaId, plano: d.plano === 'topo' ? 'topo' : 'fachada', titulo: d.titulo.trim(), texto: d.texto.trim(), img: imgOk(d.img), fim: d.fim };
  if (soAdmin(b => { const a = b.anuncios.find(a => a.id === d.id); if (a) Object.assign(a, x); else b.anuncios.push({ id: uid(), status: 'ativo', cliques: 0, criado: Date.now(), ...x }); })) { fecharJanela(); aviso('Anúncio salvo'); desenhar(); }
};
ADMIN.contas = () => `<h1>Contas</h1><ul class="linhas">${DB.usuarios.map(u => `<li class="${u.bloqueado ? 'apagado' : ''}">${avatar(u)}<div class="cresce"><b>${esc(u.nome)}</b><br><small>${{ admin: 'Administração', empresa: 'Empresa', cliente: 'Cliente' }[u.tipo]}, login ${esc(u.login)}</small></div>${u.tipo === 'admin' ? '' : `${u.bloqueado ? '<span class="st suspensa">Bloqueada</span>' : ''}<button class="btn claro peq" data-ac="nova-senha" data-id="${u.id}">Nova senha</button><button class="btn texto peq" data-ac="bloquear" data-id="${u.id}">${u.bloqueado ? 'Desbloquear' : 'Bloquear'}</button>`}</li>`).join('')}</ul>`;
ACOES.bloquear = async el => {
  const u = usuario(el.dataset.id);
  if (!u.bloqueado && !await confirmar(`Bloquear ${u.nome}?`, 'A pessoa não consegue mais entrar até você desbloquear.', 'Bloquear conta')) return;
  soAdmin(d => { const x = d.usuarios.find(x => x.id === u.id); x.bloqueado = !x.bloqueado; }); desenhar();
};
ACOES['nova-senha'] = el => janela(`<form class="jcorpo" data-form="senha-adm"><h2>Nova senha para ${esc(usuario(el.dataset.id).nome)}</h2><input type="hidden" name="id" value="${esc(el.dataset.id)}"><label class="campo">Nova senha<input name="senha" required minlength="6" autocomplete="off"></label><div class="acoes"><button class="btn">Trocar senha</button></div></form>`, 'pequena');
FORMS['senha-adm'] = async d => { const s = await novaSenha(d.senha); if (soAdmin(b => { Object.assign(b.usuarios.find(u => u.id === d.id), s); })) { fecharJanela(); aviso('Senha trocada'); } };
ADMIN.pedidos = () => `<h1>Pedidos</h1>${DB.pedidos.length ? `<ul class="linhas">${[...DB.pedidos].sort((a, b) => b.em - a.em).slice(0, 100).map(x => `<li><button class="cru" data-ac="ver-pedido" data-id="${x.id}"><span><b>Pedido ${x.num}</b>, ${esc(loja(x.lojaId)?.nome || 'Loja removida')}<br><small>${esc(x.cliente)}, ${dataHora(x.em)}</small></span><span class="st ${x.status}">${STATUS[x.status]}</span><b>${brl(x.total)}</b></button></li>`).join('')}</ul>` : '<p>Nenhum pedido ainda.</p>'}`;
ADMIN.ajustes = () => {
  const c = DB.config;
  return `<h1>Ajustes</h1><form class="bloco" data-form="ajustes"><h2>Regras do site</h2><label class="marca"><input type="checkbox" name="aprovarLojas" ${c.aprovarLojas ? 'checked' : ''}> Lojas novas precisam da minha aprovação</label><div class="par"><label class="campo">Banner, por semana (R$)<input name="precoFachada" inputmode="decimal" value="${c.precoFachada}"></label><label class="campo">Topo da lista, por semana (R$)<input name="precoTopo" inputmode="decimal" value="${c.precoTopo}"></label></div>
    <h2>Limite das fotos</h2><p class="dica">Fotos menores ocupam menos espaço. Vale para as próximas fotos enviadas.</p><div class="par tres"><label class="campo">Largura máxima (px)<input type="number" name="fotoLado" min="200" max="1200" value="${c.fotoLado}"></label><label class="campo">Tamanho máximo (KB)<input type="number" name="fotoKB" min="10" max="200" value="${c.fotoKB}"></label><label class="campo">Produtos por loja<input type="number" name="maxProdutos" min="5" max="200" value="${c.maxProdutos}"></label></div><button class="btn">Salvar ajustes</button></form>
    <section class="bloco"><h2>Cópia de segurança</h2><p>Os dados ficam neste navegador. Baixe uma cópia para guardar ou levar a outro computador.</p><div class="linha"><button class="btn claro" data-ac="baixar">Baixar cópia</button><label class="btn claro">Restaurar cópia<input class="sr" type="file" accept=".json" data-mu="restaurar"></label></div></section>
    <section class="bloco"><h2>Recomeçar</h2><p>Apaga tudo e volta para as 10 empresas de exemplo.</p><button class="btn perigo" data-ac="zerar">Apagar tudo e recomeçar</button></section>`;
};
FORMS.ajustes = d => { if (soAdmin(b => { Object.assign(b.config, { aprovarLojas: !!d.aprovarLojas, precoFachada: num(d.precoFachada), precoTopo: num(d.precoTopo), fotoLado: int(d.fotoLado, 200, 1200), fotoKB: int(d.fotoKB, 10, 200), maxProdutos: int(d.maxProdutos, 5, 200) }); })) { aviso('Ajustes salvos'); desenhar(); } };
ACOES.baixar = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(DB)], { type: 'application/json' })); a.download = `maragogipe-food-${hoje()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
MUDANCAS.restaurar = async el => {
  let d; try { d = JSON.parse(await el.files[0].text()); } catch { /* tratado abaixo */ }
  el.value = '';
  if (d) d.revisao ??= 1;
  const s = criarSemente();
  if (d?.versao !== 1 || !Object.keys(s).every(k => Array.isArray(s[k]) === Array.isArray(d[k]) && typeof s[k] === typeof d[k]) || !d.usuarios.some(u => u.tipo === 'admin')) return aviso('Esse arquivo não é uma cópia deste site.', 'erro');
  if (!await confirmar('Restaurar esta cópia?', 'Os dados atuais deste navegador serão substituídos.', 'Restaurar')) return;
  if (soAdmin(b => { for (const k of Object.keys(s)) b[k] = d[k]; })) { carregar(); aviso('Cópia restaurada'); desenhar(); }
};
ACOES.zerar = async () => {
  if (!await confirmar('Apagar tudo e recomeçar?', 'Contas novas, pedidos, conversas e fotos deste navegador serão apagados. Não dá para desfazer.', 'Apagar tudo')) return;
  if (eu()?.tipo !== 'admin') return;
  Object.keys(localStorage).filter(k => k.startsWith('marago:') && k !== CHAVE_SESSAO).forEach(k => localStorage.removeItem(k));
  carregar(); aviso('Tudo de volta ao começo'); desenhar();
};
