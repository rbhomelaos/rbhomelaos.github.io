/* RB HOME LAOS – bộ máy tính dự toán (thuần logic, không phụ thuộc giao diện) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RBEstimate = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const r2 = (x) => Math.round(x * 100) / 100;
  const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
  const fail = (code) => { throw new Error(code); };

  function compute(input, cfg) {
    const W = num(input.width, 0), L = num(input.length, 0);
    const hw = num(input.houseWidth, 0), hl = num(input.houseLength, 0);
    if (!(W > 0 && L > 0)) fail("errLand");
    if (!(hw > 0 && hl > 0)) fail("errHouse");
    if (W > 200 || L > 200) fail("errLand");
    if (hw > W || hl > L) fail("errFit");

    const floors = Math.min(4, Math.max(1, Math.round(num(input.floors, 2))));
    const cv = cfg.conversion, low = cfg.rates.low, high = cfg.rates.high;
    const fType = cv.foundation[input.foundation] != null ? input.foundation : "single";
    const rType = cv.roof[input.roof] != null ? input.roof : "rc";
    const land = r2(W * L), footprint = r2(hw * hl);
    const tumArea = input.tum ? Math.min(cv.tumArea, footprint) : 0;

    const parts = [
      { id: "foundation", type: fType, area: footprint, coef: cv.foundation[fType] },
      ...Array.from({ length: floors }, (_, i) => ({ id: "floor", n: i + 1, area: footprint, coef: cv.floor })),
      ...(tumArea > 0 ? [{ id: "tum", area: tumArea, coef: cv.tum }] : []),
      { id: "roof", type: rType, area: footprint, coef: cv.roof[rType] }
    ].map((p) => {
      const conv = r2(p.area * p.coef);
      return { ...p, conv, low: Math.round(conv * low), high: Math.round(conv * high) };
    });
    const convArea = r2(parts.reduce((s, p) => s + p.conv, 0));
    const house = { low: parts.reduce((s, p) => s + p.low, 0), high: parts.reduce((s, p) => s + p.high, 0) };

    const e = cfg.extras, ex = input.extras || {}, open = Math.max(0, land - footprint), extras = [];
    const add = (id, qty, item) => { if (qty > 0) extras.push({ id, unit: item.unit, qty: r2(qty), unitPrice: r2(item.price), amount: Math.round(qty * item.price) }); };
    if (ex.fence) add("fence", Math.max(0, 2 * (W + L) - e.gateWidth), e.fence);
    if (ex.gate) add("gate", 1, e.gate);
    add("carport", num(ex.carportArea, 0), e.carport);
    if (ex.yard) add("yard", open * (ex.garden ? 1 - e.gardenRatio : 1), e.yard);
    if (ex.garden) add("garden", open * e.gardenRatio, e.garden);
    if (ex.drainage) add("drainage", 1, e.drainage);
    add("landfill", land * num(ex.fillHeight, 0), e.landfill);
    const extrasTotal = extras.reduce((s, x) => s + x.amount, 0);

    // Nội thất gỗ: tính theo diện tích sàn thực các tầng (không gồm móng, mái, tum)
    const interiorFloors = input.interior ? Array.from({ length: floors }, (_, i) => ({ n: i + 1, area: footprint, amount: Math.round(footprint * cfg.interior.rate) })) : [];
    const interior = { rate: cfg.interior.rate, floors: interiorFloors, area: r2(interiorFloors.length * footprint), total: interiorFloors.reduce((s, x) => s + x.amount, 0) };

    const int = (v, d, max) => { const n = Math.round(num(v, 0)); return n > 0 ? Math.min(n, max) : d; };
    const bedrooms = int(input.bedrooms, Math.min(cfg.rooms.maxAutoBedrooms, Math.max(1, Math.round(footprint * floors / cfg.rooms.m2PerBedroom))), 20);
    const wc = int(input.wc, bedrooms + (floors > 1 ? 1 : 0), 20);
    const counts = { ac: bedrooms + 1, wc, one: 1 };
    const eqItems = input.equipment ? Object.entries(cfg.equipment).map(([id, x]) => { const qty = counts[x.per]; return { id, qty, low: qty * x.low, high: qty * x.high }; }) : [];
    const equipment = { items: eqItems, low: eqItems.reduce((s, x) => s + x.low, 0), high: eqItems.reduce((s, x) => s + x.high, 0) };

    const build = { low: house.low + extrasTotal, high: house.high + extrasTotal };
    const total = { low: build.low + interior.total + equipment.low, high: build.high + interior.total + equipment.high };
    const floorArea = r2(footprint * floors + tumArea);
    return {
      input: { W, L, hw, hl, floors, foundation: fType, roof: rType, tum: tumArea > 0 },
      land, footprint, floorArea, coverage: r2((footprint / land) * 100),
      rates: { low, high }, parts, convArea, house, extras, extrasTotal, equipment, rooms: { bedrooms, wc }, interior, build, total,
      totalKip: { low: total.low * cfg.kipPerUsd, high: total.high * cfg.kipPerUsd },
      duration: cfg.duration(floorArea),
      payments: cfg.payments.map((pct) => ({ pct, low: Math.round(build.low * pct / 100), high: Math.round(build.high * pct / 100) }))
    };
  }
  return { compute };
});
