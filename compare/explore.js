// Cells run west to east from the northernmost row. Coordinates mark centres.
const get = id => document.getElementById(id);
const surfaces = document.querySelectorAll(".surface");
let col = 4;
let row = 60;
const clamp = n => Math.max(0, Math.min(79, n));

function drawSeries(daily) {
  const x = i => 38 + i * 16;
  const y = t => 104 - (t - 15) * 7;
  let plot = "";
  for (const t of [15, 20, 25]) {
    plot += `<text x="0" y="${y(t) + 4}">${t}°</text>
      <path d="M34 ${y(t)}H508" stroke="${t === 20 ? "#ffca84" : "#446073"}"
        stroke-dasharray="${t === 20 ? "5 4" : "none"}"/>`;
  }
  for (const d of [1, 10, 20, 30]) {
    plot += `<text x="${x(d - 1)}" y="126" text-anchor="middle">${d} Nov</text>`;
  }
  const points = daily.map((temp, i) => [x(i), y(temp / 100)]);
  plot += `<polyline points="${points.join(" ")}" stroke="#81e3d6" fill="none" stroke-width="2.5"/>`;
  for (const [i, point] of points.entries()) {
    plot += `<circle cx="${point[0]}" cy="${point[1]}" r="3.2" fill="#81e3d6">
      <title>${i + 1} November · ${(daily[i] / 100).toFixed(2)} °C</title></circle>`;
  }
  get("series").innerHTML = plot;
}

// Both maps use the same cell centres. Keep the count scale fixed across years.
const countCanvas = get("annual-map");
const countContext = countCanvas.getContext("2d");
const scale = [[37, 42, 99], [34, 100, 147], [26, 158, 157], [97, 198, 126], [249, 221, 76]];
const dayColours = Array.from({length: 367}, (_, days) => {
  const pos = days * (scale.length - 1) / 366;
  const i = Math.min(Math.floor(pos), scale.length - 2);
  return scale[i].map((v, k) => Math.round(v + (scale[i + 1][k] - v) * (pos - i)));
});
function drawCountMap(year) {
  const image = countContext.createImageData(80, 80);
  annualCells.forEach((record, i) => {
    image.data.set(record ? dayColours[record[year - 1982 + 1]] : [220, 228, 226], 4 * i);
    image.data[4 * i + 3] = 255;
  });
  countContext.putImageData(image, 0, 0);
  get("map-title").textContent = "Days above 20 °C in " + year;
}

function mapMode(annual) {
  get("show-rate").setAttribute("aria-pressed", !annual);
  get("show-count").setAttribute("aria-pressed", annual);
  countCanvas.hidden = !annual;
  get("rate-raster").hidden = annual;
  get("rate-scale").hidden = annual;
  get("day-scale").hidden = !annual;
  get("map-title").textContent = "Change in days above 20 °C";
  get("map-note").textContent = annual
    ? "Move the year slider to compare annual counts on the same scale. Grey cells have no temperature estimates."
    : "Blue indicates a decline and orange to red an increase in the annual count. Grey cells have no temperature estimates.";
  drawYears();
}
get("show-rate").onclick = () => mapMode(false);
get("show-count").onclick = () => mapMode(true);

// Each outline follows the edges of 25 complete grid cells.
// Pixel counts are averaged after applying the daily threshold.
function boxRecord(id, col, row) {
  const outline = get(id);
  outline.style.left = col * 100 / 80 + "%";
  outline.style.top = row * 100 / 80 + "%";
  const totals = Array(42).fill(0);
  for (let i = row; i < row + 5; i++) {
    for (let j = col; j < col + 5; j++) {
      const cell = annualCells[i * 80 + j];
      for (let t = 0; t < totals.length; t++) totals[t] += cell[t + 1];
    }
  }
  const means = totals.map(n => n / 25);
  const centred = means.map((n, i) => i - (means.length - 1) / 2);
  const slope = means.reduce((sum, n, i) => sum + centred[i] * n, 0) /
    centred.reduce((sum, t) => sum + t * t, 0);
  return [10 * slope, ...means];
}

