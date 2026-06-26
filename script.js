/* =========================================================
   Andrés Rojas · Vitrina ejecutiva — lógica del sitio
   ========================================================= */
(() => {
  "use strict";

  /* ---------- Año footer ---------- */
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Nav: scroll + menú móvil ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = document.getElementById("navToggle");
  const links = document.querySelector(".nav__links");
  toggle?.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  links?.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* =========================================================
     DATOS
     ========================================================= */
  const HEADERS = ["Codigo","Fecha","Nombre del contrato","Empresa inmobiliaria","Tipo de activo","Tipo de gestion","Estado","Etapa del proceso","Captacion_CLP","Probabilidad_cierre_pct","Fecha_estimada_cierre","Ubicacion / Proyecto","Fuente del lead","Resultado / Hito","Observaciones","Responsable"];
  const FALLBACK = [
    ["ACC-001","2026-02-10","Mandato exclusivo Edificio Altos del Mar","Inmobiliaria Costa Norte","Edificio","Mandato","Cerrado","Cierre","320000000","100","2026-02-10","La Serena","Referido","Mandato firmado por 48 unidades","Cartera de inversión institucional","Andrés Rojas"],
    ["ACC-002","2026-03-05","Captación lote comercial Ruta 5","Desarrollos Andinos SpA","Terreno","Captación","Cerrado","Cierre","180000000","100","2026-03-05","Coquimbo","Contacto directo","Compra concretada","Activo para futuro proyecto retail","Andrés Rojas"],
    ["ACC-003","2026-03-22","Cartera de inversionistas Proyecto Elqui","Capital Urbano","Departamento","Prospección","En proceso","Negociación","240000000","65","2026-07-20","Vicuña","LinkedIn","Term sheet en revisión","12 inversionistas comprometidos","Andrés Rojas"],
    ["ACC-004","2026-04-08","Corretaje oficinas Centro Cívico","Inmobiliaria Plaza","Oficina","Corretaje","En proceso","Evaluación","95000000","50","2026-08-15","La Serena","Web","Due diligence en curso","Esperando tasación","Andrés Rojas"],
    ["ACC-005","2026-04-19","Captación casas Condominio Pacífico","Constructora Sur","Casa","Captación","En proceso","Reunión","150000000","40","2026-09-01","Coquimbo","Evento","Reunión de levantamiento","Definir condiciones comerciales","Andrés Rojas"],
    ["ACC-006","2026-05-02","Mandato locales Strip Center Norte","Grupo Inversiones del Valle","Local comercial","Mandato","Cerrado","Cierre","210000000","100","2026-05-02","Ovalle","Referido","Mandato adjudicado","8 locales en comercialización","Andrés Rojas"],
    ["ACC-007","2026-05-15","Prospección terreno habitacional Limarí","Inmobiliaria Santa Ema","Terreno","Prospección","En pausa","Lead","130000000","25","2026-10-30","Monte Patria","Cartera propia","Contacto inicial","Propietario evaluando","Andrés Rojas"],
    ["ACC-008","2026-05-28","Renovación cartera Edificio Vista","Desarrollos Urbanos SpA","Departamento","Renovación","En proceso","Negociación","175000000","70","2026-07-31","Providencia","LinkedIn","Renovación en negociación","Cliente recurrente","Andrés Rojas"],
    ["ACC-009","2026-06-04","Captación estacionamientos Torre Centro","Capital Urbano","Estacionamiento","Captación","Descartado","Evaluación","45000000","0","2026-06-04","La Serena","Llamada","No cumple criterios de rentabilidad","Margen insuficiente","Andrés Rojas"],
    ["ACC-010","2026-06-18","Mandato Proyecto Mixto Bahía","Inmobiliaria Costa Norte","Edificio","Mandato","En proceso","Negociación","410000000","80","2026-08-10","Coquimbo","Referido","Propuesta presentada","Operación de mayor envergadura del trimestre","Andrés Rojas"]
  ];

  /* ---------- Utilidades ---------- */
  const norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const grp = n => Math.round(n).toLocaleString("es-CL");
  const fmtCLP = n => "$" + grp(n);
  const fmtM = n => { // compacto en millones
    if (!isFinite(n) || n === 0) return "$0";
    const m = n / 1e6;
    if (Math.abs(m) >= 1) return "$" + grp(m) + " M";
    return fmtCLP(n);
  };
  const parseMoney = v => { if (typeof v === "number") return v; const x = (v || "").toString().replace(/[^0-9-]/g, ""); return x ? parseInt(x, 10) : 0; };
  const parsePct = v => { const x = parseFloat((v || "").toString().replace(/[^0-9.]/g, "")); return isNaN(x) ? 0 : x; };

  // Mapeo robusto por nombre de encabezado (tolerante a tildes/orden)
  function mapRows(headers, rows) {
    const idx = headers.map(norm);
    const find = (...keys) => { for (const k of keys) { const i = idx.findIndex(h => h.includes(k)); if (i >= 0) return i; } return -1; };
    const C = {
      codigo: find("codigo"),
      fecha: idx.findIndex(h => h === "fecha"),
      contrato: find("nombre del contrato", "contrato"),
      inmobiliaria: find("empresa inmobiliaria", "inmobiliaria"),
      activo: find("tipo de activo", "activo"),
      gestion: find("tipo de gestion", "gestion"),
      estado: find("estado"),
      etapa: find("etapa"),
      captacion: find("captacion"),
      prob: find("probabilidad"),
      fechaEst: find("fecha estimada", "estimada cierre", "estimacion"),
      ubicacion: find("ubicacion", "proyecto"),
      fuente: find("fuente"),
      resultado: find("resultado", "hito"),
      obs: find("observacion"),
      responsable: find("responsable"),
    };
    if (C.fecha < 0) C.fecha = find("fecha");
    const get = (r, i) => (i >= 0 && i < r.length ? (r[i] ?? "").toString().trim() : "");
    return rows
      .filter(r => get(r, C.codigo) || get(r, C.contrato))
      .map(r => ({
        codigo: get(r, C.codigo),
        fecha: get(r, C.fecha),
        contrato: get(r, C.contrato),
        inmobiliaria: get(r, C.inmobiliaria),
        activo: get(r, C.activo) || "Sin clasificar",
        gestion: get(r, C.gestion),
        estado: get(r, C.estado) || "Sin estado",
        etapa: get(r, C.etapa) || "Sin etapa",
        captacion: parseMoney(get(r, C.captacion)),
        prob: parsePct(get(r, C.prob)),
        fechaEst: get(r, C.fechaEst),
        ubicacion: get(r, C.ubicacion),
        fuente: get(r, C.fuente),
        resultado: get(r, C.resultado),
        obs: get(r, C.obs),
        responsable: get(r, C.responsable),
      }));
  }

  // Parser CSV mínimo y robusto (comillas, comas, saltos, BOM)
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, "");
    const rows = []; let row = [], field = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (c === "\r") { /* skip */ }
      else field += c;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows.filter(r => r.some(c => (c || "").trim() !== ""));
  }

  const estadoClass = e => {
    const n = norm(e);
    if (n.includes("cerrado")) return "cerrado";
    if (n.includes("proceso")) return "proceso";
    if (n.includes("prospec")) return "prospeccion";
    if (n.includes("descart")) return "descartado";
    if (n.includes("pausa")) return "pausa";
    return "prospeccion";
  };
  const isCerrado = e => norm(e).includes("cerrado");
  const isDescartado = e => norm(e).includes("descart");
  const isAbierto = e => !isCerrado(e) && !isDescartado(e);

  // Paleta de gráficos
  const COL = {
    gold: "#C9A86A", gold2: "#E3C78C", jade: "#5BA98F", clay: "#C98B5B",
    slate: "#6E8FA0", grey: "#5A6B72", bone: "#9FB0B6", line: "#23414E",
  };
  const estadoColor = e => ({ cerrado: COL.jade, proceso: COL.clay, prospeccion: COL.slate, descartado: COL.grey, pausa: COL.gold })[estadoClass(e)] || COL.slate;
  const ROTATE = [COL.gold, COL.jade, COL.slate, COL.clay, COL.gold2, COL.grey, "#7FA8B5", "#B08D57"];

  /* =========================================================
     RENDER
     ========================================================= */
  let charts = [];
  const destroyCharts = () => { charts.forEach(c => c.destroy()); charts = []; };

  function chartDefaults() {
    if (!window.Chart) return;
    Chart.defaults.font.family = "Manrope, system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = COL.bone;
    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.backgroundColor = "#0A1922";
    Chart.defaults.plugins.tooltip.borderColor = COL.line;
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.titleColor = "#F1ECE0";
    Chart.defaults.plugins.tooltip.bodyColor = "#9FB0B6";
    Chart.defaults.plugins.tooltip.padding = 10;
  }

  const gridCfg = { grid: { color: COL.line, drawBorder: false }, ticks: { color: COL.bone } };

  function render(data) {
    // ----- KPIs -----
    const cerrados = data.filter(d => isCerrado(d.estado));
    const descart = data.filter(d => isDescartado(d.estado));
    const abiertos = data.filter(d => isAbierto(d.estado));
    const capCerrada = cerrados.reduce((s, d) => s + d.captacion, 0);
    const pipePond = abiertos.reduce((s, d) => s + d.captacion * d.prob / 100, 0);
    const ticket = cerrados.length ? capCerrada / cerrados.length : 0;
    const denom = cerrados.length + descart.length;
    const tasa = denom ? Math.round((cerrados.length / denom) * 100) : 0;

    const kpis = [
      { lbl: "Captación cerrada", val: fmtM(capCerrada), sub: `${cerrados.length} operaciones`, gold: true },
      { lbl: "Pipeline ponderado", val: fmtM(pipePond), sub: `${abiertos.length} en curso`, gold: true },
      { lbl: "Gestiones", val: data.length, sub: "registros totales" },
      { lbl: "Contratos cerrados", val: cerrados.length, sub: `de ${data.length} gestiones` },
      { lbl: "Tasa de cierre", val: tasa + "%", sub: "cerrados vs descartados" },
      { lbl: "Ticket promedio", val: fmtM(ticket), sub: "por cierre" },
    ];
    document.getElementById("kpis").innerHTML = kpis.map(k =>
      `<div class="kpi"><div class="kpi__lbl">${k.lbl}</div><div class="kpi__val${k.gold ? " kpi__val--gold" : ""}">${k.val}</div><div class="kpi__sub">${k.sub}</div></div>`
    ).join("");

    document.getElementById("dashCount").textContent = data.length;

    // ----- Charts -----
    if (!window.Chart) return renderTableAndHitos(data);
    chartDefaults();
    destroyCharts();

    // Evolución mensual de captación
    const byMonth = {};
    data.forEach(d => {
      const m = (d.fecha || "").slice(0, 7); if (!/^\d{4}-\d{2}$/.test(m)) return;
      byMonth[m] = (byMonth[m] || 0) + d.captacion;
    });
    const months = Object.keys(byMonth).sort();
    const evolCtx = document.getElementById("chEvol");
    if (evolCtx) {
      const g = evolCtx.getContext("2d").createLinearGradient(0, 0, 0, 280);
      g.addColorStop(0, "rgba(201,168,106,.35)"); g.addColorStop(1, "rgba(201,168,106,0)");
      charts.push(new Chart(evolCtx, {
        type: "line",
        data: { labels: months.map(m => { const [y, mo] = m.split("-"); return MESES[+mo - 1] + " " + y.slice(2); }),
          datasets: [{ data: months.map(m => byMonth[m]), borderColor: COL.gold, backgroundColor: g, fill: true, tension: .35, borderWidth: 2, pointBackgroundColor: COL.gold2, pointRadius: 3, pointHoverRadius: 5 }] },
        options: { responsive: true, maintainAspectRatio: false,
          scales: { y: { ...gridCfg, ticks: { ...gridCfg.ticks, callback: v => fmtM(v) } }, x: { ...gridCfg, grid: { display: false } } },
          plugins: { tooltip: { callbacks: { label: c => fmtCLP(c.parsed.y) } } } }
      }));
    }

    // Captación por estado
    const estList = [...new Set(data.map(d => d.estado))];
    const capByEstado = estList.map(e => data.filter(d => d.estado === e).reduce((s, d) => s + d.captacion, 0));
    const estCtx = document.getElementById("chEstado");
    if (estCtx) charts.push(new Chart(estCtx, {
      type: "bar",
      data: { labels: estList, datasets: [{ data: capByEstado, backgroundColor: estList.map(estadoColor), borderRadius: 6, maxBarThickness: 54 }] },
      options: { responsive: true, maintainAspectRatio: false,
        scales: { y: { ...gridCfg, ticks: { ...gridCfg.ticks, callback: v => fmtM(v) } }, x: { ...gridCfg, grid: { display: false } } },
        plugins: { tooltip: { callbacks: { label: c => fmtCLP(c.parsed.y) } } } }
    }));

    // Embudo por etapa (doughnut por nº de gestiones)
    const etOrder = ["Lead", "Reunión", "Reunion", "Evaluación", "Evaluacion", "Negociación", "Negociacion", "Cierre", "Postventa"];
    const etList = [...new Set(data.map(d => d.etapa))].sort((a, b) => {
      const ia = etOrder.findIndex(x => norm(x) === norm(a)), ib = etOrder.findIndex(x => norm(x) === norm(b));
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    const etCount = etList.map(e => data.filter(d => d.etapa === e).length);
    const etCtx = document.getElementById("chEtapa");
    if (etCtx) charts.push(new Chart(etCtx, {
      type: "doughnut",
      data: { labels: etList, datasets: [{ data: etCount, backgroundColor: etList.map((_, i) => ROTATE[i % ROTATE.length]), borderColor: "#11242F", borderWidth: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: "62%",
        plugins: { legend: { display: true, position: "bottom", labels: { color: COL.bone, boxWidth: 10, padding: 12, font: { size: 11 } } },
          tooltip: { callbacks: { label: c => `${c.label}: ${c.parsed} gestión(es)` } } } }
    }));

    // Ranking por inmobiliaria (top 6)
    const byInmo = {};
    data.forEach(d => { if (d.inmobiliaria) byInmo[d.inmobiliaria] = (byInmo[d.inmobiliaria] || 0) + d.captacion; });
    const rank = Object.entries(byInmo).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const rankCtx = document.getElementById("chRank");
    if (rankCtx) charts.push(new Chart(rankCtx, {
      type: "bar",
      data: { labels: rank.map(r => r[0]), datasets: [{ data: rank.map(r => r[1]), backgroundColor: COL.gold, borderRadius: 6, maxBarThickness: 22 }] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
        scales: { x: { ...gridCfg, ticks: { ...gridCfg.ticks, callback: v => fmtM(v) } }, y: { ...gridCfg, grid: { display: false }, ticks: { color: COL.bone, font: { size: 11 } } } },
        plugins: { tooltip: { callbacks: { label: c => fmtCLP(c.parsed.x) } } } }
    }));

    // Mix por tipo de activo
    const byAct = {};
    data.forEach(d => { byAct[d.activo] = (byAct[d.activo] || 0) + d.captacion; });
    const actE = Object.entries(byAct).sort((a, b) => b[1] - a[1]);
    const actCtx = document.getElementById("chActivo");
    if (actCtx) charts.push(new Chart(actCtx, {
      type: "doughnut",
      data: { labels: actE.map(a => a[0]), datasets: [{ data: actE.map(a => a[1]), backgroundColor: actE.map((_, i) => ROTATE[i % ROTATE.length]), borderColor: "#11242F", borderWidth: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: "62%",
        plugins: { legend: { display: true, position: "bottom", labels: { color: COL.bone, boxWidth: 10, padding: 12, font: { size: 11 } } },
          tooltip: { callbacks: { label: c => `${c.label}: ${fmtM(c.parsed)}` } } } }
    }));

    renderTableAndHitos(data);
  }

  // ----- Tabla + Hitos -----
  let _data = [];
  function renderTableAndHitos(data) {
    _data = data;
    const sel = document.getElementById("tblEstado");
    const current = sel.value;
    const estados = [...new Set(data.map(d => d.estado))];
    sel.innerHTML = `<option value="">Todos los estados</option>` + estados.map(e => `<option value="${e}">${e}</option>`).join("");
    if (estados.includes(current)) sel.value = current;
    drawTable();

    // Hitos: con resultado, priorizando cerrados / alta probabilidad, por fecha desc
    const hitos = data.filter(d => d.resultado)
      .sort((a, b) => (isCerrado(b.estado) - isCerrado(a.estado)) || (b.fecha || "").localeCompare(a.fecha || ""))
      .slice(0, 5);
    document.getElementById("hitos").innerHTML = hitos.map(d => `
      <li class="hito">
        <div class="hito__top"><span class="hito__name">${d.resultado}</span><span class="hito__amt">${fmtM(d.captacion)}</span></div>
        <div class="hito__meta">${[d.contrato, d.inmobiliaria, d.fecha].filter(Boolean).join(" · ")}</div>
      </li>`).join("") || `<li class="hito"><span class="hito__meta">Sin hitos registrados.</span></li>`;
  }

  function drawTable() {
    const q = norm(document.getElementById("tblSearch").value);
    const est = document.getElementById("tblEstado").value;
    const rows = _data.filter(d =>
      (!est || d.estado === est) &&
      (!q || norm(d.contrato).includes(q) || norm(d.inmobiliaria).includes(q) || norm(d.codigo).includes(q))
    );
    document.getElementById("tblBody").innerHTML = rows.map(d => `
      <tr>
        <td>${d.codigo}</td>
        <td>${d.contrato}</td>
        <td>${d.inmobiliaria}</td>
        <td>${d.activo}</td>
        <td><span class="pill pill--${estadoClass(d.estado)}">${d.estado}</span></td>
        <td>${d.etapa}</td>
        <td class="num">${fmtM(d.captacion)}</td>
        <td class="num">${d.prob}%</td>
      </tr>`).join("") || `<tr><td colspan="8" style="text-align:center;color:var(--bone-mute);padding:1.5rem">Sin resultados.</td></tr>`;
  }
  document.getElementById("tblSearch").addEventListener("input", drawTable);
  document.getElementById("tblEstado").addEventListener("change", drawTable);

  /* =========================================================
     CARGA DE DATOS
     ========================================================= */
  function loadFallback(label) {
    document.getElementById("dashSource").textContent = label || "datos de ejemplo";
    render(mapRows(HEADERS, FALLBACK));
  }

  async function loadFromRepo() {
    try {
      const res = await fetch("datos.csv", { cache: "no-store" });
      if (!res.ok) throw new Error("no csv");
      const text = await res.text();
      const rows = parseCSV(text);
      if (rows.length < 2) throw new Error("vacío");
      document.getElementById("dashSource").textContent = "datos.csv";
      render(mapRows(rows[0], rows.slice(1)));
    } catch (e) {
      loadFallback("datos de ejemplo");
    }
  }

  /* ---------- Panel de actualización ---------- */
  const btnUpdate = document.getElementById("btnUpdate");
  const panel = document.getElementById("updatePanel");
  btnUpdate.addEventListener("click", () => {
    const open = panel.hasAttribute("hidden");
    if (open) panel.removeAttribute("hidden"); else panel.setAttribute("hidden", "");
    btnUpdate.setAttribute("aria-expanded", String(open));
  });
  document.getElementById("btnReset").addEventListener("click", loadFromRepo);

  document.getElementById("fileInput").addEventListener("change", async (ev) => {
    const file = ev.target.files[0]; if (!file) return;
    const name = file.name.toLowerCase();
    try {
      if (name.endsWith(".csv")) {
        const text = await file.text();
        const rows = parseCSV(text);
        document.getElementById("dashSource").textContent = file.name;
        render(mapRows(rows[0], rows.slice(1)));
      } else if (name.endsWith(".xlsx")) {
        await ensureSheetJS();
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames.find(n => /dato/i.test(n)) || wb.SheetNames[0]];
        const arr = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" });
        document.getElementById("dashSource").textContent = file.name;
        render(mapRows(arr[0], arr.slice(1)));
      }
    } catch (err) {
      alert("No se pudo leer el archivo. Verifica que sea la planilla con los encabezados correctos.");
    }
  });

  let _sheetjs = null;
  function ensureSheetJS() {
    if (window.XLSX) return Promise.resolve();
    if (_sheetjs) return _sheetjs;
    _sheetjs = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    return _sheetjs;
  }

  /* ---------- Arranque ---------- */
  if (location.protocol === "file:") loadFallback("datos de ejemplo");
  else loadFromRepo();
})();
