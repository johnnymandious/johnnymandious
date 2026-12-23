// Hover, tap and arrow-key readout for the ECI chart. The table under the chart is the data source.
(() => {
  const plot = document.querySelector('.eci-plot');
  const points = [...document.querySelectorAll('.eci-data tbody tr')].reverse().map(row => {
    const [date, model, score, range, company] = [...row.children].map(cell => cell.textContent);
    return {x: Number(row.dataset.x), y: Number(row.dataset.y), date, model, company, score, range};
  });
  if (!plot || !points.length) return;

  const make = (tag, className) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  };
  const cross = make('span', 'eci-cross');
  const mark = make('span', 'eci-mark');
  const tip = make('div', 'eci-tip');
  const score = make('b');
  const model = make('strong');
  const detail = make('span');
  tip.setAttribute('role', 'status');
  tip.append(score, model, detail);
  plot.append(cross, mark, tip);
  let current = points.length - 1;

  function hide() {
    cross.hidden = mark.hidden = tip.hidden = true;
  }

  function show(index) {
    current = index;
    const point = points[index];
    cross.hidden = mark.hidden = tip.hidden = false;
    cross.style.left = mark.style.left = `${point.x}%`;
    mark.style.top = `${point.y}%`;
    score.textContent = point.score;
    model.textContent = point.model;
    detail.textContent = `${point.company} · ${point.date}`;
    // Sit beside the crosshair, on whichever side has room.
    const width = plot.clientWidth;
    const x = point.x / 100 * width;
    const left = x + 12 + tip.offsetWidth <= width ? x + 12 : x - 12 - tip.offsetWidth;
    tip.style.left = `${Math.max(0, left)}px`;
  }

  function nearest(event) {
    const box = plot.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    // Mostly by date. Height only separates records set days apart.
    const distance = point => Math.hypot(point.x / 100 * box.width - x, (point.y / 100 * box.height - y) * 0.3);
    return points.reduce((best, point, index) => distance(point) < distance(points[best]) ? index : best, 0);
  }

  hide();
  // An img hides its children from screen readers, which would silence the readout.
  plot.setAttribute('role', 'group');
  plot.tabIndex = 0;
  plot.addEventListener('pointermove', event => show(nearest(event)));
  plot.addEventListener('pointerdown', event => show(nearest(event)));
  plot.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') hide();
  });
  plot.addEventListener('focus', () => {
    if (plot.matches(':focus-visible')) show(current);
  });
  plot.addEventListener('blur', hide);
  plot.addEventListener('keydown', event => {
    const move = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: points.length - 1}[event.key];
    if (event.key === 'Escape') hide();
    if (move === undefined) return;
    event.preventDefault();
    show(Math.min(points.length - 1, Math.max(0, move)));
  });
})();