// figure.R selects the extrema over all complete windows in annual.csv.
const offshoreBox = boxRecord("box-a", 18, 31);
const coastalBox = boxRecord("box-b", 32, 56);
let compareBoxes = true;
let annualRecord;

function trendChart(id, record, selected, colour, paired) {
  const chart = get(id);
  const [rate, ...counts] = record;
  const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
  const fitted = i => mean + (i - 20.5) * rate / 10;
  const top = paired ? 240 : Math.max(180, Math.ceil(Math.max(...counts, fitted(41)) / 60) * 60);
  const bottom = paired ? 145 : 212;
  const x = i => 44 + 390 * i / 41;
  const y = n => bottom - (bottom - 13) * n / top;
  const label = (rate > 0 ? "+" : "−") + Math.abs(rate).toFixed(Math.abs(rate) < 0.1 ? 3 : 1);
  const digits = paired ? 2 : 0;
  let svg = "";
  for (let value = 0; value <= top; value += top > 300 ? 120 : 60) {
    svg += `<path d="M44 ${y(value)}H434" stroke="#c9dedd"/>
      <text x="35" y="${y(value) + 5}" text-anchor="end">${value}</text>`;
  }
  for (const date of [1982, 1990, 2000, 2010, 2023]) {
    svg += `<text x="${x(date - 1982)}" y="${bottom + 23}" text-anchor="middle">${date}</text>`;
  }
  const points = counts.map((n, i) => [x(i), y(n)]);
  svg += `<path d="M${x(selected)} 13V${bottom}" stroke="#006c69" stroke-dasharray="4 3"/>
    <polyline points="${points.join(" ")}" fill="none" stroke="#506d7b" stroke-width="1.6"/>
    <path d="M44 ${y(fitted(0))}L434 ${y(fitted(41))}" stroke="${colour}" stroke-width="3"/>`;
  for (const [i, [cx, cy]] of points.entries()) {
    svg += `<circle cx="${cx}" cy="${cy}" r="${i === selected ? 5.5 : 2.8}"
        fill="${i === selected ? "#082a3d" : "#30576c"}" stroke="white">
      <title>${1982 + i} · ${counts[i].toFixed(digits)} days</title></circle>`;
  }
  chart.innerHTML = svg;
  return label + " days per decade";
}

function drawYears() {
  const year = Number(get("year").value);
  const index = year - 1982;
  if (!countCanvas.hidden) drawCountMap(year);
  let observation;
  if (compareBoxes) {
    get("rate-a").textContent = trendChart("plot-a", offshoreBox, index, "#b43a26", true);
    get("rate-b").textContent = trendChart("plot-b", coastalBox, index, "#105c91", true);
    observation = year + " · A " + offshoreBox[index + 1].toFixed(2) +
      " · B " + coastalBox[index + 1].toFixed(2) + " days";
  } else {
    const chart = get("annual-chart");
    get("annual-location").textContent = get("location").textContent;
    if (annualRecord) {
      get("rate").textContent = trendChart("annual-chart", annualRecord, index, "#bb4425", false);
      const count = annualRecord[index + 1];
      observation = year + " · " + count + (count === 1 ? " day" : " days");
    } else {
      get("rate").textContent = "No temperature estimates";
      chart.innerHTML = '<text x="230" y="124" text-anchor="middle">Choose a coloured ocean cell</text>';
      observation = year + " · no estimates";
    }
    chart.setAttribute("aria-label", get("annual-location").textContent + ". " +
      get("rate").textContent + ". " + observation);
  }
  get("observation").textContent = observation;
  get("year").setAttribute("aria-valuetext", observation);
}

function comparisonMode(paired) {
  compareBoxes = paired;
  get("paired").setAttribute("aria-pressed", paired);
  get("single").setAttribute("aria-pressed", !paired);
  get("box-charts").hidden = !paired;
  get("pixel-chart").hidden = paired;
  get("trend-map").classList.toggle("paired", paired);
  get("trend-instructions").textContent = paired
    ? "Compare the two 5 × 5 boxes or select a pixel to inspect its record."
    : "Select a pixel or use the arrow keys to move across the grid.";
  drawYears();
}
get("year").oninput = drawYears;
get("paired").onclick = () => comparisonMode(true);
get("single").onclick = () => comparisonMode(false);

