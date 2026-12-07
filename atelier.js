// La ilustración dibuja y = x² y su suma de Riemann por la derecha.
(() => {
  const canvas = document.getElementById('integral-plot');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const left = 58;
  const bottom = 514;
  const x = value => left + value * 365;
  const y = value => bottom - value * 105;
  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  ctx.lineWidth = 1;
  ctx.strokeStyle = '#34485e';
  for (let i = 0; i <= 8; i++) line(x(i / 4), y(0), x(i / 4), y(4.35));
  for (let i = 0; i <= 8; i++) line(x(0), y(i / 2), x(2.18), y(i / 2));

  for (let i = 1; i <= 8; i++) {
    const end = i / 4;
    const top = y(end ** 2);
    const width = x(end) - x(end - 0.25);
    ctx.fillStyle = 'rgba(226,178,107,0.30)';
    ctx.strokeStyle = '#9e8057';
    ctx.fillRect(x(end - 0.25), top, width, bottom - top);
    ctx.strokeRect(x(end - 0.25), top, width, bottom - top);
  }

  ctx.strokeStyle = '#afbdd2';
  ctx.lineWidth = 2;
  line(x(0), y(0), x(2.18), y(0));
  line(x(0), y(0), x(0), y(4.35));

  ctx.strokeStyle = '#f8ce87';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x(0), y(0));
  for (let i = 1; i <= 106; i++) {
    const point = i / 50;
    ctx.lineTo(x(point), y(point ** 2));
  }
  ctx.stroke();

  ctx.fillStyle = '#cfdbed';
  ctx.font = '27px system-ui';
  ctx.fillText('0', x(0) - 25, y(0) + 36);
  ctx.fillText('1', x(1) - 7, y(0) + 36);
  ctx.fillText('2', x(2) - 7, y(0) + 36);
  ctx.fillText('4', x(0) - 27, y(4) + 9);
  ctx.fillText('x', x(2.18) + 10, y(0) + 9);
  ctx.fillText('y', x(0) - 7, y(4.35) - 17);
  ctx.font = 'italic 39px Georgia';
  ctx.fillStyle = '#ffdb9c';
  ctx.fillText('y = x²', x(1.36), y(4.05));
})();
