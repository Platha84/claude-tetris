'use strict';

// Skins: cada una define su paleta (índice = tipo de pieza) y cómo pintar un bloque.
// draw() recibe la esquina de la celda en píxeles; drawBlock() ya ha fijado el alpha
// y restaura el contexto después. Las variables CSS de cada skin están en style.css.

function roundedRectPath(context, x, y, w, h, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

// Textura de 6×6 "píxeles": L = luz, D = sombra, . = color base
const PIXEL_PATTERN = [
  'LLLLL.',
  'LL...D',
  'L..L.D',
  'L.D..D',
  'L....D',
  '.DDDDD',
];

const SKINS = {
  retro: {
    colors: [
      null,
      '#4dd0e1', // I - cyan
      '#ffd54f', // O - yellow
      '#ba68c8', // T - purple
      '#81c784', // S - green
      '#e57373', // Z - red
      '#64b5f6', // J - light blue
      '#ffb74d', // L - orange
      '#90a4ae', // Tuerca - gris metálico
    ],
    draw(context, x, y, size, color) {
      context.fillStyle = color;
      context.fillRect(x + 1, y + 1, size - 2, size - 2);
      // highlight
      context.fillStyle = 'rgba(255,255,255,0.12)';
      context.fillRect(x + 1, y + 1, size - 2, 4);
    },
  },

  neon: {
    colors: [
      null,
      '#00f0ff', // I
      '#fff200', // O
      '#d400ff', // T
      '#39ff14', // S
      '#ff1744', // Z
      '#2979ff', // J
      '#ff9100', // L
      '#e0f7ff', // Tuerca
    ],
    draw(context, x, y, size, color) {
      context.shadowColor = color;
      context.shadowBlur = 12;
      context.fillStyle = color;
      context.fillRect(x + 3, y + 3, size - 6, size - 6);
      // núcleo oscuro: deja el bloque como un tubo de neón
      context.shadowBlur = 0;
      context.fillStyle = 'rgba(0,0,0,0.55)';
      context.fillRect(x + 6, y + 6, size - 12, size - 12);
    },
  },

  pastel: {
    colors: [
      null,
      '#a8e6ef', // I
      '#ffe9a8', // O
      '#dcc2ee', // T
      '#c1e8c3', // S
      '#f6b8b8', // Z
      '#b9d7f7', // J
      '#ffd3ac', // L
      '#c9d3da', // Tuerca
    ],
    draw(context, x, y, size, color) {
      context.fillStyle = color;
      roundedRectPath(context, x + 1, y + 1, size - 2, size - 2, 8);
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.45)';
      roundedRectPath(context, x + 5, y + 4, size - 10, 6, 3);
      context.fill();
      context.strokeStyle = 'rgba(80,50,100,0.45)'; // mantiene visible el ghost en claro
      context.lineWidth = 1;
      roundedRectPath(context, x + 1.5, y + 1.5, size - 3, size - 3, 7.5);
      context.stroke();
    },
  },

  pixel: {
    colors: [
      null,
      '#00b8d4', // I
      '#f2c200', // O
      '#9c3fb5', // T
      '#43a047', // S
      '#d84343', // Z
      '#2f7ed8', // J
      '#ef7d00', // L
      '#78909c', // Tuerca
    ],
    draw(context, x, y, size, color) {
      context.fillStyle = color;
      context.fillRect(x, y, size, size);
      const px = size / PIXEL_PATTERN.length;
      PIXEL_PATTERN.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === '.') continue;
          context.fillStyle = row[c] === 'L' ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)';
          context.fillRect(x + c * px, y + r * px, px, px);
        }
      });
    },
  },
};
