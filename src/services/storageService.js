const KEYS = {
  clients: "ce_clients",
  properties: "ce_properties",
  inspections: "ce_inspections",
};

export function getData(key) {
  return JSON.parse(localStorage.getItem(KEYS[key]) || "[]");
}

export function saveData(key, data) {
  localStorage.setItem(KEYS[key], JSON.stringify(data));
}

export function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function addItem(key, item) {
  const data = getData(key);
  const newItem = { ...item, id: item.id || createId(), createdAt: new Date().toISOString() };
  const updated = [newItem, ...data];
  saveData(key, updated);
  return updated;
}

export function updateItem(key, id, item) {
  const data = getData(key);
  const updated = data.map((x) => (x.id === id ? { ...x, ...item } : x));
  saveData(key, updated);
  return updated;
}

export function deleteItem(key, id) {
  const data = getData(key);
  const updated = data.filter((x) => x.id !== id);
  saveData(key, updated);
  return updated;
}