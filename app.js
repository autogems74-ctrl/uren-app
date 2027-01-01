// app.js - main app logic
document.addEventListener('DOMContentLoaded', () => {
  seedExampleData();
  populateClients();
  updateDuration();
  renderEntries();

  document.getElementById('startTime').addEventListener('change', updateDuration);
  document.getElementById('endTime').addEventListener('change', updateDuration);
  document.getElementById('entry-form').addEventListener('submit', handleSubmit);
  document.getElementById('add-client-btn').addEventListener('click', addNewClient);
  document.getElementById('filter-client').addEventListener('change', renderEntries);
  document.getElementById('filter-month').addEventListener('change', renderEntries);
  document.getElementById('export-btn').addEventListener('click', doExport);

  // Set today as default date
  document.getElementById('date').valueAsDate = new Date();
});

function updateDuration() {
  const start = document.getElementById('startTime').value;
  const end = document.getElementById('endTime').value;
  if (!start || !end) {
    document.getElementById('duration').value = '';
    return;
  }
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let mins = (eh * 60 + em) - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  document.getElementById('duration').value = `${h}:${m.toString().padStart(2, '0')}`;
}

function populateClients() {
  const clients = getClients();
  const selects = [document.getElementById('client'), document.getElementById('filter-client')];
  selects.forEach(sel => {
    const current = sel.value;
    sel.innerHTML = sel.id === 'filter-client' 
      ? '<option value="">Alle klanten</option>' 
      : '<option value="">- Selecteer klant -</option>';
    clients.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      sel.appendChild(opt);
    });
    if (current) sel.value = current;
  });
}

function addNewClient() {
  const name = prompt('Nieuwe klantnaam:');
  if (name && name.trim()) {
    addClient(name.trim());
    populateClients();
    document.getElementById('client').value = name.trim();
  }
}

function handleSubmit(e) {
  e.preventDefault();
  const entry = {
    date: document.getElementById('date').value,
    startTime: document.getElementById('startTime').value,
    endTime: document.getElementById('endTime').value,
    client: document.getElementById('client').value,
    notes: document.getElementById('notes').value
  };
  if (!entry.date || !entry.startTime || !entry.endTime || !entry.client) {
    alert('Vul datum, tijden en klant in');
    return;
  }
  saveEntry(entry);
  document.getElementById('entry-form').reset();
  document.getElementById('date').valueAsDate = new Date();
  document.getElementById('duration').value = '';
  renderEntries();
  alert('Opgeslagen!');
}

function renderEntries() {
  const client = document.getElementById('filter-client').value;
  const month = document.getElementById('filter-month').value;
  const entries = getEntriesByClientAndMonth(client, month);
  const list = document.getElementById('entries-list');
  if (entries.length === 0) {
    list.innerHTML = '<p>Geen entries gevonden.</p>';
    return;
  }
  list.innerHTML = entries.map(e => `
    <div class="entry">
      <strong>${e.date}</strong> ${e.startTime}–${e.endTime} (${(e.durationMinutes/60).toFixed(1)}u)<br>
      Klant: ${e.client}<br>
      ${e.notes ? e.notes : '<em>Geen opmerkingen</em>'}
    </div>
  `).join('');
}

function doExport() {
  const client = document.getElementById('filter-client').value || 'alle';
  const month = document.getElementById('filter-month').value || new Date().toISOString().slice(0,7);
  const entries = getEntriesByClientAndMonth(client === 'alle' ? '' : client, month);
  if (entries.length === 0) {
    alert('Geen data om te exporteren');
    return;
  }
  const filename = `uren_${client}_${month}.xlsx`.replace(/[^a-z0-9_.-]/gi, '_');
  exportToExcel(entries, filename);
}