function updateClock() {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  document.getElementById("date").textContent = now.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
updateClock();
setInterval(updateClock, 1000);

const dropZone = document.getElementById("dropZone");
const csvFile = document.getElementById("csvFile");
const csvInput = document.getElementById("csvInput");
const decodeBtn = document.getElementById("decodeBtn");
const filterInput = document.getElementById("filterInput");
const copyJsonBtn = document.getElementById("copyJsonBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");
const clearCsvBtn = document.getElementById("clearCsvBtn");
const csvStatus = document.getElementById("csvStatus");
const rowBadge = document.getElementById("rowBadge");
const tableWrap = document.getElementById("tableWrap");
const csvTable = document.getElementById("csvTable");
const printTitle = document.getElementById("printTitle");

let parsedHeaders = [];
let parsedRows = [];
let filteredRows = [];
let loadedFileName = "";

function setStatus(message, type = "") {
  csvStatus.textContent = message;
  csvStatus.className = "status" + (type ? " " + type : "");
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && next === "\n") i++;
        row.push(field.trim());
        if (row.some((cell) => cell !== "")) rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);
  return rows;
}

function renderTable() {
  if (!parsedHeaders.length) {
    tableWrap.classList.add("hidden");
    rowBadge.classList.add("hidden");
    return;
  }

  const thead = document.createElement("thead");
  const hRow = document.createElement("tr");
  parsedHeaders.forEach((h) => {
    const th = document.createElement("th");
    th.textContent = h;
    hRow.appendChild(th);
  });
  thead.appendChild(hRow);

  const tbody = document.createElement("tbody");
  filteredRows.forEach((r) => {
    const tr = document.createElement("tr");
    parsedHeaders.forEach((_, idx) => {
      const td = document.createElement("td");
      td.textContent = r[idx] !== undefined ? r[idx] : "";
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  csvTable.innerHTML = "";
  csvTable.appendChild(thead);
  csvTable.appendChild(tbody);
  tableWrap.classList.remove("hidden");

  rowBadge.textContent = `${filteredRows.length} row${filteredRows.length === 1 ? "" : "s"}`;
  rowBadge.classList.remove("hidden");
}

function decodeCurrent() {
  const raw = csvInput.value.trim();
  if (!raw) {
    setStatus("Paste CSV text or drop a .csv file first.", "err");
    return;
  }
  const all = parseCSV(raw);
  if (all.length < 1) {
    setStatus("No valid CSV rows found.", "err");
    return;
  }
  parsedHeaders = all[0];
  parsedRows = all.slice(1);
  filteredRows = [...parsedRows];
  filterInput.value = "";
  filterInput.disabled = false;
  copyJsonBtn.disabled = false;
  exportPdfBtn.disabled = false;
  renderTable();
  setStatus(`Decoded ${parsedRows.length} row(s) and ${parsedHeaders.length} column(s).`, "ok");
}

dropZone.addEventListener("click", () => csvFile.click());
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) readCSVFile(file);
});
csvFile.addEventListener("change", (e) => {
  if (e.target.files[0]) readCSVFile(e.target.files[0]);
});

function readCSVFile(file) {
  loadedFileName = file.name.replace(/\.csv$/i, "");
  const reader = new FileReader();
  reader.onload = () => {
    csvInput.value = reader.result;
    decodeCurrent();
  };
  reader.readAsText(file);
}

decodeBtn.addEventListener("click", decodeCurrent);

filterInput.addEventListener("input", () => {
  const q = filterInput.value.trim().toLowerCase();
  filteredRows = q
    ? parsedRows.filter((r) => r.some((cell) => String(cell).toLowerCase().includes(q)))
    : [...parsedRows];
  renderTable();
});

copyJsonBtn.addEventListener("click", async () => {
  const json = filteredRows.map((r) => {
    const obj = {};
    parsedHeaders.forEach((h, i) => {
      obj[h || `col_${i + 1}`] = r[i] !== undefined ? r[i] : "";
    });
    return obj;
  });
  try {
    await navigator.clipboard.writeText(JSON.stringify(json, null, 2));
    setStatus(`Copied ${json.length} row(s) as JSON.`, "ok");
  } catch {
    setStatus("Clipboard copy blocked by browser.", "err");
  }
});

exportPdfBtn.addEventListener("click", () => {
  if (!parsedHeaders.length) return;
  const baseName = loadedFileName || "csv-export";
  const oldTitle = document.title;
  document.title = baseName;
  printTitle.textContent = `${baseName} (${filteredRows.length} rows)`;
  window.print();
  document.title = oldTitle;
});

clearCsvBtn.addEventListener("click", () => {
  csvInput.value = "";
  csvFile.value = "";
  filterInput.value = "";
  filterInput.disabled = true;
  copyJsonBtn.disabled = true;
  exportPdfBtn.disabled = true;
  parsedHeaders = [];
  parsedRows = [];
  filteredRows = [];
  loadedFileName = "";
  csvTable.innerHTML = "";
  tableWrap.classList.add("hidden");
  rowBadge.classList.add("hidden");
  setStatus("");
});