function select(x, y) {
  col = clamp(x);
  row = clamp(y);
  for (const marker of document.querySelectorAll(".surface i")) {
    marker.style.left = (col + 0.5) * 1.25 + "%";
    marker.style.top = (row + 0.5) * 1.25 + "%";
  }
  get("offshore").setAttribute("aria-pressed", row === 60 && col === 4);
  get("coast").setAttribute("aria-pressed", row === 60 && col === 36);
  get("location").textContent = (15.025 + row / 20).toFixed(3) + "° S · " +
    (10.025 + col / 20).toFixed(3) + "° E";
  annualRecord = annualCells[row * 80 + col];
  drawYears();
  const data = cells[row * 80 + col];
  if (!data) {
    get("values").textContent = "No temperature estimates for November.";
    get("series").innerHTML = '<text x="30" y="66">No daily record at this location</text>';
  } else {
    const [mean, days, ...daily] = data;
    get("values").textContent = mean.toFixed(2) + " °C mean · " + days + " of 30 days above 20 °C";
    drawSeries(daily);
  }
  get("series").setAttribute("aria-label", get("location").textContent + ". " + get("values").textContent);
}

for (const surface of surfaces) {
  surface.addEventListener("click", event => {
    if (surface === get("trend-map") && compareBoxes) comparisonMode(false);
    const bounds = surface.getBoundingClientRect();
    select(Math.floor(80 * (event.clientX - bounds.left) / bounds.width),
           Math.floor(80 * (event.clientY - bounds.top) / bounds.height));
  });
  surface.addEventListener("keydown", event => {
    const move = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
    if (!move) return;
    event.preventDefault();
    if (surface === get("trend-map") && compareBoxes) comparisonMode(false);
    select(col + move[0], row + move[1]);
  });
}
get("offshore").onclick = () => select(4, 60);
get("coast").onclick = () => select(36, 60);
select(4, 60);

// The visible table is the single source of medians for all three charts.
const notes = {
  record: ["Two counts per cell · 1982–2023",
    "For the same two maps, rzarr 3.1.2 took 49% less time than 3.1.0, while peak memory increased from 165.7 to 169.4 MiB. The NumPy calculation loaded the full field."],
  month: ["Two counts per cell · November 2019",
    "For one month of data, the in-memory xarray calculation took about 6 ms less than the Dask calculation. Scheduling tasks may account for part of that difference, although we did not time scheduling separately."],
  map: ["One daily map · 1 November 2019",
    "A single map took 1.27 ms longer with 3.1.2 than with 3.1.0 in these trials, although both versions were faster than the two Python configurations. The layout favours long histories, so a request for one map still needs every spatial chunk."]
};

function chart(task) {
  for (const button of document.querySelectorAll("#tasks button")) {
    button.setAttribute("aria-pressed", button.dataset.task === task);
  }
  const rows = Array.from(document.querySelectorAll(`#medians tr[data-task="${task}"]`),
    tr => Array.from(tr.cells, cell => cell.textContent));
  const maximum = index => Math.max(...rows.map(row => Number(row[index])));
  const bar = (row, i) => `<span><em aria-hidden="true"><b style="width:${100 * row[i] / maximum(i)}%"></b></em><strong>${row[i]}</strong></span>`;
  get("tasktitle").textContent = notes[task][0];
  get("bars").innerHTML = '<div class="bar"><div>Software</div><div>Time (ms)</div><div>Peak memory (MiB)</div></div>' +
    rows.map(row => `<div class="bar"><div>${row[1]}</div>${bar(row, 2)}${bar(row, 3)}</div>`).join("");
  get("interpretation").textContent = notes[task][1];
}
for (const button of document.querySelectorAll("#tasks button")) {
  button.onclick = () => chart(button.dataset.task);
}
chart("record");
