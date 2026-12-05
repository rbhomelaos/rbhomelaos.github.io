/* RB HOME LAOS – giao diện trang dự toán */
(function () {
  "use strict";
  const CFG = window.RB_ESTIMATE_CONFIG, T = window.EST_I18N, E = window.RBEstimate;
  const LANGS = ["lo", "en", "vi", "zh"];
  const $ = (id) => document.getElementById(id);
  const WA = "8562095813368";
  let lang = "lo", floors = 2, last = null;

  const fmt = (n, d = 0) => Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (n) => fmt(n) + " USD";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const t = (k) => T[lang][k];

  function pickLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try { const s = localStorage.getItem("rb_lang"); if (LANGS.includes(s)) return s; } catch (e) {}
    const n = (navigator.language || "").slice(0, 2).toLowerCase();
    return LANGS.includes(n) ? n : "lo";
  }

  function applyLang(l) {
    lang = l; document.documentElement.lang = l; document.title = t("title");
    document.querySelectorAll("[data-t]").forEach((el) => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
    ["br", "wc"].forEach((id) => ($(id).placeholder = t("auto")));
    document.querySelectorAll("[data-th]").forEach((el) => { el.innerHTML = t(el.dataset.th); });
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("active", b.dataset.lang === l));
    const fill = (id, map) => { const cur = $(id).value; $(id).innerHTML = Object.keys(map).map((k) => `<option value="${k}">${esc(map[k])}</option>`).join(""); if (cur) $(id).value = cur; };
    fill("fd", t("fd")); fill("rf", t("rf"));
    try { localStorage.setItem("rb_lang", l); } catch (e) {}
    $("err").style.display = "none";
    if (last) render(last);
  }

  function readInput() {
    const v = (id) => { const x = $(id).value.trim(); return x === "" ? undefined : Number(x); };
    return {
      width: v("w"), length: v("l"), floors,
      foundation: $("fd").value, roof: $("rf").value, tum: $("tum").checked,
      houseWidth: v("hw"), houseLength: v("hl"), interior: $("xint").checked, equipment: $("xeq").checked, bedrooms: v("br"), wc: v("wc"),
      extras: {
        fence: $("xfence").checked, gate: $("xgate").checked, yard: $("xyard").checked,
        garden: $("xgarden").checked, drainage: $("xdrain").checked,
        carportArea: v("xcarport") || 0, fillHeight: v("xfill") || 0
      }
    };
  }

  const range = (o) => `${fmt(o.low)} – ${fmt(o.high)}`;
  const m2 = (n) => fmt(n, n % 1 ? 2 : 0);

  function render(r) {
    const months = `${r.duration[0]}–${r.duration[1]} ${t("months")}`;
    const letters = "ABCD"; let sec = 0;
    const title = (k, note) => `<h4 class="sec">${letters[sec++]}. ${esc(t(k))}</h4>${note ? `<p class="sec-note">${esc(t(note))}</p>` : ""}`;
    const partName = (p) => p.id === "foundation" ? t("fd")[p.type] : p.id === "roof" ? t("rf")[p.type] : p.id === "tum" ? t("cvTum") : `${t("cvFloor")} ${p.n}`;
    const houseTable = `${title("houseT", "nBuild")}<div class="tbl-wrap"><table class="slim">
        <thead><tr><th>${esc(t("cvPart"))}</th><th class="n">${esc(t("at"))} ${r.rates.low} USD</th><th class="n">${esc(t("at"))} ${r.rates.high} USD</th></tr></thead>
        <tbody>${r.parts.map((p) => `<tr><td>${esc(partName(p))}</td><td class="n">${fmt(p.low)}</td><td class="n">${fmt(p.high)}</td></tr>`).join("")}
        <tr class="tot"><td>${esc(t("sub"))}</td><td class="n">${fmt(r.house.low)}</td><td class="n">${fmt(r.house.high)}</td></tr></tbody></table></div>`;
    const intTable = r.interior.total ? `${title("intT", "nInt")}<div class="tbl-wrap"><table class="slim">
        <thead><tr><th>${esc(t("cvPart"))}</th><th class="n">${esc(t("cvArea"))}</th><th class="n">${esc(t("thAmt"))}</th></tr></thead>
        <tbody>${r.interior.floors.map((x) => `<tr><td>${esc(t("cvFloor"))} ${x.n}</td><td class="n">${m2(x.area)}</td><td class="n">${fmt(x.amount)}</td></tr>`).join("")}
        <tr class="tot"><td>${esc(t("sub"))} (${r.interior.rate} USD/m²)</td><td class="n">${m2(r.interior.area)}</td><td class="n">${fmt(r.interior.total)}</td></tr></tbody></table></div>` : "";
    const eqTable = r.equipment.items.length ? `${title("eqT", "nEq")}<div class="tbl-wrap"><table class="slim">
        <thead><tr><th>${esc(t("thItem"))}</th><th class="n">${esc(t("thQty"))}</th><th class="n">${esc(t("thAmt"))}</th></tr></thead>
        <tbody>${r.equipment.items.map((x) => `<tr><td>${esc(t("eq")[x.id])}</td><td class="n">${x.qty}</td><td class="n">${range(x)}</td></tr>`).join("")}
        <tr class="tot"><td colspan="2">${esc(t("sub"))}</td><td class="n">${range(r.equipment)}</td></tr></tbody></table></div>` : "";
    const extraTable = r.extras.length ? `${title("extT")}<div class="tbl-wrap"><table>
        <thead><tr><th>${esc(t("thItem"))}</th><th>${esc(t("thUnit"))}</th><th class="n">${esc(t("thQty"))}</th><th class="n">${esc(t("thPrice"))}</th><th class="n">${esc(t("thAmt"))}</th></tr></thead>
        <tbody>${r.extras.map((x) => `<tr><td>${esc(t("items")[x.id])}</td><td>${esc(t("units")[x.unit] || x.unit)}</td><td class="n">${m2(x.qty)}</td><td class="n">${fmt(x.unitPrice, x.unitPrice < 10 ? 2 : 0)}</td><td class="n">${fmt(x.amount)}</td></tr>`).join("")}
        <tr class="tot"><td colspan="4">${esc(t("sub"))}</td><td class="n">${fmt(r.extrasTotal)}</td></tr></tbody></table></div>` : "";
    const sumRow = (k, v) => `<div class="pay"><span>${esc(t(k))}</span><b>${v} USD</b></div>`;
    let s = 0;
    const summary = `<h4 class="sec">${esc(t("total"))}</h4><div class="box">
        ${sumRow("houseT", range(r.house))}${r.interior.total ? sumRow("intT", fmt(r.interior.total)) : ""}${r.equipment.items.length ? sumRow("eqT", range(r.equipment)) : ""}${r.extras.length ? sumRow("extT", fmt(r.extrasTotal)) : ""}
        <div class="pay" style="font-size:1rem"><b>${esc(t("total"))}</b><b>${range(r.total)} USD</b></div></div>`;
    const pays = r.payments.map((p, i) => `<div class="pay"><span>${i + 1}. ${esc(t("pays")[i] || "")}</span><b>${p.pct}% · ${range(p)}</b></div>`).join("");
    const today = new Date().toLocaleDateString(lang === "zh" ? "zh-CN" : lang === "vi" ? "vi-VN" : lang === "lo" ? "lo-LA" : "en-GB");
    const size = (a, b) => `${m2(a)} × ${m2(b)} m`;

    $("result").innerHTML = `
      <div class="print-head"><img src="img/logo-gold.png" alt=""><div><b>RB HOME LAOS CO., LTD</b><br><small>Design • Build • Quality • Lifetime Care · rbhomelaos.github.io · WhatsApp +856 20 958 133 68</small></div></div>
      <div class="r-head"><div><span class="eyebrow" style="color:var(--gold-3)">RB HOME LAOS</span><h2>${esc(t("res"))}</h2></div>
        <small>${esc(t("date"))}: ${today} · ${r.input.floors} ${esc(t("fl"))}</small></div>
      <div class="total-box">
        <div><span>${esc(t("total"))}</span><div class="big gold-text">${range(r.total)} USD</div><div class="kip">${esc(t("kip"))}: ${range(r.totalKip)} KIP</div></div>
        <div><span>${esc(t("houseT"))}</span><div class="mid">${range(r.house)} USD</div><div class="kip">${m2(r.convArea)} m² × ${r.rates.low}–${r.rates.high} USD/m²</div>
          ${r.interior.total ? `<span style="margin-top:10px">${esc(t("intT"))}</span><div class="mid">${fmt(r.interior.total)} USD</div><div class="kip">${m2(r.interior.area)} m² × ${r.interior.rate} USD/m²</div>` : ""}
          ${r.equipment.items.length ? `<span style="margin-top:10px">${esc(t("eqT"))}</span><div class="mid">${range(r.equipment)} USD</div>` : ""}</div>
      </div>
      <div class="stats">
        <div class="stat"><span>${esc(t("land"))}</span><b>${size(r.input.W, r.input.L)} = ${m2(r.land)} m²</b></div>
        <div class="stat"><span>${esc(t("house"))}</span><b>${size(r.input.hw, r.input.hl)} = ${m2(r.footprint)} m²</b></div>
        <div class="stat"><span>${esc(t("priceArea"))}</span><b>${m2(r.convArea)} m²</b></div>
        <div class="stat"><span>${esc(t("cover"))}</span><b>${fmt(r.coverage, 1)}%</b></div>
        <div class="stat"><span>${esc(t("time"))}</span><b>${months}</b></div>
      </div>
      ${houseTable}
      ${intTable}
      ${eqTable}
      ${extraTable}
      ${summary}
      <div class="cols">
        <div class="box"><h4>${esc(t("payT"))} – ${esc(t("payScope"))} (USD)</h4>${pays}</div>
        <div class="box"><h4>${esc(t("incT"))}</h4><p>${esc(t("inc"))}</p><p>${esc([t("excHead"), r.interior.total ? t("excLoose") : t("excFurn"), r.equipment.items.length ? "" : t("excApp"), t("excBase")].filter(Boolean).join(" "))}</p></div>
      </div>
      <p class="note">${esc(t("note"))}${r.input.foundation === "pile" ? "<br>* " + esc(t("pileNote")) : ""}</p>
      <div class="actions">
        <button class="btn btn-wa" id="sendWa">${esc(t("wa"))}</button>
        <button class="btn btn-line" id="printBtn">${esc(t("print"))}</button>
      </div>`;
    $("printBtn").onclick = () => window.print();
    $("sendWa").onclick = () => {
      const msg = `${t("waMsg")}\n• ${t("land")}: ${size(r.input.W, r.input.L)}\n• ${t("house")}: ${size(r.input.hw, r.input.hl)}, ${r.input.floors} ${t("fl")}\n• ${t("fdL")}: ${t("fd")[r.input.foundation]}\n• ${t("rfL")}: ${t("rf")[r.input.roof]}\n• ${t("houseT")}: ${range(r.house)} USD${r.interior.total ? `\n• ${t("intT")}: ${fmt(r.interior.total)} USD` : ""}${r.equipment.items.length ? `\n• ${t("eqT")}: ${range(r.equipment)} USD` : ""}${r.extras.length ? `\n• ${t("extT")}: ${fmt(r.extrasTotal)} USD` : ""}\n• ${t("total")}: ${range(r.total)} USD`;
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    };
  }

  const FIELDS = ["w", "l", "hw", "hl"];
  function run() {
    try {
      last = E.compute(readInput(), CFG);
      $("err").style.display = "none";
      FIELDS.forEach((id) => $(id).classList.remove("bad"));
      render(last);
      return true;
    } catch (e) {
      // xóa kết quả cũ để khách không đọc nhầm số
      last = null;
      $("result").innerHTML = `<div class="empty"><div><img src="img/logo-gold.png" alt=""><p>${esc(t(e.message))}</p></div></div>`;
      $("err").textContent = t(e.message); $("err").style.display = "block";
      FIELDS.forEach((id) => $(id).classList.toggle("bad", !(Number($(id).value) > 0)));
      return false;
    }
  }

  // sự kiện
  document.querySelectorAll(".lang button").forEach((b) => (b.onclick = () => applyLang(b.dataset.lang)));
  document.querySelectorAll("#floors button").forEach((b) => (b.onclick = () => {
    floors = Number(b.dataset.v);
    document.querySelectorAll("#floors button").forEach((x) => x.classList.toggle("on", x === b));
    if (last) run();
  }));
  $("f").addEventListener("submit", (e) => {
    e.preventDefault();
    if (run() && window.innerWidth < 980) $("result").scrollIntoView({ behavior: "smooth" });
  });
  $("f").addEventListener("change", () => { if (last) run(); });

  // tham số URL: ?w=10&l=20&hw=8&hl=14&f=2
  const qs = new URLSearchParams(location.search);
  FIELDS.forEach((id) => { if (qs.get(id)) $(id).value = qs.get(id); });
  if (["1", "2", "3", "4"].includes(qs.get("f"))) floors = Number(qs.get("f"));
  document.querySelectorAll("#floors button").forEach((x) => x.classList.toggle("on", Number(x.dataset.v) === floors));
  applyLang(pickLang());
  if (FIELDS.every((id) => qs.get(id))) run();
})();
