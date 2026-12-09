# Maragogipe Food

Demonstração de um site de delivery para Maragogipe (BA): várias lojas em um lugar só, cada uma com sua conta.

**Abrir o site:** https://atilamagalhaes4.github.io/marago-delivery/

## O que dá para fazer

- **Cliente:** buscar, filtrar, favoritar, montar o pedido com complementos (tamanho, itens grátis, meio a meio), usar cupom, escolher entrega ou retirada, acompanhar, conversar com a loja, avaliar e pedir de novo.
- **Empresa:** receber e andar com os pedidos, editar cardápio, fotos, complementos, cor, capa, horário e cupons, responder clientes e pedir anúncios. Também pode comprar das outras lojas.
- **Administração:** aprovar lojas e anúncios, ordenar os banners da tela inicial, gerenciar contas, limitar o tamanho das fotos e fazer cópia de segurança.

## Como rodar no computador

1. Baixe o projeto: `git clone https://github.com/atilamagalhaes4/marago-delivery.git`
2. Abra a pasta e sirva os arquivos com qualquer servidor simples, por exemplo:
   `python -m http.server 8000`
3. Acesse `http://localhost:8000` no navegador.

Também funciona abrindo o `index.html` direto, mas o servidor evita bloqueios do navegador com arquivos locais.

## Como funciona

HTML, CSS e JavaScript puros, sem instalação nem servidor. Os dados ficam no `localStorage` do navegador de cada pessoa: pedidos e mensagens passam entre abas do mesmo navegador, mas não entre aparelhos. As fotos enviadas são cortadas e comprimidas antes de salvar.

Por não ter servidor, o login serve só para a demonstração e não protege dados reais. Para uso de verdade, é preciso um banco de dados e autenticação no servidor.

| Arquivo | Conteúdo |
|---|---|
| `js/seed.js` | Lojas, cardápios e dados de exemplo |
| `js/core.js` | Dados, sessão, fotos e peças de interface |
| `js/loja.js` | Telas de quem compra |
| `js/painel.js` | Painel da empresa e administração |
| `js/app.js` | Rotas e sincronização entre abas |

## Como contribuir

Encontrou um erro ou tem uma ideia? Abra uma [issue](https://github.com/atilamagalhaes4/marago-delivery/issues) ou mande um pull request.

As empresas são fictícias. Veja os [créditos das fotos](CREDITOS.md).
