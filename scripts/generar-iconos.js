/**
 * Genera los iconos y el splash de GymControl sin dependencias externas.
 * Uso: node scripts/generar-iconos.js
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const DIR_IMAGENES = path.resolve(__dirname, '..', 'assets', 'images');

const FONDO_ARRIBA = [18, 22, 15];
const FONDO_ABAJO = [7, 9, 6];
const ACENTO = [212, 255, 63];
const BLANCO = [255, 255, 255];

const PIEZAS = [
  { cx: 0.5, cy: 0.5, hw: 0.2, hh: 0.036, r: 0.03 },
  { cx: 0.265, cy: 0.5, hw: 0.046, hh: 0.175, r: 0.045 },
  { cx: 0.735, cy: 0.5, hw: 0.046, hh: 0.175, r: 0.045 },
  { cx: 0.175, cy: 0.5, hw: 0.036, hh: 0.115, r: 0.035 },
  { cx: 0.825, cy: 0.5, hw: 0.036, hh: 0.115, r: 0.035 },
];

const TABLA_CRC = (() => {
  const tabla = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabla[n] = c >>> 0;
  }
  return tabla;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = TABLA_CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function fragmento(tipo, datos) {
  const longitud = Buffer.alloc(4);
  longitud.writeUInt32BE(datos.length, 0);
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo), 0);
  return Buffer.concat([longitud, cuerpo, crc]);
}

function escribirPng(ruta, ancho, alto, colorDe) {
  const bytesPorFila = ancho * 4 + 1;
  const crudo = Buffer.alloc(bytesPorFila * alto);
  for (let y = 0; y < alto; y++) {
    crudo[y * bytesPorFila] = 0;
    for (let x = 0; x < ancho; x++) {
      const [r, g, b, a] = colorDe(x, y);
      const pos = y * bytesPorFila + 1 + x * 4;
      crudo[pos] = r;
      crudo[pos + 1] = g;
      crudo[pos + 2] = b;
      crudo[pos + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ancho, 0);
  ihdr.writeUInt32BE(alto, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    fragmento('IHDR', ihdr),
    fragmento('IDAT', zlib.deflateSync(crudo, { level: 9 })),
    fragmento('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(ruta, png);
}

function distanciaCaja(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - (hw - r);
  const dy = Math.abs(py - cy) - (hh - r);
  return (
    Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r
  );
}

function distanciaSimbolo(nx, ny, escala) {
  let distancia = Infinity;
  for (const pieza of PIEZAS) {
    const cx = 0.5 + (pieza.cx - 0.5) * escala;
    const cy = 0.5 + (pieza.cy - 0.5) * escala;
    const d = distanciaCaja(
      nx,
      ny,
      cx,
      cy,
      pieza.hw * escala,
      pieza.hh * escala,
      pieza.r * escala,
    );
    if (d < distancia) distancia = d;
  }
  return distancia;
}

function colorDeFondo(ny) {
  return FONDO_ARRIBA.map((valor, i) => Math.round(valor + (FONDO_ABAJO[i] - valor) * ny));
}

function crearGenerador({ ancho, alto, conFondo, colorSimbolo, escala, sinSimbolo }) {
  return (x, y) => {
    const nx = (x + 0.5) / ancho;
    const ny = (y + 0.5) / alto;
    const alfaSimbolo = sinSimbolo
      ? 0
      : Math.max(
          0,
          Math.min(1, 0.5 - distanciaSimbolo(nx, ny, escala) * ancho),
        );

    if (!conFondo) {
      return [...colorSimbolo, Math.round(alfaSimbolo * 255)];
    }

    const fondo = colorDeFondo(ny);
    return [
      Math.round(fondo[0] * (1 - alfaSimbolo) + colorSimbolo[0] * alfaSimbolo),
      Math.round(fondo[1] * (1 - alfaSimbolo) + colorSimbolo[1] * alfaSimbolo),
      Math.round(fondo[2] * (1 - alfaSimbolo) + colorSimbolo[2] * alfaSimbolo),
      255,
    ];
  };
}

const OBJETIVOS = [
  { archivo: 'icon.png', ancho: 1024, alto: 1024, conFondo: true, colorSimbolo: ACENTO, escala: 0.86 },
  { archivo: 'splash-icon.png', ancho: 512, alto: 512, conFondo: false, colorSimbolo: ACENTO, escala: 0.92 },
  { archivo: 'android-icon-foreground.png', ancho: 432, alto: 432, conFondo: false, colorSimbolo: ACENTO, escala: 0.72 },
  { archivo: 'android-icon-background.png', ancho: 432, alto: 432, conFondo: true, colorSimbolo: ACENTO, escala: 0, sinSimbolo: true },
  { archivo: 'android-icon-monochrome.png', ancho: 432, alto: 432, conFondo: false, colorSimbolo: BLANCO, escala: 0.72 },
  { archivo: 'favicon.png', ancho: 48, alto: 48, conFondo: true, colorSimbolo: ACENTO, escala: 0.86 },
];

for (const objetivo of OBJETIVOS) {
  const ruta = path.join(DIR_IMAGENES, objetivo.archivo);
  escribirPng(ruta, objetivo.ancho, objetivo.alto, crearGenerador(objetivo));
  console.log(`Generado ${objetivo.archivo} (${objetivo.ancho}x${objetivo.alto})`);
}
