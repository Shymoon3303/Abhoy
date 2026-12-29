// Real services. Each number comes from the linked official website; it was not
// confirmed by phone. Coordinates are approximate hospital locations, used only to sort.
export const realAmbulances = [
  {
    id: "square", name: "Square Hospital", bn: "স্কয়ার হাসপাতাল", address: "West Panthapath, Dhaka 1205",
    number: "+880 1713-377775", point: [23.753, 90.3817], source: "https://www.squarehospital.com/",
  },
  {
    id: "evercare", name: "Evercare Hospital Dhaka", bn: "এভারকেয়ার হাসপাতাল ঢাকা", address: "Bashundhara R/A, Dhaka 1229",
    number: "01714-090000", point: [23.8101, 90.4313], source: "https://www.evercarebd.com/en/dhaka/specialities/accident-emergency",
  },
];

export const telLink = (number) => `tel:${number.replace(/[^\d+]/g, "")}`;

export function distanceKm([a, b], [c, d]) {
  const r = Math.PI / 180;
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

// Nearest first when the area is known; otherwise the listed order, without distances.
export function sortAmbulances(origin, services = realAmbulances) {
  const list = services.map((s) => ({ ...s, km: origin ? distanceKm(origin, s.point) : null }));
  return origin ? list.sort((a, b) => a.km - b.km) : list;
}
