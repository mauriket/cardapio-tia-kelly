/* =====================================================
   Cardapio: formato dos dados (usado pelo site e pelo painel)

   DADOS = {
     loja: { nome, aviso: { ativo, texto }, rodapeTexto, rodapeCreditos },
     categorias: ["Pastéis Salgados", ...],            // a ordem é a do site
     categoriasInfo: { "Pastéis Salgados": { sub, destaque } },
     produtos: [{ id, nome, categoria, preco, descricao, imagem, emoji,
                  selo: "" | "hot" | "new" | "chef", ativo, esgotado }],
     promocoes: [ ver js/comum/promo.js ],
     ultimoId: { produto, promo }                      // ids nunca são reaproveitados
   }
   ===================================================== */
window.Cardapio = (() => {
  const SELOS = { hot: "Mais pedido", new: "Novidade", chef: "Especial" };

  function normalizar(d) {
    if (!d) return d;
    d.loja ||= {};
    const L = d.loja;
    if (typeof L.nome !== "string") L.nome = "Point da Tia Kelly Lanches";
    if (!L.aviso || typeof L.aviso !== "object") L.aviso = { ativo: false, texto: "" };
    L.aviso.ativo = !!L.aviso.ativo;
    if (typeof L.aviso.texto !== "string") L.aviso.texto = "";
    if (typeof L.rodapeTexto !== "string") L.rodapeTexto = "";
    if (typeof L.rodapeCreditos !== "string") L.rodapeCreditos = "";
    d.categorias ||= [];
    d.categoriasInfo ||= {};
    for (const c of d.categorias) {
      const i = (d.categoriasInfo[c] ||= {});
      if (typeof i.sub !== "string") i.sub = "";
      i.destaque = !!i.destaque;
    }
    for (const k of Object.keys(d.categoriasInfo)) if (!d.categorias.includes(k)) delete d.categoriasInfo[k];
    d.produtos ||= [];
    for (const p of d.produtos) {
      p.id = Number(p.id);
      p.preco = Number(p.preco) || 0;
      if (!SELOS[p.selo]) p.selo = "";
    }
    d.promocoes ||= [];
    for (const x of d.promocoes) { x.id = Number(x.id); if (Array.isArray(x.produtos)) x.produtos = x.produtos.map(Number); }
    d.ultimoId ||= {};
    return d;
  }

  return { SELOS, normalizar };
})();
