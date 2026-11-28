/**
 * Procedural digital-twin layouts. Each environment is a list of boxes tagged
 * by zone, plus zone metadata (camera framing + illustrative data). When a
 * production GLB arrives (see lib/assets.ts), the zones/hotspots stay the same.
 *
 * ALL METRICS BELOW ARE FICTIONAL, FOR STORYTELLING PURPOSES.
 */

export type Vec3 = [number, number, number];
export interface TwinBox {
  p: Vec3;
  s: Vec3;
  zone: number; // index into zones, -1 = structure
}
export interface TwinZone {
  id: string;
  label: string;
  anchor: Vec3;
  camera: Vec3;
  target: Vec3;
  signal: "ok" | "watch" | "alert";
  metrics: { k: string; v: string }[];
  insight: string;
}
export interface TwinLayout {
  name: string;
  boxes: TwinBox[];
  zones: TwinZone[];
  overview: { camera: Vec3; target: Vec3 };
}

const b = (p: Vec3, s: Vec3, zone = -1): TwinBox => ({ p: [p[0], p[1] + s[1] / 2, p[2]], s, zone });

export function restaurantLayout(): TwinLayout {
  const boxes: TwinBox[] = [];
  // platform + floor
  boxes.push(b([0, -0.4, 0], [22, 0.4, 16]));
  // perimeter walls (cutaway height)
  boxes.push(b([0, 0, -8], [22, 1.6, 0.2]));
  boxes.push(b([-11, 0, 0], [0.2, 1.6, 16]));
  boxes.push(b([11, 0, -2], [0.2, 1.6, 12]));
  boxes.push(b([-6, 0, 8], [10, 0.5, 0.2]));
  boxes.push(b([7, 0, 8], [8, 0.5, 0.2]));
  // partitions
  boxes.push(b([-1.5, 0, -4.5], [0.2, 1.2, 7]));
  boxes.push(b([5, 0, -1], [12, 1.0, 0.2]));
  boxes.push(b([-6.2, 0, -1], [9.4, 0.4, 0.2]));

  // KITCHEN (zone 0): back-left
  boxes.push(b([-6.2, 0, -7.4], [9, 0.9, 0.9], 0)); // back counter
  boxes.push(b([-10.3, 0, -4.5], [0.9, 0.9, 5], 0)); // side counter
  boxes.push(b([-5.5, 0, -4.2], [4, 0.9, 1.6], 0)); // island
  for (let i = 0; i < 4; i++) boxes.push(b([-9 + i * 1.3, 0.9, -7.4], [0.9, 0.08, 0.6], 0)); // burners
  boxes.push(b([-7.5, 2.0, -7.2], [4, 0.5, 1.2], 0)); // hood
  boxes.push(b([-2.6, 0, -7.0], [1.4, 2.2, 1.2], 0)); // fridge
  boxes.push(b([-3.2, 0, -2.2], [2.4, 1.3, 0.6], 0)); // pass / KDS

  // STORAGE (zone 1): back-right
  for (let r = 0; r < 3; r++) {
    boxes.push(b([2 + r * 2.8, 0, -5.5], [0.5, 2.2, 3.6], 1));
    for (let lvl = 0; lvl < 3; lvl++)
      for (let c = 0; c < 3; c++)
        boxes.push(b([2 + r * 2.8, 0.25 + lvl * 0.7, -6.8 + c * 1.2], [0.6, 0.4, 0.8], 1));
  }
  boxes.push(b([9.6, 0, -6.8], [1.6, 2.4, 2], 1)); // cold room

  // CHECKOUT (zone 2): front-right
  boxes.push(b([7.5, 0, 2.4], [5, 1.1, 1.0], 2));
  boxes.push(b([6.4, 1.1, 2.4], [0.6, 0.5, 0.4], 2)); // terminal
  boxes.push(b([8.4, 1.1, 2.4], [0.7, 0.3, 0.5], 2)); // cash drawer
  boxes.push(b([7.5, 0, 0.5], [5, 2.0, 0.5], 2)); // back display

  // KIOSKS (zone 3): by entrance
  for (let i = 0; i < 3; i++) {
    boxes.push(b([0.2 + i * 1.4, 0, 6.6], [0.7, 0.15, 0.6], 3));
    boxes.push(b([0.2 + i * 1.4, 0.15, 6.6], [0.5, 1.9, 0.18], 3));
  }

  // DINING (zone 4): front-left
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++) {
      const x = -9 + c * 2.9;
      const z = 1.5 + r * 3.2;
      boxes.push(b([x, 0, z], [1.4, 0.75, 1.4], 4));
      boxes.push(b([x - 1.05, 0, z], [0.45, 0.45, 0.45], 4));
      boxes.push(b([x + 1.05, 0, z], [0.45, 0.45, 0.45], 4));
      boxes.push(b([x, 0, z - 1.05], [0.45, 0.45, 0.45], 4));
      boxes.push(b([x, 0, z + 1.05], [0.45, 0.45, 0.45], 4));
    }

  const zones: TwinZone[] = [
    {
      id: "kitchen",
      label: "Kitchen",
      anchor: [-6, 3, -5],
      camera: [-1, 9, 3],
      target: [-6, 0, -5],
      signal: "watch",
      metrics: [
        { k: "Avg. ticket time", v: "14m 20s" },
        { k: "Food waste (wk)", v: "₦68,400" },
        { k: "Orders in queue", v: "7" },
      ],
      insight: "Prep for jollof is running 22% above sales. Suggest reducing Friday batch size.",
    },
    {
      id: "storage",
      label: "Storage",
      anchor: [5, 3, -5.5],
      camera: [10, 9, 3],
      target: [5, 0, -5],
      signal: "alert",
      metrics: [
        { k: "Stock variance", v: "-₦320,000" },
        { k: "Items below par", v: "12" },
        { k: "Expiring in 3 days", v: "9 SKUs" },
      ],
      insight: "Recorded usage of cooking oil doesn't match sales. Variance concentrated on evening shifts.",
    },
    {
      id: "checkout",
      label: "Checkout",
      anchor: [7.5, 2.6, 2.4],
      camera: [12, 7, 10],
      target: [7.5, 0.5, 2],
      signal: "watch",
      metrics: [
        { k: "Discounts (month)", v: "₦150,000" },
        { k: "Voids today", v: "6" },
        { k: "Cash vs. system", v: "-₦18,500" },
      ],
      insight: "Manual discounts cluster around one terminal after 9pm. Flagged for owner review.",
    },
    {
      id: "kiosk",
      label: "Self-service kiosks",
      anchor: [1.6, 2.8, 6.6],
      camera: [3, 6, 15],
      target: [1.5, 1, 6],
      signal: "ok",
      metrics: [
        { k: "Orders via kiosk", v: "41%" },
        { k: "Avg. basket", v: "+18%" },
        { k: "Upsell acceptance", v: "27%" },
      ],
      insight: "Kiosk baskets are larger. Adding a third combo slot could lift weekend revenue.",
    },
    {
      id: "dining",
      label: "Dining room",
      anchor: [-6, 2.4, 3],
      camera: [-4, 8, 14],
      target: [-6, 0, 3],
      signal: "ok",
      metrics: [
        { k: "Occupancy now", v: "68%" },
        { k: "Table turn", v: "52 min" },
        { k: "Peak hour", v: "19:00" },
      ],
      insight: "Tables near the window turn 11 minutes slower. Consider them for reservations.",
    },
  ];
  return { name: "Restaurant", boxes, zones, overview: { camera: [16, 15, 18], target: [0, 0, 0] } };
}

