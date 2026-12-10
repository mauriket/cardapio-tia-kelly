/* =====================================================
   Painel do cardápio · Point da Tia Kelly
   Mesmo esquema do painel da Adega: edita num rascunho guardado
   no aparelho e só muda o site ao clicar em Publicar (grava data.js
   no GitHub). Contas com e-mail e senha guardam a chave criptografada.
   ===================================================== */

/* ---------- Motion: transições leves (só transform/opacity) ---------- */
window.Motion = (() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = () => innerWidth <= 760;
  const suave = "cubic-bezier(.2, .8, .2, 1)";
  let ultimoClique = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener("pointerdown", (e) => { ultimoClique = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });

  const anim = (el, quadros, opts) => (calmo || !el || !el.animate ? null : el.animate(quadros, opts));
  const fim = (a) => {
    if (!a) return Promise.resolve();
    const dur = (a.effect && a.effect.getComputedTiming().endTime) || 400;
    return Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, dur + 60))]);
  };
  const sairAba = (el) => (!el || el.hidden ? Promise.resolve()
    : fim(anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "ease-in" })));
  const entrarAba = (el) => { anim(el, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: suave }); };
  function abrirModal(el) {
    if (celular()) return anim(el, [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 300, easing: suave });
    const r = el.getBoundingClientRect();
    const ox = (ultimoClique.x - (r.left + r.width / 2)) * 0.3, oy = (ultimoClique.y - (r.top + r.height / 2)) * 0.3;
    anim(el, [
      { transform: `translate(-50%, -50%) translate(${ox}px, ${oy}px) scale(.92)`, opacity: 0 },
      { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
    ], { duration: 300, easing: suave });
  }
  const fecharModal = (el) => fim(anim(el, celular()
    ? [{ transform: "none" }, { transform: "translateY(100%)" }]
    : [{ transform: "translate(-50%, -50%) scale(1)", opacity: 1 }, { transform: "translate(-50%, -48%) scale(.96)", opacity: 0 }],
    { duration: 180, easing: "ease-in" }));
  const sair = (el) => fim(anim(el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(30px)" }], { duration: 220, easing: "ease-in" }));
  function flip(container, mudar, chave = (el) => el.dataset.key) {
    if (calmo || !container || celular() || container.children.length > 60) { mudar(); return; }
    const antes = new Map();
    for (const el of container.children) { const k = chave(el); if (k) antes.set(k, el.getBoundingClientRect()); }
    mudar();
    for (const el of container.children) {
      const k = chave(el), a = k && antes.get(k);
      if (!a) continue;
      const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) anim(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 320, easing: suave });
    }
  }
  return { sairAba, entrarAba, abrirModal, fecharModal, sair, flip, calmo };
})();

