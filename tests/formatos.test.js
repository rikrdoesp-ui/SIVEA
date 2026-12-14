'use strict';
// Mensuales de contratistas distintos: cada uno arma su informe a su manera. Textos inventados.
const test = require('node:test');
const assert = require('node:assert/strict');
const Evidencia = require('../src/evidencia.js');
const IndiceAnexos = require('../src/indice.js');
const catalogo = require('../src/catalogo-mensual.json');

const ids = catalogo.secciones.filter((s) => !s.numerico).flatMap((s) => s.items).map((i) => i.id);
const relleno = ' Texto corrido del informe sobre las labores del mes en el frente de trabajo.'.repeat(4);
function leer(textos) {
  const anexos = IndiceAnexos.detectar(textos);
  return { anexos, datos: Evidencia.datosDelInforme(textos), r: Evidencia.sugerir(ids, textos, anexos), lista: Evidencia.listaProbable(textos, 'mensual-r-pa03-20') };
}
const conMarco = (marco, paginas) => paginas.map((t, i) => `${marco} Página ${i + 1} de ${paginas.length} ${t}`);

test('fotos con pie y secciones de la tabla de contenido, sin anexos separados', () => {
  const { anexos, r, datos, lista } = leer(conMarco('INFORME MENSUAL N°6 GESTIÓN AMBIENTAL Versión: 2', [
    'PERIODO 27 JUNIO 2026 - 26 JULIO 2026 CONTRATISTA: CONSORCIO ABC-XY Versión Fecha',
    'TABLA DE CONTENIDO 1 ALCANCE ........ 3 2 ACTIVIDADES ........ 4 2.1 Charlas Ambientales ........ 4 3 CRONOGRAMA ........ 5',
    `1 ALCANCE Se aplica el control de vectores en Arraiján.${relleno}`,
    `2 ACTIVIDADES Limpieza de las letrinas.${relleno} 2.1 Charlas Ambientales Se dictaron dos charlas ambientales.${relleno}`,
    `3 CRONOGRAMA Próximo mes: control de polvo.${relleno}`,
    'Foto No 1 Charla semanal 14 de julio Foto No 2 Reunión de seguimiento con UCP',
  ]));
  assert.equal(anexos.length, 0);
  assert.equal(lista, 'mensual-r-pa03-20');
  assert.deepEqual([datos.contratista, datos.mes], ['CONSORCIO ABC-XY', 'JULIO-26']);
  assert.deepEqual(r['mB-06'].secciones.map(({ pagina, titulo }) => ({ pagina, titulo })), [{ pagina: 4, titulo: '2.1 Charlas Ambientales' }, { pagina: 6, titulo: 'Foto 1: Charla semanal 14 de julio' }]);
  assert.deepEqual(r['mA-01'].paginas, [6]);
  assert.equal(r['mB-14'].secciones[0].titulo, '2 ACTIVIDADES');
  assert.deepEqual(r['mB-17'].paginas, []); // el alcance nombra el tema, no es evidencia
  assert.deepEqual(r['mB-04'].paginas, []); // tampoco lo programado para después
});

test('anexos numerados de otras formas, con encabezado repetido', () => {
  for (const [uno, dos] of [['ANEXO 1.', 'ANEXO 2.'], ['Anexo N° 1 -', 'Anexo N° 2 -'], ['ANEXO I:', 'ANEXO II:'], ['APÉNDICE A –', 'APÉNDICE B –']]) {
    const { anexos, r } = leer(conMarco('Constructora Equis, S.A. Informe Ambiental Mensual', [
      'Proyecto: Construcción del Colector Norte PERÍODO: 1 al 31 de agosto de 2026',
      `Resumen.${relleno}`, `${uno} Actas de reunión`, 'acta', `${dos} Limpieza de baños portátiles`, 'recibo', 'recibo',
    ]));
    assert.deepEqual(anexos.map((a) => [a.titulo, a.pagina]), [['Actas de reunión', 3], ['Limpieza de baños portátiles', 5]], uno);
    assert.deepEqual(r['mA-01'].anexos.map((a) => a.pagina), [3], uno);
    assert.deepEqual(r['mB-14'].anexos.map((a) => a.pagina), [5], uno);
  }
});

