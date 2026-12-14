// The map and the plot use the same crossings as the downloadable R figure.
(() => {
  const panel = document.getElementById("edge-explorer");
  const map = document.getElementById("edge-map");
  const chart = document.getElementById("edge-chart");
  const summary = document.getElementById("edge-summary");
  const years = document.getElementById("edge-years");
  const periods = document.getElementById("edge-periods");
  const section = -18.775;

  // The cropped map covers 38 columns and 44 rows of the original grid.
  const dx = 10;
  const dy = dx / Math.cos(18 * Math.PI / 180);
  const x = lon => 60 + (lon - 10.95) * dx / 0.05;
  const y = lat => 16 + (-16.8 - lat) * dy / 0.05;
  const line = (x1, y1, x2, y2, stroke = "#dbe5e9", extra = "") =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" ${extra}/>`;
  const label = (x, y, text, anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;

  function background(year) {
    let svg = "";
    for (let lon = 11; lon <= 12.5; lon += 0.5) {
      svg += line(x(lon), y(-16.8), x(lon), y(-19)) + label(x(lon), 499, lon + "° E");
    }
    for (let lat = -17; lat >= -19; lat -= 0.5) {
      svg += line(60, y(lat), 440, y(lat)) + label(55, y(lat) + 5, -lat + "° S", "end");
    }
    for (let row = 36; row < 80; row++) {
      for (let col = 19; col < 57; col++) {
        const pixel = annualCells[row * 80 + col];
        if (pixel && (!year || pixel[year - 1982 + 1] !== 0)) continue;
        const fill = pixel ? "#ade0ef" : "#d6dfe1";
        svg += `<rect x="${60 + (col - 19) * dx}" y="${16 + (row - 36) * dy}"
          width="${dx}" height="${dy}" fill="${fill}" shape-rendering="crispEdges"/>`;
      }
    }
    svg += line(60, y(section), 440, y(section), "#344d58", 'stroke-dasharray="5 5"');
    const stops = boundaryYears.map(({colour}, i) =>
      `<stop offset="${i / 41}" stop-color="${colour}"/>`).join("");
    svg += `<defs><linearGradient id="year-scale">${stops}</linearGradient></defs>
      <rect x="70" y="517" width="360" height="9" rx="2" fill="url(#year-scale)"/>`;
    for (const year of [1982, 1990, 2000, 2010, 2023]) {
      svg += label(70 + 360 * (year - 1982) / 41, 545, year);
    }
    return svg;
  }

  function contour({year, colour, paths}, single) {
    const parts = paths.map(path => {
      const points = path.map(([lon, lat]) => [x(lon), y(lat)]);
      if (points.length === 1) {
        return `<circle cx="${points[0][0]}" cy="${points[0][1]}" r="2" fill="${colour}"/>`;
      }
      return `<polyline points="${points.join(" ")}" fill="none"/>`;
    });
    return `<g data-year="${year}" stroke="${colour}" stroke-width="${single ? 3.2 : 2}">
      <title>${year}</title>${parts.join("")}</g>`;
  }

  function drawChart(selected) {
    const time = year => 68 + (year - 1982) * 9.25;
    const position = lon => 160 - (lon - 11.35) * 140;
    let svg = "";
    for (const lon of [11.4, 11.6, 11.8, 12, 12.2, 12.4]) {
      svg += line(62, position(lon), 454, position(lon)) +
        label(56, position(lon) + 5, lon + "° E", "end");
    }
    for (const year of [1982, 1990, 2000, 2010, 2023]) {
      svg += label(time(year), 184, year);
    }
    for (const start of [1982, 2003]) {
      const locations = boundaryYears.filter(d => d.year >= start && d.year <= start + 20 && d.lon !== null)
        .map(d => d.lon).sort((a, b) => a - b);
      const mid = locations.length / 2;
      const median = (locations[Math.floor(mid)] + locations[Math.ceil(mid) - 1]) / 2;
      svg += line(time(start), position(median), time(start + 20), position(median),
        "#183a4c", 'stroke-width="2"');
    }
    for (const d of boundaryYears) {
      if (d.lon === null) continue;
      svg += `<circle data-year="${d.year}" cx="${time(d.year)}" cy="${position(d.lon)}"
        r="5.1" stroke="white" fill="${d.colour}" opacity="${selected.includes(d) ? 1 : 0.17}">
        <title>${d.year} · ${d.lon.toFixed(3)}° E</title></circle>`;
    }
    chart.innerHTML = svg;
  }

  function show(period, year) {
    const single = Boolean(year);
    const selected = boundaryYears.filter(d => single ? d.year === year :
      period === "all" || Math.floor(d.year / 10) * 10 === Number(period));
    const observed = selected.filter(d => d.paths.length);
    map.innerHTML = background(year) + observed.map(d => contour(d, single)).join("");
    drawChart(selected);
    for (const button of periods.children) {
      button.setAttribute("aria-pressed", button.dataset.period === period);
    }
    for (const button of years.children) {
      button.setAttribute("aria-pressed", Number(button.dataset.year) === year);
    }
    if (single) {
      const d = selected[0];
      const crossing = d.lon === null ? "No crossing at 18.775° S." :
        `The boundary crossed 18.775° S at ${d.lon.toFixed(3)}° E.`;
      summary.textContent = d.zero ?
        `${year} · Light blue marks ${d.zero} pixels with zero days above 20 °C. ${crossing}` :
        `${year} · Every ocean pixel exceeded 20 °C at least once, so there was no boundary.`;
    } else {
      summary.textContent = `${observed.length} of ${selected.length} years had a boundary. Grey marks land or missing data. Dots mark isolated crossings.`;
    }
    map.setAttribute("aria-label", "One-day contours off Namibia. " + summary.textContent);
  }

  years.innerHTML = boundaryYears.map(d =>
    `<button data-year="${d.year}" class="${d.paths.length ? "has-edge" : ""}"
      style="--year:${d.colour}" aria-label="${d.year}, ${d.zero} pixels with zero exceedances">${d.year}</button>`
  ).join("");
  panel.addEventListener("click", event => {
    const target = event.target.closest("[data-year], [data-period]");
    if (target) show(target.dataset.period, Number(target.dataset.year));
  });
  show("all");
  panel.hidden = false;
})();
