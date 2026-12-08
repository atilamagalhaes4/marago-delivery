/* Dados iniciais da demonstração. Empresas, pessoas e preços são fictícios.
   As senhas ficam em chaves.js, só como hash. */

/* Grupos de complementos.
   modo "soma": soma os itens; "maior": cobra só o item mais caro (meio a meio).
   gratis: quantos itens do grupo saem sem custo. */
const g = (nome, min, max, itens, extra = {}) => ({
  nome, min, max, gratis: 0, modo: 'soma', ...extra,
  itens: itens.map(i => Array.isArray(i) ? { nome: i[0], preco: i[1] } : { nome: i, preco: 0 })
});
const p = (cat, nome, preco, img, desc, grupos = [], extra = {}) => ({
  cat, nome, preco, de: 0, img: `img/p/${img}.webp`, desc, grupos, ativo: true, maior18: false, ...extra
});

const CATEGORIAS = [['Pizza', 'pizza-pepperoni'], ['Lanches', 'burger-classico'], ['Açaí', 'acai-tropical'], ['Baiana', 'acaraje-vatapa'], ['Frutos do mar', 'camarao-vapor'], ['Japonesa', 'uramaki'], ['Doces', 'cupcake'], ['Salgados', 'coxinha'], ['Marmita', 'feijoada'], ['Bebidas', 'suco-laranja']];