test('la carátula que solo dice "ANEXO 1" toma su título de la lista de anexos', () => {
  const { anexos } = leer(['portada', 'LISTA DE ANEXOS Anexo 1. Permisos ambientales ........ 5 Anexo 2. Fumigación ........ 8', `cuerpo${relleno} Ver Anexo 1.`, 'ANEXO 1', 'hoja', 'ANEXO 2', 'hoja']);
  assert.deepEqual(anexos.map((a) => [a.numero, a.titulo, a.pagina]), [['1', 'Permisos ambientales', 4], ['2', 'Fumigación', 6]]);
});

test('sin tabla de contenido ni anexos igual ubica los temas', () => {
  const { r, datos, lista } = leer([
    'INFORME AMBIENTAL MENSUAL Contratista: Aguas del Istmo, S.A. Fecha: 3/9/2026 AGOSTO DE 2026 Arraiján',
    `Se realizó la fumigación del campamento.${relleno}`,
    `Se efectuó el mantenimiento preventivo de la retroexcavadora.${relleno}`,
    'Fotografía 3. Letrero de prohibido caza Imagen 4: Recolección de basura',
  ]);
  assert.equal(lista, 'mensual-r-pa03-20');
  assert.deepEqual([datos.contratista, datos.mes], ['Aguas del Istmo, S.A.', 'AGOSTO-26']);
  for (const [id, pagina] of [['mB-17', 2], ['mB-03', 3], ['mB-16', 4], ['mB-11', 4]]) assert.deepEqual(r[id].paginas, [pagina], id);
});

test('lee el mes y el contratista escritos de distintas maneras', () => {
  const mes = (t) => Evidencia.datosDelInforme([t]).mes;
  assert.equal(mes('Período: del 27 de mayo al 26 de junio de 2026'), 'JUNIO-26');
  assert.equal(mes('1 al 31 de julio del 2026'), 'JULIO-26');
  assert.equal(mes('Desde 01/07/2026 hasta 31/07/2026'), 'JULIO-26');
  assert.equal(mes('Informe correspondiente a Setiembre 2026'), 'SEPTIEMBRE-26');
  assert.equal(mes('Sin fechas'), '');
  const contratista = (t) => Evidencia.datosDelInforme([t]).contratista;
  assert.equal(contratista('Datos del Contratista Contratista Consorcio Río Claro Representante Legal Ana Díaz'), 'Consorcio Río Claro');
  assert.equal(contratista('el contratista presenta su informe'), '');
});

test('no propone una lista semestral a un mensual que solo nombra el lugar', () => {
  assert.equal(Evidencia.listaProbable(['Reporte de agosto', 'Arraiján'], 'mensual-r-pa03-20'), '');
  assert.equal(Evidencia.listaProbable(['Informe semestral', 'Arraiján'], 'mensual-r-pa03-20'), 'deia-166-2018');
});

test('los semestrales también se leen en otro formato', () => {
  const textos = [
    'INFORME SEMESTRAL Arraiján', `Se atendieron dos quejas de vecinos.${relleno}`, `Se colocó el letrero verde.${relleno}`,
    'ANEXO A: Rescate de fauna', 'hoja', 'ANEXO B: Entrega de EPP', 'hoja',
  ];
  const anexos = IndiceAnexos.detectar(textos);
  const de = (archivo) => require(archivo).secciones.filter((s) => !s.numerico).flatMap((s) => s.items).map((i) => i.id);
  const arraijan = Evidencia.sugerir(de('../src/catalogo-166.json'), textos, anexos);
  assert.deepEqual([arraijan['pma166-18'].paginas, arraijan['res166-02'].paginas, arraijan['pma166-32'].anexos[0].pagina], [[2], [3], 4]);
  assert.equal(arraijan['res166-21'].sinRegla, true);
  assert.equal(Object.values(arraijan).filter((r) => r.sinRegla).length, 1);
  const bahia = Evidencia.sugerir(de('../src/catalogo.json'), textos, anexos);
  assert.equal(bahia['anx-20'].anexos[0].numero, 'B');
});

test('las hojas que empiezan con "Foto N" no se confunden con el encabezado', () => {
  const temas = ['Charla ambiental', 'Reunión de seguimiento', 'Charla ambiental', 'Limpieza de letrinas', 'Charla ambiental', 'Fumigación'];
  const { r } = leer(['portada', ...temas.map((t, i) => `Foto ${i + 1}: ${t} Foto ${i + 11}: Vista general`)]);
  assert.deepEqual(r['mB-06'].paginas, [2, 4, 6]);
  assert.deepEqual(r['mA-01'].paginas, [3]);
});