export function supermarketLayout(): TwinLayout {
  const boxes: TwinBox[] = [];
  boxes.push(b([0, -0.4, 0], [24, 0.4, 16]));
  boxes.push(b([0, 0, -8], [24, 1.8, 0.2]));
  boxes.push(b([-12, 0, 0], [0.2, 1.8, 16]));
  boxes.push(b([12, 0, 0], [0.2, 1.8, 16]));
  boxes.push(b([-2, 0, -3.8], [0.2, 1.2, 8.4]));

  // AISLES (zone 0)
  for (let r = 0; r < 4; r++)
    for (let seg = 0; seg < 2; seg++) {
      const x = 0 + r * 2.6;
      const z = -5.5 + seg * 4.4;
      boxes.push(b([x, 0, z], [0.9, 1.8, 3.6], 0));
      for (let lvl = 0; lvl < 3; lvl++) boxes.push(b([x, 0.2 + lvl * 0.55, z], [1.05, 0.06, 3.7], 0));
    }
  // fresh produce islands (zone 1)
  for (let i = 0; i < 3; i++) boxes.push(b([-9.5 + i * 3, 0, 1.5], [2.2, 0.9, 1.6], 1));
  boxes.push(b([-7, 0, 4.2], [7, 1.6, 0.8], 1)); // fridge wall
  // CHECKOUT (zone 2)
  for (let i = 0; i < 4; i++) {
    boxes.push(b([2 + i * 2.4, 0, 5.5], [0.8, 0.95, 2.6], 2));
    boxes.push(b([2 + i * 2.4, 0.95, 4.8], [0.5, 0.45, 0.3], 2));
  }
  // BACK ROOM (zone 3)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) boxes.push(b([-10.5 + i * 2.6, 0, -6.6 + j * 2.6], [1.8, 1.2 + ((i + j) % 2) * 0.8, 1.8], 3));

  const zones: TwinZone[] = [
    {
      id: "aisles",
      label: "Aisles",
      anchor: [4, 3, -3],
      camera: [10, 10, 8],
      target: [4, 0, -3],
      signal: "watch",
      metrics: [
        { k: "SKUs tracked", v: "2,418" },
        { k: "Shelf gaps", v: "23" },
        { k: "Slow movers", v: "146" },
      ],
      insight: "Aisle 3 beverages sell out by 4pm on Saturdays — lost sales est. ₦100,000/month.",
    },
    {
      id: "fresh",
      label: "Fresh & chilled",
      anchor: [-7, 3, 2.5],
      camera: [-2, 8, 12],
      target: [-7, 0, 2.5],
      signal: "alert",
      metrics: [
        { k: "Spoilage (wk)", v: "₦71,000" },
        { k: "Temp excursions", v: "2" },
        { k: "Markdown rate", v: "14%" },
      ],
      insight: "Tomato orders exceed sell-through by 30%. Recommend splitting into two smaller deliveries.",
    },
    {
      id: "tills",
      label: "Checkout",
      anchor: [5.5, 2.8, 5.5],
      camera: [8, 7, 15],
      target: [5.5, 0, 5],
      signal: "ok",
      metrics: [
        { k: "Transactions today", v: "1,284" },
        { k: "Avg. basket", v: "₦9,740" },
        { k: "Queue time", v: "2m 10s" },
      ],
      insight: "Opening till 4 between 17:00–19:00 would cut queue time by roughly half.",
    },
    {
      id: "backroom",
      label: "Stock room",
      anchor: [-8, 3, -5.3],
      camera: [-2, 10, 0],
      target: [-8, 0, -5.3],
      signal: "watch",
      metrics: [
        { k: "Received vs. invoiced", v: "-₦42,600" },
        { k: "Pending deliveries", v: "3" },
        { k: "Dead stock", v: "₦210,000" },
      ],
      insight: "Two supplier deliveries were short against invoice this month. Discrepancy report ready.",
    },
  ];
  return { name: "Supermarket", boxes, zones, overview: { camera: [17, 15, 18], target: [0, 0, 0] } };
}
