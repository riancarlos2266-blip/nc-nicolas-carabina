# NC Nicolas Carabina — site da loja de pesca

Site estático (HTML + CSS + JS numa única página) da **NC Nicolas Carabina / NC Mundo da Pesca**,
loja de artigos de pesca em Fernandópolis-SP. Publicado no GitHub Pages — não precisa de servidor.

- Site: https://riancarlos2266-blip.github.io/nc-nicolas-carabina/
- Peso: a primeira carga (HTML + catálogo + hero + logos) fica em ~195 KB; as fotos dos produtos
  usam `loading="lazy"` e só baixam conforme a rolagem.
- Catálogo: `produtos.json` (46 itens em 6 seções)
- Fotos: `images/` (logos, hero, seção) e `images/produtos/` (uma foto por produto, em `.webp` + `.jpg`)

## Como o site funciona

1. `index.html` carrega `produtos.json` e monta o catálogo pelas seções:
   **Molinete, Carretilha, Varas e linhas, Anzóis, Castores e boias, Caixas e acessórios**.
2. Todo produto mostra o selo **Venda sob encomenda** e o botão **Consultar pelo WhatsApp**.
   O preço, quando preenchido, aparece no cartão; vazio, mostra “Sob consulta”.
3. O carrinho monta uma lista e abre o WhatsApp com o pedido pronto.
4. O número de WhatsApp, o Instagram, a cidade e a senha do painel ficam todos em **uma
   constante `CONFIG`**, no começo do `<script>` do `index.html`. Trocar lá muda o site inteiro.

## O cadeadinho (painel da loja)

O site fica aberto 24 horas para qualquer visitante. Só o painel é trancado.

- **Onde:** ícone de cadeado no topo do site (ao lado do carrinho), com o aviso “Área da loja”.
  Há também um link discreto “Painel” no rodapé.
- **Senha:** 4 dígitos — **4545**.
- No código fica apenas o hash (DJB2, o mesmo do Colleto): `CONFIG.passwordHash = 2085707269`.
  A senha em texto não aparece em nenhum lugar do site.
- Ao acertar a senha, o painel abre e a sessão fica guardada por 12 horas no navegador.

### Para trocar a senha

O hash é DJB2 (`h = 5381; h = (h * 33) ^ código do caractere`) calculado sobre a senha.
Rode no console do navegador (F12 → Console):

```js
const h=s=>{let x=5381;for(let i=0;i<s.length;i++)x=(x*33)^s.charCodeAt(i);return x>>>0};
h("4545")   // → 2085707269
```

Troque o número em `CONFIG.passwordHash` pelo resultado da senha nova e salve o `index.html`.
(Se quiser senha com letras, aumente também o `maxlength` do campo `#pw`.)

### O que dá para fazer no painel

Cada produto, agrupado pela sua seção, tem edição separada:

- **alterar nome**, **alterar descrição**, **alterar preço** (vazio = “Sob consulta”);
- **trocar foto** (a imagem é recortada em quadrado 860×860 e enviada em `.webp` + `.jpg`);
- **remover** o produto (pede uma confirmação, no mesmo botão);
- **+ Novo produto** em cada seção, sem exigir estoque;
- **Salvar alterações** publica o `produtos.json` no repositório.

## Publicar as alterações (token do GitHub)

O painel grava direto no repositório usando a API de conteúdo do GitHub. Para isso ele precisa
de um token, que você cola **uma única vez** na barra do painel:

1. Entre em <https://github.com/settings/personal-access-tokens/new> com a conta
   `riancarlos2266-blip`.
2. **Repository access:** *Only select repositories* → `nc-nicolas-carabina`.
3. **Permissions → Repository permissions → Contents:** `Read and write`. (Só isso.)
4. Gere o token e copie.
5. No painel, cole no campo “Token fine-grained do GitHub” e clique em **Ligar ao GitHub**.
   Ele fica salvo no `localStorage` deste navegador — não vai para o código nem para o site.

Depois disso, cada **Salvar alterações** (ou troca de foto) faz um commit no repositório e o
GitHub Pages republica em cerca de 1 minuto.

> **O token é seu.** Ele dá acesso de escrita só a este repositório. Se quiser revogar, apague
> o token em <https://github.com/settings/tokens>. Se desconfiar de algo, revogue e gere outro.

### Se o token falhar (plano B)

No topo do painel:

- **Baixar produtos.json** — salva o catálogo editado no seu computador;
- **Importar** — carrega um `produtos.json` salvo;
- suba o arquivo (e as fotos) pelo próprio GitHub, em “Add file → Upload files”.

Assim o painel nunca deixa você travado.

## Detalhes de layout

- **Pratinho giratório** (canto inferior direito): mostra 4 produtos em foto, trocando conforme a
  rolagem, com o nome embaixo. Clicando no disco você vai para o produto; a legenda abre o
  WhatsApp daquele item. No celular ele fica menor e o botão do WhatsApp passa para a esquerda.
- **Hero**: a logo grande com o título “NC Nicolas Carabina – Tudo para sua pescaria!” por cima.
- **Foto do “menino com o peixe”**: bloco reservado na seção Sobre, proporção 4:5, com o texto
  “Quem pesca aqui, volta.” por cima. Para trocar, substitua o arquivo
  `images/menino-peixe.webp` (e o `.jpg`) pela foto nova — o layout se ajusta sozinho.

## Fotos e créditos

Cada produto guarda o crédito da foto no campo `credito` (`autor`, `fonte`, `licenca`, `pagina`),
mostrado no cartão e na janela “Créditos das imagens”, no rodapé. As fotos atuais vêm de acervos
de uso livre (Wikimedia Commons e Flickr, licenças CC0 / CC BY / CC BY-SA / domínio público).
Ao trocar a foto pelo painel, o crédito passa a ser “Foto da loja”.

As imagens são ilustrativas: o produto entregue é o que a loja confirma no atendimento.

## Estrutura

```
index.html        página única (CSS e JS inline)
produtos.json     catálogo (editado pelo painel)
images/           logo-512 (webp/jpg), logo-160, hero, pescaria
images/produtos/  uma foto .webp + .jpg por produto
favicon.ico / favicon.png / images/logo-192.png
robots.txt / sitemap.xml
.nojekyll         diz ao GitHub Pages para servir os arquivos como estão (não apague)
```

> Publicando uma versão nova: rode `git pull --rebase` antes do commit e **nunca** force-push —
> o repositório tem histórico de commits feitos fora do painel.

## Ainda falta preencher

- Link do grupo de WhatsApp (campo `CONFIG.groupUrl`, hoje vazio) — quando você mandar, entra no
  bloco de contato.
- Fotos finais dos produtos que você está editando: entram pelo painel, produto por produto.
