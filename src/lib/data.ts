// Demonstration data. Every figure here is synthetic; replace with the real
// data source once it exists.

export type ShopCode = "CAS" | "RBA" | "MRK" | "FES";
export type Period = "today" | "week" | "month";
export type ShopFilter = ShopCode | "ALL";

export const DEMO_NOW = { label: "Thursday, 17 December", time: "15:40", hour: 15 + 40 / 60 };

export const SHOPS: { code: ShopCode; city: string; area: string }[] = [
  { code: "CAS", city: "Casablanca", area: "Maârif" },
  { code: "RBA", city: "Rabat", area: "Agdal" },
  { code: "MRK", city: "Marrakech", area: "Guéliz" },
  { code: "FES", city: "Fès", area: "Ville Nouvelle" },
];

export const PERIODS: { id: Period; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "December" },
];

type Takings = Record<ShopCode, { value: number; target: number }>;

export const TAKINGS: Record<Period, { shops: Takings; delta: number; compare: string; pace: number; paceLabel: string }> = {
  today: {
    shops: {
      CAS: { value: 18420, target: 22500 },
      RBA: { value: 11960, target: 18700 },
      MRK: { value: 15230, target: 16700 },
      FES: { value: 6140, target: 16100 },
    },
    delta: 8.4,
    compare: "last Thursday at 15:40",
    pace: 0.62,
    paceLabel: "Pace at 15:40",
  },
  week: {
    shops: {
      CAS: { value: 86240, target: 157500 },
      RBA: { value: 61880, target: 130900 },
      MRK: { value: 70410, target: 116900 },
      FES: { value: 39960, target: 112700 },
    },
    delta: 5.1,
    compare: "last week, same days",
    pace: 0.52,
    paceLabel: "Pace by Thursday",
  },
  month: {
    shops: {
      CAS: { value: 361900, target: 697500 },
      RBA: { value: 268300, target: 579700 },
      MRK: { value: 301150, target: 517700 },
      FES: { value: 188600, target: 499100 },
    },
    delta: 11.2,
    compare: "November, same days",
    pace: 0.53,
    paceLabel: "Pace by the 17th",
  },
};

export type Bar = { label: string; value: number | null; previous: number; state: "done" | "live" | "ahead" };

const hourly: Bar[] = [
  [8, 1860, 1520], [9, 3940, 3410], [10, 5720, 5380], [11, 7310, 6620], [12, 8960, 8140],
  [13, 9480, 8930], [14, 8640, 7990], [15, 5840, 5750], [16, null, 7120], [17, null, 8380],
  [18, null, 9640], [19, null, 9910], [20, null, 7460], [21, null, 4120],
].map(([h, v, p]) => ({
  label: `${String(h).padStart(2, "0")}:00`,
  value: v as number | null,
  previous: p as number,
  state: h === 15 ? "live" : v === null ? "ahead" : "done",
}));

const daily: Bar[] = [
  ["Mon", 66420, 61980], ["Tue", 63180, 60240], ["Wed", 77140, 71030], ["Thu", 51750, 47740],
  ["Fri", null, 82300], ["Sat", null, 104900], ["Sun", null, 71200],
].map(([d, v, p]) => ({
  label: d as string,
  value: v as number | null,
  previous: p as number,
  state: d === "Thu" ? "live" : v === null ? "ahead" : "done",
}));

function monthBars(): Bar[] {
  // Deterministic shape for 1–16 December, scaled so the month adds up.
  const shape = [0.82, 0.78, 0.86, 0.95, 1.18, 1.32, 0.9, 0.8, 0.84, 0.88, 0.97, 1.22, 1.36, 0.92, 0.83, 0.87];
  const closed = 1119950 - 51750;
  const sum = shape.reduce((a, b) => a + b, 0);
  const values = shape.map((s) => Math.round((s / sum) * closed));
  values[values.length - 1] += closed - values.reduce((a, b) => a + b, 0);
  const bars: Bar[] = values.map((v, i) => ({
    label: String(i + 1),
    value: v,
    previous: Math.round(v * (0.86 + ((i * 7) % 5) * 0.03)),
    state: "done",
  }));
  bars.push({ label: "17", value: 51750, previous: 47740, state: "live" });
  for (let d = 18; d <= 31; d++) {
    bars.push({ label: String(d), value: null, previous: Math.round(62000 + ((d * 13) % 9) * 4200), state: "ahead" });
  }
  return bars;
}