(() => {
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const brl = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const num = (v) => {
    let s = String(v ?? "").replace(/[^\d.,-]/g, "");
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    const x = parseFloat(s);
    return isNaN(x) ? 0 : x;
  };
  const virgula = (v) => (v === null || v === undefined || v === "" ? "" : String(v).replace(".", ","));
  const precoTxt = (v) => (v === "" || v == null ? "" : Number(v).toFixed(2).replace(".", ","));
  const n = (v) => Number(v) || 0;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const plural = (q, s, p) => `${q} ${q === 1 ? s : p}`;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const normalizar = Cardapio.normalizar;
  const SELOS = Cardapio.SELOS;

  // ---------- Ícones (SVG de linha 24×24) ----------
  const ICON = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    play: '<path d="m6 3 14 9-14 9z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v2M11 11v6M15 7v10M19 12v5"/>',
    celular: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    pc: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  };
  const ico = (nome, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[nome] || ""}</svg>`;
  $$("[data-ico]").forEach((el) => el.insertAdjacentHTML("afterbegin", ico(el.dataset.ico, el.dataset.icoSize || 18)));

  // ---------- Estado ----------
  const LS_DRAFT = "tiakelly_admin_rascunho";
  const LS_GH = "tiakelly_admin_github";
  const LS_SESSAO = "tiakelly_admin_sessao";
  const SESSAO_DIAS = 30;
  const ARQ = "data.js";
  let gh = Object.assign({ owner: "mauriket", repo: "cardapio-tia-kelly", branch: "main", token: "" }, store.get(LS_GH, {}));
  let sessao = store.get(LS_SESSAO, null), cofre = { versao: 1, contas: [] };
  let dados = null, publicado = "", pendentes = {};
  const cacheImgs = {};
  let abaAtual = "inicio";

  // Foto recém-publicada que ainda não chegou no Pages: busca direto no GitHub
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.r) return;
    const caminho = (img.getAttribute("src") || "").split("?")[0];
    if (!/^img\//.test(caminho)) return;
    img.dataset.r = "1";
    img.src = `https://raw.githubusercontent.com/${gh.owner}/${gh.repo}/${gh.branch}/${caminho}`;
  }, true);

  const srcImg = (p) => pendentes[p] || cacheImgs[p] || p;
  const thumb = (p, cls = "ic") => `<span class="${cls}">${p && p.imagem ? `<img src="${esc(srcImg(p.imagem))}" alt="">` : p && p.emoji ? esc(p.emoji) : ico("image", 18)}</span>`;
  const gerarDataJs = (d) => "window.DADOS = " + JSON.stringify(d, null, 2) + ";\n";
  const parseDataJs = (t) => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
  function b64DeTexto(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  const textoDeB64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const dataBR = (s) => (s ? s.split("-").reverse().slice(0, 2).join("/") : "");
  const liberarImagem = (path, exceto) => {
    if (path && pendentes[path] && !dados.produtos.some((x) => x !== exceto && x.imagem === path)) delete pendentes[path];
  };

  // ---------- Tema ----------
  function aplicarTema(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("tiakelly_admin_tema", t); } catch {}
    document.querySelector('[data-acao="tema"]').innerHTML = ico(t === "dark" ? "sun" : "moon") + '<span class="nl">' + (t === "dark" ? "Claro" : "Escuro") + "</span>";
  }
  aplicarTema(document.documentElement.dataset.theme || "dark");

  // ---------- Avisos ----------
  let toastT;
  function toast(msg, tipo, ms = 2400) {
    const t = $("toast");
    t.textContent = msg;
    t.className = "toast show" + (tipo === "erro" ? " erro-t" : "");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), ms);
  }

  // ---------- Rascunho / status ----------
  const temMudancas = () => JSON.stringify(dados) !== publicado || Object.keys(pendentes).length > 0;
  function mudou() {
    if (!store.set(LS_DRAFT, { dados, pendentes, base: publicado, em: Date.now() })) {
      store.set(LS_DRAFT, { dados, pendentes: {}, base: publicado, em: Date.now() });
      toast("Fotos muito grandes para o rascunho local. Publique logo para não perdê-las.", "erro", 5000);
    }
    atualizarStatus();
  }
  let cachePub = { s: null, o: {} };
  function contarMudancas() {
    if (!dados || !temMudancas()) return 0;
    if (cachePub.s !== publicado) { cachePub = { s: publicado, o: publicado ? JSON.parse(publicado) : {} }; }
    const o = cachePub.o, j = JSON.stringify;
    const porId = (a, b) => {
      const m = new Map((b || []).map((x) => [x.id, j(x)]));
      let k = 0;
      (a || []).forEach((x) => { if (m.get(x.id) !== j(x)) k++; m.delete(x.id); });
      return k + m.size;
    };
    let c = porId(dados.produtos, o.produtos) + porId(dados.promocoes, o.promocoes);
    for (const k of ["loja", "categorias", "categoriasInfo"]) if (j(dados[k]) !== j(o[k])) c++;
    return Math.max(1, c);
  }
  function atualizarStatus() {
    const sujo = temMudancas(), qtd = contarMudancas();
    $("status").className = "status " + (sujo ? "sujo" : gh.token ? "ok" : "off");
    $("statusTxt").textContent = sujo ? "Alterações não publicadas" : gh.token ? "Tudo publicado" : "Sem conexão";
    $("pubN").hidden = !sujo;
    $("pubN").textContent = qtd;
    $("btnPublicar").title = sujo ? plural(qtd, "alteração não publicada", "alterações não publicadas") : "Nada para publicar";
    $("btnPublicar").classList.toggle("pulsar", sujo && !!gh.token);
    // sem chave de publicação: esconde o botão Publicar e o status (volta sozinho ao conectar)
    $("btnPublicar").hidden = !gh.token;
    $("status").hidden = !gh.token;
    if (abaAtual === "inicio" && dados) renderPublicacao();
  }
  window.addEventListener("beforeunload", (e) => { if (dados && temMudancas() && gh.token) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- GitHub ----------
  async function api(path, opts = {}) {
    const r = await fetch(`https://api.github.com/repos/${gh.owner}/${gh.repo}${path ? "/" + path : ""}`, {
      ...opts,
      headers: { Accept: "application/vnd.github+json", ...(gh.token ? { Authorization: `Bearer ${gh.token}` } : {}), ...(opts.headers || {}) },
    });
    if (!r.ok) {
      let msg = String(r.status);
      try { msg = (await r.json()).message || msg; } catch {}
      const e = new Error(msg); e.status = r.status; throw e;
    }
    return r.status === 204 ? null : r.json();
  }
  async function lerArquivo(path) {
    try {
      const d = await api(`contents/${path}?ref=${encodeURIComponent(gh.branch)}&t=${Date.now()}`);
      return { sha: d.sha, texto: textoDeB64(d.content) };
    } catch (e) { if (e.status === 404) return null; throw e; }
  }
  function gravarArquivo(path, base64, msg, sha) {
    const body = { message: msg, content: base64, branch: gh.branch };
    if (sha) body.sha = sha;
    return api(`contents/${path}`, { method: "PUT", body: JSON.stringify(body) });
  }

  // =====================================================
  // NAVEGAÇÃO
  // =====================================================
  const TITULOS = { inicio: "Visão geral", produtos: "Produtos", promocoes: "Promoções", categorias: "Categorias", site: "Site", conexao: "Acesso" };
  const RENDER = {
    inicio: () => renderInicio(), produtos: () => renderProdutos(), promocoes: () => renderPromos(),
    categorias: () => renderCategorias(), site: () => renderSite(), conexao: () => renderConexao(),
  };

  // Marcador da seção aberta: desliza na vertical no menu lateral (no celular a aba só acende)
  function moverPill() {
    const b = $$("#nav button").find((x) => x.dataset.tab === abaAtual), pill = $("navPill");
    if (!b) { pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.height = b.offsetHeight + "px";
    pill.style.transform = "translateY(" + b.offsetTop + "px)";
  }
  window.addEventListener("resize", moverPill);
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(moverPill); $$("#nav button").forEach((b) => ro.observe(b)); }

  let abaSeq = 0;
  async function abrirAba(nome) {
    if (!TITULOS[nome]) nome = "inicio";
    const seq = ++abaSeq;
    const velha = $$(".tab").find((s) => !s.hidden);
    const trocou = !velha || velha.id !== "tab-" + nome;
    abaAtual = nome;
    $$("#nav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === nome));
    moverPill();
    if (trocou && velha) { await Motion.sairAba(velha); if (seq !== abaSeq) return; }
    $$(".tab").forEach((s) => { s.hidden = s.id !== "tab-" + nome; });
    if (trocou) Motion.entrarAba($("tab-" + nome));
    $("titulo").textContent = TITULOS[nome];
    const hh = (new Date().getUTCHours() + 21) % 24;   // hora de Brasília
    $("saudacao").textContent = (hh < 12 ? "Bom dia" : hh < 18 ? "Boa tarde" : "Boa noite") + " · " +
      new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" });
    renderKpis();
    RENDER[nome]();
    if (location.hash !== "#" + nome) history.replaceState(null, "", "#" + nome);
    if (trocou) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  $("nav").addEventListener("click", (e) => { const b = e.target.closest("button[data-tab]"); if (b) abrirAba(b.dataset.tab); });
  addEventListener("hashchange", () => { const t = location.hash.slice(1); if (dados && t !== abaAtual && TITULOS[t]) abrirAba(t); });

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { e.preventDefault(); abrirAba(go.dataset.go); return; }
    const a = e.target.closest("[data-acao]");
    if (a && a.dataset.acao === "tema") return aplicarTema(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    if (!a || !dados) return;
    const acao = a.dataset.acao;
    if (acao === "novoProduto") abrirProduto(null);
    if (acao === "novaPromo") abrirPromo(null);
    if (acao === "verSite") abrirSite();
    if (acao === "conexao") abrirAba("conexao");
    if (acao === "tema") aplicarTema(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  // ---------- Indicadores ----------
  function renderKpis() {
    const P = dados.produtos, PR = dados.promocoes;
    const ativas = PR.filter((p) => Promo.status(p) === "ativa").length;
    const mapa = {
      inicio: kpisEst(),
      produtos: [["box", "Cadastrados", P.length], ["eye", "Visíveis", P.filter((p) => p.ativo !== false).length], ["ban", "Esgotados", P.filter((p) => p.esgotado).length]],
      promocoes: [["percent", "Ativas agora", ativas], ["calendar", "Agendadas", PR.filter((p) => ["agendada", "foraHorario"].includes(Promo.status(p))).length], ["tag", "Total", PR.length]],
      categorias: [["layers", "Categorias", dados.categorias.length], ["box", "Produtos", P.length]],
    }[abaAtual] || [];
    $("kpis").innerHTML = mapa.map(([ic, lbl, v]) => `<div class="kpi"><span class="ic">${ico(ic, 16)}</span><div><dt>${lbl}</dt><dd>${v}</dd></div></div>`).join("");
  }

  // Janela de confirmação no visual do painel. Devolve true/false.
  function confirmar(titulo, texto = "", { ok = "Confirmar", nao = "Cancelar", perigo = false } = {}) {
    return new Promise((resolve) => {
      const d = $("confirma"), bOk = $("confOk"), bNao = $("confNao"), antes = document.activeElement;
      $("confTitulo").textContent = titulo;
      $("confTexto").textContent = texto; $("confTexto").hidden = !texto;
      $("confIco").className = "conf-ico" + (perigo ? " perigo" : "");
      $("confIco").innerHTML = ico(perigo ? "trash" : "alert", 26);
      bOk.textContent = ok; bOk.className = "btn " + (perigo ? "perigo" : "accent");
      bNao.textContent = nao;
      d.hidden = false;
      requestAnimationFrame(() => d.classList.add("on"));
      (perigo ? bNao : bOk).focus({ preventScroll: true });
      const tecla = (e) => {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fim(false); }
        else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === bOk ? bNao : bOk).focus(); }
      };
      function fim(v) {
        document.removeEventListener("keydown", tecla, true);
        bOk.onclick = bNao.onclick = d.onclick = null;
        d.classList.remove("on");
        setTimeout(() => { d.hidden = true; }, 180);
        if (antes && antes.focus && document.contains(antes)) antes.focus({ preventScroll: true });
        resolve(v);
      }
      document.addEventListener("keydown", tecla, true);
      bOk.onclick = () => fim(true);
      bNao.onclick = () => fim(false);
      d.onclick = (e) => { if (e.target === d) fim(false); };
    });
  }

  function vazio(ic, titulo, txt, acao = "") {
    return `<div class="vazio">${ico(ic, 30)}<b>${titulo}</b>${txt}${acao ? `<div style="margin-top:12px">${acao}</div>` : ""}</div>`;
  }

  // =====================================================
  // VISÃO GERAL: números do site (visitas, cliques, horários)
  // =====================================================
  function renderPublicacao() {
    const el = $("inicioPub");
    if (!gh.token || !temMudancas()) { el.innerHTML = ""; return; }
    const nImg = Object.keys(pendentes).length;
    el.innerHTML = `<div class="card pub-faixa"><div>${ico("send", 18)}<span>Existem <b>alterações não publicadas</b>${nImg ? ` (${plural(nImg, "foto nova", "fotos novas")})` : ""}. Os clientes ainda não veem.</span></div>
      <div class="row"><button class="btn ghost sm" data-acao="verSite">${ico("eye", 14)}Ver o cardápio</button><button class="btn accent sm" id="pubAgora">${ico("send", 14)}Publicar</button></div></div>`;
    $("pubAgora").onclick = publicar;
  }

  const E = window.Estatisticas;
  try { localStorage.setItem("tiakelly_nao_contar", "1"); } catch {}   // quem administra não entra na conta
  const LS_EST = "tiakelly_admin_estat2", LS_FAIXA = "tiakelly_admin_faixa";
  const INICIO_CONTAGEM = "2026-12-08";      // dia em que o site começou a contar
  const MAX_DIAS = 92;
  const CAT_PROMO = "Promoções";
  const fmtNum = (x) => Number(x || 0).toLocaleString("pt-BR");
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

  // Datas como texto "AAAA-MM-DD" (dia de Brasília); contas feitas em UTC ao meio-dia
  const hojeIso = () => { const d = E.dia(); return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`; };
  const somaDias = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const entre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const isoBR = (iso) => iso.slice(8) + "/" + iso.slice(5, 7);
  const PRESETS = {
    hoje: { txt: "Hoje", f: (h) => [h, h] },
    d7: { txt: "7 dias", f: (h) => [somaDias(h, -6), h] },
    d14: { txt: "14 dias", f: (h) => [somaDias(h, -13), h] },
    d30: { txt: "30 dias", f: (h) => [somaDias(h, -29), h] },
    mes: { txt: "Este mês", f: (h) => [h.slice(0, 8) + "01", h] },
    mesPassado: { txt: "Mês passado", f: (h) => { const fim = somaDias(h.slice(0, 8) + "01", -1); return [fim.slice(0, 8) + "01", fim]; } },
    datas: { txt: "Escolher datas" },
  };
  let faixa = store.get(LS_FAIXA, null);
  if (!faixa || !PRESETS[faixa.p]) faixa = { p: "d30" };
  function intervalo() {
    const h = hojeIso();
    let [ini, fim] = faixa.p === "datas" && faixa.ini && faixa.fim ? [faixa.ini, faixa.fim] : PRESETS[faixa.p === "datas" ? "d30" : faixa.p].f(h);
    if (fim > h) fim = h;
    if (ini > fim) ini = fim;
    return { ini, fim, recorte: ini < INICIO_CONTAGEM };
  }
  function diasDoIntervalo() {
    const { ini, fim } = intervalo(), out = [];
    for (let d = ini; d <= fim && out.length < MAX_DIAS; d = somaDias(d, 1)) out.push(d);
    return out;
  }

  // Cache: dias e meses que já passaram não mudam mais, então ficam guardados de vez
  let est = store.get(LS_EST, { v: {}, em: {} }), estCarregando = false, estErro = "", estEm = 0;
  const fimDo = (s) => {   // fim (em ms) do dia "AAAAMMDD" ou do mês "AAAAMM" em Brasília
    if (s.length === 8) return Date.parse(`${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}T00:00:00-03:00`) + 864e5;
    const a = +s.slice(0, 4), m = +s.slice(4, 6);
    return Date.parse(`${m === 12 ? a + 1 : a}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01T00:00:00-03:00`);
  };
  const finalizado = (k) => {
    const m = k.match(/-(\d{8})$/) || k.match(/^[a-z]-(\d{6})(?:-|$)/);
    if (!m) return false;
    return (est.em[k] || 0) > fimDo(m[1]) + 120e3;   // lido pelo menos 2 min depois de acabar
  };
  const val = (k) => est.v[k];

  function chavesEst() {
    const k = E.chave, dias = diasDoIntervalo().filter((d) => d >= INICIO_CONTAGEM).map((d) => d.replace(/-/g, ""));
    const meses = [...new Set(dias.map((d) => d.slice(0, 6)))];
    const lista = [];
    [...dias].reverse().forEach((d) => lista.push(k.pessoas(d), k.visitas(d)));     // dias mais recentes primeiro
    for (const m of meses) {
      E.PERIODOS.forEach((_, i) => lista.push(k.periodo(m, i)));
      lista.push(k.aparelho(m, "cel"), k.aparelho(m, "pc"), k.buscas(m));
      dados.produtos.filter((p) => p.ativo !== false).forEach((p) => lista.push(k.produto(m, p.id)));
      [CAT_PROMO, ...dados.categorias].forEach((c) => lista.push(k.categoria(m, c)));
    }
    return { lista, dias, meses };
  }

  // O serviço aceita ~30 leituras a cada 10 s: lê em lotes e mostra conforme chega
  let estSeq = 0, janela = 0, usados = 0;   // janela de limite do serviço, compartilhada por todas as leituras
  async function carregarEst(forcar) {
    if (!E) return;
    const seq = ++estSeq;
    const { lista } = chavesEst();
    const faltam = lista.filter((k) => !(k in est.v) || (!finalizado(k) && (forcar || Date.now() - (est.em[k] || 0) > 3 * 60e3)));
    if (!faltam.length) { estCarregando = false; estEm = Math.max(...lista.map((k) => est.em[k] || 0), 0); renderEst(); renderKpis(); return; }
    estCarregando = true; estErro = ""; renderEst();
    if (Date.now() - janela > 10500) { janela = Date.now(); usados = 0; }
    try {
      for (let i = 0; i < faltam.length; i += 4) {
        if (seq !== estSeq) return;                         // trocou o período no meio: para esta leitura
        const parte = faltam.slice(i, i + 4);
        if (usados + parte.length > 27) { await espera(Math.max(0, 10500 - (Date.now() - janela))); janela = Date.now(); usados = 0; }
        usados += parte.length;
        const vals = await Promise.all(parte.map(async (k) => {
          for (let t = 0; t < 3; t++) {
            try { return await E.ler(k); }
            catch (e) { if (e.status !== 429) throw e; await espera(10500); janela = Date.now(); usados = 0; }
          }
          throw new Error("limite");
        }));
        const agora = Date.now();
        parte.forEach((k, j) => { est.v[k] = vals[j]; est.em[k] = agora; });
        store.set(LS_EST, est);
        if (abaAtual === "inicio" && seq === estSeq) { renderEst(); renderKpis(); }
      }
      estEm = Date.now();
    } catch {
      if (seq === estSeq) estErro = "Não deu para carregar os números agora. Tente de novo em alguns minutos.";
    } finally {
      if (seq === estSeq) { estCarregando = false; if (abaAtual === "inicio") { renderEst(); renderKpis(); } }
    }
  }

  // KPIs da visão geral (somam o período escolhido)
  function kpisEst() {
    if (!E) return [];
    const { dias } = chavesEst();
    const soma = (f) => (dias.some((d) => val(f(d)) == null) ? null : dias.reduce((s, d) => s + val(f(d)), 0));
    const p = soma(E.chave.pessoas), v = soma(E.chave.visitas);
    const q = (x) => (x == null ? "…" : fmtNum(x));
    const media = p == null ? "…" : dias.length ? (p / dias.length).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "0";
    return [["eye", "Pessoas no período", q(p)], ["arrow", "Visitas no período", q(v)], ["calendar", "Média por dia", media]];
  }

  // Barras verticais de uma série só; número no topo só no maior e no último
  function barras(itens, { destacarUltimo = true } = {}) {
    const max = Math.max(1, ...itens.map((x) => x.v || 0));
    const iMax = itens.reduce((m, x, i) => ((x.v || 0) > (itens[m].v || 0) ? i : m), 0);
    return itens.map((x, i) => {
      const v = x.v, h = v == null ? 0 : Math.round(((v || 0) / max) * 100);
      const mostra = v != null && v > 0 && (i === iMax || (destacarUltimo && i === itens.length - 1));
      const pos = i < 2 ? " ini" : i > itens.length - 3 ? " fim" : "";
      return `<div class="b${v ? "" : " zero"}${v == null ? " vazio-b" : ""}${pos}" style="--h:${h}%" tabindex="0" data-tip="${esc(x.tip)}">
        <i></i>${mostra ? `<em>${fmtNum(v)}</em>` : ""}${x.rotulo ? `<span>${esc(x.rotulo)}</span>` : ""}</div>`;
    }).join("");
  }
  function ranking(itens, { thumbs = false, vazioTxt }) {
    const ok = itens.filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 6);
    if (!ok.length) return `<p class="e-vazio">${vazioTxt}</p>`;
    const max = ok[0].v;
    return ok.map((x) => `<div class="rk${thumbs ? "" : " sem-thumb"}">
        ${thumbs ? thumb(x.p) : ""}<b title="${esc(x.nome)}">${esc(x.nome)}</b><span class="n">${fmtNum(x.v)}</span>
        <div class="trilho"><i style="--w:${Math.max(3, Math.round((x.v / max) * 100))}%"></i></div></div>`).join("");
  }

  function renderFaixa() {
    const { ini, fim } = intervalo();
    $("ePresets").innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button class="chip ${faixa.p === k ? "on" : ""}" data-p="${k}">${p.txt}</button>`).join("");
    const datas = faixa.p === "datas";
    $("eDatas").hidden = !datas;
    if (datas) {
      const h = hojeIso();
      [$("eIni"), $("eFim")].forEach((el) => { el.min = INICIO_CONTAGEM; el.max = h; });
      if (document.activeElement !== $("eIni")) $("eIni").value = ini;
      if (document.activeElement !== $("eFim")) $("eFim").value = fim;
    }
  }

  function renderEst() {
    if (abaAtual !== "inicio" || !E) return;
    renderFaixa();
    const k = E.chave, { ini, fim, recorte } = intervalo(), { dias, meses } = chavesEst();
    const periodoTxt = ini === fim ? (fim === hojeIso() ? "Hoje" : isoBR(ini)) : `${isoBR(ini)} a ${isoBR(fim)}`;
    const hora = estEm ? new Date(estEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";
    $("eSub").textContent = periodoTxt + (estCarregando ? " · carregando…" : estErro ? "" : hora ? ` · atualizado às ${hora}` : "");
    $("eAtualizar").disabled = estCarregando;
    $("eAviso").hidden = !recorte;
    $("eAviso").textContent = recorte ? `A contagem começou em ${isoBR(INICIO_CONTAGEM)}/${INICIO_CONTAGEM.slice(0, 4)}. Os dias antes disso não têm números.` : "";

    const todos = diasDoIntervalo().map((d) => d.replace(/-/g, "")), comeco = INICIO_CONTAGEM.replace(/-/g, "");
    const passo = Math.ceil(todos.length / 15);
    const itensDias = todos.map((d, i) => {
      const antes = d < comeco, pe = antes ? 0 : val(k.pessoas(d)), vi = antes ? 0 : val(k.visitas(d));
      const dt = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6), 12));
      const nome = `${SEMANA[dt.getUTCDay()]}, ${d.slice(6)}/${d.slice(4, 6)}`;
      const rot = i % passo === 0 || i === todos.length - 1 ? (d.slice(6) === "01" || i === 0 ? `${d.slice(6)}/${d.slice(4, 6)}` : d.slice(6)) : "";
      return { v: pe, rotulo: rot, tip: antes ? `${nome} · antes da contagem` : pe == null ? `${nome} · carregando` : `${nome} · ${plural(pe, "pessoa", "pessoas")} · ${plural(vi || 0, "visita", "visitas")}` };
    });
    const totalDias = itensDias.reduce((s, x) => s + (x.v || 0), 0);
    const carregou = itensDias.every((x) => x.v != null);
    $("eDias").classList.toggle("densa", todos.length > 31);
    $("eDias").innerHTML = !dias.length ? `<p class="e-vazio">Nenhum dia com contagem nesse período.</p>`
      : estErro && !totalDias ? `<p class="e-vazio">${estErro}</p>`
      : carregou && !totalDias ? `<p class="e-vazio">Ninguém abriu o cardápio nesse período. Os números aparecem aqui conforme os clientes visitam o site.</p>`
      : barras(itensDias);

    // Cartões por mês: somam os meses do período
    const mesesTxt = meses.length ? meses.map((m) => `${MESES[+m.slice(4) - 1]}/${m.slice(2, 4)}`).join(", ") : "–";
    $$(".e-mes").forEach((el) => { el.textContent = (meses.length > 1 ? "Meses: " : "Mês: ") + mesesTxt; });
    const somaMes = (f) => meses.reduce((s, m) => s + (val(f(m)) || 0), 0);
    const pendente = (f) => meses.some((m) => val(f(m)) == null);
    const carregandoTxt = "Carregando…";

    const prods = dados.produtos.filter((p) => p.ativo !== false).map((p) => ({ p, nome: p.nome, v: somaMes((m) => k.produto(m, p.id)) }));
    const prodPend = estCarregando && dados.produtos.some((p) => pendente((m) => k.produto(m, p.id)));
    $("eProdutos").innerHTML = ranking(prods, { thumbs: true, vazioTxt: prodPend ? carregandoTxt : "Sem cliques ainda. Conta quando o cliente toca num sabor para ver a foto grande." });

    const cats = [CAT_PROMO, ...dados.categorias].map((c) => ({ nome: c, v: somaMes((m) => k.categoria(m, c)) }));
    $("eCategorias").innerHTML = ranking(cats, { vazioTxt: estCarregando ? carregandoTxt : "Ainda ninguém tocou nas categorias." });

    const per = E.PERIODOS.map(([a, b], i) => {
      const f = (m) => k.periodo(m, i), v = pendente(f) ? null : somaMes(f);
      return { v, rotulo: `${a}h`, tip: v == null ? "carregando" : `${a}h às ${b}h · ${plural(v, "pessoa", "pessoas")}` };
    });
    const totalPer = per.reduce((s, x) => s + (x.v || 0), 0);
    $("eHorarios").innerHTML = !meses.length || (per.every((x) => x.v != null) && !totalPer) ? `<p class="e-vazio">Sem visitas nesse período ainda.</p>` : barras(per, { destacarUltimo: false });

    const cel = somaMes((m) => k.aparelho(m, "cel")), pc = somaMes((m) => k.aparelho(m, "pc")), tot = cel + pc, busc = somaMes(k.buscas);
    const pct = (x) => (tot ? Math.round((x / tot) * 100) : 0);
    $("eAparelhos").innerHTML = `<div class="aparelhos">
        <div><div class="ap-num">${tot ? pct(cel) + "%" : "–"}</div><div class="ap-lbl">Celular · ${fmtNum(cel)}</div></div>
        <div><div class="ap-num">${tot ? pct(pc) + "%" : "–"}</div><div class="ap-lbl">Computador · ${fmtNum(pc)}</div></div>
      </div>
      <div class="divisao" role="img" aria-label="Celular ${pct(cel)}%, computador ${pct(pc)}%">${tot ? `<i style="flex:${cel}"></i><i style="flex:${pc}"></i>` : ""}</div>
      <div class="e-extra"><span>${ico("search", 15)}Buscas feitas no cardápio</span><b>${fmtNum(busc)}</b></div>`;
  }

  function mudarFaixa(nova) {
    faixa = nova; store.set(LS_FAIXA, faixa);
    renderEst(); renderKpis(); carregarEst();
  }
  $("ePresets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    if (b.dataset.p === "datas") { const { ini, fim } = intervalo(); mudarFaixa({ p: "datas", ini, fim }); setTimeout(() => $("eIni").focus(), 30); }
    else mudarFaixa({ p: b.dataset.p });
  });
  $("eAplicar").addEventListener("click", () => {
    let ini = $("eIni").value, fim = $("eFim").value;
    if (!ini || !fim) return toast("Escolha as duas datas", "erro");
    if (ini > fim) [ini, fim] = [fim, ini];
    if (entre(ini, fim) >= MAX_DIAS) return toast(`Escolha no máximo ${MAX_DIAS} dias de uma vez`, "erro", 3500);
    mudarFaixa({ p: "datas", ini, fim });
  });
  [$("eIni"), $("eFim")].forEach((el) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") $("eAplicar").click(); }));

  function renderInicio() {
    renderPublicacao();
    renderEst();
    carregarEst();
  }
  $("eAtualizar").addEventListener("click", () => carregarEst(true));

  function tickContagens() {
    const agora = Date.now();
    $$("[data-fim]").forEach((el) => {
      const s = Math.max(0, Math.floor((Number(el.dataset.fim) - agora) / 1000));
      const h = Math.floor(s / 3600), pad = (x) => String(x).padStart(2, "0");
      el.textContent = h >= 48 ? `${Math.floor(h / 24)} dias` : `${pad(h)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
    });
  }
  setInterval(tickContagens, 1000);

  // =====================================================
  // PRODUTOS
  // =====================================================
  let pFiltro = "";
  function renderProdutos() {
    const P = dados.produtos;
    const chips = [["", "Todos", P.length], ...dados.categorias.map((c) => [c, c, P.filter((p) => p.categoria === c).length]),
      ["__promo", "Em promoção", P.filter((p) => Promo.ativasDo(p, dados.promocoes).length).length],
      ["__esgotado", "Esgotados", P.filter((p) => p.esgotado).length],
      ["__semfoto", "Sem foto", P.filter((p) => !p.imagem).length],
      ["__off", "Ocultos", P.filter((p) => p.ativo === false).length]];
    if (!chips.some(([v]) => v === pFiltro)) pFiltro = "";
    $("pChips").innerHTML = chips.map(([v, l, q]) => `<button class="chip ${v === pFiltro ? "on" : ""}" data-f="${esc(v)}">${esc(l)} <em>${q}</em></button>`).join("");

    const termo = norm($("pBusca").value);
    let lista = P.filter((p) => {
      if (termo && !norm(p.nome + " " + (p.descricao || "")).includes(termo)) return false;
      switch (pFiltro) {
        case "": return true;
        case "__promo": return Promo.ativasDo(p, dados.promocoes).length > 0;
        case "__esgotado": return p.esgotado;
        case "__semfoto": return !p.imagem;
        case "__off": return p.ativo === false;
        default: return p.categoria === pFiltro;
      }
    });
    const ordem = $("pOrdem").value;
    if (ordem === "cadastro") { const ix = (c) => dados.categorias.indexOf(c); lista = [...lista].sort((a, b) => ix(a.categoria) - ix(b.categoria)); }
    if (ordem === "nome") lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    if (ordem === "menor") lista = [...lista].sort((a, b) => n(a.preco) - n(b.preco));
    if (ordem === "maior") lista = [...lista].sort((a, b) => n(b.preco) - n(a.preco));

    $("pLista").innerHTML = lista.length ? lista.map((p, i) => {
      const v = Promo.vitrine(p, dados.promocoes);
      const promos = dados.promocoes.filter((pr) => Promo.aplicaA(pr, p) && Promo.status(pr) !== "encerrada");
      const tags = [
        ...promos.map((pr) => `<span class="tag ${Promo.status(pr) === "ativa" ? "ouro" : ""}">${esc(Promo.selo(pr, p.preco) || pr.nome)}</span>`),
        p.selo ? `<span class="tag azul">${SELOS[p.selo]}</span>` : "",
        p.esgotado ? '<span class="tag vermelho">Esgotado</span>' : "",
        p.ativo === false ? '<span class="tag">Oculto</span>' : "",
        !p.imagem ? '<span class="tag">Sem foto</span>' : "",
      ].join("");
      return `<div class="item ${p.ativo === false ? "off" : ""}" data-key="p${p.id}" style="animation-delay:${Math.min(i, 14) * 18}ms">
        <div class="thumb">${p.imagem ? `<img src="${esc(srcImg(p.imagem))}" alt="">` : p.emoji ? esc(p.emoji) : ico("image", 20)}</div>
        <div style="min-width:0"><div class="nome">${esc(p.nome)}</div>
          <div class="sub"><span>${esc(p.categoria)}</span>${tags}</div></div>
        <div class="preco ${v.preco < v.cheio ? "promo" : ""}">${v.preco < v.cheio ? `<s>${brl(v.cheio)}</s>${brl(v.preco)}` : brl(p.preco)}</div>
        <div class="acoes">
          <button class="btn sm ghost estoque ${p.esgotado ? "esg" : ""}" data-a="esgotado" data-id="${p.id}" aria-pressed="${!!p.esgotado}" title="${p.esgotado ? "Clique para voltar a vender" : "Clique para marcar como esgotado"}">${ico(p.esgotado ? "ban" : "check", 14)}${p.esgotado ? "Esgotado" : "Disponível"}</button>
          <button class="btn sm ghost" data-a="editar" data-id="${p.id}">${ico("edit", 14)}Editar</button>
          <button class="circ sm" data-a="mais" data-id="${p.id}" aria-haspopup="menu" aria-expanded="false" aria-label="Mais ações para ${esc(p.nome)}" title="Mais ações">${ico("more", 16)}</button>
        </div></div>`;
    }).join("") : (P.length
      ? vazio("search", "Nenhum produto encontrado", "Ajuste a busca ou o filtro.")
      : vazio("box", "Nenhum produto cadastrado", "Cadastre o primeiro pastel.", `<button class="btn accent sm" data-acao="novoProduto">${ico("plus")}Novo produto</button>`));
  }
  $("pBusca").addEventListener("input", renderProdutos);
  $("pOrdem").addEventListener("change", () => Motion.flip($("pLista"), renderProdutos));
  $("pChips").addEventListener("click", (e) => { const c = e.target.closest("[data-f]"); if (c) { pFiltro = c.dataset.f; Motion.flip($("pLista"), renderProdutos); } });

  // Ids nunca são reaproveitados: o contador fica salvo no data.js
  function proxId(tipo, lista) {
    const u = (dados.ultimoId ||= {});
    const id = lista.reduce((m, x) => Math.max(m, n(x.id)), n(u[tipo])) + 1;
    u[tipo] = id;
    return id;
  }
  const proxIdProduto = () => proxId("produto", dados.produtos);
  const proxIdPromo = () => proxId("promo", dados.promocoes);

  function duplicarProduto(p) {
    const c = clone(p);
    c.id = proxIdProduto();
    c.nome = p.nome + " (cópia)";
    dados.produtos.splice(dados.produtos.indexOf(p) + 1, 0, c);
    mudou();
    return c;
  }

  // ---------- Menu "Mais ações" do produto ----------
  let menuBtn = null;
  function fecharMenu(devolverFoco) {
    if (!menuBtn) return;
    $("menuMais").hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    if (devolverFoco && document.contains(menuBtn)) menuBtn.focus({ preventScroll: true });
    menuBtn = null;
  }
  function abrirMenu(btn, p) {
    const m = $("menuMais");
    const mesmos = dados.produtos.filter((x) => x.categoria === p.categoria), i = mesmos.indexOf(p);
    const naOrdem = $("pOrdem").value === "cadastro";
    m.innerHTML = [
      ["subir", "Subir no cardápio", "up", !naOrdem || i <= 0],
      ["descer", "Descer no cardápio", "down", !naOrdem || i >= mesmos.length - 1],
      ["ativo", p.ativo === false ? "Mostrar no cardápio" : "Ocultar do cardápio", p.ativo === false ? "eye" : "eyeOff"],
      ["promo", "Criar promoção", "percent"],
      ["duplicar", "Duplicar", "copy"],
      ["excluir", "Excluir", "trash"],
    ].filter((x) => !x[3]).map(([a, t, ic]) => `<button type="button" role="menuitem" class="${a === "excluir" ? "del" : ""}" data-a="${a}" data-id="${p.id}">${ico(ic, 16)}${t}</button>`).join("");
    m.hidden = false;
    const r = btn.getBoundingClientRect(), w = m.offsetWidth, hh = m.offsetHeight;
    let top = r.bottom + 6;
    if (top + hh > innerHeight - 8) top = r.top - hh - 6;
    top = Math.max(8, Math.min(top, innerHeight - hh - 8));
    m.style.top = top + "px";
    m.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";
    menuBtn = btn;
    btn.setAttribute("aria-expanded", "true");
    m.querySelector("button").focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    if (!menuBtn) return;
    const item = e.target.closest("#menuMais [data-a]");
    if (item) {
      const p = dados.produtos.find((x) => x.id === Number(item.dataset.id));
      fecharMenu(false);
      if (p) acaoProduto(item.dataset.a, p);
      return;
    }
    if (!e.target.closest("#menuMais") && e.target.closest("[data-a='mais']") !== menuBtn) fecharMenu(false);
  });
  $("menuMais").addEventListener("keydown", (e) => {
    const itens = [...$("menuMais").querySelectorAll("button")], i = itens.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); itens[(i + 1) % itens.length].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); itens[(i - 1 + itens.length) % itens.length].focus(); }
    if (e.key === "Escape") { e.stopPropagation(); fecharMenu(true); }
    if (e.key === "Tab") fecharMenu(false);
  });
  addEventListener("resize", () => fecharMenu(false));
  addEventListener("scroll", () => fecharMenu(false), true);

  $("pLista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const p = dados.produtos.find((x) => x.id === Number(b.dataset.id)); if (!p) return;
    if (b.dataset.a === "mais") { if (menuBtn === b) fecharMenu(false); else { fecharMenu(false); abrirMenu(b, p); } return; }
    acaoProduto(b.dataset.a, p);
  });
  async function acaoProduto(a, p) {
    if (a === "editar") return abrirProduto(p.id);
    if (a === "promo") return abrirPromo(null, { aplicaEm: "produtos", produtos: [p.id], nome: "Promoção " + p.nome });
    if (a === "duplicar") { const c = duplicarProduto(p); renderProdutos(); renderKpis(); toast("Produto duplicado"); return abrirProduto(c.id); }
    if (a === "subir" || a === "descer") {
      // troca com o vizinho da mesma categoria (é a ordem dentro da categoria no cardápio)
      const P = dados.produtos, mesmos = P.filter((x) => x.categoria === p.categoria), k = mesmos.indexOf(p);
      const viz = mesmos[a === "subir" ? k - 1 : k + 1];
      if (!viz) return toast(a === "subir" ? "Já é o primeiro da categoria" : "Já é o último da categoria");
      const i = P.indexOf(p), j = P.indexOf(viz);
      Motion.flip($("pLista"), () => { [P[i], P[j]] = [P[j], P[i]]; renderProdutos(); });
      mudou(); return;
    }
    if (a === "excluir") {
      if (!(await confirmar(`Excluir "${p.nome}"?`, "Ele sai do cardápio quando você clicar em Publicar.", { ok: "Excluir", perigo: true }))) return;
      const linha = $("pLista").querySelector(`[data-key="p${p.id}"]`);
      (linha ? Motion.sair(linha) : Promise.resolve()).then(() => {
        liberarImagem(p.imagem, p);
        dados.produtos = dados.produtos.filter((x) => x !== p);
        let pausadas = 0;
        dados.promocoes.forEach((pr) => {
          const tinha = (pr.produtos || []).includes(p.id);
          pr.produtos = (pr.produtos || []).filter((id) => id !== p.id);
          if (tinha && pr.aplicaEm === "produtos" && !pr.produtos.length && pr.ativa !== false) { pr.ativa = false; pausadas++; }
        });
        mudou(); renderProdutos(); renderKpis();
        toast(pausadas ? `Produto excluído. ${plural(pausadas, "promoção ficou", "promoções ficaram")} sem produtos e foi pausada.` : "Produto excluído", null, pausadas ? 4500 : undefined);
      });
      return;
    }
    if (a === "ativo") { p.ativo = p.ativo === false; toast(p.ativo ? "Produto visível no cardápio" : "Produto oculto do cardápio"); }
    if (a === "esgotado") { p.esgotado = !p.esgotado; toast(p.esgotado ? "Marcado como esgotado" : "Disponível novamente"); }
    mudou(); renderProdutos(); renderKpis();
  }

  // ---------- Modais ----------
  let modalAberto = null, focoAntes = null;
  function abrirModal(id) {
    if (!modalAberto) focoAntes = menuBtn || document.activeElement;
    modalAberto = id; $("scrim").hidden = false; $(id).hidden = false; Motion.abrirModal($(id));
  }
  function fecharModal() {
    if (!modalAberto) return;
    const el = $(modalAberto);
    modalAberto = null;
    $("mFoto").value = "";
    if (focoAntes && document.contains(focoAntes) && focoAntes.offsetParent) focoAntes.focus({ preventScroll: true });
    Motion.fecharModal(el).then(() => {
      if (modalAberto !== el.id) el.hidden = true;
      if (!modalAberto) $("scrim").hidden = true;
    });
  }
  $("scrim").onclick = fecharModal;

  // ---------- Ver o cardápio aqui dentro ----------
  let vsModo = "previa";
  function abrirSite(modo) {
    if (modo) vsModo = modo;
    const url = vsModo === "previa" ? "index.html?previa=1" : "index.html";
    $("vsFrame").src = url + (url.includes("?") ? "&" : "?") + "t=" + Date.now();
    $("vsAbrir").href = url;
    $("vsSub").textContent = vsModo === "previa" ? "Como fica com as alterações deste aparelho" : "O que os clientes veem agora";
    for (const b of $$("#vsModo button")) b.classList.toggle("on", b.dataset.v === vsModo);
    if ($("mSite").hidden) abrirModal("mSite");
  }
  $("vsModo").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.v !== vsModo) abrirSite(b.dataset.v); });
  $("vsTam").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    for (const x of $$("#vsTam button")) x.classList.toggle("on", x === b);
    $("vsTela").classList.toggle("pc", b.dataset.v === "pc");
  });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-fechar]")) fecharModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("confirma").hidden) fecharModal();
    if (e.key === "Tab" && modalAberto && $("confirma").hidden) {
      const itens = $$("button, input, select, textarea, a[href], iframe, [tabindex]:not([tabindex='-1'])", $(modalAberto)).filter((x) => !x.disabled && x.offsetParent);
      if (!itens.length) return;
      const ini = itens[0], fim = itens[itens.length - 1];
      if (!$(modalAberto).contains(document.activeElement)) { e.preventDefault(); ini.focus(); }
      else if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fim.focus(); }
      else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); ini.focus(); }
    }
  });

  // ---------- Modal: produto ----------
  let editId = null, fotoNova = null, fotoRemovida = false, seloEd = "", fotoSeq = 0, salvando = false;
  function marcarSelo() { $$("#mSelo button").forEach((b) => b.classList.toggle("on", b.dataset.v === seloEd)); }
  $("mSelo").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { seloEd = b.dataset.v; marcarSelo(); } });

  function abrirProduto(id, manterCategoria) {
    if (!dados.categorias.length) {
      toast("Crie uma categoria antes de cadastrar produtos.", "erro", 3500);
      return abrirAba("categorias");
    }
    editId = id; fotoNova = null; fotoRemovida = false; $("mFoto").value = ""; fotoSeq++;
    const p = id != null ? dados.produtos.find((x) => x.id === id) : null;
    $("mTitulo").textContent = p ? "Editar produto" : "Novo produto";
    $("mCategoria").innerHTML = dados.categorias.map((c) => `<option>${esc(c)}</option>`).join("");
    $("mNome").value = p ? p.nome : "";
    $("mCategoria").value = p ? p.categoria
      : manterCategoria && dados.categorias.includes(manterCategoria) ? manterCategoria
      : dados.categorias.includes(pFiltro) ? pFiltro : dados.categorias[0];
    $("mEmoji").value = p ? p.emoji || "" : "";
    $("mPreco").value = p ? precoTxt(p.preco) : "";
    $("mDesc").value = p ? p.descricao || "" : "";
    seloEd = p ? p.selo || "" : ""; marcarSelo();
    $("mAtivo").checked = p ? p.ativo !== false : true;
    $("mEsgotado").checked = p ? !!p.esgotado : false;
    $("mErro").textContent = "";
    $("mDuplicar").hidden = !p;
    $("mSalvarNovo").hidden = !!p;
    previewFoto(p && p.imagem ? srcImg(p.imagem) : null);
    const promos = p ? dados.promocoes.filter((pr) => Promo.aplicaA(pr, p)) : [];
    $("mPromos").innerHTML = p ? `<h3>Promoções deste produto</h3>${promos.map((pr) => `<div class="mini-item" data-promo="${pr.id}"><span class="ic">${ico("percent", 16)}</span><div><b>${esc(pr.nome)}</b><small>${esc(Promo.descricao(pr))} · ${STATUS[Promo.status(pr)].txt}</small></div></div>`).join("")}
      <button class="btn ghost sm" id="mNovaPromo">${ico("plus")}Criar promoção para este produto</button>` : "";
    const np = $("mNovaPromo");
    if (np) np.onclick = () => { fecharModal(); abrirPromo(null, { aplicaEm: "produtos", produtos: [p.id], nome: "Promoção " + p.nome }); };
    if (modalAberto !== "mProduto") abrirModal("mProduto");
    setTimeout(() => $("mNome").focus(), 60);
  }
  $("mPromos").addEventListener("click", (e) => { const m = e.target.closest("[data-promo]"); if (m) { fecharModal(); abrirPromo(Number(m.dataset.promo)); } });
  function previewFoto(src) {
    $("mFotoPrev").innerHTML = src ? `<img src="${esc(src)}" alt="">` : `<span class="sem-foto">${ico("image", 30)}<small>Sem foto</small></span>`;
    $("mFotoRemover").hidden = !src;
  }
  function reduzirImagem(file, max = 1000) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#0b0b0e"; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("imagem inválida")); };
      img.src = url;
    });
  }
  $("mFoto").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    const botoes = ["mSalvar", "mSalvarNovo", "mDuplicar"].map($).filter(Boolean);
    botoes.forEach((b) => { b.disabled = true; });
    const seq = fotoSeq;
    try { const img = await reduzirImagem(f); if (seq !== fotoSeq || modalAberto !== "mProduto") return; fotoNova = img; fotoRemovida = false; previewFoto(fotoNova); }
    catch { toast("Não foi possível abrir esta imagem. Use JPG ou PNG.", "erro"); }
    finally { botoes.forEach((b) => { b.disabled = false; }); }
  });
  $("mFotoRemover").onclick = () => { fotoNova = null; fotoRemovida = true; $("mFoto").value = ""; previewFoto(null); };

  async function salvarProduto() {
    const nome = $("mNome").value.trim().replace(/\s+/g, " "), preco = Math.round(num($("mPreco").value) * 100) / 100;
    const erro = (m, campo) => { $("mErro").textContent = m; if (campo) $(campo).focus(); return null; };
    if (!nome) return erro("Informe o nome do produto.", "mNome");
    if (!(preco > 0)) return erro("Informe um preço maior que zero.", "mPreco");
    if (!dados.categorias.includes($("mCategoria").value)) return erro("Escolha uma categoria.", "mCategoria");
    const repetido = dados.produtos.find((x) => x.id !== editId && norm(x.nome) === norm(nome));
    if (repetido && !(await confirmar("Produto com nome repetido", `Já existe um produto chamado "${repetido.nome}". Salvar mesmo assim?`, { ok: "Salvar mesmo assim" }))) return null;

    let p = editId != null ? dados.produtos.find((x) => x.id === editId) : null;
    if (!p) {
      p = { id: proxIdProduto(), imagem: "" };
      // entra no fim da sua categoria (a ordem da lista é a ordem do cardápio)
      const cat = $("mCategoria").value, ultimo = dados.produtos.map((x) => x.categoria).lastIndexOf(cat);
      dados.produtos.splice(ultimo + 1 || dados.produtos.length, 0, p);
    } else if (p.categoria !== $("mCategoria").value) {
      const cat = $("mCategoria").value;
      dados.produtos.splice(dados.produtos.indexOf(p), 1);
      const ultimo = dados.produtos.map((x) => x.categoria).lastIndexOf(cat);
      dados.produtos.splice(ultimo + 1 || dados.produtos.length, 0, p);
    }
    Object.assign(p, {
      nome, preco, categoria: $("mCategoria").value, emoji: $("mEmoji").value.trim(),
      descricao: $("mDesc").value.trim(), selo: seloEd,
      ativo: $("mAtivo").checked, esgotado: $("mEsgotado").checked,
    });
    if (fotoNova || fotoRemovida) { liberarImagem(p.imagem, p); p.imagem = ""; }
    if (fotoNova) { p.imagem = `img/produtos/p${p.id}-${Date.now()}.jpg`; pendentes[p.imagem] = fotoNova; }
    mudou();
    if (abaAtual === "produtos") renderProdutos(); else if (abaAtual === "inicio") renderInicio();
    renderKpis();
    return p;
  }
  // um clique de cada vez (dois cliques rápidos criavam o produto duas vezes)
  const umaVez = (fn) => async () => {
    if (salvando || modalAberto !== "mProduto") return;
    salvando = true;
    try { await fn(); } finally { salvando = false; }
  };
  $("mSalvar").onclick = umaVez(async () => {
    const novo = editId == null;
    if (!(await salvarProduto())) return;
    fecharModal();
    toast(novo ? "Produto cadastrado" : "Produto atualizado");
  });
  $("mSalvarNovo").onclick = umaVez(async () => {
    const p = await salvarProduto(); if (!p) return;
    toast(`"${p.nome}" cadastrado. Preencha o próximo.`);
    abrirProduto(null, p.categoria);
  });
  $("mDuplicar").onclick = async () => {
    const p = dados.produtos.find((x) => x.id === editId); if (!p) return;
    if (!(await salvarProduto())) return;
    const c = duplicarProduto(p);
    if (abaAtual === "produtos") renderProdutos();
    toast("Produto duplicado. Ajuste os dados da cópia.");
    abrirProduto(c.id);
  };
  $("mProduto").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input[type=text], input[type=number]")) { e.preventDefault(); $("mSalvar").click(); }
  });

  // =====================================================
  // PROMOÇÕES
  // =====================================================
  const STATUS = {
    ativa: { txt: "Ativa agora", cor: "verde" },
    foraHorario: { txt: "Fora do horário", cor: "azul" },
    agendada: { txt: "Agendada", cor: "azul" },
    pausada: { txt: "Pausada", cor: "" },
    encerrada: { txt: "Encerrada", cor: "vermelho" },
  };
  function alvoTxt(pr) {
    if (pr.aplicaEm === "todos") return "Cardápio inteiro";
    if (pr.aplicaEm === "categoria") return "Categoria " + (pr.categoria || "-");
    const ids = pr.produtos || [];
    if (ids.length === 1) { const p = dados.produtos.find((x) => x.id === ids[0]); return p ? p.nome : "1 produto"; }
    return plural(ids.length, "produto", "produtos");
  }
  function quandoTxt(pr) {
    const partes = [];
    if (pr.inicio && pr.fim) partes.push(`${dataBR(pr.inicio)} a ${dataBR(pr.fim)}`);
    else if (pr.inicio) partes.push(`a partir de ${dataBR(pr.inicio)}`);
    else if (pr.fim) partes.push(`até ${dataBR(pr.fim)}`);
    if (pr.dias && pr.dias.length && pr.dias.length < 7) partes.push([...pr.dias].sort().map((d) => Promo.DIAS[d]).join(", "));
    if (pr.horaInicio || pr.horaFim) partes.push(`${pr.horaInicio || "00:00"} às ${pr.horaFim || "24:00"}`);
    return partes.length ? partes.join(" · ") : "Sempre";
  }
  const VITRINE = { ofertas: "Seção Promoções no topo", promoDia: "Seção Promoções no topo", nenhuma: "Só o selo no produto" };
  const VITRINE_AJUDA = {
    ofertas: "O produto aparece também numa seção “Promoções”, logo no começo do cardápio, além do selo no lugar dele.",
    promoDia: "O produto aparece também numa seção “Promoções”, logo no começo do cardápio, além do selo no lugar dele.",
    nenhuma: "O produto fica no lugar normal da categoria, só com o selo e o preço riscado.",
  };

  let prFiltro = "";
  function renderPromos() {
    const PR = dados.promocoes, agora = new Date();
    const cont = (s) => PR.filter((p) => Promo.status(p, agora) === s).length;
    const chips = [["", "Todas", PR.length], ["ativa", "Ativas agora", cont("ativa")], ["agendada", "Agendadas", cont("agendada") + cont("foraHorario")], ["pausada", "Pausadas", cont("pausada")], ["encerrada", "Encerradas", cont("encerrada")]];
    $("prChips").innerHTML = chips.map(([v, l, q]) => `<button class="chip ${v === prFiltro ? "on" : ""}" data-f="${v}">${l} <em>${q}</em></button>`).join("");
    const termo = norm($("prBusca").value);
    const lista = PR.filter((pr) => {
      const st = Promo.status(pr, agora);
      if (termo && !norm(pr.nome).includes(termo)) return false;
      if (prFiltro === "agendada") return st === "agendada" || st === "foraHorario";
      return !prFiltro || st === prFiltro;
    });
    const ordem = { ativa: 0, foraHorario: 1, agendada: 2, pausada: 3, encerrada: 4 };
    lista.sort((a, b) => ordem[Promo.status(a, agora)] - ordem[Promo.status(b, agora)]);
    $("prLista").innerHTML = lista.length ? lista.map((pr, i) => {
      const st = Promo.status(pr, agora), S = STATUS[st];
      const fim = st === "ativa" ? Promo.terminaEm(pr, agora) : null;
      const exemplo = dados.produtos.find((p) => Promo.aplicaA(pr, p));
      const selo = Promo.selo(pr, exemplo ? exemplo.preco : 0);
      return `<article class="card pcard st-${st}" data-id="${pr.id}" style="animation-delay:${Math.min(i, 10) * 30}ms">
        <div class="topo"><h3>${esc(pr.nome)}</h3><span class="tag ${S.cor}">${S.txt}</span></div>
        <div class="regra">${esc(Promo.descricao(pr))}</div>
        <div class="meta">
          <div>${ico("box", 14)}${esc(alvoTxt(pr))}</div>
          <div>${ico("clock", 14)}${esc(quandoTxt(pr))}</div>
          <div>${ico("eye", 14)}${VITRINE[pr.vitrine] || ""}</div>
        </div>
        <div class="pe">
          <div>${selo ? `<span class="selo-prev">${esc(selo)}</span>` : ""}${fim ? ` <small class="contagem" data-fim="${fim.getTime()}"></small>` : ""}</div>
          <div class="acoes">
            <button class="circ sm" data-a="pausar" title="${pr.ativa === false ? "Ativar" : "Pausar"}">${ico(pr.ativa === false ? "play" : "pause", 14)}</button>
            <button class="circ sm" data-a="duplicar" title="Duplicar">${ico("copy", 14)}</button>
            <button class="circ sm del" data-a="excluir" title="Excluir">${ico("trash", 14)}</button>
          </div>
        </div></article>`;
    }).join("") : `<div class="card" style="grid-column:1/-1">${vazio("percent", PR.length ? "Nenhuma promoção neste filtro" : "Nenhuma promoção cadastrada", "Crie descontos em porcentagem, em reais, preço promocional, leve X pague Y ou desconto na 2ª unidade.", `<button class="btn accent sm" data-acao="novaPromo">${ico("plus")}Nova promoção</button>`)}</div>`;
    tickContagens();
  }
  $("prBusca").addEventListener("input", renderPromos);
  $("prChips").addEventListener("click", (e) => { const c = e.target.closest("[data-f]"); if (c) { prFiltro = c.dataset.f; renderPromos(); } });
  $("prLista").addEventListener("click", async (e) => {
    const card = e.target.closest(".pcard"); if (!card) return;
    const pr = dados.promocoes.find((x) => x.id === Number(card.dataset.id)); if (!pr) return;
    const b = e.target.closest("[data-a]");
    if (!b) return abrirPromo(pr.id);
    if (b.dataset.a === "pausar") {
      if (pr.ativa === false && pr.aplicaEm === "produtos" && !(pr.produtos || []).length) { toast("Escolha os produtos antes de ativar"); return abrirPromo(pr.id); }
      pr.ativa = pr.ativa === false; toast(pr.ativa ? "Promoção ativada" : "Promoção pausada");
    }
    if (b.dataset.a === "duplicar") {
      const c = clone(pr); c.id = proxIdPromo(); c.nome = pr.nome + " (cópia)"; c.ativa = false;
      dados.promocoes.push(c); toast("Cópia criada (pausada)");
    }
    if (b.dataset.a === "excluir") {
      if (!(await confirmar(`Excluir a promoção "${pr.nome}"?`, "Ela sai do cardápio quando você clicar em Publicar.", { ok: "Excluir", perigo: true }))) return;
      Motion.sair(card).then(() => {
        dados.promocoes = dados.promocoes.filter((x) => x !== pr);
        mudou(); renderPromos(); renderKpis(); toast("Promoção excluída");
      });
      return;
    }
    mudou(); renderPromos(); renderKpis();
  });

  // ---------- Modal: promoção ----------
  let ed = null;
  const CAMPOS_TIPO = {
    percentual: () => `<label class="f">Desconto (%)<input type="number" min="1" max="100" step="1" data-k="valor" value="${n(ed.valor)}"></label>`,
    valorOff: () => `<label class="f">Desconto por unidade (R$)<input type="text" inputmode="decimal" class="dinheiro" data-k="valor" value="${virgula(n(ed.valor))}"></label>`,
    precoFixo: () => `<label class="f">Preço promocional (R$)<input type="text" inputmode="decimal" class="dinheiro" data-k="valor" value="${virgula(n(ed.valor))}"></label>`,
    leveXpagueY: () => `<label class="f">Leve<input type="number" min="2" step="1" data-k="leve" value="${n(ed.leve) || 3}"></label><label class="f">Pague<input type="number" min="1" step="1" data-k="pague" value="${n(ed.pague) || 2}"></label>`,
    segundaUnidade: () => `<label class="f">Desconto na 2ª unidade (%)<input type="number" min="1" max="100" step="1" data-k="valor" value="${n(ed.valor)}"></label>`,
  };

  function abrirPromo(id, extra) {
    const orig = id != null ? dados.promocoes.find((x) => x.id === id) : null;
    ed = orig ? clone(orig) : Promo.nova(Object.assign({ id: null }, extra || {}));
    if (!orig && ed.tipo === "percentual" && !n(ed.valor)) ed.valor = 10;
    if (ed.vitrine === "promoDia") ed.vitrine = "ofertas";
    if (!ed.categoria) ed.categoria = dados.categorias[0] || "";
    $("prTitulo").textContent = orig ? "Editar promoção" : "Nova promoção";
    $("prExcluir").hidden = !orig;
    $("prNome").value = ed.nome || "";
    $("prTipo").innerHTML = Object.entries(Promo.TIPOS).map(([k, l]) => `<button data-v="${k}">${l}</button>`).join("");
    $("prCategoria").innerHTML = dados.categorias.map((c) => `<option>${esc(c)}</option>`).join("");
    $("prCategoria").value = ed.categoria;
    $("prInicio").value = ed.inicio || ""; $("prFim").value = ed.fim || "";
    $("prHoraIni").value = ed.horaInicio || ""; $("prHoraFim").value = ed.horaFim || "";
    $("prSelo").value = ed.selo || "";
    $("prAtiva").checked = ed.ativa !== false;
    $("prProdBusca").value = "";
    $("prErro").textContent = "";
    $("prValores").dataset.tipo = "";
    renderPromoForm();
    abrirModal("mPromo");
    setTimeout(() => $("prNome").focus(), 60);
  }

  function renderPromoForm() {
    $$("#prTipo button").forEach((b) => b.classList.toggle("on", b.dataset.v === ed.tipo));
    const tipoMudou = $("prValores").dataset.tipo !== ed.tipo;
    $("prValores").innerHTML = CAMPOS_TIPO[ed.tipo]();
    $("prValores").dataset.tipo = ed.tipo;
    if (tipoMudou) Motion.entrarAba($("prValores"));
    $$("#prAlvo button").forEach((b) => b.classList.toggle("on", b.dataset.v === ed.aplicaEm));
    $("prAlvoProdutos").hidden = ed.aplicaEm !== "produtos";
    $("prAlvoCategoria").hidden = ed.aplicaEm !== "categoria";
    $$("#prVitrine button").forEach((b) => b.classList.toggle("on", b.dataset.v === ed.vitrine));
    $("prVitrineAjuda").textContent = VITRINE_AJUDA[ed.vitrine] || "";
    $("prDias").innerHTML = Promo.DIAS.map((d, i) => `<button data-d="${i}" class="${(ed.dias || []).includes(i) ? "on" : ""}">${d}</button>`).join("");
    renderPicker();
    renderPromoPreview();
  }
  function contarSel() {
    $("prSelCount").textContent = plural((ed.produtos || []).length, "produto selecionado", "produtos selecionados");
  }
  function renderPicker() {
    const termo = norm($("prProdBusca").value);
    const sel = new Set(ed.produtos || []);
    const lista = dados.produtos.filter((p) => !termo || norm(p.nome).includes(termo) || norm(p.categoria).includes(termo));
    lista.sort((a, b) => (sel.has(b.id) ? 1 : 0) - (sel.has(a.id) ? 1 : 0));
    $("prPicker").innerHTML = lista.length
      ? lista.map((p) => `<label class="pick"><input type="checkbox" data-pid="${p.id}" ${sel.has(p.id) ? "checked" : ""}>${thumb(p)}<span>${esc(p.nome)}</span><small>${brl(p.preco)}</small></label>`).join("")
      : `<small class="help">Nenhum produto encontrado.</small>`;
    contarSel();
  }
  function renderPromoPreview() {
    const teste = { ...ed, ativa: true, inicio: "", fim: "", dias: [], horaInicio: "", horaFim: "" };
    const todos = dados.produtos.filter((p) => Promo.aplicaA(teste, p));
    const qtdTipo = Promo.TIPOS_QTD.includes(ed.tipo);
    const q = ed.tipo === "leveXpagueY" ? Math.max(2, n(ed.leve)) : ed.tipo === "segundaUnidade" ? 2 : 1;
    $("prPreview").innerHTML = todos.length ? todos.slice(0, 4).map((p) => {
      const l = Promo.linha(p, q, [teste]);
      const selo = Promo.selo(teste, p.preco);
      return `<div class="prev-card">${thumb(p)}<div style="min-width:0"><b>${esc(p.nome)}</b>
        <div class="p">${qtdTipo ? `${q} un.: ` : ""}${l.economia > 0 ? `<s>${brl(l.cheio)}</s> por <strong>${brl(l.total)}</strong>` : `<strong>${brl(l.total)}</strong> <small>(sem desconto)</small>`}</div>
        ${selo ? `<span class="selo-prev">${esc(selo)}</span>` : ""}</div></div>`;
    }).join("") + (todos.length > 4 ? `<small class="help">e mais ${todos.length - 4}</small>` : "")
      : `<small class="help">Selecione os produtos para ver o resultado.</small>`;
    const S = STATUS[Promo.status({ ...ed, ativa: $("prAtiva").checked })];
    const cores = { verde: "var(--good)", azul: "var(--sky)", vermelho: "var(--bad)", "": "var(--faint)" };
    $("prStatus").innerHTML = `<i style="color:${cores[S.cor]}"></i><span style="color:${cores[S.cor]}">${S.txt}</span><small class="help" style="margin:0">· ${esc(quandoTxt(ed))}</small>`;
  }

  $("prTipo").addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]"); if (!b) return;
    const unidade = (t) => (["percentual", "segundaUnidade"].includes(t) ? "%" : ["valorOff", "precoFixo"].includes(t) ? "R$" : "qtd");
    const antes = ed.tipo;
    ed.tipo = b.dataset.v;
    if (unidade(antes) !== unidade(ed.tipo) || antes === "valorOff" || ed.tipo === "valorOff" || ed.tipo === "segundaUnidade") {
      const alvo = dados.produtos.find((p) => Promo.aplicaA({ ...ed, ativa: true }, p));
      ed.valor = { percentual: 10, segundaUnidade: 50, valorOff: 1, precoFixo: alvo ? Math.round(alvo.preco * 0.9 * 100) / 100 : 0 }[ed.tipo] ?? ed.valor;
    }
    renderPromoForm();
  });
  $("prValores").addEventListener("input", (e) => { const i = e.target.closest("[data-k]"); if (i) { ed[i.dataset.k] = num(i.value); renderPromoPreview(); } });
  $("prAlvo").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { ed.aplicaEm = b.dataset.v; renderPromoForm(); } });
  $("prCategoria").addEventListener("change", () => { ed.categoria = $("prCategoria").value; renderPromoPreview(); });
  $("prProdBusca").addEventListener("input", renderPicker);
  $("prPicker").addEventListener("change", (e) => {
    const c = e.target.closest("[data-pid]"); if (!c) return;
    const id = Number(c.dataset.pid);
    ed.produtos = c.checked ? [...new Set([...(ed.produtos || []), id])] : (ed.produtos || []).filter((x) => x !== id);
    contarSel();
    renderPromoPreview();
  });
  $("prVitrine").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { ed.vitrine = b.dataset.v; renderPromoForm(); } });
  $("prDias").addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]"); if (!b) return;
    const d = Number(b.dataset.d), s = new Set(ed.dias || []);
    s.has(d) ? s.delete(d) : s.add(d);
    ed.dias = [...s].sort();
    b.classList.toggle("on");
    renderPromoPreview();
  });
  [["prInicio", "inicio"], ["prFim", "fim"], ["prHoraIni", "horaInicio"], ["prHoraFim", "horaFim"], ["prSelo", "selo"]].forEach(([id, k]) =>
    $(id).addEventListener("input", () => { ed[k] = $(id).value; renderPromoPreview(); }));
  $("prAtiva").addEventListener("change", renderPromoPreview);
  $("prNome").addEventListener("input", () => { ed.nome = $("prNome").value; });
  $$(".presets button").forEach((b) => b.addEventListener("click", () => {
    const hoje = Promo.ymd(new Date());
    Object.assign(ed, {
      sempre: { inicio: "", fim: "", dias: [], horaInicio: "", horaFim: "" },
      hoje: { inicio: hoje, fim: hoje, dias: [], horaInicio: "", horaFim: "" },
      fds: { dias: [5, 6, 0], horaInicio: "", horaFim: "" },
      almoco: { horaInicio: "11:00", horaFim: "14:00" },
      tarde: { horaInicio: "15:00", horaFim: "18:00" },
    }[b.dataset.preset]);
    $("prInicio").value = ed.inicio || ""; $("prFim").value = ed.fim || "";
    $("prHoraIni").value = ed.horaInicio || ""; $("prHoraFim").value = ed.horaFim || "";
    renderPromoForm();
  }));

  $("prSalvar").onclick = async () => {
    const erro = (m) => { $("prErro").textContent = m; };
    ed.nome = $("prNome").value.trim();
    ed.ativa = $("prAtiva").checked;
    ed.limite = 0;
    if (!ed.nome) return erro("Informe um nome para a promoção.");
    if (ed.tipo === "percentual" && !(n(ed.valor) >= 1 && n(ed.valor) <= 100)) return erro("O desconto deve ficar entre 1% e 100%.");
    if (ed.tipo === "segundaUnidade" && !(n(ed.valor) >= 1 && n(ed.valor) <= 100)) return erro("O desconto da 2ª unidade deve ficar entre 1% e 100%.");
    if ((ed.tipo === "valorOff" || ed.tipo === "precoFixo") && !(n(ed.valor) > 0)) return erro("Informe um valor maior que zero.");
    if (ed.tipo === "leveXpagueY" && !(Number.isInteger(n(ed.leve)) && Number.isInteger(n(ed.pague)) && n(ed.leve) > n(ed.pague) && n(ed.pague) >= 1)) return erro("Em \"Leve X, pague Y\", X deve ser maior que Y (ex.: leve 3, pague 2).");
    if (ed.aplicaEm === "produtos" && !(ed.produtos || []).length) return erro("Selecione pelo menos um produto.");
    if (ed.aplicaEm === "categoria") { ed.categoria = $("prCategoria").value; if (!ed.categoria) return erro("Selecione uma categoria."); }
    if (ed.inicio && ed.fim && ed.fim < ed.inicio) return erro("A data de término é anterior à data de início.");
    if (ed.horaInicio && ed.horaFim && ed.horaInicio === ed.horaFim) return erro("O horário de início e de fim são iguais. Para valer o dia todo, deixe os dois vazios.");
    if (Promo.status({ ...ed, ativa: true }) === "encerrada") return erro("Com essas datas, dias e horários a promoção nunca vai valer (ou já acabou). Confira o período.");
    if (ed.tipo === "valorOff" || (ed.tipo === "percentual" && n(ed.valor) >= 100)) {
      const gratis = dados.produtos.filter((p) => Promo.aplicaA({ ...ed, ativa: true }, p) && (ed.tipo === "percentual" || n(ed.valor) >= n(p.preco)));
      if (gratis.length && !(await confirmar("Produto sai de graça", `Com esse desconto, ${plural(gratis.length, "produto fica", "produtos ficam")} por R$ 0,00 (${gratis.slice(0, 3).map((p) => p.nome).join(", ")}${gratis.length > 3 ? "…" : ""}).`, { ok: "Salvar mesmo assim" }))) return;
    }
    if (ed.tipo === "precoFixo") {
      const caros = dados.produtos.filter((p) => Promo.aplicaA({ ...ed, ativa: true }, p) && n(p.preco) <= n(ed.valor));
      if (caros.length && !(await confirmar("Preço promocional sem desconto", `O preço promocional (${brl(ed.valor)}) não é menor que o preço de ${plural(caros.length, "produto", "produtos")}. Nesses itens não haverá desconto.`, { ok: "Salvar mesmo assim" }))) return;
    }
    if (ed.id == null) { ed.id = proxIdPromo(); dados.promocoes.push(ed); toast("Promoção criada"); }
    else { const i = dados.promocoes.findIndex((x) => x.id === ed.id); dados.promocoes[i] = ed; toast("Promoção salva"); }
    fecharModal(); mudou();
    abrirAba(["inicio", "promocoes", "produtos"].includes(abaAtual) ? abaAtual : "promocoes");
  };
  $("prExcluir").onclick = async () => {
    if (ed.id == null || !(await confirmar(`Excluir a promoção "${ed.nome}"?`, "Ela sai do cardápio quando você clicar em Publicar.", { ok: "Excluir", perigo: true }))) return;
    dados.promocoes = dados.promocoes.filter((x) => x.id !== ed.id);
    fecharModal(); mudou(); abrirAba(abaAtual); toast("Promoção excluída");
  };

  // =====================================================
  // CATEGORIAS
  // =====================================================
  const nomeReservado = (s) => s.startsWith("__") || norm(s) === norm(CAT_PROMO);
  const info = (c) => (dados.categoriasInfo[c] ||= { sub: "", destaque: false });
  function renderCategorias() {
    const qtd = (c) => dados.produtos.filter((p) => p.categoria === c).length;
    $("cLista").innerHTML = dados.categorias.length ? dados.categorias.map((c, i) => `
      <div class="cat" data-key="${esc(c)}">
        <div class="cat-campos">
          <input type="text" value="${esc(c)}" data-i="${i}" data-campo="nome" aria-label="Nome da categoria">
          <input type="text" value="${esc(info(c).sub)}" data-i="${i}" data-campo="sub" maxlength="80" placeholder="Subtítulo (ex.: massa crocante)" aria-label="Subtítulo da categoria">
        </div>
        <label class="sw" title="Moldura cobre nos cards"><input type="checkbox" data-i="${i}" data-campo="destaque" ${info(c).destaque ? "checked" : ""}><span></span>Destaque</label>
        <span class="qtd">${plural(qtd(c), "produto", "produtos")}</span>
        <button class="circ sm" data-c="up" data-i="${i}" title="Subir" ${i === 0 ? "disabled" : ""}>${ico("up", 15)}</button>
        <button class="circ sm" data-c="down" data-i="${i}" title="Descer" ${i === dados.categorias.length - 1 ? "disabled" : ""}>${ico("down", 15)}</button>
        <button class="circ sm del" data-c="del" data-i="${i}" title="Excluir">${ico("trash", 15)}</button>
      </div>`).join("") : vazio("layers", "Nenhuma categoria", "Crie a primeira categoria acima.");
  }
  $("cAdd").onclick = () => {
    const nome = $("cNova").value.trim().replace(/\s+/g, " "); if (!nome) return $("cNova").focus();
    if (dados.categorias.some((c) => norm(c) === norm(nome))) return toast("Essa categoria já existe", "erro");
    if (nomeReservado(nome)) return toast("Esse nome é reservado. Escolha outro.", "erro");
    dados.categorias.push(nome); info(nome); $("cNova").value = "";
    mudou(); renderCategorias(); renderKpis(); toast("Categoria adicionada");
  };
  $("cNova").addEventListener("keydown", (e) => e.key === "Enter" && $("cAdd").click());
  $("cLista").addEventListener("change", (e) => {
    const inp = e.target.closest("input[data-i]"); if (!inp) return;
    const i = Number(inp.dataset.i), velho = dados.categorias[i];
    if (inp.dataset.campo === "sub") { info(velho).sub = inp.value.trim(); mudou(); return toast("Subtítulo salvo"); }
    if (inp.dataset.campo === "destaque") { info(velho).destaque = inp.checked; mudou(); return toast(inp.checked ? "Categoria em destaque" : "Destaque removido"); }
    const novo = inp.value.trim().replace(/\s+/g, " ");
    if (!novo || nomeReservado(novo) || dados.categorias.some((c, j) => j !== i && norm(c) === norm(novo))) { inp.value = velho; return toast("Nome inválido, reservado ou repetido", "erro"); }
    if (novo === velho) return;
    const infoVelho = info(velho);
    dados.categorias[i] = novo;
    // refaz na ordem das categorias (assim renomear e voltar não conta como mudança)
    dados.categoriasInfo = Object.fromEntries(dados.categorias.map((c) => [c, c === novo ? infoVelho : info(c)]));
    dados.produtos.forEach((p) => { if (p.categoria === velho) p.categoria = novo; });
    dados.promocoes.forEach((pr) => { if (pr.categoria === velho) pr.categoria = novo; });
    if (pFiltro === velho) pFiltro = novo;
    inp.closest(".cat").dataset.key = novo;
    mudou(); toast("Categoria renomeada");
  });
  $("cLista").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    const i = Number(b.dataset.i), cats = dados.categorias;
    if (b.dataset.c === "up" || b.dataset.c === "down") {
      const j = b.dataset.c === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= cats.length) return;
      Motion.flip($("cLista"), () => { [cats[i], cats[j]] = [cats[j], cats[i]]; renderCategorias(); });
      mudou();
      return;
    }
    if (b.dataset.c === "del") {
      const qtd = dados.produtos.filter((p) => p.categoria === cats[i]).length;
      if (qtd && cats.length === 1) return toast("Não é possível excluir a única categoria que tem produtos.", "erro", 3500);
      const destino = cats[i === 0 ? 1 : 0];
      const promos = dados.promocoes.filter((pr) => pr.aplicaEm === "categoria" && pr.categoria === cats[i]);
      const avisoPromo = promos.length ? `\n\n${plural(promos.length, "promoção desta categoria será pausada", "promoções desta categoria serão pausadas")}: ${promos.map((pr) => pr.nome).join(", ")}.` : "";
      if (!(await confirmar(`Excluir a categoria "${cats[i]}"?`, (qtd ? `${plural(qtd, "produto será movido", "produtos serão movidos")} para "${destino}".` : "A categoria está vazia.") + avisoPromo, { ok: "Excluir", perigo: true }))) return;
      dados.produtos.forEach((p) => { if (p.categoria === cats[i]) p.categoria = destino; });
      promos.forEach((pr) => { pr.ativa = false; pr.categoria = ""; pr.aplicaEm = "produtos"; pr.produtos = []; });
      delete dados.categoriasInfo[cats[i]];
      cats.splice(i, 1);
      mudou(); renderCategorias(); renderKpis(); toast(promos.length ? "Categoria excluída e promoções pausadas" : "Categoria excluída");
    }
  });

  // =====================================================
  // SITE (faixa de aviso e rodapé)
  // =====================================================
  function renderSite() {
    const L = dados.loja;
    $("sAvisoAtivo").checked = L.aviso.ativo;
    $("sAviso").value = L.aviso.texto;
    $("sRodape").value = L.rodapeTexto;
    $("sCreditos").value = L.rodapeCreditos;
    previaSite();
  }
  function previaSite() {
    const L = dados.loja;
    $("sAvisoTxt").textContent = L.aviso.ativo ? "Faixa ligada" : "Faixa desligada";
    $("sAvisoCont").textContent = `${L.aviso.texto.length}/140`;
    $("sPrevFaixa").hidden = !(L.aviso.ativo && L.aviso.texto.trim());
    $("sPrevFaixa").textContent = L.aviso.texto;
    $("sPrevRodape").textContent = L.rodapeTexto;
    $("sPrevCreditos").textContent = L.rodapeCreditos;
  }
  $("sAvisoAtivo").addEventListener("change", () => {
    dados.loja.aviso.ativo = $("sAvisoAtivo").checked;
    if (dados.loja.aviso.ativo && !dados.loja.aviso.texto) { toast("Escreva o texto da faixa"); $("sAviso").focus(); }
    mudou(); previaSite();
  });
  $("sAviso").addEventListener("input", () => { dados.loja.aviso.texto = $("sAviso").value; mudou(); previaSite(); });
  $("sRodape").addEventListener("input", () => { dados.loja.rodapeTexto = $("sRodape").value; mudou(); previaSite(); });
  $("sCreditos").addEventListener("input", () => { dados.loja.rodapeCreditos = $("sCreditos").value; mudou(); previaSite(); });

  // =====================================================
  // CONEXÃO (chave de publicação)
  // =====================================================
  function renderConexao() {
    $("gToken").value = "";
    $("gToken").placeholder = gh.token ? "Chave salva neste aparelho (oculta)" : "Cole a chave aqui";
    $("gRepoNome").textContent = gh.repo;
    if (!gh.token) $("gTecnico").open = true;
    renderContas();
    const q = new URLSearchParams({ name: "Painel Tia Kelly", description: `Publicar o cardápio no site ${gh.repo}`, target_name: gh.owner, expires_in: "none", contents: "write" });
    $("gLinkToken").href = `https://github.com/settings/personal-access-tokens/new?${q}`;
  }
  const gMsg = (t, c) => { $("gMsg").className = "hint " + (c || ""); $("gMsg").innerHTML = t; };
  $("gSalvar").onclick = async () => {
    const novo = $("gToken").value.trim();
    if (!novo) return gMsg("Cole a chave (token) primeiro.", "bad");
    const antes = gh;
    gh = { ...gh, token: novo };
    gMsg('<span class="spin"></span>Testando…');
    try {
      const repo = await api("");
      if (repo.permissions && repo.permissions.push === false) { gh = antes; return gMsg("A chave funciona, mas não tem permissão de gravação. Defina Contents como Read and write.", "bad"); }
      store.set(LS_GH, gh);
      if (!sessao) { sessao = { id: "chave", nome: "Chave de publicação", ate: Date.now() + 864e5 }; store.set(LS_SESSAO, sessao); }
      const temContas = (cofre.contas || []).length > 0;
      gMsg(`Conectado a <b>${esc(repo.full_name)}</b>.${temContas ? " Como a chave mudou, salve de novo cada conta acima (com a senha de cada um) para elas usarem a chave nova." : " Agora crie as contas de acesso acima, para entrar só com e-mail e senha."}`, "ok");
      renderConexao();
      atualizarStatus();
      toast("Painel conectado");
    } catch (e) {
      gh = antes;
      gMsg(e.status === 401 ? "Chave inválida ou expirada." : e.status === 404 ? "Repositório não encontrado, ou a chave não tem acesso a ele." : "Erro: " + esc(e.message), "bad");
    }
  };
  $("gEsquecer").onclick = async () => { if (await confirmar("Remover a chave deste aparelho?", "Você vai precisar entrar de novo para publicar.", { ok: "Remover", perigo: true })) sair(); };

  // =====================================================
  // CONTAS DE ACESSO (e-mail + senha)
  // =====================================================
  const ARQ_CONTAS = "acesso.json";
  const sessaoValida = (offline) => !!(sessao && sessao.ate > Date.now() &&
    (offline || sessao.id === "chave" || (cofre.contas || []).some((c) => c.id === sessao.id)));
  function sair() {
    gh.token = ""; store.set(LS_GH, gh); store.del(LS_SESSAO); sessao = null;
    location.replace(location.pathname);
  }
  async function lerCofre() {
    const vazio = { versao: 1, contas: [] };
    if (gh.token) {
      try {
        const a = await lerArquivo(ARQ_CONTAS);
        return { cofre: a ? JSON.parse(a.texto) : vazio, sha: a && a.sha };
      } catch (e) {
        if (e.status !== 401) throw e;
        gh.token = ""; store.set(LS_GH, gh);
      }
    }
    try {
      const r = await fetch(`https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${ARQ_CONTAS}?ref=${encodeURIComponent(gh.branch)}&t=${Date.now()}`, { headers: { Accept: "application/vnd.github.raw" }, cache: "no-store" });
      if (r.status === 404) return { cofre: vazio };
      if (r.ok) return { cofre: JSON.parse(await r.text()) };
    } catch {}
    const r2 = await fetch(`${ARQ_CONTAS}?t=${Date.now()}`, { cache: "no-store" });
    if (r2.status === 404) return { cofre: vazio };
    if (!r2.ok) throw new Error("sem acesso às contas");
    return { cofre: await r2.json() };
  }
  async function gravarCofre(alterar, msg) {
    const { cofre: atual, sha } = await lerCofre();
    const novo = await alterar({ versao: 1, contas: [...(atual.contas || [])] });
    await gravarArquivo(ARQ_CONTAS, b64DeTexto(JSON.stringify(novo, null, 2) + "\n"), msg, sha);
    cofre = novo;
    return novo;
  }
  function renderContas() {
    const contas = cofre.contas || [];
    $("cSessao").textContent = sessao && sessao.id !== "chave" ? `Você entrou como ${sessao.nome}. Este aparelho fica conectado por ${SESSAO_DIAS} dias ou até clicar em Sair.`
      : gh.token ? "Este aparelho está conectado pela chave de publicação." : "";
    $("cLista2").innerHTML = contas.length ? contas.map((c) => `<div class="item conta">
        <div class="thumb">${ico("key", 20)}</div>
        <div style="min-width:0"><div class="nome">${esc(c.nome)}</div>
          <div class="sub"><span>Criada em ${esc(new Date(c.criada).toLocaleDateString("pt-BR"))}</span>${sessao && sessao.id === c.id ? '<span class="tag verde">você</span>' : ""}</div></div>
        <div></div>
        <div class="acoes"><button class="btn sm danger" type="button" data-rm="${esc(c.id)}">${ico("trash", 14)}Remover</button></div>
      </div>`).join("")
      : `<p class="hint bad">Nenhuma conta criada ainda: o painel abre sem senha. Para proteger, conecte a chave de publicação (abaixo) e crie a sua conta. A partir da primeira conta, o painel só abre com e-mail e senha.</p>`;
  }
  const cMsg = (t, c) => { $("cMsg").className = "hint " + (c || ""); $("cMsg").textContent = t; };
  $("cSalvar").onclick = async () => {
    const nome = $("cNome").value.trim(), email = $("cEmail").value.trim(), senha = $("cSenha").value, senha2 = $("cSenha2").value;
    if (!gh.token) return cMsg("Primeiro conecte a chave de publicação (logo abaixo). Ela é guardada dentro da conta.", "bad");
    if (!nome) return cMsg("Informe o nome.", "bad");
    if (!Acesso.emailValido(email)) return cMsg("E-mail inválido.", "bad");
    const p = Acesso.problemaSenha(senha); if (p) return cMsg(p, "bad");
    if (senha !== senha2) return cMsg("As duas senhas não são iguais.", "bad");
    const b = $("cSalvar"); b.disabled = true; cMsg("Criptografando e salvando…");
    try {
      const id = await Acesso.idDoEmail(email);
      let primeira = false;
      await gravarCofre(async (c) => {
        const existe = c.contas.find((x) => x.id === id);
        if (existe && !(await confirmar("Conta já existe", `Já existe a conta "${existe.nome}" com este e-mail. Trocar o nome e a senha dela?`, { ok: "Trocar" }))) throw new Error("cancelado");
        const nova = await Acesso.criarConta({ nome, email, senha, segredo: { token: gh.token, owner: gh.owner, repo: gh.repo, branch: gh.branch } });
        primeira = c.contas.length === 0;
        c.contas = existe ? c.contas.map((x) => (x.id === id ? nova : x)) : [...c.contas, nova];
        return c;
      }, "Atualiza contas de acesso do painel");
      if (primeira || !sessao || sessao.id === "chave") {
        sessao = { id, nome, ate: Date.now() + SESSAO_DIAS * 864e5 }; store.set(LS_SESSAO, sessao);
      } else if (sessao && sessao.id === id) { sessao.nome = nome; store.set(LS_SESSAO, sessao); }
      ["cNome", "cEmail", "cSenha", "cSenha2"].forEach((k) => { $(k).value = ""; });
      cMsg(`Conta de ${nome} salva. Já dá para entrar com o e-mail e a senha.`, "ok");
      renderContas();
    } catch (e) {
      if (e.message !== "cancelado") cMsg(e.status === 401 ? "A chave deste aparelho não vale mais. Conecte de novo." : "Não foi possível salvar: " + e.message, "bad");
      else cMsg("");
    } finally { b.disabled = false; }
  };
  $("cLista2").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rm]"); if (!b) return;
    const conta = (cofre.contas || []).find((c) => c.id === b.dataset.rm); if (!conta) return;
    const ultima = cofre.contas.length === 1;
    if (!await confirmar(ultima
      ? `Remover "${conta.nome}", a última conta? Sem contas, o painel volta a abrir sem senha.`
      : `Remover a conta "${conta.nome}"?`, "Ela não entra mais pelo e-mail e senha. Mas, se essa pessoa guardou a senha, ainda conseguiria tirar a chave de uma cópia antiga. Para cortar de vez: crie uma chave nova no GitHub, apague a antiga e salve de novo as contas que ficam.", { ok: "Remover", perigo: true })) return;
    b.disabled = true;
    try {
      await gravarCofre((c) => { c.contas = c.contas.filter((x) => x.id !== conta.id); return c; }, "Remove conta de acesso do painel");
      toast(`Conta de ${conta.nome} removida`);
      if (sessao && sessao.id === conta.id) return sair();
      renderContas();
    } catch (err) { toast("Não foi possível remover: " + err.message, "erro"); b.disabled = false; }
  });
  $("cSair").onclick = async () => { if (await confirmar("Sair do painel neste aparelho?", "Para publicar de novo, entre com seu e-mail e senha.", { ok: "Sair" })) sair(); };

  // ---------- Tela de login ----------
  function pedirLogin(info) {
    return new Promise((resolve) => {
      $("login").hidden = false;
      document.documentElement.classList.add("com-login");
      $("skeleton").classList.add("fora");
      if (info) { $("loginInfo").textContent = info; $("loginAvancado").open = true; }
      setTimeout(() => $(info ? "loginToken" : "loginEmail").focus(), 50);
      const LS_FALHAS = "tiakelly_admin_falhas";
      const lerFalhas = () => { const f = store.get(LS_FALHAS, null); return f && f.em > Date.now() - 15 * 60e3 ? f.n : 0; };
      let falhas = lerFalhas();
      const pronto = () => {
        $("login").hidden = true; document.documentElement.classList.remove("com-login");
        $("loginSenha").value = ""; $("loginToken").value = ""; $("skeleton").classList.remove("fora");
        resolve();
      };
      $("loginForm").onsubmit = async (ev) => {
        ev.preventDefault();
        const btn = $("loginBtn"); if (btn.disabled) return;
        btn.disabled = true; $("loginErro").textContent = ""; btn.lastChild.textContent = "Verificando…";
        falhas = Math.max(falhas, lerFalhas());
        if (falhas) await new Promise((r) => setTimeout(r, Math.min(falhas, 5) * 1000));
        try {
          const { conta, segredo } = await Acesso.entrar(cofre, $("loginEmail").value, $("loginSenha").value);
          gh = { owner: segredo.owner || gh.owner, repo: segredo.repo || gh.repo, branch: segredo.branch || gh.branch, token: segredo.token };
          store.set(LS_GH, gh);
          sessao = { id: conta.id, nome: conta.nome, ate: Date.now() + SESSAO_DIAS * 864e5 }; store.set(LS_SESSAO, sessao);
          store.del(LS_FALHAS);
          pronto();
        } catch (err) {
          falhas++; store.set(LS_FALHAS, { n: falhas, em: Date.now() });
          $("loginErro").textContent = err.message;
          $("loginSenha").value = ""; $("loginSenha").focus();
        } finally { btn.disabled = false; btn.lastChild.textContent = "Entrar"; }
      };
      $("loginTokenBtn").onclick = async () => {
        const t = $("loginToken").value.trim(); if (!t) return;
        const b = $("loginTokenBtn"); b.disabled = true; $("loginErro").textContent = "";
        const antes = gh.token; gh.token = t;
        try {
          const repo = await api("");
          if (repo.permissions && repo.permissions.push === false) throw Object.assign(new Error("sem permissão de gravação"), { status: 403 });
          store.set(LS_GH, gh);
          sessao = { id: "chave", nome: "Chave de publicação", ate: Date.now() + 864e5 }; store.set(LS_SESSAO, sessao);
          pronto();
        } catch (err) {
          gh.token = antes;
          $("loginErro").textContent = err.status === 401 ? "Chave inválida ou expirada." : err.status === 403 ? "A chave não tem permissão de gravação." : "Não foi possível conferir a chave.";
        } finally { b.disabled = false; }
      };
    });
  }
  // Porteiro: sem contas o painel abre livre (só publica quem tiver a chave);
  // com contas, só abre com e-mail e senha.
  async function portaria() {
    let lido = null;
    try { lido = await lerCofre(); } catch { lido = null; }
    if (!lido) {
      // sem internet para checar as contas: abre para ver, mas sessão vencida perde a chave
      if (gh.token && !sessaoValida(true)) { gh.token = ""; store.set(LS_GH, gh); store.del(LS_SESSAO); sessao = null; }
      return;
    }
    cofre = lido.cofre && Array.isArray(lido.cofre.contas) ? lido.cofre : { versao: 1, contas: [] };
    const temContas = cofre.contas.length > 0;
    if (!temContas) return;                               // ainda sem contas: abre direto
    if (gh.token && sessaoValida()) return;               // sessão válida neste aparelho
    gh.token = ""; store.set(LS_GH, gh); store.del(LS_SESSAO); sessao = null;
    return pedirLogin("");
  }

  $("gDescartar").onclick = async () => {
    if (!(await confirmar("Descartar as alterações?", "Tudo o que ainda não foi publicado neste aparelho será apagado.", { ok: "Descartar", perigo: true }))) return;
    store.del(LS_DRAFT); pendentes = {}; location.reload();
  };

  // =====================================================
  // PUBLICAR
  // =====================================================
  let ocupado = false;
  async function publicar() {
    if (!gh.token) { abrirAba("conexao"); return toast("Conecte o painel para publicar.", "erro", 3200); }
    if (!temMudancas()) return toast("Não há alterações para publicar.");
    if (ocupado) return toast("Aguarde um instante e tente de novo.");
    ocupado = true;
    const btn = $("btnPublicar"); btn.disabled = true;
    const status = (t) => { $("statusTxt").textContent = t; };
    const envio = clone(dados), baseEnvio = publicado;
    try {
      status("Salvando…");
      let juntou = false, enviado = null, info = {};
      for (let tentativa = 0; tentativa < 3 && !enviado; tentativa++) {
        const atual = await lerArquivo(ARQ);
        let enviar = envio, remoto = null;
        if (atual) {
          try { remoto = normalizar(parseDataJs(atual.texto)); } catch { remoto = null; }
          if (remoto && JSON.stringify(remoto) !== baseEnvio) {
            info = {};
            enviar = normalizar(Mescla.mesclar(JSON.parse(baseEnvio), envio, remoto, info));
            juntou = true;
          }
        }
        if (remoto && tentativa === 0) {
          const antes = remoto.produtos.length, depois = enviar.produtos.length;
          if (antes - depois >= 5 && !(await confirmar(`${antes - depois} produtos vão sair do cardápio`, `O site tem ${antes} produtos e ficará com ${depois}. Publicar mesmo assim?`, { ok: "Publicar mesmo assim", perigo: true }))) {
            throw new Error("cancelado");
          }
        }
        const imgs = [...new Set(enviar.produtos.map((p) => p.imagem).filter((p) => p && pendentes[p]))];
        for (let i = 0; i < imgs.length; i++) {
          const path = imgs[i], dataUrl = pendentes[path];
          if (!dataUrl) continue;                      // trocaram a foto durante o envio
          status(`Enviando foto ${i + 1} de ${imgs.length}…`);
          try { await gravarArquivo(path, dataUrl.split(",")[1], `Foto de produto (${path})`); }
          catch (e) { if (e.status !== 422) throw e; } // já foi enviada numa tentativa anterior
          cacheImgs[path] = dataUrl;
          delete pendentes[path];
          store.set(LS_DRAFT, { dados, pendentes, base: publicado, em: Date.now() });
        }
        status("Salvando…");
        try {
          await gravarArquivo(ARQ, b64DeTexto(gerarDataJs(enviar)), "Atualiza cardápio pelo painel", atual && atual.sha);
          enviado = enviar;
        } catch (e) {
          if (e.status !== 409 && e.status !== 422) throw e;
          status("Juntando com outro aparelho…");
        }
      }
      if (!enviado) throw new Error("o cardápio está sendo alterado em outro aparelho. Tente de novo em instantes.");
      const editouDurante = JSON.stringify(dados) !== JSON.stringify(envio);
      dados = editouDurante ? normalizar(Mescla.mesclar(Mescla.aplicarMapa(clone(envio), info.mapa), Mescla.aplicarMapa(dados, info.mapa), enviado)) : enviado;
      publicado = JSON.stringify(enviado);
      const usadas = new Set(dados.produtos.map((p) => p.imagem).filter(Boolean));
      for (const p in pendentes) if (!usadas.has(p)) delete pendentes[p];
      if (temMudancas()) mudou(); else store.del(LS_DRAFT);
      if (juntou || editouDurante) { renderKpis(); if (!modalAberto) RENDER[abaAtual](); }
      toast(juntou ? "Publicado e juntado com as alterações feitas em outro aparelho." : "Publicado! O cardápio atualiza em instantes.", null, 4500);
    } catch (e) {
      mudou();
      if (e.message !== "cancelado") toast(e.status === 401 ? "Chave inválida. Verifique a conexão." : "Erro ao publicar: " + e.message, "erro", 5000);
    } finally {
      ocupado = false;
      btn.disabled = false;
      atualizarStatus();
    }
  }
  $("btnPublicar").onclick = publicar;

  // Mantém o painel em dia quando outro aparelho publica (junta, nunca apaga)
  const digitando = () => { const a = document.activeElement; return !!a && a.matches("input, textarea, select") && a.type !== "file"; };
  async function sincronizar() {
    if (ocupado || !dados || !gh.token || document.hidden || modalAberto || !$("confirma").hidden || digitando()) return;
    ocupado = true;
    try {
      const atual = await lerArquivo(ARQ); if (!atual) return;
      const remoto = normalizar(parseDataJs(atual.texto)), s = JSON.stringify(remoto);
      if (s === publicado || modalAberto || digitando()) return;
      dados = temMudancas() ? normalizar(Mescla.mesclar(JSON.parse(publicado), dados, remoto)) : clone(remoto);
      publicado = s;
      if (temMudancas()) mudou(); else store.del(LS_DRAFT);
      atualizarStatus(); renderKpis(); RENDER[abaAtual]();
      toast("Atualizado com o que foi publicado em outro aparelho.");
    } catch (e) {
      if (e && e.status === 401) { toast("A chave de publicação não vale mais. Conecte de novo em Acesso.", "erro", 6000); gh.token = ""; store.set(LS_GH, gh); atualizarStatus(); }
      /* sem internet: tenta de novo depois */
    } finally { ocupado = false; }
  }
  document.addEventListener("visibilitychange", sincronizar);
  setInterval(sincronizar, 90000);

  // Promoções com horário mudam de status sozinhas
  setInterval(() => { if (!dados || modalAberto) return; if (abaAtual === "promocoes") renderPromos(); else if (abaAtual === "inicio") renderInicio(); }, 60000);

  // =====================================================
  // INICIALIZAÇÃO
  // =====================================================
  async function iniciar() {
    let base = window.DADOS ? clone(window.DADOS) : null;
    if (gh.token) { try { const arq = await lerArquivo(ARQ); if (arq) base = parseDataJs(arq.texto); } catch {} }
    else {
      try {
        const r = await fetch(`https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${ARQ}?ref=${gh.branch}&t=${Date.now()}`, { headers: { Accept: "application/vnd.github.raw" } });
        if (r.ok) base = parseDataJs(await r.text());
      } catch {}
    }
    if (!base) { $("statusTxt").textContent = "Erro ao carregar os dados"; $("skeleton").classList.add("fora"); return; }
    normalizar(base);
    publicado = JSON.stringify(base);
    dados = clone(base);

    const rasc = store.get(LS_DRAFT, null);
    if (rasc && rasc.dados) {
      const r = normalizar(rasc.dados);
      const temAlgo = JSON.stringify(r) !== publicado || Object.keys(rasc.pendentes || {}).length;
      if (rasc.base && temAlgo) {
        pendentes = rasc.pendentes || {};
        if (rasc.base === publicado) {
          dados = r;
          setTimeout(() => toast("Continuando de onde você parou"), 400);
        } else {
          dados = normalizar(Mescla.mesclar(normalizar(JSON.parse(rasc.base)), r, clone(base)));
          mudou();
          setTimeout(() => toast("Suas alterações não publicadas foram juntadas com as do outro aparelho.", null, 4500), 400);
        }
      } else store.del(LS_DRAFT);
    }
    atualizarStatus();
    abrirAba(location.hash.slice(1));
    setTimeout(moverPill, 300);
    if (document.fonts) document.fonts.ready.then(moverPill);
    $("skeleton").classList.add("fora");
    setTimeout(() => $("skeleton").remove(), 600);
  }
  portaria().then(iniciar);
})();
