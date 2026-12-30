// Calibration charts: <canvas data-calib='{"c":"#hex","pts":[[said,happened,n],...]}'>
(function () {
  if (!window.Chart) return;
  Chart.defaults.font.family = '"Barlow", system-ui, sans-serif';
  Chart.defaults.font.size = 13;
  Chart.defaults.color = '#9aa1b0';
  var cond = { family: '"Barlow Condensed", sans-serif', size: 14, weight: '600' };
  function pc(v) { return Math.round(v * 100) + '%'; }
  function build(cv) {
    var d = JSON.parse(cv.dataset.calib);
    new Chart(cv, {
      type: 'scatter',
      data: { datasets: [
        { type: 'line', label: 'Perfectly honest', data: [{ x: .5, y: .5 }, { x: 1, y: 1 }], borderColor: '#4a5263', borderDash: [6, 6], borderWidth: 2, pointRadius: 0, order: 2 },
        { type: 'line', label: 'What happened', data: d.pts.map(function (p) { return { x: p[0], y: p[1], n: p[2] }; }), borderColor: d.c, backgroundColor: d.c, borderWidth: 2, pointRadius: 7, pointHoverRadius: 10, pointBorderColor: '#11141a', pointBorderWidth: 2, order: 1 }
      ] },
      options: {
        maintainAspectRatio: false, animation: { duration: 1100, easing: 'easeOutQuart' },
        scales: {
          x: { type: 'linear', min: .5, max: 1, title: { display: true, text: 'WHAT THE AI SAID', font: cond, color: '#9aa1b0' }, grid: { color: '#222733' }, border: { display: false }, ticks: { callback: pc, font: cond, stepSize: .1 } },
          y: { min: .4, max: 1, title: { display: true, text: 'HOW OFTEN IT HAPPENED', font: cond, color: '#9aa1b0' }, grid: { color: '#222733' }, border: { display: false }, ticks: { callback: pc, font: cond, stepSize: .1 } }
        },
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#f4f5f7', titleColor: '#111', bodyColor: '#111', titleFont: cond, bodyFont: { family: '"Barlow", sans-serif' }, cornerRadius: 0, padding: 12, displayColors: false,
            filter: function (i) { return i.datasetIndex === 1; },
            callbacks: { title: function (c) { return 'AI said ' + pc(c[0].raw.x); }, label: function (c) { return 'Happened ' + pc(c.raw.y) + ' over ' + c.raw.n.toLocaleString('en-GB') + ' matches'; } } }
        }
      }
    });
  }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { build(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('canvas[data-calib]').forEach(function (c) { io.observe(c); });
})();