test('una frase que termina en "Anexo 3" no le quita el sitio a la carátula', () => {
  const { anexos } = leer(['Informe', relleno, 'Los resultados se presentan en el Anexo 3', 'Resumen de charlas Anexo 4', relleno, 'ANEXO 3 Registro de charlas', 'hoja', 'ANEXO 4 Permisos', 'hoja']);
  assert.deepEqual(anexos.map((a) => [a.numero, a.titulo, a.pagina]), [['3', 'Registro de charlas', 6], ['4', 'Permisos', 8]]);
});

test('un semestral que solo menciona algo mensual no se toma por mensual', () => {
  assert.equal(Evidencia.listaProbable(['Informe de cumplimiento Resolución DEIA-IA-166-2018 Arraiján', 'Índice Monitoreo mensual de ruido'], 'deia-166-2018'), 'deia-166-2018');
});

test('el contratista puede empezar con una palabra parecida a otro dato', () => {
  assert.equal(Evidencia.datosDelInforme(['CONTRATISTA: Proyectos y Construcciones del Istmo, S.A. Fecha: 1']).contratista, 'Proyectos y Construcciones del Istmo, S.A.');
});

test('una línea de miles de puntos no congela la lectura', () => {
  const indice = `CONTENIDO 1 Uno ...... 3 2 Dos ...... 4 3 Tres ...... 5 ${'.'.repeat(20000)}`;
  const antes = Date.now();
  leer(['portada', indice, `1 Uno ${'.'.repeat(20000)} firma`]);
  assert.ok(Date.now() - antes < 1500);
});

test('la oración completa decide si una palabra es evidencia', () => {
  const hoja = (frase) => ['portada', `${relleno} ${frase}${relleno}`];
  const paginas = (id, frase) => leer(hoja(frase)).r[id].paginas;
  // El tema de una charla no prueba que existan los letreros, ni el control de polvo, ni los extintores.
  assert.deepEqual(paginas('mB-16', 'La charla del 23 de julio correspondió a "Cumplimiento de la señalización ambiental y letreros de fauna".'), []);
  assert.deepEqual(paginas('mB-04', 'Temas: orden y aseo, control de polvo.'), []);
  assert.deepEqual(paginas('mB-16', 'Se instalaron dos letreros de prohibido cazar especies en el frente.'), [2]);
  // Lo planificado o en trámite no es un registro del mes.
  assert.deepEqual(paginas('mB-10', 'Planificación de la logística para la disposición del material vegetal.'), []);
  assert.deepEqual(paginas('mB-10', 'Se dispuso el material vegetal en el sitio autorizado.'), [2]);
  assert.deepEqual(paginas('mB-15', 'Sometimiento del Plan de Rescate y Reubicación de Fauna.'), []);
  assert.deepEqual(paginas('mB-15', 'En total hubo tres especies rescatadas y liberadas.'), [2]);
  // Reuniones con UCP, no internas ni con vecinos.
  assert.deepEqual(paginas('mA-01', 'En las reuniones de seguimiento interno se acordó comprar conos.'), []);
  assert.deepEqual(paginas('mA-01', 'Se participó en la reunión semanal con UCP.'), [2]);
});

test('cada página del cuerpo trae la oración que la sugiere', () => {
  const { r } = leer(['portada', `${relleno} Se realizó la fumigación de las oficinas. Otra cosa.${relleno}`]);
  assert.equal(r['mB-17'].secciones[0].frase, 'Se realizó la fumigación de las oficinas');
});

test('el pie de una foto no se lleva el título que sigue en la hoja', () => {
  const { r } = leer(['portada', 'Foto 7: Señalización de prohibido cazar. Lugar: Pozo 3 – Fuente: ABC, enero 2026. Programa de control de erosión']);
  assert.deepEqual(r['mB-18'].paginas, []);
  assert.deepEqual(r['mB-16'].secciones.map((x) => x.titulo), ['Foto 7: Señalización de prohibido cazar. Lugar: Pozo 3 – Fuente: ABC, enero 2026.']);
});