export const BARS: Record<Period, Bar[]> = { today: hourly, week: daily, month: monthBars() };

export type StockItem = { id: string; product: string; size: string; shop: ShopCode; left: number; perDay: number };

export const STOCK: StockItem[] = [
  { id: "s1", product: "Olive oil", size: "1 L", shop: "FES", left: 3, perDay: 9 },
  { id: "s2", product: "Green tea", size: "500 g", shop: "RBA", left: 11, perDay: 6 },
  { id: "s3", product: "Couscous, medium grain", size: "1 kg", shop: "CAS", left: 14, perDay: 5 },
  { id: "s4", product: "Fresh milk", size: "1 L", shop: "MRK", left: 26, perDay: 9 },
  { id: "s5", product: "Black soap", size: "250 g", shop: "MRK", left: 8, perDay: 2 },
  { id: "s6", product: "Sugar loaf", size: "2 kg", shop: "FES", left: 19, perDay: 4 },
  { id: "s7", product: "Still water", size: "6 × 1.5 L", shop: "CAS", left: 48, perDay: 9 },
];

export type OrderStatus = "late" | "pending" | "packing" | "delivering" | "delivered" | "cancelled";
export type Order = { id: string; shop: ShopCode; customer: string; items: number; total: number; status: OrderStatus; when: string };

export const ORDERS: Order[] = [
  { id: "4821", shop: "CAS", customer: "Delivery, Aïn Diab", items: 14, total: 2340, status: "late", when: "Due Tuesday" },
  { id: "4826", shop: "CAS", customer: "Click & collect", items: 6, total: 1480, status: "late", when: "Due yesterday" },
  { id: "4824", shop: "RBA", customer: "Delivery, Hay Riad", items: 4, total: 860, status: "pending", when: "Placed 14:52" },
  { id: "4827", shop: "FES", customer: "Click & collect", items: 3, total: 315, status: "pending", when: "Placed 15:31" },
  { id: "4823", shop: "MRK", customer: "Delivery, Hivernage", items: 9, total: 1120, status: "packing", when: "Leaves 16:30" },
  { id: "4822", shop: "FES", customer: "Delivery, Saïss", items: 2, total: 410, status: "delivering", when: "Driver: Rachid" },
  { id: "4825", shop: "RBA", customer: "Delivery, Souissi", items: 11, total: 1960, status: "delivering", when: "Driver: Anas" },
  { id: "4819", shop: "CAS", customer: "Delivery, Gauthier", items: 18, total: 3050, status: "delivered", when: "13:10" },
  { id: "4820", shop: "MRK", customer: "Click & collect", items: 5, total: 690, status: "delivered", when: "12:45" },
  { id: "4818", shop: "RBA", customer: "Delivery, Agdal", items: 3, total: 290, status: "cancelled", when: "Customer cancelled" },
];

export type Shift = { name: string; shop: ShopCode; start: number; end: number };

export const SHIFTS: Shift[] = [
  { name: "Salma B.", shop: "CAS", start: 8, end: 16 },
  { name: "Karim I.", shop: "CAS", start: 10, end: 18 },
  { name: "Youssef A.", shop: "CAS", start: 14, end: 22 },
  { name: "Imane K.", shop: "RBA", start: 9, end: 17 },
  { name: "Mehdi T.", shop: "RBA", start: 13, end: 21 },
  { name: "Hamza R.", shop: "MRK", start: 9, end: 17 },
  { name: "Nadia E.", shop: "MRK", start: 15, end: 22 },
  { name: "Omar T.", shop: "FES", start: 8, end: 16 },
  { name: "Laila M.", shop: "FES", start: 10, end: 16 },
];

// Hours with nobody on the floor, per shop (opening hours 08:00–22:00).
export const GAPS: { shop: ShopCode; start: number; end: number }[] = [{ shop: "FES", start: 16, end: 22 }];

export const mad = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));
