/* Dashboard del Proceso de Admisión - UNEMI
   Datos: window.ADM_DATA (data/adm-data.js, generado por scripts/exportar_dashboard.py; solo agregados).
   Diseño: componentes de css/tablero.css (dashboards académicos DIPA) + css/adm.css. */
(function () {
  "use strict";
  const D = window.ADM_DATA, MIN = D.minimo;
  const st = { vista: "general", fac: "", mod: "", car: "", dim: "genero" };

  // ------------------------------------------------------------ utilidades
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const n0 = x => x == null ? "—" : Math.round(x).toLocaleString("es-EC");
  const f1 = x => x == null ? "—" : (Math.round(x * 10) / 10).toLocaleString("es-EC", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f2 = x => x == null ? "—" : x.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = x => x == null ? "—" : f1(x) + "%";
  const pr = (a, b) => b ? 100 * a / b : null;
  const U = D.umbral;  // umbral de confidencialidad (scripts/exportar_dashboard.py)
  const SUPR = `<span class="supr" data-tip="Menos de ${U} postulantes rindieron el examen en este grupo: sus resultados no se publican para proteger la confidencialidad.">n &lt; ${U}</span>`;
  const SUPRC = `<span class="supr" data-tip="No se publica para que el resultado de un grupo con menos de ${U} postulantes no pueda deducirse restando del total (supresión complementaria).">reservado</span>`;
  const facNom = k => (D.facultades.find(f => f.clave === k) || {}).nombre || k;
  const carNom = c => `${c.car} (${c.mod.toLowerCase()})`;
  const ico = {
    general: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    carrera: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>',
    mat: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    dist: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="17" y="14" width="3" height="4"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6"/></svg>',
    apl: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    met: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>',
    idea: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
    target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="17" y="14" width="3" height="4"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>',
  };
  const VISTAS = [
    { id: "general", n: "", t: "Vista general", i: "general" },
    { id: "carreras", n: "1", t: "Resultados por carrera", i: "carrera" },
    { id: "materias", n: "2", t: "Materias del examen", i: "mat" },
    { id: "puntajes", n: "3", t: "Distribución de puntajes", i: "dist" },
    { id: "perfil", n: "4", t: "Perfil del postulante", i: "users" },
    { id: "apl", n: "5", t: "Aplicación del examen", i: "apl" },
    { sep: true },
    { id: "met", n: "", t: "Metodología", i: "met" },
  ];
  const info = txt => `<button class="info" type="button" data-tip="${esc(txt)}" aria-label="${esc(txt)}">i</button>`;
  function kpi(lbl, val, foot, icon, tip) {
    return `<div class="kpi"><div class="top"><span class="kico">${ico[icon] || ico.chart}</span><span class="lbl">${lbl}</span>${tip ? info(tip) : ""}</div>
      <div class="mid"><span class="val">${val}</span></div><div class="foot"><span>${foot}</span></div></div>`;
  }
  const panel = (titulo, cuerpo, nota = "", tag = "", tip = "") =>
    `<section class="panel"><div class="ph"><h3>${titulo}</h3>${tag ? `<span class="tag">${tag}</span>` : ""}${tip ? info(tip) : ""}</div>${nota ? `<p class="ph-note">${nota}</p>` : '<div style="height:8px"></div>'}${cuerpo}</section>`;
  const vhead = (icon, titulo, sub) => `<div class="vhead"><span class="ic">${ico[icon]}</span><div><h2>${titulo}</h2>${sub ? `<p>${sub}</p>` : ""}</div></div>`;
  const lectura = items => `<div class="lectura"><h3>${ico.idea} Lectura de los resultados</h3><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul></div>`;
  const estadoMin = p => p == null ? "" : p >= 50 ? `<span class="estado ok">mayoría ≥ ${MIN}</span>` : `<span class="estado mal">mayoría &lt; ${MIN}</span>`;

  // ------------------------------------------------------------ selección de datos
  const ambito = (f = st.fac, m = st.mod) => D.ambitos[`${f}|${m}`];
  const carSel = () => D.carreras.find(c => c.id === st.car);
  const carrerasFiltradas = () => D.carreras.filter(c => (!st.fac || c.fac === st.fac) && (!st.mod || c.mod === st.mod));
  const actual = () => carSel() || ambito() || { ins: 0, hab: 0, rin: 0, supr: true };
  function etiqueta() {
    const c = carSel();
    if (c) return `${esc(carNom(c))} | ${c.fac}`;
    const p = [st.fac ? facNom(st.fac) : "Todas las facultades"];
    if (st.mod) p.push(`modalidad ${st.mod.toLowerCase()}`);
    return esc(p.join(" | "));
  }

  // ------------------------------------------------------------ filtros
  function llenarCarreras() {
    const fc = $("#fCar"), cs = carrerasFiltradas().slice().sort((a, b) => a.car.localeCompare(b.car));
    fc.innerHTML = '<option value="">Todas las carreras</option>' + cs.map(c => `<option value="${esc(c.id)}">${esc(carNom(c))}</option>`).join("");
    if (st.car && !cs.some(c => c.id === st.car)) st.car = "";
    fc.value = st.car;
  }
  function initFiltros() {
    $("#fFac").innerHTML = '<option value="">Todas las facultades</option>' + D.facultades.map(f => `<option value="${f.clave}">${f.clave} - ${esc(f.nombre)}</option>`).join("");
    $("#fMod").innerHTML = '<option value="">Todas las modalidades</option>' + D.modalidades.map(m => `<option>${m}</option>`).join("");
    $("#fPer").innerHTML = `<option>${D.periodo}</option>`;
    $("#fFac").addEventListener("change", e => { st.fac = e.target.value; render(); });
    $("#fMod").addEventListener("change", e => { st.mod = e.target.value; render(); });
    $("#fCar").addEventListener("change", e => { st.car = e.target.value; render(); });
    $("#nav").innerHTML = VISTAS.map(v => v.sep ? '<li class="nav-sep" aria-hidden="true"></li>' :
      `<li><button type="button" data-v="${v.id}">${ico[v.i]}<span class="num">${v.n}</span><span>${v.t}</span></button></li>`).join("");
    $("#nav").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) { st.vista = b.dataset.v; render(); window.scrollTo(0, 0); } });
    $("#vista").addEventListener("click", e => {
      const c = e.target.closest("[data-car]"), f = e.target.closest("[data-fac]"), m = e.target.closest("[data-mod]"), d = e.target.closest("[data-dim]");
      if (d) { st.dim = d.dataset.dim; render(); return; }
      if (c) { const x = D.carreras.find(k => k.id === c.dataset.car); if (x) { st.car = x.id; st.fac = x.fac; st.mod = x.mod; if (st.vista === "general") st.vista = "carreras"; render(); } return; }
      if (f) { st.fac = f.dataset.fac; st.car = ""; render(); return; }
      if (m) { st.mod = m.dataset.mod; st.car = ""; render(); }
    });
    const tip = $("#tip");
    document.addEventListener("mouseover", e => { const x = e.target.closest("[data-tip]"); if (x) { tip.innerHTML = x.dataset.tip.startsWith("<") ? x.dataset.tip : esc(x.dataset.tip); tip.classList.add("on"); } });
    document.addEventListener("mouseout", e => { if (e.target.closest("[data-tip]")) tip.classList.remove("on"); });
    document.addEventListener("mousemove", e => {
      if (!tip.classList.contains("on")) return;
      const w = tip.offsetWidth, h = tip.offsetHeight;
      let x = e.clientX + 14, y = e.clientY + 14;
      if (x + w > innerWidth - 8) x = e.clientX - w - 14;
      if (y + h > innerHeight - 8) y = e.clientY - h - 14;
      tip.style.left = x + "px"; tip.style.top = y + "px";
    });
    document.addEventListener("focusin", e => { const x = e.target.closest("[data-tip]"); if (x) { tip.innerHTML = esc(x.dataset.tip); const r = x.getBoundingClientRect(); tip.style.left = r.right + 8 + "px"; tip.style.top = r.top + "px"; tip.classList.add("on"); } });
    document.addEventListener("focusout", () => tip.classList.remove("on"));
  }
  function leerHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (VISTAS.some(v => v.id === h.get("vista"))) st.vista = h.get("vista");
    if (D.facultades.some(f => f.clave === h.get("fac"))) st.fac = h.get("fac");
    if (D.modalidades.includes(h.get("mod"))) st.mod = h.get("mod");
    if (D.carreras.some(c => c.id === h.get("car"))) st.car = h.get("car");
  }
  function render() {
    if (!ambito()) st.mod = "";
    llenarCarreras();
    const q = new URLSearchParams({ vista: st.vista });
    if (st.fac) q.set("fac", st.fac); if (st.mod) q.set("mod", st.mod); if (st.car) q.set("car", st.car);
    if (location.hash.slice(1) !== q.toString()) history.replaceState(null, "", "#" + q.toString());
    $("#fFac").value = st.fac; $("#fMod").value = st.mod;
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.v === st.vista));
    $("#tip").classList.remove("on");
    $("#vista").innerHTML = { general: vGeneral, carreras: vCarreras, materias: vMaterias, puntajes: vPuntajes, perfil: vPerfil, apl: vApl, met: vMet }[st.vista]();
  }

  // ------------------------------------------------------------ piezas
  function kpis(x) {
    return `<div class="kpis k5">
      ${kpi("Inscritos", n0(x.ins), `${n0(x.nr)} no registrados | ${n0(x.nh)} no habilitados`, "users", "Postulantes únicos inscritos en el SGA, según su primera opción de carrera.")}
      ${kpi("Habilitados", n0(x.hab), `${pct(pr(x.hab, x.ins))} de los inscritos`, "users", "Postulantes con estado Habilitado en el SGA (incluye a los condicionados): pueden rendir el examen.")}
      ${kpi("Rindieron el examen", n0(x.rin), `${pct(pr(x.rin, x.hab))} de los habilitados`, "chart", "Habilitados con un intento finalizado del examen en Moodle.")}
      ${kpi(`Alcanzaron ${MIN} o más`, x.supr ? "—" : n0(x.sob), x.supr ? SUPR : `${pct(pr(x.sob, x.rin))} de quienes rindieron`, "target", `Art. 20 del Reglamento de Admisión y Nivelación: mínimo ${MIN} de 1.000 puntos para continuar en el proceso.`)}
      ${kpi("Puntaje promedio", x.supr ? "—" : f1(x.prom) + '<small> /1000</small>', x.supr ? SUPR : `mediana ${f1(x.med)}`, "chart", "Puntaje del examen (sobre 1.000), promedio de quienes rindieron.")}
    </div>`;
  }
  function embudo(x) {
    const filas = [["Inscritos", "postulantes únicos", x.ins, "var(--az-1)"], ["Habilitados", "pueden rendir el examen", x.hab, "var(--az-2)"],
      ["Rindieron el examen", "intento finalizado", x.rin, "var(--az-4)"]];
    if (!x.supr) filas.push([`Alcanzaron ${MIN} o más`, "continúan en el proceso (art. 20)", x.sob, "var(--az-5)"]);
    return '<div class="embudo">' + filas.map((f, i) => `<div class="eslab"><span class="el">${f[0]}<small>${f[1]}</small></span>
      <span class="eb"><i style="width:${pr(f[2], x.ins)}%;background:${f[3]}"></i></span>
      <span class="ev">${n0(f[2])}<small>${i ? pct(pr(f[2], filas[i - 1][2])) + " del paso anterior" : "100%"}</small></span></div>`).join("") + "</div>";
  }
  function barraMin(lista, campo, etq) {
    return '<div class="hb">' + lista.map(o => {
      const x = o.x, p = x.supr ? null : pr(x.sob, x.rin);
      const tt = x.supr ? "" : `<div class="tt">${esc(o.nom)}</div><div class="r"><b>${pct(p)}</b>&nbsp;<span>con ${MIN} o más (${n0(x.sob)} de ${n0(x.rin)})</span></div><div class="r"><span>Promedio ${f1(x.prom)}; rindió el ${pct(pr(x.rin, x.hab))} de los habilitados</span></div>`;
      return `<div class="hrow" ${campo}="${esc(o.key)}" ${tt ? `data-tip="${esc(tt)}"` : ""}><span class="hl">${esc(o.nom)} <small>${n0(x.rin)} rindieron</small></span>
        <span class="hv">${x.supr ? SUPR : pct(p)}</span><span class="ht"><span class="hf" style="width:${p || 0}%;background:${p != null && p < 50 ? "var(--bajo)" : "var(--alto)"}"></span><span class="hg" style="left:50%"></span></span></div>`;
    }).join("") + "</div>";
  }
  function histograma(x) {
    if (x.supr) return `<div class="empty"><b>Sin datos publicables</b>Menos de ${U} postulantes rindieron en esta selección.</div>`;
    const mx = Math.max(...x.bandas), corte = D.bandas.findIndex(b => +b.split("-")[0] >= MIN);
    const cols = D.bandas.map((b, i) => `<div class="hcol" data-tip="${esc(`<div class="tt">${b} puntos</div><div class="r"><b>${n0(x.bandas[i])}</b>&nbsp;<span>postulantes (${pct(pr(x.bandas[i], x.rin))})</span></div>`)}"><b>${pct(pr(x.bandas[i], x.rin))}</b><i style="height:${mx ? 100 * x.bandas[i] / mx * .82 : 0}%;background:${i < corte ? "var(--bajo)" : "var(--alto)"}"></i></div>`).join("");
    return `<div class="legend"><span><i class="box" style="background:var(--bajo)"></i>Menos de ${MIN}</span><span><i class="box" style="background:var(--alto)"></i>${MIN} o más</span></div>
      <div class="histo">${cols}<span class="corte" style="left:${100 * corte / D.bandas.length}%"><span>mínimo ${MIN}</span></span></div>
      <div class="histo-x">${D.bandas.map(b => `<span>${b}</span>`).join("")}</div>`;
  }
  function materias(x) {
    if (x.supr) return `<div class="empty"><b>Sin datos publicables</b>Menos de ${U} postulantes rindieron en esta selección.</div>`;
    return '<div class="hb">' + D.materias.map(m => {
      const v = x.mat[m.clave];
      return `<div class="hrow" data-tip="${esc(`<div class="tt">${m.nombre}</div><div class="r"><b>${pct(v)}</b>&nbsp;<span>de logro (${f1(v * m.maximo / 100)} de ${m.maximo} puntos)</span></div><div class="nota">${m.preguntas} preguntas de 20 puntos</div>`)}">
        <span class="hl">${m.nombre} <small>${m.preguntas} preguntas | ${m.maximo} pts</small></span><span class="hv">${pct(v)}</span>
        <span class="ht"><span class="hf" style="width:${v}%;background:${v < 50 ? "var(--bajo)" : "var(--alto)"}"></span><span class="hg" style="left:50%"></span></span></div>`;
    }).join("") + "</div>";
  }
  // ---- resumen "a primera vista": aprobados, mejor/menor desempeño y materia donde más se cayeron
  const MINCAR = 30;  // carreras con al menos 30 que rindieron entran al ranking
  function ranking() {
    return carrerasFiltradas().filter(c => !c.supr && c.rin >= MINCAR).map(c => ({ c, p: pr(c.sob, c.rin) })).sort((a, b) => b.p - a.p);
  }
  function resumen(x) {
    if (x.supr) return "";
    const no = x.rin - x.sob, pa = pr(x.sob, x.rin);
    const aprob = `<div class="rs-box"><div class="rs-lbl">Resultado del examen ${info(`El examen vale 1.000 puntos. Aprobaron = obtuvieron ${MIN} puntos o más, el mínimo para continuar en el proceso (art. 20 del Reglamento de Admisión y Nivelación). No aprobaron = menos de ${MIN}. Los porcentajes se calculan sobre quienes rindieron el examen: aprobaron ÷ rindieron × 100.`)}</div>
      <div class="rs-dos"><div><span class="rs-num az">${n0(x.sob)}</span><span class="rs-sub"><b>Aprobaron</b> (${MIN} o más)<br>${pct(pa)} de quienes rindieron</span></div>
      <div><span class="rs-num na">${n0(no)}</span><span class="rs-sub"><b>No aprobaron</b> (menos de ${MIN})<br>${pct(100 - pa)} de quienes rindieron</span></div></div>
      <div class="dual rs-bar"><i style="width:${pa}%;background:var(--alto)"></i><i style="width:${100 - pa}%;background:var(--bajo)"></i></div>
      <div class="rs-pie">${n0(x.rin)} rindieron | puntaje promedio ${f1(x.prom)} de 1.000</div></div>`;
    let des;
    const ms = D.materias.map(m => ({ m, v: x.mat[m.clave], b: (x.baj || {})[m.clave] })).sort((a, b) => b.v - a.v);
    if (!st.car) {
      const rk = ranking();
      des = rk.length < 2 ? `<div class="rs-box"><div class="rs-lbl">Desempeño por carrera</div><p class="rs-sub">No hay carreras con ${MINCAR} o más postulantes que rindieron en esta selección.</p></div>` :
        `<div class="rs-box"><div class="rs-lbl">Desempeño por carrera <small>(% que aprobó)</small> ${info(`Carrera con el mayor y con el menor % de estudiantes que obtuvieron ${MIN} o más, sobre quienes rindieron. Solo se comparan carreras con ${MINCAR} o más postulantes que rindieron, para que un grupo muy pequeño no aparezca como extremo.`)}</div>
        <div class="rs-item az" data-car="${esc(rk[0].c.id)}"><span class="rs-tag az">Mejor desempeño</span><b>${esc(carNom(rk[0].c))}</b><span class="rs-pct">${pct(rk[0].p)}</span><small>${rk[0].c.fac} | ${n0(rk[0].c.sob)} de ${n0(rk[0].c.rin)} aprobaron</small></div>
        <div class="rs-item na" data-car="${esc(rk[rk.length - 1].c.id)}"><span class="rs-tag na">Menor desempeño</span><b>${esc(carNom(rk[rk.length - 1].c))}</b><span class="rs-pct">${pct(rk[rk.length - 1].p)}</span><small>${rk[rk.length - 1].c.fac} | ${n0(rk[rk.length - 1].c.sob)} de ${n0(rk[rk.length - 1].c.rin)} aprobaron</small></div></div>`;
    } else {
      des = `<div class="rs-box"><div class="rs-lbl">Desempeño por materia <small>(% de logro)</small> ${info("% de logro = puntaje promedio obtenido en la materia ÷ puntaje máximo de la materia × 100. Ejemplo: 80 de 260 puntos = 30,8%.")}</div>
        <div class="rs-item az"><span class="rs-tag az">Mejor desempeño</span><b>${ms[0].m.nombre}</b><span class="rs-pct">${pct(ms[0].v)}</span><small>puntaje promedio ${f1(ms[0].v * ms[0].m.maximo / 100)} de ${ms[0].m.maximo}</small></div>
        <div class="rs-item na"><span class="rs-tag na">Menor desempeño</span><b>${ms[3].m.nombre}</b><span class="rs-pct">${pct(ms[3].v)}</span><small>puntaje promedio ${f1(ms[3].v * ms[3].m.maximo / 100)} de ${ms[3].m.maximo}</small></div></div>`;
    }
    const caida = D.materias.map(m => ({ m, b: (x.baj || {})[m.clave] })).sort((a, b) => b.b - a.b);
    const mat = `<div class="rs-box"><div class="rs-lbl">Materia donde más se cayeron ${info("Porcentaje de quienes rindieron que obtuvo menos de la mitad del puntaje de cada materia. Ejemplo: Matemáticas y Lógica vale 260 puntos; se cuenta a quienes sacaron menos de 130.")}</div>
      <div class="rs-mat"><span class="rs-num na">${pct(caida[0].b)}</span><span class="rs-sub">obtuvo menos de la mitad del puntaje en <b>${caida[0].m.nombre}</b></span></div>
      <div class="rs-lista">${caida.map(o => `<div class="rs-fila"><span>${o.m.nombre}</span><span class="rs-mini"><i style="width:${o.b}%;background:${o.b >= 50 ? "var(--bajo)" : "var(--alto)"}"></i></span><b>${pct(o.b)}</b></div>`).join("")}</div>
      <div class="rs-pie">% de quienes rindieron con menos de la mitad del puntaje de la materia</div></div>`;
    return `<section class="panel rs"><div class="ph"><h3>Resultados a primera vista</h3><span class="tag">${D.periodo}</span></div><div class="rs-grid">${aprob}${des}${mat}</div></section>`;
  }
  function top5(rk, mejores) {
    const l = mejores ? rk.slice(0, 5) : rk.slice(-5).reverse();
    return '<div class="hb">' + l.map((o, i) => `<div class="hrow" data-car="${esc(o.c.id)}"><span class="hl">${i + 1}. ${esc(carNom(o.c))} <small>${o.c.fac} | ${n0(o.c.rin)} rindieron</small></span>
      <span class="hv">${pct(o.p)}</span><span class="ht"><span class="hf" style="width:${o.p}%;background:${o.p < 50 ? "var(--bajo)" : "var(--alto)"}"></span><span class="hg" style="left:50%"></span></span></div>`).join("") + "</div>";
  }

  const colorLogro = v => v == null ? "" : v < 40 ? "background:#ea7d06;color:#fff" : v < 50 ? "background:#fbc690" : v < 60 ? "background:#e2eef5" : v < 70 ? "background:#4597bf;color:#fff" : "background:#1c3247;color:#fff";

  // ------------------------------------------------------------ vistas
  function vGeneral() {
    const x = actual();
    let h = vhead("general", "Vista general del examen de admisión", `${etiqueta()} | periodo ${D.periodo}`);
    h += resumen(x);
    h += `<div class="aviso-info"><b>Cómo leer</b><span>Cada postulante se cuenta una vez, en la carrera de su primera opción. El examen vale 1.000 puntos y el mínimo para continuar en el proceso es ${MIN} (art. 20 del Reglamento de Admisión y Nivelación). Pulse una facultad, una modalidad o una carrera para filtrar todo el tablero.</span></div>`;
    h += kpis(x);
    h += `<div class="grid2">${panel("Del registro al examen", embudo(x), "Cada barra se mide sobre los inscritos; a la derecha, el porcentaje frente al paso anterior.", D.periodo)}
      ${panel("Distribución del puntaje", histograma(x), "Porcentaje de quienes rindieron en cada rango de 100 puntos. La línea marca el mínimo de 500.", D.periodo)}</div>`;
    const facs = D.facultades.map(f => ({ key: f.clave, nom: `${f.clave} - ${f.nombre}`, x: ambito(f.clave, st.mod) })).filter(o => o.x);
    const mods = D.modalidades.map(m => ({ key: m, nom: m, x: ambito(st.fac, m) })).filter(o => o.x);
    h += `<div class="grid2">${panel(`% que alcanzó ${MIN} o más, por facultad`, barraMin(facs, "data-fac"), `Sobre quienes rindieron. La línea marca el 50%. ${st.mod ? "Modalidad " + st.mod.toLowerCase() + "." : ""}`, D.periodo)}
      ${panel(`% que alcanzó ${MIN} o más, por modalidad`, barraMin(mods, "data-mod"), `Sobre quienes rindieron. ${st.fac ? st.fac + "." : "Todas las facultades."}`, D.periodo)}</div>`;
    const rk = st.car ? [] : ranking();
    if (rk.length >= 10) h += `<div class="grid2">${panel("Carreras con mejor desempeño", top5(rk, true), `% que aprobó (${MIN} o más). Carreras con ${MINCAR} o más postulantes que rindieron.`, D.periodo)}
      ${panel("Carreras con menor desempeño", top5(rk, false), `% que aprobó (${MIN} o más). Carreras con ${MINCAR} o más postulantes que rindieron.`, D.periodo)}</div>`;
    h += panel("Logro por materia del examen", materias(x), "% de logro = puntaje promedio de la materia ÷ puntaje máximo de la materia. La línea marca el 50%.", D.periodo, "Qué parte del puntaje posible de cada materia obtuvieron en promedio quienes rindieron. Ejemplo: 80 de 260 puntos = 30,8%. No es el % de estudiantes que aprobó.");
    h += lectura(lecturaGeneral(x));
    return h;
  }
  function lecturaGeneral(x) {
    if (x.supr) return [`La selección tiene menos de ${U} postulantes que rindieron: no se publican sus resultados.`];
    const li = [`Rindió el examen el <b>${pct(pr(x.rin, x.hab))}</b> de los habilitados (${n0(x.rin)} de ${n0(x.hab)}); los demás no registran intento y no pueden continuar en el proceso.`,
      `Alcanzó el mínimo de ${MIN} puntos el <b>${pct(pr(x.sob, x.rin))}</b> de quienes rindieron. El puntaje promedio fue ${f1(x.prom)} y la mediana ${f1(x.med)}.`];
    const ms = D.materias.map(m => [m, x.mat[m.clave]]).sort((a, b) => a[1] - b[1]);
    li.push(`La materia con menor logro es <b>${ms[0][0].nombre}</b> (${pct(ms[0][1])}); la de mayor logro, ${ms[3][0].nombre} (${pct(ms[3][1])}).`);
    if (!st.car) {
      const cs = carrerasFiltradas().filter(c => !c.supr && c.rin >= 30).map(c => [c, pr(c.sob, c.rin)]).sort((a, b) => a[1] - b[1]);
      if (cs.length > 2) li.push(`Entre las carreras con 30 o más postulantes que rindieron, el % que alcanzó ${MIN} va de <b>${pct(cs[0][1])}</b> (${esc(carNom(cs[0][0]))}) a <b>${pct(cs[cs.length - 1][1])}</b> (${esc(carNom(cs[cs.length - 1][0]))}).`);
    }
    return li;
  }

  function vCarreras() {
    const cs = carrerasFiltradas().slice().sort((a, b) => (a.supr ? 1 : 0) - (b.supr ? 1 : 0) || pr(a.sob, a.rin) - pr(b.sob, b.rin));
    let h = vhead("carrera", "Resultados por carrera", `${st.fac ? esc(facNom(st.fac)) : "Todas las facultades"}${st.mod ? " | modalidad " + st.mod.toLowerCase() : ""} | ordenadas de menor a mayor % con ${MIN} o más`);
    const c = carSel();
    if (c) h += kpis(c) + `<div class="grid2">${panel("Del registro al examen", embudo(c), "", carNom(c))}${panel("Logro por materia", materias(c), "", carNom(c))}</div>`;
    const filas = cs.map(k => {
      const p = k.supr ? null : pr(k.sob, k.rin);
      return `<tr data-car="${esc(k.id)}" class="${k.id === st.car ? "sel" : ""}"><td class="ind">${esc(k.car)}</td><td>${k.fac}</td><td>${k.mod}</td>
        <td class="n">${n0(k.ins)}</td><td class="n">${n0(k.hab)}</td><td class="n">${n0(k.rin)}</td><td class="n">${pct(pr(k.rin, k.hab))}</td>
        <td class="n">${k.supr ? SUPR : n0(k.sob)}</td><td class="n"${k.supr ? "" : ` data-tip="${esc(`<div class="tt">${esc(carNom(k))}</div><div class="r"><b>${pct(p)}</b>&nbsp;<span>aprobó: ${n0(k.sob)} de ${n0(k.rin)} que rindieron sacaron ${MIN} o más</span></div>`)}"`}><b>${k.supr ? "—" : pct(p)}</b></td><td style="min-width:110px">${k.supr ? "" : `<div class="dual"><i style="width:${100 - p}%;background:var(--bajo)"></i><i style="width:${p}%;background:var(--alto)"></i></div>`}</td>
        <td class="n">${k.supr ? "—" : f1(k.prom)}</td></tr>`;
    }).join("");
    h += panel(`Carreras (${cs.length})`, `<div class="tbl-wrap"><table class="res"><thead><tr><th>Carrera</th><th>Facultad</th><th>Modalidad</th>
      <th class="n">Inscritos ${info("Postulantes que se inscribieron en el SGA con esta carrera como primera opción.")}</th>
      <th class="n">Habilitados ${info("Inscritos con estado Habilitado: son los que pueden rendir el examen.")}</th>
      <th class="n">Rindieron ${info("Habilitados que rindieron el examen (tienen un intento finalizado en el aula virtual).")}</th>
      <th class="n">% rindió ${info("Rindieron ÷ habilitados × 100. Ejemplo: 80 de 100 habilitados rindieron = 80%.")}</th>
      <th class="n">Aprobaron ${info(`Número de estudiantes que obtuvieron ${MIN} puntos o más en el examen (sobre 1.000). Es el mínimo para continuar en el proceso (art. 20 del Reglamento de Admisión y Nivelación).`)}</th>
      <th class="n">% aprobó ${info(`Aprobaron ÷ rindieron × 100. Ejemplo: si 100 estudiantes rindieron y 60 sacaron ${MIN} o más, el % aprobó es 60%. Quien no rindió no se cuenta.`)}</th>
      <th>No aprobó / aprobó ${info(`Barra de quienes rindieron: en naranja los que sacaron menos de ${MIN}; en azul los que sacaron ${MIN} o más.`)}</th>
      <th class="n">Promedio ${info("Puntaje promedio del examen de quienes rindieron, sobre 1.000 puntos.")}</th></tr></thead><tbody>${filas}</tbody></table></div>`,
      `Primera opción de postulación. Aprobaron = ${MIN} puntos o más en el examen. Pase el cursor por la «i» de cada columna para ver cómo se calcula. Pulse una fila para ver la carrera.`, D.periodo);
    return h;
  }

  function vMaterias() {
    const x = actual(), cs = carrerasFiltradas().slice().sort((a, b) => a.car.localeCompare(b.car));
    let h = vhead("mat", "Materias del examen", `${etiqueta()} | 50 preguntas de 20 puntos: Matemáticas y Lógica 13, Lenguaje y Comunicación 13, Ciencias Naturales 12, Ciencias Sociales e Historia 12`);
    h += panel("Logro por materia", materias(x), "% de logro = puntaje promedio ÷ puntaje máximo de la materia. Ejemplo: 80 de 260 puntos = 30,8%.", D.periodo, "Qué parte del puntaje posible de cada materia obtuvieron en promedio quienes rindieron. No es el % de estudiantes que aprobó.");
    const filas = cs.map(c => `<tr data-car="${esc(c.id)}"><th class="rc">${esc(c.car)} <small style="color:var(--ink3)">${c.mod.toLowerCase()} | ${c.fac}</small></th>` +
      D.materias.map(m => c.supr ? `<td class="na">n &lt; ${U}</td>` : `<td style="${colorLogro(c.mat[m.clave])}" data-tip="${esc(`<div class="tt">${esc(carNom(c))}</div><div class="r"><b>${pct(c.mat[m.clave])}</b>&nbsp;<span>de logro en ${m.nombre}</span></div><div class="nota">En promedio sacaron ${f1(c.mat[m.clave] * m.maximo / 100)} de los ${m.maximo} puntos posibles de la materia (${m.preguntas} preguntas de 20 puntos).</div>`)}">${f1(c.mat[m.clave])}%</td>`).join("") +
      (c.supr ? '<td class="na">—</td>' : `<td style="${colorLogro(c.prom / 10)}" data-tip="${esc(`<div class="tt">${esc(carNom(c))}</div><div class="r"><b>${pct(c.prom / 10)}</b>&nbsp;<span>de logro en el examen completo</span></div><div class="nota">Puntaje promedio ${f1(c.prom)} de 1.000 puntos.</div>`)}">${f1(c.prom / 10)}%</td>`) + "</tr>").join("");
    const ley = `<div class="legend"><span><i class="box" style="background:#ea7d06"></i>menos de 40%</span><span><i class="box" style="background:#fbc690"></i>40 a 49%</span><span><i class="box" style="background:#e2eef5;border:1px solid var(--edge2)"></i>50 a 59%</span><span><i class="box" style="background:#4597bf"></i>60 a 69%</span><span><i class="box" style="background:#1c3247"></i>70% o más</span></div>`;
    h += panel("% de logro por carrera y materia", `<div class="aviso-info"><b>Qué es el % de logro</b><span>Es qué parte del puntaje posible de la materia obtuvieron, en promedio, los estudiantes de la carrera. Ejemplo: Matemáticas y Lógica vale 260 puntos; si en una carrera el promedio fue 80 puntos, el logro es 80 ÷ 260 = 30,8%. No es el % de estudiantes que aprobó. Pase el cursor por cada celda para ver los puntos.</span></div>` + ley + `<div class="tbl-wrap"><table class="calor"><thead><tr><th class="rc">Carrera</th>${D.materias.map(m => `<th>${m.nombre} ${info(`Máximo ${m.maximo} puntos (${m.preguntas} preguntas de 20 puntos). % de logro = puntaje promedio de la carrera en la materia ÷ ${m.maximo} × 100.`)}</th>`).join("")}<th>Examen ${info("Puntaje promedio del examen completo ÷ 1.000 × 100.")}</th></tr></thead><tbody>${filas}</tbody></table></div>`,
      "Pulse una carrera para filtrar el tablero.", D.periodo, "% de logro = puntaje promedio obtenido ÷ puntaje máximo de la materia × 100.");
    return h;
  }

  function vPuntajes() {
    const x = actual();
    let h = vhead("dist", "Distribución de puntajes", `${etiqueta()} | mínimo ${MIN} puntos para continuar (art. 20)`);
    h += panel("Postulantes por rango de puntaje", histograma(x), "Porcentaje de quienes rindieron en cada rango de 100 puntos.", D.periodo);
    if (!x.supr) {
      const t = `<table class="res"><tbody><tr><td>Puntaje promedio</td><td class="n">${f1(x.prom)}</td></tr><tr><td>Mediana</td><td class="n">${f1(x.med)}</td></tr>
        <tr><td>Desviación estándar</td><td class="n">${f1(x.de)}</td></tr><tr><td>Nota de grado promedio (sobre 10)</td><td class="n">${f2(x.grado)}</td></tr>
        <tr><td>Puntaje de postulación promedio (sobre 1.000)</td><td class="n">${f1(x.final)}</td></tr></tbody></table>`;
      const a = (carSel() ? ambito(carSel().fac, carSel().mod) : ambito()).apl;
      const g = a ? `<table class="res"><thead><tr><th>Nota de grado</th><th class="n">Rindieron</th><th class="n">Promedio examen</th><th class="n">% ≥ ${MIN}</th></tr></thead><tbody>` +
        a.grado.map(r => `<tr><td>${r.g}</td><td class="n">${n0(r.rin)}</td><td class="n">${r.supr ? SUPR : f1(r.prom)}</td><td class="n">${r.supr ? "—" : pct(pr(r.sob, r.rin))}</td></tr>`).join("") +
        `</tbody></table><p class="nota-pie">Correlación entre la nota de grado y el puntaje del examen (Pearson; examen general, con nota de grado registrada): ${f2(a.corr)}${carSel() ? " (ámbito de la facultad y modalidad de la carrera)" : ""}. «Sin nota registrada»: nota de grado en cero o vacía en el SGA.</p>` : "";
      h += `<div class="grid2">${panel("Estadísticos", t, "Puntaje del examen sobre 1.000. Puntaje de postulación: 50% nota de grado + 50% examen + puntaje adicional por acciones afirmativas.", D.periodo)}
        ${panel("Resultado del examen según la nota de grado", g, "La nota de grado del bachillerato es el otro componente del puntaje de postulación.", D.periodo)}</div>`;
    }
    return h;
  }

  const DIMS = [["genero", "Género"], ["etnia", "Etnia"], ["discapacidad_si", "Discapacidad"], ["discapacidad", "Tipo de discapacidad"], ["condicionsocioecon", "Condición socioeconómica"], ["vulnerable", "Vulnerabilidad"], ["cuadrohonor", "Cuadro de honor"], ["provincia", "Provincia"]];
  function vPerfil() {
    const a = carSel() ? ambito(carSel().fac, carSel().mod) : ambito();
    let h = vhead("users", "Perfil del postulante", `${carSel() ? `${esc(carSel().fac)} | modalidad ${carSel().mod.toLowerCase()} (el perfil no se desagrega por carrera)` : etiqueta()} | datos del SGA`);
    h += `<div class="segbtns perfil">${DIMS.map(([k, t]) => `<button type="button" class="segbtn ${st.dim === k ? "on" : ""}" data-dim="${k}">${t}</button>`).join("")}</div>`;
    const P = a.perfil[st.dim];
    const filas = P.grupos.map(g => `<tr><td class="ind">${esc(g.g)}</td><td class="n">${n0(g.ins)}</td><td class="n">${n0(g.hab)}</td><td class="n">${n0(g.rin)}</td><td class="n">${pct(pr(g.rin, g.hab))}</td>
      <td class="n">${g.supr ? SUPR : n0(g.sob)}</td><td class="n"><b>${g.supr ? "—" : pct(pr(g.sob, g.rin))}</b></td><td class="n">${g.supr ? "—" : f1(g.prom)}</td></tr>`).join("");
    const barras = P.grupos.filter(g => !g.supr).map(g => ({ key: g.g, nom: g.g, x: g }));
    h += `<div class="grid2 wl">${panel(P.nombre, `<div class="tbl-wrap"><table class="res"><thead><tr><th>${P.nombre}</th><th class="n">Inscritos</th><th class="n">Habilitados</th><th class="n">Rindieron</th><th class="n">% rindió</th><th class="n">≥ ${MIN}</th><th class="n">% ≥ ${MIN}</th><th class="n">Promedio</th></tr></thead><tbody>${filas}</tbody></table></div>`,
      `Grupos con menos de ${U} inscritos se agrupan en «Otros»; con menos de ${U} que rindieron, no se publican sus resultados.`, D.periodo)}
      ${panel(`% con ${MIN} o más`, barraMin(barras, "data-g"), "Sobre quienes rindieron.", D.periodo)}</div>`;
    h += `<p class="nota-pie">Condición socioeconómica y vulnerabilidad son marcas del SGA usadas para el puntaje adicional por acciones afirmativas. Género «Otras identidades»: agrupa los registros del SGA trans femenina, trans masculino y «No sabe / No responde». Provincia «Sin dato»: el SGA no registra la provincia del postulante. Los postulantes con discapacidad rindieron formas adaptadas del examen en aulas específicas (ajustes razonables del art. 18 del Reglamento): sus resultados no son comparables con los del examen general.</p>`;
    return h;
  }

  function vApl() {
    const a = carSel() ? ambito(carSel().fac, carSel().mod).apl : ambito().apl;
    let h = vhead("apl", "Aplicación del examen", `${carSel() ? esc(carSel().fac) + " | modalidad " + carSel().mod.toLowerCase() : etiqueta()} | EXAMEN ADMISIÓN 2S.2026 en el aula virtual de admisión (Moodle)`);
    if (!a) return h + `<div class="empty"><b>Sin datos publicables</b>Menos de ${U} postulantes rindieron en esta selección.</div>`;
    h += `<div class="kpis k3">${kpi("Aulas virtuales", D.config.aulas, `${D.config.limite_min[0]} minutos | un intento | duración promedio ${f1(D.config.duracion_prom)} min`, "apl", "Todas las aulas tuvieron la misma configuración: tiempo máximo, un solo intento, una pregunta por página y navegación secuencial.")}
      ${kpi("Preguntas sin responder", n0(a.sin_resp), `${pct(pr(a.sin_resp, a.preguntas))} de ${n0(a.preguntas)} preguntas`, "alert", "Preguntas del intento que el postulante dejó sin respuesta (se califican con 0).")}
      ${kpi("Postulantes con alguna sin responder", n0(a.con_sin_resp), `${pct(pr(a.con_sin_resp, a.preguntas / 50))} de quienes rindieron`, "users")}</div>`;
    const C = D.config;
    const filasA = D.aulas.map(x => `<tr><td class="ind">${esc(x.tipo)}</td><td class="n">${x.aulas}</td><td class="n">${n0(x.rindieron)}</td>
      <td class="n">${x.supr ? (x.rindieron < D.umbral ? SUPR : SUPRC) : n0(x.sobre_min)}</td><td class="n"><b>${x.supr ? "—" : pct(x.pct_sobre_min)}</b></td><td class="n">${x.supr ? "—" : f1(x.promedio)}</td><td class="n">${f1(x.duracion_prom)}</td></tr>`).join("");
    h += panel("Resultados por tipo de aula virtual", `<div class="tbl-wrap"><table class="res"><thead><tr><th>Tipo de aula</th><th class="n">Aulas</th><th class="n">Rindieron</th><th class="n">≥ ${MIN}</th><th class="n">% ≥ ${MIN}</th><th class="n">Promedio</th><th class="n">Duración promedio (min)</th></tr></thead><tbody>${filasA}</tbody></table></div>
      <p class="nota-pie">Las ${C.aulas} aulas tuvieron la misma configuración: ${C.limite_min[0]} minutos, un solo intento, una pregunta por página y navegación secuencial; duración promedio ${f1(C.duracion_prom)} minutos. Los residentes en el exterior y en Galápagos rindieron el mismo examen general, en un horario acorde con su zona horaria. Los postulantes con discapacidad y las personas privadas de la libertad rindieron formas distintas del examen (art. 18): sus resultados no son comparables con los del examen general.</p>`,
      "Toda la universidad (no cambia con los filtros).", D.periodo);
    h += `<div class="aviso-info"><b>Sin examen</b><span>El SGA registra el puntaje de postulación de todos los habilitados: en quienes no rindieron, corresponde a la nota de grado y al puntaje adicional, con el examen en cero. Así, ${n0(a.sin_examen_final500)} habilitados sin examen registran ${MIN} o más, aunque no alcanzan el mínimo de ${MIN} puntos en el examen (art. 20).</span></div>`;
    return h;
  }

  function vMet() {
    return vhead("met", "Metodología", "Fuentes, criterios y definiciones") + panel("Fuentes y criterios", `<div class="lectura" style="background:none;border:0;padding:0"><ul>
      <li><b>Fuentes:</b> Sistema de Gestión Académica (SGA): postulantes, opciones de carrera, estado, perfil, nota de grado, puntaje del examen y puntaje de postulación. Moodle del aula de admisión (EXAMEN ADMISIÓN 2S.2026): puntaje por materia, preguntas sin responder y configuración del examen. Corte: ${D.corte}.</li>
      <li><b>Unidad de análisis:</b> postulante único. Carrera, facultad y modalidad son las de la primera opción de postulación.</li>
      <li><b>Estados:</b> Habilitado (incluye a los condicionados) puede rendir el examen; No registrado y No habilitado no lo rinden.</li>
      <li><b>Rindieron:</b> habilitados con un intento finalizado del examen. Los porcentajes de puntaje se calculan sobre quienes rindieron.</li>
      <li><b>Examen:</b> 50 preguntas de 20 puntos (1.000 en total): Matemáticas y Lógica 13 (260), Lenguaje y Comunicación 13 (260), Ciencias Naturales 12 (240) y Ciencias Sociales e Historia 12 (240).</li>
      <li><b>Aulas:</b> ${D.config.aulas} aulas virtuales con la misma configuración (${D.config.limite_min[0]} minutos, un intento, navegación secuencial): 36 del examen general, una para residentes en el exterior y una para residentes en Galápagos (mismo examen, en un horario acorde con su zona horaria), y aulas con formas distintas del examen para postulantes con discapacidad (intelectual, visual y auditiva) y personas privadas de la libertad.</li>
      <li><b>Mínimo:</b> ${MIN} de 1.000 puntos para continuar en el proceso de admisión (art. 20 del Reglamento de Admisión y Nivelación de la UNEMI).</li>
      <li><b>Puntaje de postulación:</b> 50% nota de grado (sobre 1.000) + 50% examen + puntaje adicional por acciones afirmativas (arts. 23 y 27).</li>
      <li><b>% de logro por materia:</b> puntaje promedio de la materia ÷ su puntaje máximo.</li>
      <li><b>Confidencialidad:</b> el tablero solo contiene agregados (sin nombres, cédulas ni registros individuales). Los resultados de grupos con menos de ${D.umbral} postulantes que rindieron no se publican (con supresión complementaria) y las categorías de perfil con menos de ${D.umbral} inscritos se agrupan en «Otros».</li>
    </ul></div>`);
  }

  leerHash();
  initFiltros();
  render();
})();
