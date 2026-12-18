#!/usr/bin/env node
/**
 * Auditoría automática de diseño de GymControl (solo lectura).
 * Uso: node scripts/auditar-diseno.js [--json]
 *
 * Revisa contraste WCAG de los tokens, colores y tamaños hardcodeados,
 * iconos de Ionicons, textos en inglés y etiquetas de accesibilidad básicas.
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const TOKENS = path.join(RAIZ, 'src', 'presentation', 'theme', 'tokens.ts');
const DIRECTORIOS_UI = [
  path.join(RAIZ, 'src', 'presentation'),
  path.join(RAIZ, 'src', 'app'),
];
const EXCLUIR_COLORES = new Set([normalizar(TOKENS)]);
const EXCLUIR_FONT_SIZE = new Set([
  normalizar(path.join(RAIZ, 'src', 'presentation', 'components', 'atoms', 'AppText.tsx')),
]);
const GLYPHMAP = path.join(
  RAIZ,
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons',
  'glyphmaps',
  'Ionicons.json',
);

const FONDOS = ['bg', 'bgElevated', 'surface', 'surfaceAlt', 'surfaceHigh'];
const TEXTOS = ['text', 'textMuted', 'textSubtle', 'accent', 'warning', 'danger', 'info', 'violet'];
const PARES_SEMANTICOS = [
  ['warning', 'warningSoft'],
  ['danger', 'dangerSoft'],
  ['info', 'infoSoft'],
  ['violet', 'violetSoft'],
  ['accent', 'accentSoft'],
];

const PALABRAS_INGLESAS = new Set([
  'save', 'cancel', 'delete', 'search', 'loading', 'submit', 'close', 'back', 'next', 'done',
  'settings', 'profile', 'home', 'clients', 'attendance', 'add', 'new', 'edit', 'name', 'phone',
  'email', 'price', 'duration', 'today', 'yesterday', 'week', 'month', 'year', 'success',
  'warning', 'confirm', 'undo', 'enter', 'exit', 'login', 'logout', 'update', 'create', 'remove',
  'details', 'member', 'members', 'dashboard', 'sign', 'plans',
]);

function normalizar(ruta) {
  return path.resolve(ruta).toLowerCase();
}

function aRelativa(ruta) {
  return path.relative(RAIZ, ruta).replace(/\\/g, '/');
}

function listarArchivos(directorio, extensiones) {
  const resultado = [];
  if (!fs.existsSync(directorio)) return resultado;
  for (const entrada of fs.readdirSync(directorio, { withFileTypes: true })) {
    const completa = path.join(directorio, entrada.name);
    if (entrada.isDirectory()) resultado.push(...listarArchivos(completa, extensiones));
    else if (extensiones.some((ext) => entrada.name.endsWith(ext))) resultado.push(completa);
  }
  return resultado;
}

function contarLinea(src, indice) {
  return src.slice(0, indice).split('\n').length;
}

function leerTokens() {
  const src = fs.readFileSync(TOKENS, 'utf8');
  const colors = {};
  const bloque = src.match(/export const colors = \{([\s\S]*?)\} as const;/);
  if (bloque) {
    for (const coincidencia of bloque[1].matchAll(/^\s*(\w+):\s*'([^']+)',?\s*$/gm)) {
      colors[coincidencia[1]] = coincidencia[2];
    }
  }
  const bloquePlanes = src.match(/export const coloresPlanes = \[([\s\S]*?)\];/);
  const coloresPlanes = bloquePlanes
    ? [...bloquePlanes[1].matchAll(/'([^']+)'/g)].map((coincidencia) => coincidencia[1])
    : [];
  return { colors, coloresPlanes };
}

function parsearColor(valor) {
  if (!valor) return null;
  if (valor.startsWith('#')) {
    let hex = valor.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length !== 6) return null;
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1,
    };
  }
  const coincidencia = valor.match(/rgba?\(([^)]+)\)/);
  if (!coincidencia) return null;
  const partes = coincidencia[1].split(',').map((parte) => parseFloat(parte.trim()));
  if (partes.length < 3 || partes.some((n) => Number.isNaN(n))) return null;
  return { r: partes[0], g: partes[1], b: partes[2], a: partes.length > 3 ? partes[3] : 1 };
}

function componer(primerPlano, fondo) {
  return {
    r: primerPlano.r * primerPlano.a + fondo.r * (1 - primerPlano.a),
    g: primerPlano.g * primerPlano.a + fondo.g * (1 - primerPlano.a),
    b: primerPlano.b * primerPlano.a + fondo.b * (1 - primerPlano.a),
    a: 1,
  };
}

function luminancia(color) {
  const canal = (valor) => {
    const s = valor / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(color.r) + 0.7152 * canal(color.g) + 0.0722 * canal(color.b);
}

function ratioContraste(a, b) {
  const la = luminancia(a);
  const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function evaluarContraste({ colors, coloresPlanes }) {
  const resultados = [];
  const evaluar = (primerPlano, fondo, contexto, umbralNormal = 4.5, umbralGrande = 3.0) => {
    const colorFg = parsearColor(primerPlano);
    const colorBg = parsearColor(fondo);
    if (!colorFg || !colorBg) return;
    const ratio = Number(ratioContraste(colorFg, colorBg).toFixed(2));
    const aaNormal = ratio >= umbralNormal;
    const aaGrande = ratio >= umbralGrande;
    resultados.push({
      primerPlano,
      fondo,
      contexto,
      ratio,
      aaNormal,
      aaGrande,
      severidad: aaNormal ? null : aaGrande ? 'alta' : 'critica',
    });
  };

  for (const texto of TEXTOS) {
    for (const fondo of FONDOS) {
      if (!colors[texto] || !colors[fondo]) continue;
      evaluar(colors[texto], colors[fondo], `${texto} sobre ${fondo}`);
    }
  }

  if (colors.accentText && colors.accent) {
    evaluar(colors.accentText, colors.accent, 'accentText sobre accent (botón primario)');
  }

  for (const [texto, soft] of PARES_SEMANTICOS) {
    if (!colors[texto] || !colors[soft] || !colors.surface) continue;
    const fondoCompuesto = componer(parsearColor(colors[soft]), parsearColor(colors.surface));
    const colorFg = parsearColor(colors[texto]);
    const ratio = Number(ratioContraste(colorFg, fondoCompuesto).toFixed(2));
    resultados.push({
      primerPlano: texto,
      fondo: `${soft} sobre surface`,
      contexto: `badge/banner: ${texto} sobre ${soft} compuesto sobre surface`,
      ratio,
      aaNormal: ratio >= 4.5,
      aaGrande: ratio >= 3.0,
      severidad: ratio >= 4.5 ? null : ratio >= 3.0 ? 'alta' : 'critica',
    });
  }

  for (const color of coloresPlanes) {
    const fondo = parsearColor(colors.surface);
    const fg = parsearColor(color);
    if (!fondo || !fg) continue;
    const ratio = Number(ratioContraste(fg, fondo).toFixed(2));
    resultados.push({
      primerPlano: color,
      fondo: 'surface',
      contexto: 'color de plan sobre surface (texto grande/acento)',
      ratio,
      aaNormal: ratio >= 4.5,
      aaGrande: ratio >= 3.0,
      severidad: ratio >= 3.0 ? null : 'media',
    });
  }

  return resultados;
}

function buscarColoresHardcodeados(archivos) {
  const hallazgos = [];
  const regex = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
  for (const archivo of archivos) {
    if (EXCLUIR_COLORES.has(normalizar(archivo))) continue;
    const src = fs.readFileSync(archivo, 'utf8');
    src.split('\n').forEach((linea, indice) => {
      const limpia = linea.trim();
      if (limpia.startsWith('//') || limpia.startsWith('*')) return;
      for (const coincidencia of linea.matchAll(regex)) {
        hallazgos.push({
          archivo: aRelativa(archivo),
          linea: indice + 1,
          valor: coincidencia[0],
          codigo: limpia.slice(0, 140),
        });
      }
    });
  }
  return hallazgos;
}

function buscarFontSize(archivos) {
  const hallazgos = [];
  const regex = /fontSize:\s*([0-9]+(?:\.[0-9]+)?)/g;
  for (const archivo of archivos) {
    if (EXCLUIR_FONT_SIZE.has(normalizar(archivo))) continue;
    const src = fs.readFileSync(archivo, 'utf8');
    src.split('\n').forEach((linea, indice) => {
      for (const coincidencia of linea.matchAll(regex)) {
        hallazgos.push({
          archivo: aRelativa(archivo),
          linea: indice + 1,
          valor: coincidencia[1],
          codigo: linea.trim().slice(0, 140),
        });
      }
    });
  }
  return hallazgos;
}

function validarIconos(archivos) {
  if (!fs.existsSync(GLYPHMAP)) {
    return { disponible: false, usados: 0, invalidos: [] };
  }
  const glyphmap = JSON.parse(fs.readFileSync(GLYPHMAP, 'utf8'));
  const usados = new Set();
  const invalidos = [];

  for (const archivo of archivos) {
    const src = fs.readFileSync(archivo, 'utf8');
    const literales = [];

    for (const bloque of src.matchAll(/<Ionicons\b[\s\S]*?\/>/g)) {
      const prop = bloque[0].match(/\bname=(?:"([^"]+)"|\{([^}]+)\})/);
      if (!prop) continue;
      if (prop[1]) literales.push({ nombre: prop[1], indice: bloque.index });
      else {
        for (const m of prop[2].matchAll(/'([a-z0-9-]+)'|"([a-z0-9-]+)"/g)) {
          literales.push({ nombre: m[1] || m[2], indice: bloque.index });
        }
      }
    }

    for (const prop of src.matchAll(/\bicono=(?:"([^"]+)"|\{([^}]+)\})/g)) {
      if (prop[1]) literales.push({ nombre: prop[1], indice: prop.index });
      else {
        for (const m of prop[2].matchAll(/'([a-z0-9-]+)'|"([a-z0-9-]+)"/g)) {
          literales.push({ nombre: m[1] || m[2], indice: prop.index });
        }
      }
    }

    for (const { nombre, indice } of literales) {
      usados.add(nombre);
      if (!(nombre in glyphmap)) {
        invalidos.push({
          archivo: aRelativa(archivo),
          linea: contarLinea(src, indice),
          icono: nombre,
        });
      }
    }
  }

  return { disponible: true, usados: usados.size, invalidos };
}

function fechaLocal() {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

function buscarTextosEnIngles(archivos) {
  const hallazgos = [];
  const regexJsx = />([^<>{}]*[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][^<>{}]*)</g;
  const regexProp = /\b(?:titulo|etiqueta|placeholder|mensaje|texto|pista|eyebrow|subtitulo|ayuda|label|etiquetaAccesible)=(?:"([^"]+)"|\{[^}]*?'([^']+)'[^}]*?\})/g;
  const regexObjeto = /\b(?:etiqueta|titulo|placeholder|mensaje|texto|pista):\s*'([^']+)'/g;
  const PARECE_CODIGO = /[;='"?()]|=>|&&|\|\||\bconst\b|\breturn\b/;

  for (const archivo of archivos) {
    const src = fs.readFileSync(archivo, 'utf8');
    const candidatos = [];

    for (const m of src.matchAll(regexJsx)) {
      const texto = m[1].replace(/\s+/g, ' ').trim();
      if (texto && !PARECE_CODIGO.test(texto)) candidatos.push({ texto, indice: m.index });
    }
    for (const m of src.matchAll(regexProp)) {
      candidatos.push({ texto: m[1] || m[2], indice: m.index });
    }
    for (const m of src.matchAll(regexObjeto)) {
      candidatos.push({ texto: m[1], indice: m.index });
    }

    const vistos = new Set();
    for (const { texto, indice } of candidatos) {
      const palabras = (texto.toLowerCase().match(/[a-z]+/g) || []).filter((palabra) =>
        PALABRAS_INGLESAS.has(palabra),
      );
      if (palabras.length === 0) continue;
      const clave = `${indice}:${texto}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      hallazgos.push({
        archivo: aRelativa(archivo),
        linea: contarLinea(src, indice),
        texto: texto.slice(0, 100),
        palabras: [...new Set(palabras)],
      });
    }
  }
  return hallazgos;
}

function extraerEtiquetasApertura(src, nombreComponente) {
  const etiquetas = [];
  const regex = new RegExp(`<${nombreComponente}\\b`, 'g');
  let coincidencia;
  while ((coincidencia = regex.exec(src))) {
    let i = coincidencia.index + coincidencia[0].length;
    let profundidad = 0;
    let comilla = null;
    while (i < src.length) {
      const c = src[i];
      if (comilla) {
        if (c === comilla && src[i - 1] !== '\\') comilla = null;
      } else if (c === '"' || c === "'" || c === '`') {
        comilla = c;
      } else if (c === '{') {
        profundidad++;
      } else if (c === '}') {
        profundidad--;
      } else if (c === '>' && profundidad === 0) {
        break;
      }
      i++;
    }
    etiquetas.push({
      texto: src.slice(coincidencia.index, i + 1),
      linea: contarLinea(src, coincidencia.index),
    });
  }
  return etiquetas;
}

function buscarAccesibilidad(archivos) {
  const hallazgos = [];
  for (const archivo of archivos) {
    const src = fs.readFileSync(archivo, 'utf8');
    const relativa = aRelativa(archivo);

    for (const etiqueta of extraerEtiquetasApertura(src, 'Pressable')) {
      if (!etiqueta.texto.includes('accessibilityRole') && !etiqueta.texto.includes('accessibilityLabel')) {
        hallazgos.push({
          archivo: relativa,
          linea: etiqueta.linea,
          componente: 'Pressable',
          severidad: 'alta',
          motivo: 'sin accessibilityRole ni accessibilityLabel',
        });
      }
    }

    for (const etiqueta of extraerEtiquetasApertura(src, 'IconButton')) {
      if (!etiqueta.texto.includes('etiquetaAccesible')) {
        hallazgos.push({
          archivo: relativa,
          linea: etiqueta.linea,
          componente: 'IconButton',
          severidad: 'alta',
          motivo: 'sin etiquetaAccesible',
        });
      }
    }

    for (const etiqueta of extraerEtiquetasApertura(src, 'Switch')) {
      if (!etiqueta.texto.includes('accessibilityLabel')) {
        hallazgos.push({
          archivo: relativa,
          linea: etiqueta.linea,
          componente: 'Switch',
          severidad: 'alta',
          motivo: 'sin accessibilityLabel',
        });
      }
    }

    for (const etiqueta of extraerEtiquetasApertura(src, 'Input')) {
      if (!etiqueta.texto.includes('accessibilityLabel')) {
        hallazgos.push({
          archivo: relativa,
          linea: etiqueta.linea,
          componente: 'Input',
          severidad: 'media',
          motivo: 'el campo no recibe accessibilityLabel (la etiqueta visual no está asociada)',
        });
      }
    }

    for (const etiqueta of extraerEtiquetasApertura(src, 'Card')) {
      if (etiqueta.texto.includes('onPress') && !etiqueta.texto.includes('etiquetaAccesible')) {
        hallazgos.push({
          archivo: relativa,
          linea: etiqueta.linea,
          componente: 'Card',
          severidad: 'media',
          motivo: 'Card con onPress sin etiquetaAccesible',
        });
      }
    }
  }
  return hallazgos;
}

function contarVariantes(archivo, regex) {
  if (!fs.existsSync(archivo)) return [];
  const src = fs.readFileSync(archivo, 'utf8');
  const bloque = src.match(regex);
  if (!bloque) return [];
  return [...bloque[0].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

function inventario(archivos) {
  const archivosApp = listarArchivos(path.join(RAIZ, 'src', 'app'), ['.tsx']);
  const pantallas = archivosApp.filter((archivo) => !path.basename(archivo).startsWith('_'));
  const contarComponentes = (nivel) =>
    listarArchivos(path.join(RAIZ, 'src', 'presentation', 'components', nivel), ['.tsx']).length;

  return {
    archivosAnalizados: archivos.length,
    pantallas: pantallas.length,
    componentes: {
      atoms: contarComponentes('atoms'),
      molecules: contarComponentes('molecules'),
      organisms: contarComponentes('organisms'),
      templates: contarComponentes('templates'),
    },
    variantes: {
      texto: contarVariantes(
        path.join(RAIZ, 'src', 'presentation', 'components', 'atoms', 'AppText.tsx'),
        /export type VarianteTexto =[\s\S]*?;/,
      ),
      boton: contarVariantes(
        path.join(RAIZ, 'src', 'presentation', 'components', 'atoms', 'Button.tsx'),
        /export type VarianteBoton =[^;]*;/,
      ),
      tamanoBoton: contarVariantes(
        path.join(RAIZ, 'src', 'presentation', 'components', 'atoms', 'Button.tsx'),
        /export type TamanoBoton =[^;]*;/,
      ),
      badgeTonos: contarVariantes(
        path.join(RAIZ, 'src', 'presentation', 'utils', 'estado.ts'),
        /export type TonoBadge =[^;]*;/,
      ),
    },
  };
}

function main() {
  const archivos = DIRECTORIOS_UI.flatMap((directorio) => listarArchivos(directorio, ['.ts', '.tsx']));
  const tokens = leerTokens();
  const contraste = evaluarContraste(tokens);
  const colores = buscarColoresHardcodeados(archivos);
  const fontSize = buscarFontSize(archivos);
  const iconos = validarIconos(archivos);
  const textos = buscarTextosEnIngles(archivos);
  const accesibilidad = buscarAccesibilidad(archivos);

  const fallosContraste = contraste.filter((par) => par.severidad !== null);
  const resumen = {
    fallosContrasteAA: fallosContraste.filter((par) => !par.aaNormal).length,
    fallosContrasteGraves: fallosContraste.filter((par) => par.severidad === 'critica').length,
    coloresHardcodeados: colores.length,
    fontSizeFueraDeTokens: fontSize.length,
    iconosInvalidos: iconos.invalidos.length,
    textosEnIngles: textos.length,
    accesibilidadAlta: accesibilidad.filter((h) => h.severidad === 'alta').length,
    accesibilidadMedia: accesibilidad.filter((h) => h.severidad === 'media').length,
  };

  const informe = {
    fecha: fechaLocal(),
    inventario: inventario(archivos),
    contraste,
    hallazgos: { colores, fontSize, iconos, textos, accesibilidad },
    resumen,
  };

  if (process.argv.includes('--json')) {
    process.stdout.write(`${JSON.stringify(informe, null, 2)}\n`);
    return;
  }

  const lineas = [];
  lineas.push('GymControl · Auditoría de diseño automática');
  lineas.push(`Fecha: ${informe.fecha}`);
  lineas.push(`Archivos analizados: ${informe.inventario.archivosAnalizados}`);
  lineas.push(
    `Inventario: ${informe.inventario.pantallas} pantallas · ${informe.inventario.componentes.atoms} átomos · ${informe.inventario.componentes.molecules} moléculas · ${informe.inventario.componentes.organisms} organismos · ${informe.inventario.componentes.templates} template(s)`,
  );
  lineas.push('');
  lineas.push('CONTRASTE (WCAG AA: 4.5 texto normal / 3.0 texto grande)');
  for (const par of contraste) {
    const estado = par.severidad === null ? 'OK   ' : par.aaGrande ? 'FALLA' : 'GRAVE';
    lineas.push(
      `  ${estado} ${par.ratio.toFixed(2).padStart(6)}:1  ${par.contexto}`,
    );
  }
  lineas.push('');
  lineas.push(`COLORES HARDCODEADOS (${colores.length})`);
  for (const h of colores) lineas.push(`  ${h.archivo}:${h.linea}  ${h.valor}  ${h.codigo}`);
  lineas.push('');
  lineas.push(`FONT SIZE FUERA DE AppText (${fontSize.length})`);
  for (const h of fontSize) lineas.push(`  ${h.archivo}:${h.linea}  fontSize: ${h.valor}`);
  lineas.push('');
  lineas.push(`ICONOS IONICONS (${iconos.disponible ? `${iconos.usados} usados, ${iconos.invalidos.length} inválidos` : 'glyphmap no disponible'})`);
  for (const h of iconos.invalidos) lineas.push(`  ${h.archivo}:${h.linea}  icono inválido: ${h.icono}`);
  lineas.push('');
  lineas.push(`TEXTOS EN INGLÉS (${textos.length})`);
  for (const h of textos) lineas.push(`  ${h.archivo}:${h.linea}  "${h.texto}"  [${h.palabras.join(', ')}]`);
  lineas.push('');
  lineas.push(`ACCESIBILIDAD (${accesibilidad.length})`);
  for (const h of accesibilidad) {
    lineas.push(`  [${h.severidad}] ${h.archivo}:${h.linea}  <${h.componente}>  ${h.motivo}`);
  }
  lineas.push('');
  lineas.push('RESUMEN');
  lineas.push(`  Fallos de contraste AA: ${resumen.fallosContrasteAA} (graves: ${resumen.fallosContrasteGraves})`);
  lineas.push(`  Colores hardcodeados: ${resumen.coloresHardcodeados}`);
  lineas.push(`  fontSize fuera de tokens: ${resumen.fontSizeFueraDeTokens}`);
  lineas.push(`  Iconos inválidos: ${resumen.iconosInvalidos}`);
  lineas.push(`  Textos en inglés: ${resumen.textosEnIngles}`);
  lineas.push(
    `  Accesibilidad: ${resumen.accesibilidadAlta} alta(s), ${resumen.accesibilidadMedia} media(s)`,
  );

  process.stdout.write(`${lineas.join('\n')}\n`);
}

main();
