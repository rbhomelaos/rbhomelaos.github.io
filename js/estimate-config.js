/* =====================================================================
 * RB HOME LAOS – CẤU HÌNH DỰ TOÁN (chỉ cần sửa số liệu ở file này)
 *   Chi phí mỗi phần = diện tích (rộng nhà × dài nhà) × hệ số × đơn giá
 *   Tổng chi phí     = diện tích quy đổi × đơn giá (từ rates.low đến rates.high)
 * ===================================================================== */
window.RB_ESTIMATE_CONFIG = {
  version: "2026-12",
  kipPerUsd: 22000,                       // Tỷ giá quy đổi (KIP / 1 USD)
  rates: { low: 450, high: 500 },         // Đơn giá trung bình (USD / m² quy đổi)
  interior: { rate: 100 },                // Nội thất gỗ công nghiệp An Cường cao cấp (USD / m² sàn thực)
  // KHÁI TOÁN THIẾT BỊ (USD / cái, gồm lắp đặt) – SỐ TẠM TÍNH, sửa theo giá mua thực tế
  equipment: {
    ac:      { low: 450, high: 650, per: "ac" },   // máy lạnh inverter: phòng ngủ + phòng khách
    heater:  { low: 120, high: 200, per: "wc" },   // bình nóng lạnh: mỗi WC
    kitchen: { low: 500, high: 900, per: "one" },  // bếp từ/ga + máy hút mùi
    fridge:  { low: 450, high: 900, per: "one" },
    washer:  { low: 300, high: 600, per: "one" },
    tv:      { low: 400, high: 700, per: "one" },
    pump:    { low: 400, high: 700, per: "one" },  // máy bơm + bồn nước
    camera:  { low: 300, high: 600, per: "one" }   // bộ camera an ninh
  },
  rooms: { m2PerBedroom: 55, maxAutoBedrooms: 6 },
  conversion: {
    foundation: { single: 0.30, strip: 0.60, pile: 0.40, raft: 0.80 },   // đơn | băng | cọc (chưa gồm ép cọc) | bè
    roof: { rc: 0.50, rcTile: 1.00, steelTile: 0.70, metal: 0.30 },      // BTCT | ngói trên BTCT | ngói kèo thép | tôn
    floor: 1.00,                          // mỗi tầng 100%
    tum: 1.00,                            // tum thang 100%
    tumArea: 20                           // diện tích tum mặc định (m²)
  },
  // Hạng mục ngoài nhà – tùy chọn (USD), không nằm trong đơn giá m²
  extras: {
    fence:    { unit: "md",  price: 120 },
    gate:     { unit: "set", price: 2000 },
    yard:     { unit: "m2",  price: 15 },
    drainage: { unit: "lot", price: 2450 },
    landfill: { unit: "m3",  price: 120000 / 22000 }, // 120.000 KIP/m³
    carport:  { unit: "m2",  price: 47.5 },
    garden:   { unit: "m2",  price: 12 },
    gateWidth: 4.5,
    gardenRatio: 0.25
  },
  payments: [25, 20, 20, 15, 10, 10],     // Tiến độ thanh toán (%)
  duration(totalFloor) {                  // Thời gian thi công (tháng)
    if (totalFloor <= 150) return [5, 6];
    if (totalFloor <= 300) return [6, 7];
    if (totalFloor <= 450) return [7, 8];
    return [8, 10];
  }
};
