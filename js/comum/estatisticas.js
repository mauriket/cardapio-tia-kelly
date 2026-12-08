/* Estatísticas do cardápio: contadores simples (sem dados pessoais).
   O site soma +1 em cada contador; o painel só lê.
   Serviço: abacus.jasoncameron.dev (gratuito, sem cadastro). */
window.Estatisticas = (() => {
  const API = "https://abacus.jasoncameron.dev";
  const NS = "tkl-cardapio-7f3k";
  const TZ = "America/Sao_Paulo";

  // Dia e mês no horário de Brasília: "20261208" e "202612"
  const fmtDia = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  const dia = (d = new Date()) => fmtDia.format(d).replace(/-/g, "");
  const mes = (d = new Date()) => dia(d).slice(0, 6);
  const hora = (d = new Date()) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(d));

  // Faixas de horário (a última vira a noite toda)
  const PERIODOS = [[6, 10], [10, 12], [12, 14], [14, 16], [16, 18], [18, 20], [20, 22], [22, 6]];
  const periodo = (h = hora()) => {
    const i = PERIODOS.findIndex(([a, b]) => h >= a && h < b);
    return i < 0 ? PERIODOS.length - 1 : i;
  };
  // Nome de categoria vira uma chave curta e segura
  const hash = (s) => {
    let h = 5381;
    for (const c of String(s)) h = ((h << 5) + h + c.codePointAt(0)) >>> 0;
    return h.toString(36);
  };

  const chave = {
    visitas: (d) => `v-${d}`,
    pessoas: (d) => `u-${d}`,
    periodo: (m, i) => `h-${m}-${i}`,
    aparelho: (m, tipo) => `d-${m}-${tipo}`,
    produto: (m, id) => `p-${m}-${id}`,
    categoria: (m, nome) => `c-${m}-${hash(nome)}`,
    buscas: (m) => `s-${m}`,
  };

  const somar = (k) => fetch(`${API}/hit/${NS}/${k}`, { mode: "cors", keepalive: true }).catch(() => {});
  async function ler(k) {
    const r = await fetch(`${API}/get/${NS}/${k}`, { mode: "cors", cache: "no-store" });
    if (r.status === 404) return 0;
    if (!r.ok) { const e = new Error(String(r.status)); e.status = r.status; throw e; }
    return Number((await r.json()).value) || 0;
  }

  return { dia, mes, hora, periodo, PERIODOS, chave, somar, ler };
})();
