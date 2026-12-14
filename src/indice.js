'use strict';
/**
 * Arma el índice de anexos a partir del texto de cada página.
 * Una carátula es una página casi vacía cuyo texto empieza con "Anexo No. N: título".
 * Las páginas largas que citan un anexo en su cuerpo no cuentan.
 */
const IndiceAnexos = (() => {
  const MAX_CARATULA = 400;
  const PIE = /I10-07\s+v\.\s*\d+\s+\S+\s+Página\s+\d+(\s+de\s+\d+)?/gi;
  const CARATULA = /^Anexo\s+(?:N[°ºo.]*\s*)?(\d{1,2})\s*[:\-–]\s*(.+)$/i;
  const OTRO_ANEXO = /\bAnexo\s+(?:N[°ºo.]*\s*)?\d{1,2}\s*[:\-–]/i;

  // Informes mensuales: cada página repite arriba "“Proyecto” Informe Mensual No. 34– enero 2026"
  // y los anexos se rotulan "ANEXO 9.B" o "ANEXO 9.B.1", a veces precedidos por "9.9 ANEXOS".
  // Tras el encabezado viene el número de página impreso ("846").
  const ENCABEZADO_MENSUAL = /^.{0,240}?Informe Mensual No\.?\s*\d+\s*[–-]?\s*\p{L}+\s+\d{4}\s*(?:\d{1,5}(?![\d.])\s*)?/iu;
  const CARATULA_LETRA = /^(?:\d{1,2}\.\d{1,2}\s+ANEXOS\s+)?ANEXO\s+(\d{1,2}\.[A-Z](?:\.\d{1,2})?)\b\.?\s*[:\-–]?\s*(.+)$/;
  const MAX_TITULO = 90;

  const normalizar = (texto) => String(texto).normalize('NFKC').replace(/\s+/g, ' ').trim();
  const sinRepetidos = (texto) => normalizar(normalizar(texto).replace(PIE, ' ').replace(ENCABEZADO_MENSUAL, ''));
  const tituloCorto = (t) => (t.length <= MAX_TITULO ? t : `${t.slice(0, MAX_TITULO).replace(/\s+\S*$/, '')}…`);

  /** Distancia de un trozo al anterior, medida a lo largo y a lo ancho del renglón. */
  function desplazamiento(item, previo) {
    const [a, b, , , x, y] = previo.transform;
    const modulo = Math.hypot(a, b) || 1;
    const [ux, uy] = [a / modulo, b / modulo];
    const dx = item.transform[4] - x;
    const dy = item.transform[5] - y;
    return { avance: dx * ux + dy * uy, lateral: -dx * uy + dy * ux };
  }

  /**
   * Reconstruye el texto de una página a partir de sus trozos. Word suele partir
   * palabras y números ("2" + "5:"), así que solo se añade un espacio donde hay
   * un salto de línea o una separación visible entre trozos.
   */
  function textoDePagina(items) {
    let texto = '';
    let previo = null;
    for (const item of items) {
      if (typeof item.str !== 'string' || !Array.isArray(item.transform)) continue;
      if (previo) {
        const { avance, lateral } = desplazamiento(item, previo);
        const alto = item.height || previo.height || 1;
        const otraLinea = previo.hasEOL || Math.abs(lateral) > alto / 2;
        const hueco = avance - previo.width > alto * 0.15;
        if ((otraLinea || hueco) && !texto.endsWith(' ')) texto += ' ';
      }
      texto += item.str;
      previo = item;
    }
    // NFKC: las ligaduras del PDF ("ﬁ") pasan a letras normales, que la ficha sí admite.
    return texto.normalize('NFKC');
  }

  const MIN_HOJAS_MARCO = 4;
  const MAX_PALABRAS_MARCO = 60;

  // Una hoja que empieza con "Foto 3: …" o "ANEXO 2" trae contenido: no es el encabezado del informe.
  const ROTULO = /^(?:foto|imagen|figura|ilustraci|anexo|ap[eé]ndice|tabla|cuadro|gr[aá]fic)/i;

  /** Cuántas palabras iniciales (los números no cuentan) repite la mayoría de las hojas, y cuáles. */
  function inicioRepetido(hojas) {
    const claves = hojas.map((palabras) => palabras.slice(0, MAX_PALABRAS_MARCO).map((p) => p.replace(/\d+/g, '#')));
    let grupo = claves;
    let comun = [];
    while (comun.length < MAX_PALABRAS_MARCO) {
      const k = comun.length;
      const cuenta = new Map();
      for (const c of grupo) if (c.length > k) cuenta.set(c[k], (cuenta.get(c[k]) || 0) + 1);
      const [palabra, veces] = [...cuenta].sort((a, b) => b[1] - a[1])[0] || ['', 0];
      if (veces < MIN_HOJAS_MARCO || veces < hojas.length / 2 || ROTULO.test(palabra)) break;
      comun = [...comun, palabra];
      grupo = grupo.filter((c) => c[k] === palabra);
    }
    return (palabras) => comun.length > 0 && comun.every((p, i) => (palabras[i] || '').replace(/\d+/g, '#') === p) ? comun.length : 0;
  }

  /** Texto de cada página sin el encabezado ni el pie que se repiten, sea cual sea el formato del informe. */
  function sinMarco(textos) {
    const hojas = textos.map((t) => normalizar(t).split(' ').filter(Boolean));
    const arriba = inicioRepetido(hojas);
    const cuerpo = hojas.map((h) => h.slice(arriba(h)));
    const alReves = cuerpo.map((h) => [...h].reverse());
    const abajo = inicioRepetido(alReves);
    return cuerpo.map((h, i) => h.slice(0, h.length - abajo(alReves[i])).join(' '));
  }

  // Otras carátulas: "ANEXO 1", "Anexo N° 2. Permisos", "ANEXO III", "APÉNDICE B – Actas", "11.2 ANEXO 2 …".
  const NUMERO_ANEXO = '(?:N(?:ro|[°ºo.])*\\s*)?(\\d{1,2}(?:\\.[A-Z\\d]{1,2})*|[IVX]{1,5}|[A-Z])(?![\\p{L}\\d])';
  const PALABRA_ANEXO = '(?:ANEXO|Anexo|AP[EÉ]NDICE|Ap[eé]ndice)';
  const CARATULA_GENERAL = new RegExp(`^(?:[\\d.]+\\s+(?:ANEXOS?\\s+(?=ANEXO))?)?${PALABRA_ANEXO}\\s+${NUMERO_ANEXO}\\s*[:.–-]*\\s*(.*)$`, 'u');
  const CARATULA_AL_FINAL = new RegExp(`^(.{4,120}?)[\\s:.–-]*${PALABRA_ANEXO}\\s+${NUMERO_ANEXO}$`, 'u');
  const CITA_ANEXO = new RegExp(`${PALABRA_ANEXO}\\s+${NUMERO_ANEXO}\\s*[:.–-]*\\s*(.*?)(?=[\\s.]*(?:\\.{4,}|${PALABRA_ANEXO}\\s|$))`, 'gu');

  function detectarGeneral(textos) {
    const hojas = sinMarco(textos);
    const enLista = new Map(); // títulos tomados de la lista de anexos, para las carátulas que solo dicen "ANEXO 1"
    const esLista = hojas.map((t) => {
      const citas = [...t.matchAll(CITA_ANEXO)];
      const distintos = new Set(citas.map((c) => c[1]));
      if (distintos.size < 2 || !(t.length < 1500 || /\.{6}/.test(t))) return false;
      for (const [, n, titulo] of citas) if (titulo.trim().length > 3 && !enLista.has(n)) enLista.set(n, titulo.trim());
      return true;
    });
    const anexos = [];
    const vistos = new Map(); // número -> si la carátula es segura
    hojas.forEach((t, i) => {
      if (esLista[i] || t.length >= MAX_CARATULA && !/^(?:[\d.]+\s+)?(?:ANEXO|APÉNDICE)\s/.test(t)) return;
      const inicio = t.match(CARATULA_GENERAL);
      const final = inicio ? null : t.match(CARATULA_AL_FINAL);
      if (!inicio && !final) return;
      const numero = inicio ? inicio[1] : final[2];
      const titulo = (inicio ? inicio[2] : final[1]).trim();
      if (vistos.get(numero) || /^\p{Ll}/u.test(titulo)) return; // "Anexo 1 se presenta…" es una frase
      if (final && (vistos.has(numero) || /\s(?:en|el|la|los|del?|al|ver|y|con|según)$/i.test(titulo))) return; // "…se presenta en el Anexo 1"
      if (inicio && vistos.has(numero)) anexos.splice(anexos.findIndex((a) => a.numero === numero), 1);
      vistos.set(numero, Boolean(inicio));
      const nombre = tituloCorto(enLista.get(numero) || titulo || 'Sin título');
      anexos.push({ numero, titulo: nombre, pagina: i + 1, noAplica: /NO\s+APLICA/i.test(`${nombre} ${titulo}`) });
    });
    return anexos;
  }

  /** Primero los formatos conocidos; si no hay ninguno, las carátulas de cualquier otro informe. */
  const detectar = (textos) => {
    const conocidos = detectarConocidos(textos);
    return conocidos.length ? conocidos : detectarGeneral(textos);
  };

  function detectarConocidos(textos) {
    const anexos = [];
    const vistos = new Set();
    textos.forEach((texto, i) => {
      const limpio = sinRepetidos(texto);
      // La carátula con letra se reconoce porque la página empieza con ella, aunque traiga más texto.
      const letra = limpio.match(CARATULA_LETRA);
      if (letra) {
        // Una lista de anexos nombra otros anexos principales; una carátula solo trae sus propios subanexos.
        const principal = letra[1].split('.').slice(0, 2).join('.');
        const otros = [...letra[2].matchAll(/\bANEXO\s+(\d{1,2}\.[A-Z])/g)].some((m) => m[1] !== principal);
        if (otros || vistos.has(letra[1])) return;
        vistos.add(letra[1]);
        const titulo = tituloCorto(letra[2].split(/\s+ANEXO\s+\d/)[0]); // sin el subanexo que sigue en la misma página
        anexos.push({ numero: letra[1], titulo, pagina: i + 1, noAplica: /NO\s+APLICA/i.test(titulo) });
        return;
      }
      if (limpio.length >= MAX_CARATULA) return;
      const m = limpio.match(CARATULA);
      // Una lista de anexos no es carátula, y solo cuenta la primera aparición de cada número.
      if (!m || OTRO_ANEXO.test(m[2]) || vistos.has(m[1])) return;
      vistos.add(m[1]);
      anexos.push({
        numero: Number(m[1]),
        titulo: m[2],
        pagina: i + 1,
        noAplica: /NO\s+APLICA/i.test(m[2]),
      });
    });
    return anexos;
  }

  /** Una página tiene "cuerpo" si trae texto real, además del pie. */
  function tieneCuerpo(texto) {
    return sinRepetidos(texto).length >= 300;
  }

  return { detectar, sinMarco, tieneCuerpo, textoDePagina };
})();

if (typeof module !== 'undefined') module.exports = IndiceAnexos;
