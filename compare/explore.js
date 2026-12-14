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
    const bounds = surface.getBoundingClientRect();
    select(Math.floor(80 * (event.clientX - bounds.left) / bounds.width),
           Math.floor(80 * (event.clientY - bounds.top) / bounds.height));
  });
  surface.addEventListener("keydown", event => {
    const move = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
    if (!move) return;
    event.preventDefault();
    select(col + move[0], row + move[1]);
  });
}
get("offshore").onclick = () => select(4, 60);
get("coast").onclick = () => select(36, 60);
select(4, 60);

// The visible table is the single source of medians for all three charts.
const notes = {
  record: ["Two counts per cell · 1982–2023",
    "The release and Dask differed by less than 1 ms in median time. The development build took about half as long as the release, with a small increase in peak memory. The NumPy calculation loaded the full field."],
  month: ["Two counts per cell · November 2019",
    "For 30 days, the in-memory xarray calculation was faster than Dask. At this scale, scheduling the tasks can take as long as the calculation. Differences of a few milliseconds have little effect on a single request."],
  map: ["One daily map · 1 November 2019",
    "The two R builds took about 30 ms each. Selecting a day uses the same reading procedure in both versions. The layout favours long histories, so a request for one map still needs every spatial chunk."]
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
