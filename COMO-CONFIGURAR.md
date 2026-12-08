# Cardápio · Point da Tia Kelly

- **Site:** https://mauriket.github.io/cardapio-tia-kelly/
- **Painel:** https://mauriket.github.io/cardapio-tia-kelly/gestao-dkqfepqxutzm.html
  (não tem link no site; guarde nos favoritos)

## Como funciona

Tudo o que você mexe no painel fica guardado **só no seu aparelho** (rascunho)
até clicar em **Publicar**. O número no botão mostra quantas alterações faltam publicar.
Enquanto não publica, abra o cardápio no mesmo aparelho para ver a prévia (aparece uma
faixa azul "Prévia do painel" em cima).

No painel dá para:

- **Visão geral:** quantas pessoas abriram o cardápio (por dia), visitas, sabores mais
  clicados, categorias mais abertas, horário de movimento, celular x computador e buscas.
  Conta só clientes: o aparelho que abre o painel não entra na conta. Nada pessoal é guardado.
  Os números ficam no serviço gratuito abacus.jasoncameron.dev.

- **Produtos:** criar, editar, foto, preço, selo (Mais pedido / Novidade / Especial),
  marcar esgotado, ocultar, duplicar, mudar a ordem.
- **Promoções:** % de desconto, desconto em R$, preço promocional, leve X pague Y,
  desconto na 2ª unidade. Vale para produtos escolhidos, uma categoria ou o cardápio inteiro,
  com data, dias da semana e horário (ex.: só no almoço). Pode aparecer numa seção
  "Promoções" no topo do cardápio.
- **Categorias:** nome, subtítulo, destaque (moldura cobre), ordem.
- **Site:** faixa de aviso no topo e textos do rodapé.
- **Acesso:** contas de e-mail e senha, e desfazer alterações não publicadas.

## Ligar a publicação (uma vez só)

1. No painel, vá em **Acesso → Chave de publicação** e clique no link
   para criar a chave no GitHub (já vem preenchida; só confirme em *Generate token*).
2. Cole a chave no painel e clique em **Conectar**.
3. Logo acima, crie sua **conta** (nome, e-mail e senha). A chave fica guardada
   criptografada dentro da conta, no arquivo `acesso.json`.

A partir da primeira conta, o painel só abre com e-mail e senha.
**Sem nenhuma conta, o painel abre livre** (qualquer um vê, mas só publica quem tem a chave).

## Mudar para a Cloudflare depois

Cloudflare Pages → *Create* → *Connect to Git* → escolha `cardapio-tia-kelly`,
sem comando de build, pasta de saída `/`. O arquivo `_headers` já está pronto
(esconde o painel do Google e evita cache velho do cardápio).
O painel continua publicando no GitHub e a Cloudflare atualiza sozinha.