function criarSemente() {
  const borda = g('Borda', 0, 1, [['Catupiry', 9], ['Cheddar', 9], ['Chocolate', 11]]);
  const tamPizza = g('Tamanho', 1, 1, ['Média, 6 fatias', ['Grande, 8 fatias', 12], ['Família, 12 fatias', 26]]);
  const extraPizza = g('Adicionais', 0, 5, [['Bacon', 6], ['Azeitona preta', 3], ['Milho', 3], ['Queijo extra', 7], ['Cebola caramelizada', 4]]);
  const ponto = g('Ponto da carne', 1, 1, ['Mal passada', 'Ao ponto', 'Bem passada']);
  const extraBurger = g('Turbine seu lanche', 0, 6, [['Bacon', 5], ['Cheddar', 4], ['Ovo', 3], ['Carne extra 150 g', 11], ['Cebola crispy', 3], ['Picles', 2]]);
  const molho = g('Molhos', 0, 3, ['Maionese da casa', 'Barbecue', 'Mostarda e mel', 'Pimenta de cheiro']);
  const tamAcai = g('Tamanho', 1, 1, ['300 ml', ['500 ml', 6], ['700 ml', 11], ['1 litro', 20]]);
  const acomp = g('Acompanhamentos', 0, 8, [['Granola', 2], ['Leite em pó', 2], ['Paçoca', 2], ['Amendoim', 2], ['Sucrilhos', 2], ['Coco ralado', 2], ['Tapioca em flocos', 2], ['Chocoball', 2], ['Aveia', 2]], { gratis: 4 });
  const frutas = g('Frutas', 0, 4, [['Banana', 3], ['Morango', 3], ['Manga', 3], ['Kiwi', 3], ['Uva', 3]], { gratis: 2 });
  const calda = g('Cobertura', 0, 1, ['Leite condensado', 'Chocolate', 'Morango', 'Mel']);
  const premium = g('Extras caprichados', 0, 5, [['Creme de avelã', 5], ['Creme de ninho', 5], ['Bombom picado', 4], ['Bola de sorvete', 5], ['Castanha de caju', 4]]);
  const recheio = g('Recheio', 1, 5, ['Vatapá', 'Caruru', 'Salada', 'Camarão seco', 'Pimenta']);
  const camExtra = g('Quer reforçar?', 0, 2, [['Camarão extra', 6], ['Vatapá extra', 3]]);
  const serve = v => g('Serve quantas pessoas?', 1, 1, ['1 pessoa', ['2 pessoas', v], ['4 pessoas', Math.round(v * 2.6)]]);
  const guarn = g('Guarnições', 1, 3, ['Arroz branco', 'Farofa de dendê', 'Pirão', 'Feijão fradinho', 'Salada']);
  const sushiEx = g('Para acompanhar', 0, 4, [['Shoyu extra', 1], ['Tarê', 2], ['Gengibre', 1.5], ['Wasabi', 1.5], ['Hashi extra', 1]]);
  const peso = g('Tamanho do bolo', 1, 1, ['1 kg, 10 fatias', ['2 kg, 20 fatias', 65], ['3 kg, 30 fatias', 125]]);
  const caixa = g('Quantidade', 1, 1, ['6 unidades', ['12 unidades', 18], ['24 unidades', 48]]);
  const saborBrig = g('Sabores', 1, 4, ['Tradicional', 'Branco', 'Beijinho', 'Amendoim', 'Ninho', 'Café']);
  const molhoPastel = g('Molhos', 0, 2, ['Vinagrete', 'Pimenta', 'Ketchup', 'Maionese verde']);
  const acompMarmita = g('Acompanhamentos', 1, 3, ['Arroz', 'Feijão tropeiro', 'Macarrão', 'Purê', 'Salada', 'Farofa', 'Aipim frito']);
  const gelo = g('Para a festa', 0, 2, [['Saco de gelo 2 kg', 7], ['Copos descartáveis, 10 un.', 4]]);
  const a = { maior18: true };

  const L = [
    { id: 'forno-do-cais', login: 'fornodocais', nome: 'Forno do Cais', cat: 'Pizza', cor: '#C8321F', glifo: 'pizza', frete: 5, min: 30, tempo: [35, 50], abre: '17:30', fecha: '23:30', bairro: 'Cais do Porto',
      sobre: 'Massa de fermentação lenta e forno a lenha, na beira do rio.',
      prod: [
        p('Monte a sua', 'Pizza meio a meio', 0, 'pizza-meio', 'Escolha até 2 sabores. Cobramos o valor do sabor mais caro.', [
          g('Sabores', 1, 2, [['Calabresa', 42], ['Mussarela', 39], ['Frango com catupiry', 46], ['Portuguesa', 47], ['Camarão', 62], ['Carne de sol', 54], ['Banana com canela', 40]], { modo: 'maior' }), tamPizza, borda, extraPizza]),
        p('Clássicas', 'Margherita', 44, 'pizza-margherita', 'Molho de tomate, mussarela, manjericão fresco e azeite.', [tamPizza, borda, extraPizza], { de: 52 }),
        p('Clássicas', 'Pepperoni', 49, 'pizza-pepperoni', 'Coberta de pepperoni levemente apimentado.', [tamPizza, borda, extraPizza]),
        p('Clássicas', 'Quatro queijos', 51, 'pizza-queijos', 'Mussarela, provolone, parmesão e gorgonzola.', [tamPizza, borda, extraPizza]),
        p('Da casa', 'Espinafre com queijo fresco', 48, 'pizza-espinafre', 'Espinafre refogado no alho e queijo fresco. Sem carne.', [tamPizza, borda, extraPizza]),
        p('Da casa', 'Baiana com ovo', 50, 'pizza-baiana', 'Calabresa moída, ovo, cebola roxa e pimenta.', [tamPizza, borda, extraPizza]),
        p('Da casa', 'Broto camponesa', 27, 'pizza-broto', '4 fatias com linguiça, queijo e ervas.', [borda]),
        p('Bebidas', 'Suco de laranja 400 ml', 9, 'suco-laranja', 'Espremido na hora.')] },
    { id: 'trapiche-burger', login: 'trapiche', nome: 'Trapiche Burger', cat: 'Lanches', cor: '#E07A12', glifo: 'burger', frete: 4, min: 20, tempo: [25, 40], abre: '17:00', fecha: '23:59', bairro: 'Centro',
      sobre: 'Hambúrguer na brasa, pão da padaria do bairro e maionese da casa.',
      prod: [
        p('Combos', 'Combo Trapiche', 39.9, 'burger-combo', 'Cheeseburger de 180 g, batata frita e bebida.', [ponto, g('Bebida', 1, 1, ['Refrigerante lata', 'Suco de laranja', ['Milkshake 300 ml', 8]]), extraBurger, molho], { de: 48.9 }),
        p('Hambúrgueres', 'Clássico da casa', 26, 'burger-classico', 'Carne de 180 g, queijo, cebola, alface e molho especial.', [ponto, extraBurger, molho]),
        p('Hambúrgueres', 'Salada do Paraguaçu', 24, 'burger-salada', 'Carne de 150 g, queijo, tomate e alface crocante.', [ponto, extraBurger, molho]),
        p('Hambúrgueres', 'Três andares com bacon', 43, 'burger-triplo', 'Três carnes, cheddar e muito bacon. Para dividir (ou não).', [ponto, extraBurger, molho]),
        p('Hambúrgueres', 'Dupla de minis', 28, 'burger-mini', 'Dois mini hambúrgueres de 70 g.', [ponto, molho]),
        p('Porções', 'Batata com parmesão', 22, 'batata-parmesao', '400 g com parmesão e ervas.', [molho]),
        p('Porções', 'Batata frita', 16, 'batata', '300 g, sequinha.', [molho]),
        p('Bebidas', 'Milkshake de cookies', 18, 'milkshake', '400 ml com chantilly e calda de chocolate.')] },
    { id: 'mare-roxa', login: 'mareroxa', nome: 'Maré Roxa Açaí', cat: 'Açaí', cor: '#6B2FA0', glifo: 'bowl', frete: 3, min: 12, tempo: [15, 30], abre: '10:00', fecha: '22:00', bairro: 'Praça do Coreto',
      sobre: 'Açaí batido na hora. Você monta do seu jeito, com complementos grátis.',
      prod: [
        p('Monte o seu', 'Monte seu açaí', 14, 'acai-monte', 'Escolha o tamanho, 4 acompanhamentos e 2 frutas grátis.', [tamAcai, acomp, frutas, calda, premium]),
        p('Tigelas prontas', 'Tigela tropical', 24, 'acai-tropical', 'Açaí, kiwi, morango, banana e canudo de biscoito.', [calda, premium], { de: 29 }),
        p('Tigelas prontas', 'Tigela morango e coco', 25, 'acai-morango', 'Morango, mirtilo e lascas de coco.', [calda, premium]),
        p('Tigelas prontas', 'Tigela banana e granola', 21, 'acai-banana', 'Muita banana, granola e leite em pó.', [calda, premium]),
        p('Tigelas prontas', 'Açaí com tudo à parte', 27, 'acai-separado', 'Os complementos vão em potinhos separados.', [acomp, premium]),
        p('Gelados', 'Vitamina de frutas vermelhas', 15, 'smoothie', '400 ml de frutas batidas com iogurte.'),
        p('Gelados', 'Sorvete de casquinha', 9, 'casquinha', 'Duas bolas.', [g('Sabores', 1, 2, ['Morango', 'Creme', 'Chocolate', 'Mangaba', 'Umbu'])])] },
    { id: 'tabuleiro-da-nalva', login: 'nalva', nome: 'Tabuleiro da Nalva', cat: 'Baiana', cor: '#F2B705', glifo: 'acaraje', frete: 4, min: 15, tempo: [20, 35], abre: '15:00', fecha: '21:30', bairro: 'Praça da Matriz',
      sobre: 'Acarajé frito na hora, no dendê de verdade.',
      prod: [
        p('Do tabuleiro', 'Acarajé com camarão', 16, 'acaraje-camarao', 'Completo, com camarão seco.', [g('Pimenta', 1, 1, ['Quente, com pimenta', 'Frio, sem pimenta']), recheio, camExtra]),
        p('Do tabuleiro', 'Acarajé com vatapá', 12, 'acaraje-vatapa', 'Bem recheado de vatapá cremoso.', [recheio, camExtra]),
        p('Do tabuleiro', 'Abará', 12, 'abara', 'Cozido no vapor, na folha de bananeira.', [recheio, camExtra]),
        p('Do tabuleiro', 'Quentinha do tabuleiro', 26, 'quentinha-baiana', 'Abará fatiado, vatapá, caruru, salada e camarão.', [camExtra], { de: 31 }),
        p('Petiscos e doces', 'Bolinho de bacalhau, 8 un.', 24, 'mini-acaraje', 'Crocante por fora e macio por dentro.'),
        p('Petiscos e doces', 'Cocada branca', 7, 'cocada', 'Feita no tacho, com coco fresco.')] },
    { id: 'panela-do-paraguacu', login: 'panela', nome: 'Panela do Paraguaçu', cat: 'Frutos do mar', cor: '#0B736C', glifo: 'fish', frete: 7, min: 40, tempo: [45, 65], abre: '11:00', fecha: '16:00', bairro: 'Beira-rio',
      sobre: 'Moqueca na panela de barro, com peixe e camarão da região.',
      prod: [
        p('Moquecas', 'Moqueca de camarão', 62, 'moqueca-camarao', 'Leite de coco, dendê, pimentões e coentro.', [serve(45), guarn], { de: 72 }),
        p('Moquecas', 'Moqueca de banana-da-terra', 42, 'moqueca-peixe', 'Sem carne e cheia de sabor. Acompanha arroz.', [serve(30), guarn]),
        p('Moquecas', 'Bobó de camarão', 56, 'bobo', 'Creme de aipim com camarão e dendê.', [serve(40), guarn]),
        p('Pratos', 'Prato baiano completo', 45, 'prato-baiano', 'Vatapá, caruru, arroz e camarão.'),
        p('Pratos', 'Peixe grelhado com legumes', 49, 'peixe-grelhado', 'Posta alta grelhada com legumes salteados.', [guarn]),
        p('Entradas', 'Camarão no alho e óleo', 44, 'camarao-alho', '300 g, com limão.'),
        p('Entradas', 'Camarão no vapor', 48, 'camarao-vapor', '500 g, para descascar na mesa.'),
        p('Entradas', 'Ceviche de peixe branco', 36, 'ceviche', 'Com batata-doce, cebola roxa e limão.')] },
    { id: 'nami-sushi', login: 'nami', nome: 'Nami Sushi', cat: 'Japonesa', cor: '#24389C', glifo: 'sushi', frete: 6, min: 35, tempo: [40, 60], abre: '18:00', fecha: '23:00', bairro: 'Centro',
      sobre: 'Sushi montado na hora do pedido, com peixe fresco.',
      prod: [
        p('Combinados', 'Combinado do barco, 40 peças', 98, 'sushi-combinado', 'Uramakis, niguiris e hossomakis. Serve 2 pessoas.', [sushiEx], { de: 119 }),
        p('Rolinhos', 'Uramaki de salmão, 8 un.', 32, 'uramaki', 'Salmão, cream cheese e ovas.', [sushiEx]),
        p('Rolinhos', 'Uramaki misto, 8 un.', 29, 'uramaki-mix', 'Salmão e atum com gergelim.', [sushiEx]),
        p('Rolinhos', 'Temaki', 27, 'temaki', 'Cone de alga recheado.', [g('Recheio', 1, 1, ['Salmão com cream cheese', 'Atum', 'Camarão', 'Legumes']), sushiEx]),
        p('Peixes', 'Niguiri variado, 10 un.', 42, 'niguiri', 'Salmão, camarão e omelete.', [sushiEx]),
        p('Peixes', 'Sashimi, 15 fatias', 54, 'sashimi', 'Salmão, atum e peixe branco.', [sushiEx]),
        p('Quentes', 'Yakisoba', 34, 'yakisoba', 'Macarrão salteado com legumes.', [g('Proteína', 1, 1, ['Frango', 'Carne', ['Camarão', 9], 'Só legumes'])]),
        p('Quentes', 'Lámen', 38, 'lamen', 'Caldo cremoso, frango e limão.')] },
    { id: 'doce-careta', login: 'docecareta', nome: 'Doce Careta', cat: 'Doces', cor: '#E0457B', glifo: 'cake', frete: 4, min: 15, tempo: [25, 45], abre: '09:00', fecha: '20:00', bairro: 'Rua do Comércio',
      sobre: 'Confeitaria com a alegria das caretas do nosso Carnaval.',
      prod: [
        p('Bolos', 'Bolo de chocolate', 75, 'bolo-chocolate', 'Massa fofinha, ganache e bicos de brigadeiro.', [peso, g('Recheio', 1, 2, ['Brigadeiro', 'Ninho', 'Doce de leite', 'Morango']), g('Plaquinha', 0, 1, [['Parabéns', 5], ['Feliz aniversário', 5]])]),
        p('Bolos', 'Fatia de torta de framboesa', 17, 'torta-framboesa', 'Camadas de creme e framboesa.'),
        p('Docinhos', 'Caixa de brigadeiros', 18, 'brigadeiros', 'Monte a caixa com até 4 sabores.', [caixa, saborBrig]),
        p('Docinhos', 'Cupcake', 10, 'cupcake', 'Massa de baunilha com cobertura de creme.', [g('Cobertura', 1, 1, ['Baunilha', 'Morango', 'Chocolate'])]),
        p('Docinhos', 'Cookies com gotas de chocolate', 16, 'cookies', 'Pacote com 5 unidades.'),
        p('Sobremesas', 'Brownie com sorvete', 21, 'brownie', 'Brownie quente, sorvete de creme e calda.', [], { de: 26 }),
        p('Sobremesas', 'Tiramisù', 19, 'tiramisu', 'Café, creme e cacau.'),
        p('Sobremesas', 'Mousse de morango', 13, 'mousse-morango', 'No potinho, com morangos frescos.')] },
    { id: 'pastel-do-porto', login: 'pastelporto', nome: 'Pastel do Porto', cat: 'Salgados', cor: '#2E8B3D', glifo: 'pastel', frete: 0, min: 15, tempo: [20, 30], abre: '08:00', fecha: '19:00', bairro: 'Feira livre',
      sobre: 'Pastel sequinho e caldo de cana moído na hora. Entrega grátis.',
      prod: [
        p('Pastéis', 'Pastel de feira', 10, 'pastel-carne', 'Massa fininha frita na hora.', [g('Sabor', 1, 1, ['Carne', 'Queijo', 'Frango', ['Camarão', 5], ['Carne de sol com queijo', 4]]), molhoPastel]),
        p('Pastéis', 'Pastel especial recheado', 15, 'pastel-queijo', 'O dobro do recheio.', [g('Sabores', 1, 2, ['Carne', 'Queijo', 'Palmito', 'Bacalhau']), molhoPastel]),
        p('Salgados', 'Coxinha', 7, 'coxinha', 'Frango temperado e massa de batata.', [g('Recheio', 1, 1, ['Frango', ['Frango com catupiry', 1.5]]), molhoPastel]),
        p('Salgados', 'Cento de salgados', 69, 'salgados', '100 unidades para festa. Peça com antecedência.', [g('Tipos', 1, 4, ['Coxinha', 'Kibe', 'Bolinha de queijo', 'Risole', 'Enroladinho'])], { de: 80 }),
        p('Salgados', 'Croquete cremoso', 9, 'croquete', 'Recheado com queijo derretido.', [molhoPastel]),
        p('Salgados', 'Porção de bolinhos', 25, 'bolinho-bacalhau', '15 bolinhos de bacalhau.', [molhoPastel]),
        p('Bebidas', 'Caldo de cana', 8, 'caldo-cana', 'Moído na hora.', [g('Tamanho', 1, 1, ['300 ml', ['500 ml', 3], ['1 litro', 8]]), g('Com um toque de', 0, 1, ['Limão', 'Abacaxi', 'Gengibre'])])] },
    { id: 'brasa-boa', login: 'brasaboa', nome: 'Brasa Boa', cat: 'Marmita', cor: '#2F7FC1', glifo: 'fire', frete: 5, min: 20, tempo: [30, 45], abre: '10:30', fecha: '15:30', bairro: 'Entrada da cidade',
      sobre: 'Almoço caprichado, churrasco e marmita para a semana toda.',
      prod: [
        p('Almoço', 'Marmita de frango crocante', 22, 'frango-crocante', 'Frango empanado e três acompanhamentos.', [g('Tamanho', 1, 1, ['Média', ['Grande', 6]]), acompMarmita], { de: 27 }),
        p('Almoço', 'Feijoada completa', 32, 'feijoada', 'Com arroz, couve e farofa.', [g('Tamanho', 1, 1, ['Individual', ['Para dois', 26]])]),
        p('Na brasa', 'Costela com batata', 69, 'costela', 'Costela assada por 6 horas. Serve 2 pessoas.', [acompMarmita]),
        p('Na brasa', 'Costelinha defumada', 58, 'costela-defumada', '600 g, com molho barbecue.', [acompMarmita]),
        p('Na brasa', 'Frango assado inteiro', 45, 'frango-assado', 'Temperado de um dia para o outro.', [acompMarmita]),
        p('Espetinhos', 'Espeto de frango', 9, 'espeto-frango', 'Cada espeto tem 120 g.', [g('Acompanha', 0, 2, ['Farofa', 'Vinagrete'])]),
        p('Espetinhos', 'Tábua de espetos', 74, 'espetos-mix', '10 espetos variados e molhos.')] },
    { id: 'saveiro-bebidas', login: 'saveiro', nome: 'Saveiro Bebidas', cat: 'Bebidas', cor: '#8A1F45', glifo: 'glass', frete: 5, min: 25, tempo: [15, 25], abre: '14:00', fecha: '23:59', bairro: 'Cais do Porto',
      sobre: 'Bebida gelada na sua porta, em até 25 minutos.',
      prod: [
        p('Cervejas', 'Cerveja pilsen 600 ml', 12, 'cerveja', 'Garrafa bem gelada.', [gelo], { ...a }),
        p('Cervejas', 'Chope artesanal 1 litro', 26, 'chopp', 'Enchido na hora da entrega.', [g('Estilo', 1, 1, ['Pilsen', ['IPA', 5], ['Trigo', 3]]), gelo], { ...a, de: 32 }),
        p('Drinques', 'Caipirinha 400 ml', 18, 'caipirinha', 'Com fruta fresca e hortelã.', [g('Fruta', 1, 1, ['Limão', 'Maracujá', 'Cajá', 'Umbu']), g('Base', 1, 1, ['Cachaça', ['Vodca', 4]])], a),
        p('Drinques', 'Drinque da casa', 25, 'drink', 'Uísque, laranja e alecrim.', [], a),
        p('Vinhos', 'Vinho tinto seco 750 ml', 48, 'vinho', 'Produção do Vale do São Francisco.', [], a),
        p('Sem álcool', 'Suco natural 500 ml', 11, 'suco-copo', 'Laranja com gelo.'),
        p('Sem álcool', 'Água mineral 500 ml', 4, 'agua', 'Geladinha.', [g('Tipo', 1, 1, ['Sem gás', 'Com gás'])])] }
  ];

  const agora = Date.now(), D = 864e5, MIN = 6e4;
  const conta = (login, x) => ({ login, salt: CHAVES[login][0], hash: CHAVES[login][1], foto: '', tel: '', enderecos: [], favs: [], bloqueado: false, criado: agora - 60 * D, ...x });
  const bia = 'u-bia', joao = 'u-joao';
  const end = (rua, num, bairro, ref) => ({ id: 'e1', apelido: 'Casa', rua, num, bairro, ref });

  const usuarios = [
    conta('atilaadm', { id: 'u-admin', tipo: 'admin', nome: 'Átila' }),
    conta('bia', { id: bia, tipo: 'cliente', nome: 'Bia Santana', favs: ['mare-roxa', 'doce-careta'], enderecos: [end('Rua das Flores', '120', 'Centro', 'Portão azul')] }),
    conta('joao', { id: joao, tipo: 'cliente', nome: 'João Conceição', enderecos: [end('Travessa do Cais', '8', 'Cais do Porto', '')] }),
    ...L.map(l => conta(l.login, { id: 'u-' + l.id, tipo: 'empresa', nome: l.nome, lojaId: l.id, enderecos: [{ ...end('Sede da loja', 's/n', l.bairro, ''), apelido: 'Loja' }] }))
  ];

  const lojas = L.map((l, i) => ({
    id: l.id, donoId: 'u-' + l.id, nome: l.nome, cat: l.cat, cor: l.cor, glifo: l.glifo, logo: '', capa: `img/capa/${l.id}.webp`,
    sobre: l.sobre, bairro: l.bairro, tel: '', pix: `pix@${l.login}.example`, frete: l.frete, min: l.min, tempo: l.tempo,
    abre: l.abre, fecha: l.fecha, modo: 'aberta', retirada: true, status: 'ativa', criado: agora - (60 - i) * D,
    autoMsg: 'Oi! Recebemos sua mensagem e já vamos responder.',
    produtos: l.prod.map((x, k) => ({ id: `${l.id}-${k + 1}`, ...x }))
  }));

  const dia = n => new Date(agora + n * D).toISOString().slice(0, 10);
  const an = (id, lojaId, plano, titulo = '', texto = '', img = '', status = 'ativo') => ({ id, lojaId, plano, titulo, texto, img: img && `img/p/${img}.webp`, status, fim: dia(365), cliques: 0, criado: agora - 3 * D });
  const anuncios = [
    an('an1', 'mare-roxa', 'fachada', 'Açaí do seu jeito', '4 acompanhamentos e 2 frutas grátis', 'acai-morango'),
    an('an2', 'forno-do-cais', 'fachada', 'Meio a meio no forno a lenha', 'Escolha 2 sabores e a borda', 'pizza-margherita'),
    an('an3', 'tabuleiro-da-nalva', 'fachada', 'Acarajé quentinho', 'Frito na hora, no dendê', 'acaraje-camarao'),
    an('an4', 'panela-do-paraguacu', 'fachada', 'Moqueca para dividir', '10% a menos com o cupom MARE10', 'moqueca-camarao'),
    an('an5', 'trapiche-burger', 'fachada', 'Combo por R$ 39,90', 'Hambúrguer, batata e bebida', 'burger-combo'),
    an('an6', 'doce-careta', 'fachada', 'Tem festa chegando?', 'Bolos e docinhos por encomenda', 'bolo-chocolate'),
    an('an7', 'mare-roxa', 'topo'),
    an('an8', 'nami-sushi', 'topo'),
    an('an9', 'pastel-do-porto', 'fachada', 'Entrega grátis todo dia', 'Pastel e caldo de cana', 'pastel-carne', 'pendente')
  ];

  const cupons = [
    { id: 'c1', lojaId: 'panela-do-paraguacu', codigo: 'MARE10', tipo: 'pct', valor: 10, min: 50, ativo: true },
    { id: 'c2', lojaId: 'mare-roxa', codigo: 'ROXO5', tipo: 'fixo', valor: 5, min: 25, ativo: true },
    { id: 'c3', lojaId: 'trapiche-burger', codigo: 'FRETEGRATIS', tipo: 'frete', valor: 0, min: 35, ativo: true },
    { id: 'c4', lojaId: 'forno-do-cais', codigo: 'PIZZA15', tipo: 'pct', valor: 15, min: 60, ativo: true }
  ];

  const falas = [['Chegou rápido e bem embalado.', 5], ['Muito gostoso, vou pedir de novo.', 5], ['Bom, só demorou um pouco.', 4], ['Porção bem servida!', 5], ['Gostei, preço justo.', 4]];
  const avaliacoes = [];
  lojas.forEach((l, i) => [0, 1, 2].slice(0, 2 + i % 2).forEach(k => {
    const f = falas[(i + k) % 5];
    avaliacoes.push({ id: `av${i}${k}`, lojaId: l.id, userId: k % 2 ? joao : bia, nota: f[1], txt: f[0], resposta: '', em: agora - (i + k * 4 + 2) * D });
  }));

  const ped = (n, lojaId, userId, k, qtd, status, atras) => {
    const l = lojas.find(x => x.id === lojaId), x = l.produtos[k], u = usuarios.find(y => y.id === userId);
    const sub = x.preco * qtd, em = agora - atras, fluxo = ['pendente', 'preparo', 'saiu', 'entregue'];
    return { id: 'ped' + n, num: 1000 + n, lojaId, userId, cliente: u.nome, tel: u.tel,
      itens: [{ pid: x.id, nome: x.nome, img: x.img, qtd, unit: x.preco, sel: [], obs: '' }],
      sub, frete: l.frete, desc: 0, cupom: '', total: sub + l.frete, modo: 'entrega', end: u.enderecos[0], pag: 'Pix', troco: 0, status, em,
      hist: fluxo.slice(0, fluxo.indexOf(status) + 1).map((s, i) => ({ s, em: em + i * 12 * MIN })), avaliado: false };
  };
  const pedidos = [
    ped(1, 'mare-roxa', bia, 5, 2, 'entregue', 5 * D), ped(2, 'trapiche-burger', joao, 7, 2, 'entregue', 3 * D),
    ped(3, 'doce-careta', bia, 5, 1, 'entregue', 2 * D), ped(4, 'forno-do-cais', joao, 6, 2, 'preparo', 25 * MIN),
    ped(5, 'mare-roxa', joao, 3, 1, 'pendente', 4 * MIN)
  ];

  const conversas = [{ id: 'mare-roxa:' + joao, lojaId: 'mare-roxa', userId: joao, lidoCliente: agora, lidoLoja: 0, msgs: [
    { de: 'cliente', txt: 'Oi! Dá para mandar a granola separada?', em: agora - 3 * MIN }] }];

  return {
    versao: 1, proxPedido: 1006, usuarios, lojas, anuncios, cupons, avaliacoes, pedidos, conversas,
    config: { aprovarLojas: true, precoFachada: 79, precoTopo: 39, fotoLado: 640, fotoKB: 45, maxProdutos: 40 }
  };
}
