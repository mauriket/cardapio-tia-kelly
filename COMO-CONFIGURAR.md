# Cardápio Point da Tia Kelly: como funciona

- **Site:** `index.html`, que mostra o cardápio.
- **Painel:** `admin.html`, onde você muda produtos, preços, promoções e rodapé.
- **Dados:** `dados/cardapio.json`, o arquivo que o painel altera. Fica guardado no GitHub.
- **Fotos novas:** vão para a pasta `img/produtos/`, enviadas pelo painel.

Tudo fica no repositório **github.com/mauriket/cardapio-tia-kelly**.

---

## 1. Criar a chave de acesso do painel (uma vez só)

O painel precisa de uma "chave" do GitHub que só consegue mexer **neste** repositório.

1. Entre em **github.com** → clique na sua foto (canto de cima) → **Settings**.
2. No final do menu da esquerda: **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
3. Preencha:
   - **Token name:** `painel cardapio`
   - **Expiration:** escolha **1 year** (ou **No expiration**)
   - **Repository access:** **Only select repositories** → escolha `cardapio-tia-kelly`
   - **Permissions** → **Repository permissions** → **Contents** → **Read and write**
4. Clique em **Generate token** e **copie** a chave (começa com `github_pat_...`).
   Ela só aparece uma vez: guarde num lugar seguro.

> Essa chave é a "senha" do painel. **Não mande para ninguém** e não cole dentro de arquivos do site.
> Se vazar, é só apagar a chave nessa mesma tela do GitHub e criar outra.

## 2. Entrar no painel

- Online: **https://mauriket.github.io/cardapio-tia-kelly/admin.html**
- No computador: abra `admin.html` pelo **Go Live** do VS Code.

Cole a chave e clique em **Entrar**. Com "Lembrar neste aparelho" marcado, você não precisa colar de novo.

## 3. O que dá para fazer

| Aba | O que faz |
|---|---|
| **Produtos** | Criar, editar, excluir, ocultar ou mostrar, mudar a ordem (▲▼), trocar a foto, colocar selo (Mais pedido / Novidade / Especial), colocar em promoção |
| **Categorias** | Criar, renomear, mudar subtítulo e ordem, ocultar, marcar destaque (moldura cobre), excluir |
| **Promoções** | Faixa de aviso no topo do site (liga e desliga + texto) e produtos em promoção: criar, editar, encerrar. Promoção com data acaba sozinha |
| **Rodapé** | Frase do rodapé e texto pequeno (créditos, endereço, horário...) |

Cada vez que você salva, o painel grava no GitHub e o **site atualiza em cerca de 1 minuto**.

---

## 4. Depois: passar para a Cloudflare

1. **dash.cloudflare.com** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Escolha o repositório `cardapio-tia-kelly`.
3. **Build command:** deixe vazio. **Build output directory:** `/`
4. **Save and Deploy**.

Pronto: o site fica em `https://cardapio-tia-kelly.pages.dev` (dá para usar um domínio próprio depois).
O painel continua funcionando igual: cada alteração feita nele publica o site sozinha na Cloudflare.
