// data.js - data layer for Uren App
const STORAGE_KEY = 'uren_entries';
const CLIENTS_KEY = 'uren_clients';

function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch { return []; }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadClients() {
  try {
    return JSON.parse(localStorage.getItem(CLIENTS_KEY)) || [];
  } catch { return []; }
}

function saveClients(clients) {
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

function saveEntry(entry) {
  const entries = loadEntries();
  entry.id = entry.id || Date.now().toString();
  // calculate duration
  if (entry.startTime && entry.endTime) {
    const [sh, sm] = entry.startTime.split(':').map(Number);
    const [eh, em] = entry.endTime.split(':').map(Number);
    let mins = (eh * 60 + em) - (sh * 60 + sm);
    if (mins < 0) mins += 24 * 60;
    entry.durationMinutes = mins;
  }
  entries.push(entry);
  saveEntries(entries);
  return entry;
}

function getEntries() {
  return loadEntries();
}

function getEntriesByClientAndMonth(client, month) { // month = "YYYY-MM"
  return loadEntries().filter(e => {
    const matchClient = !client || e.client === client;
    const matchMonth = !month || e.date.startsWith(month);
    return matchClient && matchMonth;
  });
}

function addClient(name) {
  const clients = loadClients();
  if (!clients.includes(name)) {
    clients.push(name);
    saveClients(clients);
  }
  return clients;
}

function getClients() {
  return loadClients();
}

function exportToExcel(entries, filename = 'uren.xlsx') {
  if (typeof XLSX === 'undefined') {
    alert('Excel library niet geladen');
    return;
  }
  const data = entries.map(e => ({
    Datum: e.date,
    Begintijd: e.startTime,
    Eindtijd: e.endTime,
    'Duur (uren)': (e.durationMinutes / 60).toFixed(2).replace('.', ','),
    Werkzaamheden: e.notes || ''
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Uren');
  XLSX.writeFile(wb, filename);
}

// Seed for testing
function seedExampleData() {
  if (loadEntries().length === 0) {
    addClient('Voorbeeld Klant B.V.');
    addClient('Adelheid');
    saveEntry({
      date: '2027-01-01',
      startTime: '09:00',
      endTime: '12:30',
      client: 'Voorbeeld Klant B.V.',
      notes: 'Website update en meeting'
    });
  }
}