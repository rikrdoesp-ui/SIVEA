'use strict';
/**
 * Sugiere dónde mirar para cada requisito. Solo orienta: quien revisa decide.
 * Los anexos se ubican por tema, porque su número cambia entre informes.
 */
const Evidencia = (() => {
  // En el navegador ficha.js se carga antes que este archivo (ver index.html).
  const { sanear } = typeof module !== 'undefined' ? require('./ficha.js') : FichaSemestral;
  const { sinMarco } = typeof module !== 'undefined' ? require('./indice.js') : IndiceAnexos;
  const MAX_PAGINAS = 6;
  const programa = (expresion) => ({ cuerpo: new RegExp(expresion, 'i') });
  const acapite = (n) => ({ matrizResolucion: new RegExp(`ac[aá]pite\\s+${n}\\b`, 'i') });
  const articulo = (n) => ({ matrizResolucion: new RegExp(`Art[ií]culo\\s+${n}\\b`, 'i') });
  const anexos = (expresion, cuerpo) => ({ anexos: new RegExp(expresion, 'i'), cuerpo: cuerpo && new RegExp(cuerpo, 'i') });

  const REGLAS = {
    'pma-01': programa('programa de control de ruidos?'),
    'pma-02': programa('programa de calidad del? aire'),
    'pma-03': programa('programa de limpieza y desarraigue'),
    'pma-04': programa('programa de control de erosi[oó]n'),
    'pma-05': programa('programa de manejo de la fauna'),
    'pma-06': programa('programa de control de criaderos'),
    'pma-07': programa('programa de tr[aá]nsito'),
    'pma-08': programa('programa de clausura de tanques'),
    'pma-09': programa('programa de manejo del paisaje'),
    'pma-10': programa('programa de sitios arqueol[oó]gicos'),
    'pma-11': programa('programa de manejo de escombros'),
    'pma-12': programa('programa de manejo de obras de concreto'),
    'pma-13': programa('programa de manejo de maquinaria'),
    'pma-14': programa('programa de manejo de las casetas'),
    'pma-15': programa('programa de informaci[oó]n, comunicaci[oó]n'),
    'pma-16': programa('planes? de prevenci[oó]n de riesgos'),
    'pma-17': programa('planes? de contingencias?'),
    ...Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`res-${String(i + 1).padStart(2, '0')}`, acapite(i + 1)])),
    'res-16': articulo(4),
    'res-17': articulo(6),
    'gen-01': programa('resultados de los monitoreos'),
    'gen-02': programa('porcentaje de cumplimiento|cuadro de seguimiento'),
    'gen-03': programa('observaciones y recomendaciones generales'),
    'anx-01': anexos('cronograma|porcentaje de avance'),
    'anx-02': anexos('listado de equipos', 'equipo utilizado'),
    'anx-03': anexos('mantenimiento de equipos'),
    'anx-04': anexos('asistencia.*capacitaci|educaci[oó]n ambiental'),
    'anx-05': anexos('inspecci[oó]n(es)? ambiental|verificaci[oó]n.*ambiental'),
    'anx-06': anexos('poda|tala\\b|indemnizaci[oó]n'),
    'anx-07': anexos('reciclaje|desechos org[aá]nicos|recolecci[oó]n de residuos'),
    'anx-08': anexos('residuos.*peligros'),
    'anx-09': anexos('rescate de fauna|registro de fauna'),
    'anx-10': anexos('ATTT|ruptura|obra en cauce'),
    'anx-11': anexos('escombros'),
    'anx-12': anexos('vegetal|desechos org[aá]nicos'),
    'anx-13': anexos('reforestaci[oó]n|inventario forestal'),
    'anx-14': anexos('monitoreos|certificaciones atmosf'),
    'anx-15': anexos('plan de seguridad'),
    'anx-16': anexos('salud ocupacional|dosimetr', 'dosimetr'),
    'anx-17': anexos('inspecci[oó]n.*seguridad|botiqu[ií]n'),
    'anx-18': anexos('asistencia.*capacitaci'),
    'anx-19': anexos('extintores'),
    'anx-20': anexos('EPP|protecci[oó]n personal'),
    'anx-21': anexos('fumigaci[oó]n'),
    'anx-22': anexos('inodoros|ba[ñn]os port'),
    'anx-23': anexos('tr[aá]nsito|cierres parcial'),
    'anx-24': anexos('educaci[oó]n ambiental'),
    'anx-25': anexos('gesti[oó]n social|publicaciones|permisos de paso'),
    'anx-26': anexos('emergencias ambientales|plan de contingencia'),
    // Lista mensual R-PA03-20, calibrada con el Informe Mensual No. 34 (anexos "ANEXO 9.X").
    'mA-01': anexos('actas de reuni', 'Cuadro 9\\.2\\b|reuniones? de seguimiento'),
    'mA-02': programa('inspecciones coordinadas|Cuadro 9\\.3\\b'),
    'mA-03': anexos('comunicaciones', 'comunicaciones de la secci'),
    'mA-04': anexos('ficha de evaluaci[oó]n', 'hallazgos? de (la )?inspecci'),
    'mA-05': programa('bit[aá]cora|lista de verificaci|Cuadro 9\\.3\\b'),
    'mA-06': programa('informes? semestral|informes? de cumplimiento'),
    'mB-01': anexos('permisos ambientales|otros permisos', 'permisolog'),
    'mB-02': anexos('certificaciones atmosf', 'cronograma de monitoreos'),
    'mB-03': anexos('mantenimiento'),
    'mB-04': anexos('registro fotogr', 'programa de control de (la )?calidad del? aire'),
    'mB-05': anexos('registro fotogr', 'programa de control de ruidos?'),
    'mB-06': anexos('capacitaci|inducci', 'Cuadro 9\\.8\\b'),
    'mB-07': programa('\\bBPA\\b|buenas pr[aá]cticas'),
    'mB-08': anexos('reciclaje', 'Cuadro 9\\.5\\b'),
    'mB-09': programa('manejo de (las )?casetas|campamentos? temporal'),
    'mB-10': programa('(desechos|residuos) vegetales'),
    'mB-11': anexos('disposici[oó]n de residuos|residuos s[oó]lidos'),
    'mB-12': anexos('escombros'),
    'mB-13': anexos('peligros'),
    'mB-14': anexos('ba[ñn]os port'),
    'mB-15': anexos('rescate'),
    'mB-16': anexos('registro fotogr', 'letreros?.{0,80}(caza|fauna)|prohibid[oa] (la )?caza'),
    'mB-17': anexos('control de plagas|fumigaci', 'control de plagas|fumigaci'),
    'mB-18': anexos('registro fotogr', 'programa de control de erosi'),
    'mB-19': anexos('cierre attt|otros permisos', 'programa de tr[aá]nsito'),
    'mB-20': programa('plan de educaci[oó]n ambiental'),
    'mB-21': anexos('sustancias qu[ií]micas', 'plan de prevenci[oó]n de riesgos'),
    'mB-22': programa('ruptura de tuber|servicios p[uú]blicos'),
    'mB-23': anexos('emergencia|situaci[oó]n extraordinaria', 'plan de contingencias?'),
    'mC-01': programa('promedio de cumplimiento|porcentaje de cumplimiento'),
  };

  const ENCABEZADO_RESOLUCION = /Art[ií]culos,\s*ac[aá]pites/i;
  const INDICE = /CUADRO DE CONTENIDO/i;

  function buscarPaginas(textos, expresion, cumple) {
    const paginas = [];
    for (let i = 0; i < textos.length && paginas.length < MAX_PAGINAS; i += 1) {
      if (cumple(textos[i], i + 1) && expresion.test(textos[i])) paginas.push(i + 1);
    }
    return paginas;
  }

  // Títulos de sección: "9.3.2 AVANCE IMPLEMENTACION PLAN …" (número y palabras en mayúsculas)
  // o leyendas de cuadro: "Cuadro 9.8: Capacitaciones realizadas …".
  const PALABRA_MAYUS = '[A-ZÁÉÍÓÚÑÜ0-9][A-ZÁÉÍÓÚÑÜ0-9,()/–-]*';
  const TITULO_NUMERADO = new RegExp(`(?<![\\d.])\\d{1,2}(?:\\.\\d{1,2}){1,3}\\.?\\s+(?:${PALABRA_MAYUS}(?=\\s|$)\\s*){2,14}`, 'g');
  // Leyenda de cuadro: la palabra que sigue al número va en mayúscula ("Cuadro 9.8: Capacitaciones…");
  // así no cuenta una mención en el texto ("en el Cuadro 9.8 se presenta…").
  const LEYENDA_CUADRO = /\bCuadro\s+\d{1,2}(?:\.\d{1,2}){0,2}\s*[:.–-]?\s*[A-ZÁÉÍÓÚÑ][^.•]{3,100}/g;
  const MAX_TITULO_SECCION = 80;
  const PAGINAS_ATRAS = 60; // una sección (p. ej. una matriz) puede ocupar muchas páginas sin repetir su título

  const recortar = (t) => {
    let limpio = t.replace(/\s+/g, ' ').trim();
    const anio = limpio.match(/^.*?\b(?:19|20)\d{2}\b/); // la leyenda suele terminar en el año; luego viene la tabla
    if (anio && /^Cuadro/.test(limpio)) limpio = anio[0];
    limpio = limpio.replace(/\s+\S$/, '').replace(/[\s,;:(–-]+$/, ''); // sin la letra suelta del texto que sigue
    return limpio.length <= MAX_TITULO_SECCION ? limpio : `${limpio.slice(0, MAX_TITULO_SECCION).replace(/\s+\S*$/, '')}…`;
  };

  const titulosDe = (texto) => [...texto.matchAll(TITULO_NUMERADO), ...texto.matchAll(LEYENDA_CUADRO)]
    .map((m) => ({ texto: sanear(recortar(m[0])), en: m.index, numerado: !/^Cuadro/.test(m[0]) }))
    .filter((t) => t.texto.length >= 8)
    .sort((a, b) => a.en - b.en);

  /**
   * Título de la sección donde aparece lo buscado en la página p (desde 1): primero uno que ya
   * contenga lo buscado; si no, el último anterior a la coincidencia; si la página no tiene,
   * el último título numerado de las páginas previas.
   */
  function seccionDe(textos, p, expresion) {
    const texto = textos[p - 1];
    const titulos = titulosDe(texto);
    const propio = titulos.find((t) => expresion.test(t.texto));
    if (propio) return propio.texto;
    const donde = texto.search(expresion);
    const previos = titulos.filter((t) => t.en <= donde);
    if (previos.length) return previos[previos.length - 1].texto;
    for (let q = p - 1; q >= Math.max(1, p - PAGINAS_ATRAS); q -= 1) {
      const numerados = titulosDe(textos[q - 1]).filter((t) => t.numerado);
      if (numerados.length) return numerados[numerados.length - 1].texto;
    }
    return titulos.length ? titulos[0].texto : 'Cuerpo del informe';
  }

  // --- Mensuales de cualquier contratista ---
  // Cada informe se arma distinto: se busca por tema en el cuerpo, los pies de foto y los títulos de anexo.
  // [expresión para el cuerpo, expresión para pies de foto y anexos si es distinta, { exige, evita } en la misma oración].
  const REGLAS_GENERALES = Object.fromEntries(Object.entries({
    'mA-01': ['reuni[oó]n(?:es)?\\b|minutas?\\b', 'reuni[oó]n|minutas?\\b', { exige: 'UCP|Programa Saneamiento|seguimiento|coordinaci[oó]n', evita: 'intern[oa]s?\\b|comunitari|comunidad|vecin|morador|MiAmbiente|Ministerio de Ambiente' }],
    'mA-02': ['inspecci[oó]n(?:es)? (?:ambiental|coordinada|conjunta|de campo|con (?:la )?UCP)', 'inspecci[oó]n'],
    'mA-03': ['\\bla nota [A-Z]+-\\S*\\d|observaciones (?:emitidas|formuladas|recibidas)'],
    'mA-04': ['hallazgos?\\b|no conformidad|acci[oó]n(?:es)? correctivas?', undefined, { evita: 'arqueol[oó]gic|hist[oó]ric' }],
    'mA-05': ['listas? de (?:verificaci[oó]n|chequeo)|bit[aá]coras?\\b|inspecci[oó]n(?:es)? diarias?'],
    'mA-06': ['informes? semestral|informes? de cumplimiento'],
    'mB-01': ['permisos? ambientales|permiso de (?:tala|obra)'],
    'mB-02': ['monitoreos? (?:ambiental|de )|emisiones atmosf|certificaci[oó]n(?:es)? (?:atmosf|de emisi)', 'monitoreo|emisiones'],
    'mB-03': ['mantenimientos? (?:preventivo|correctivo|mec[aá]nico|(?:de|a) (?:los |las |la )?(?:equipo|maquinaria|veh[ií]culo|flota))'],
    'mB-04': ['calidad del? aire|control de polvo|material particulado|humectaci[oó]n|riego\\b|cisterna\\b|\\blonas?\\b'],
    'mB-05': ['control de ruidos?|(?:medici[oó]n(?:es)?|monitoreos?) de ruido|vibraciones'],
    'mB-06': ['charlas? (?:ambiental|semanal)|inducci[oó]n(?:es)? ambiental|capacitaci[oó]n', 'charla|inducci[oó]n|capacitaci|evaluaci[oó]n ambiental|sensibilizaci[oó]n'],
    'mB-07': ['\\bBPA\\b|buenas pr[aá]cticas|(?:desechos|residuos|orden|aseo|limpieza)\\b.{0,40}\\bcampamento'],
    'mB-08': ['recicla(?:je|ble|do)'],
    'mB-09': ['campamentos?\\b|casetas?\\b', undefined, { exige: 'permis|se[ñn]aliz|programa|(?:instalaci[oó]n|adecuaci[oó]n|mantenimiento|limpieza|orden|aseo) (?:y \\S+ )?(?:del?|en) (?:el |la |los |las )?(?:campamento|caseta)|campamento (?:principal|temporal|prefabricado)|casetas? (?:de|temporal)' }],
    'mB-10': ['(?:material|biomasa) vegetal|(?:desechos|residuos) vegetales'],
    'mB-11': ['recolecci[oó]n de (?:desechos|residuos)|(?:desechos|residuos) s[oó]lidos', '(?:desechos|residuos|basura)\\b(?! (?:peligros|vegetal))'],
    'mB-12': ['escombros?\\b|caliche|material de excavaci[oó]n|sitio de disposici[oó]n final|botadero', undefined, { evita: 'prohibid' }],
    'mB-13': ['(?:desechos|residuos)\\b.{0,20}peligros|aceites? usados?'],
    'mB-14': ['letrinas?\\b|(?:ba[ñn]os?|sanitarios?|inodoros?) (?:port[aá]til|qu[ií]micos?)', 'letrinas?\\b|port[aá]til|ba[ñn]os?\\b|inodoros?|registro de limpieza'],
    'mB-15': ['(?:fauna|flora|especies|individuos|ejemplares) (?:rescatad|reubicad|liberad)[oa]s?|rescate (?:y reubicaci[oó]n )?de (?:fauna|flora|especies)', 'rescate|reubicaci[oó]n|liberaci[oó]n', { evita: 'plan de rescate|sometimiento|en correcci[oó]n' }],
    'mB-16': ['letreros?\\b.{0,80}(?:caza|captura|fauna|especies|recursos naturales)|prohibid[oa]s? .{0,30}\\b(?:caza|cazar|captura)|prohibici[oó]n de .{0,20}\\bcaza', '(?:letreros?|se[ñn]alizaci[oó]n|carteles?)\\b.{0,100}(?:caza|captura|fauna|especies|recursos naturales)|\\bcaza\\b'],
    'mB-17': ['fumigaci[oó]n|control de (?:plagas|vectores)'],
    'mB-18': ['control de (?:la )?erosi[oó]n|control de sedimentos|taludes'],
    'mB-19': ['(?:control|plan|manejo) del? tr[aá]nsito|se[ñn]alizaci[oó]n (?:vial|preventiva|restrictiva)|cierres? (?:de v[ií]a|parcial)|desv[ií]os? (?:vehicular|de tr[aá]nsito)', 'tr[aá]nsito|se[ñn]alizaci[oó]n (?:vial|preventiva|restrictiva)|cierres? (?:de v[ií]a|parcial)|desv[ií]o'],
    'mB-20': ['plan de educaci[oó]n ambiental', 'educaci[oó]n ambiental'],
    'mB-21': ['prevenci[oó]n de riesgos|\\bMSDS\\b|hojas? de seguridad|extintor|sustancias qu[ií]micas'],
    'mB-22': ['servicios p[uú]blicos|(?:ruptura|rotura)s? de tuber'],
    'mB-23': ['plan(?:es)? de (?:contingencia|emergencia)|simulacro|derrames?\\b|incidentes? ambiental'],
    // Semestral de Arraiján - La Chorrera (res166-21, "cumplir las leyes", no tiene un tema que buscar).
    'pma166-01': ['limpieza y desarraigue|desbroce|desmonte'],
    'pma166-02': ['contaminaci[oó]n del aire|calidad del? aire|control de (?:ruidos?|polvo)|vibraciones'],
    'pma166-03': ['control de (?:la )?erosi[oó]n|control de sedimentos|taludes'],
    'pma166-04': ['contaminaci[oó]n del suelo|suelos? contaminad|derrames?\\b'],
    'pma166-05': ['revegetaci[oó]n|reforestaci[oó]n'],
    'pma166-06': ['campamentos?\\b|casetas?\\b|instalaciones provisionales'],
    'pma166-07': ['(?:manejo|disposici[oó]n|recolecci[oó]n) (?:y disposici[oó]n )?(?:final )?de (?:los )?(?:desechos|residuos)'],
    'pma166-08': ['escombros?\\b|[aá]ridos\\b|material de excavaci[oó]n'],
    'pma166-09': ['criaderos|pat[oó]genos|control de (?:plagas|vectores)|fumigaci[oó]n'],
    'pma166-10': ['obras? en cauces?'],
    'pma166-11': ['dulce-?\\s?acu[ií]col|fauna acu[aá]tica|recursos h[ií]dricos'],
    'pma166-12': ['(?:manejo|obras|lavado|vaciado) de (?:los )?concretos?|concretera'],
    'pma166-13': ['manejo de (?:la )?maquinaria|mantenimiento (?:preventivo|correctivo|de (?:los |las |la )?(?:equipo|maquinaria))'],
    'pma166-14': ['(?:control|plan|manejo) del? tr[aá]nsito|tr[aá]nsito vehicular|cierres? de v[ií]a'],
    'pma166-15': ['servicios p[uú]blicos|(?:ruptura|rotura)s? de tuber'],
    'pma166-16': ['afectaci(?:[oó]n|ones) (?:a (?:la )?propiedad(?:es)? )?privadas?|propiedad(?:es)? privadas?'],
    'pma166-17': ['demolici[oó]n|reparaci[oó]n de (?:[aá]reas pavimentadas|pavimentos?|aceras?|calles?)|reposici[oó]n de pavimento'],
    'pma166-18': ['quejas?\\b|reclam(?:os?|aciones)\\b'],
    'pma166-19': ['comunicaci[oó]n y divulgaci[oó]n|divulgaci[oó]n|volante(?:o|s)\\b'],
    'pma166-20': ['mano de obra local|contrataci[oó]n de (?:mano de obra|personal)'],
    'pma166-21': ['seguridad,? (?:y )?salud|higiene ocupacional|protecci[oó]n personal|\\bEPP\\b'],
    'pma166-22': ['arqueol[oó]gic|patrimonio (?:hist[oó]rico|cultural)'],
    'pma166-23': ['clausura de (?:letrinas|tanques)|tanques? s[eé]pticos?|\\bImhoff\\b'],
    'pma166-24': ['puesta en funcionamiento|limpieza de tanques? s[eé]pticos?'],
    'pma166-25': ['manejo del paisaje|paisaj[ií]stic'],
    'pma166-26': ['desbordamientos?'],
    'pma166-27': ['obtenci[oó]n de permisos|permisos? ambientales|permiso de (?:tala|obra)|permisolog[ií]a'],
    'pma166-28': ['monitoreos? (?:ambiental|de )'],
    'pma166-29': ['cronograma'],
    'pma166-30': ['participaci[oó]n ciudadana'],
    'pma166-31': ['prevenci[oó]n de riesgos'],
    'pma166-32': ['rescate (?:y reubicaci[oó]n|de (?:fauna|flora|especies))'],
    'pma166-33': ['educaci[oó]n ambiental'],
    'pma166-34': ['contingencias?\\b|simulacro'],
    'pma166-35': ['recuperaci[oó]n ambiental|plan de abandono|etapa de abandono'],
    'pma166-36': ['costos? de (?:la )?gesti[oó]n ambiental'],
    'res166-01': ['normas? legales|normativa (?:ambiental|aplicable|vigente)'],
    'res166-02': ['letreros? (?:verde|de aprobaci[oó]n|informativo|del proyecto)'],
    'res166-03': ['reparaci[oó]n(?:es)? de (?:las? )?(?:v[ií]as?|calles?|aceras?|servidumbre)'],
    'res166-04': ['planos\\b.{0,60}(?:\\bMOP\\b|aprobad)|aprobaci[oó]n de (?:los )?planos'],
    'res166-05': ['(?:infra)?estructuras? del IDAAN|reubicaci[oó]n de (?:tuber|infraestructura)'],
    'res166-06': ['censo'],
    'res166-07': ['estudio hidrol[oó]gico|hidr[aá]ulico'],
    'res166-08': ['plan de rescate'],
    'res166-09': ['(?:manejo|monitoreo|caracterizaci[oó]n) arqueol[oó]gic'],
    'res166-10': ['permiso.{0,60}arqueol[oó]gic|manejo arqueol[oó]gic'],
    'res166-11': ['obras? en cauces?'],
    'res166-12': ['usuarios.{0,40}recurso h[ií]drico|acueductos? rural|comit[eé]s? de cuenca'],
    'res166-13': ['\\bACP\\b|Autoridad del Canal'],
    'res166-14': ['concesi[oó]n (?:temporal )?de agua|uso de agua'],
    'res166-15': ['bosque (?:protector|de galer[ií]a)|especies nativas|reforestaci[oó]n'],
    'res166-16': ['(?:monitoreos?|calidad|mediciones) (?:ambiental(?:es)? )?del? (?:calidad del? )?(?:aire|ruido)'],
    'res166-17': ['permiso de (?:poda|tala)|\\b(?:poda|tala)\\b'],
    'res166-18': ['calidad del? agua|agua superficial|aguas (?:arriba|abajo)'],
    'res166-19': ['calidad del? agua|agua superficial|aguas (?:arriba|abajo)'],
    'res166-20': ['manejo integral|(?:desechos|residuos) (?:s[oó]lidos|peligrosos|l[ií]quidos)'],
    'res166-22': ['COPANIT\\s*-?\\s*4[45]|vibraciones|dosimetr'],
    'res166-23': ['indemnizaci[oó]n ecol[oó]gica'],
    'res166-24': ['reforestaci[oó]n'],
    'res166-25': ['informes? (?:de cumplimiento |de seguimiento )?semestral'],
    'res166-26': ['(?:autorizaci[oó]n|anuencia|permiso)(?:es)? de (?:los )?(?:due[ñn]os|propietarios)|registro p[uú]blico'],
    'res166-27': ['herramienta ambiental|instalaciones provisionales|campamentos?\\b'],
    'res166-28': ['volante(?:o|s)\\b|informaci[oó]n a la comunidad|reuni[oó]n(?:es)? (?:informativa|comunitaria)|letreros?\\b'],
    'res166-29': ['cierres? (?:temporal|parcial|de v[ií]a)|\\bATTT\\b'],
    'res166-30': ['modificaci[oó]n(?:es)? (?:al|del) (?:EsIA|estudio|proyecto)'],
  }).map(([id, [cuerpo, foto = cuerpo, { exige = '', evita = '(?!)' } = {}]]) => [id, {
    cuerpo: new RegExp(cuerpo, 'i'), foto: new RegExp(foto, 'i'), exige: new RegExp(exige, 'i'), evita: new RegExp(evita, 'i'),
  }]));
  const MAX_LUGARES_GENERAL = 12; // hasta MAX_PAGINAS del cuerpo y el resto, fotos
  const MAX_HOJA_DE_FOTOS = 600; // más texto que eso es cuerpo que solo menciona una foto
  const MIN_CUERPO = 200;
  const MAX_HOJAS_POR_SECCION = 60;
  const PUNTEADO = /(?<!\.)\.{6,}\s*\d/g; // sin la mirada atrás, una línea de miles de puntos congela la lectura
  const PIE_DE_FOTO = /\b(?:Foto(?:graf[ií]a)?|Imagen|Figura|Ilustraci[oó]n)\s*(?:N(?:ro|[°ºo.])*\s*|#\s*)?(\d{1,3}(?:[.-]\d{1,3})?)\s*[:.–-]*\s*(\p{L}.*?)(?=\s*\b(?:Foto(?:graf[ií]a)?|Imagen|Figura|Ilustraci[oó]n)\s*(?:N(?:ro|[°ºo.])*\s*|#\s*)?\d|$)/giu;
  // "7.1 Charlas Ambientales ..... 13", "IV. Permisos ..... 9" o, sin número, "Conclusiones ..... 20".
  const ENTRADA_INDICE = /(?<![\p{L}\d.])(?:(\d{1,2}(?:\.\d{1,2}){0,3}|[IVX]{1,5}(?=\.))\.?[\s-]+)?(\p{Lu}[^.]{2,250}?)(?:\.\s)?\s*\.{4,}\s*\d{1,4}/gu;
  const NO_ES_SECCION = /^(?:Tabla|Cuadro|Ilustraci[oó]n|Figura|Foto|Gr[aá]fic|Imagen|Anexo)/i;
  // Nombran los temas sin ser evidencia del mes: lo general del contrato y lo programado para después.
  const SIN_EVIDENCIA = /^(?:[\dIVX.]+ )?(?:introducci[oó]n|objetivos?|alcance|datos generales|ubicaci[oó]n|cronograma)\b/i;

  // Que el tema de una charla sea "señalización" no prueba que haya señales, ni lo planificado que ya se hizo.
  const FORMACION = /charlas?\b|inducci[oó]n|capacitaci|sensibilizaci|\btemas?:/i;
  const PLANIFICADO = /planificaci[oó]n de|\bse (?:tiene previsto|prev[eé]n?|planea|planifica|realizar[aá]n?|ejecutar[aá]n?|implementar[aá]n?|presentar[aá]n?)(?!\p{L})|pr[oó]xim[oa]s? (?:mes|per[ií]odo|semana)/iu;
  const MAX_ORACION = 300; // a cada lado de lo hallado: las tablas no traen puntos
  const MAX_FRASE = 110;

  /** Oración o viñeta que contiene lo hallado en [desde, hasta), y dónde empieza en el texto. */
  function oracionDe(texto, desde, hasta) {
    const antes = texto.slice(Math.max(0, desde - MAX_ORACION), desde);
    const despues = texto.slice(hasta, hasta + MAX_ORACION);
    const corte = [...antes.matchAll(/[•▪●]\s*|[.;]\s+(?=[\p{Lu}¿“"])/gu)].pop();
    const fin = despues.search(/\s*[•▪●]|[.;](?=\s+[\p{Lu}¿“"]|\s*$)/u);
    const inicio = desde - antes.length + (corte ? corte.index + corte[0].length : 0);
    return { inicio, texto: texto.slice(inicio, hasta + (fin < 0 ? despues.length : fin)) };
  }

  /** La oración, recortada alrededor de lo hallado, para que quien revisa vea por qué se sugiere la página. */
  function fraseDe(oracion, desde, hasta) {
    const a = desde - oracion.inicio;
    const b = hasta - oracion.inicio;
    const antes = a > MAX_FRASE ? oracion.texto.slice(a - MAX_FRASE, a).replace(/^\S*\s/, '…') : oracion.texto.slice(0, a);
    const despues = oracion.texto.length - b > MAX_FRASE ? oracion.texto.slice(b, b + MAX_FRASE).replace(/\s\S*$/, '…') : oracion.texto.slice(b);
    return sanear(antes + oracion.texto.slice(a, b) + despues);
  }

  const esDeFormacion = (regla) => /charla|inducci|capacitaci|educaci/.test(regla.cuerpo.source);

  /** ¿La oración habla del requisito, y no solo contiene la palabra? */
  function convence(regla, oracion) {
    return (esDeFormacion(regla) || !FORMACION.test(oracion)) && !PLANIFICADO.test(oracion)
      && (!regla.exige || regla.exige.test(oracion)) && !(regla.evita && regla.evita.test(oracion));
  }

  const esIndice = (t) => (t.match(PUNTEADO) || []).length >= 3;
  const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const MAX_TITULO_FOTO = 140;
  const acortar = (t, tope = MAX_TITULO_SECCION) => sanear(t.length <= tope ? t : `${t.slice(0, tope).replace(/\s+\S*$/, '')}…`);

  /** Ubica en el cuerpo los títulos de la tabla de contenido, en orden: [{ i, en, titulo }]. */
  function seccionesDelIndice(hojas, indices) {
    const halladas = [];
    let desde = { i: 0, en: 0 };
    for (const hoja of hojas.filter((_, i) => indices[i])) {
      for (const [, numero, crudo] of hoja.replace(/^.{0,40}?\b(?:CONTENIDOS?|[IÍ]NDICE(?: GENERAL)?)\b/i, '').matchAll(ENTRADA_INDICE)) {
        const titulo = crudo.trim();
        if (NO_ES_SECCION.test(titulo)) continue;
        const rotulo = numero ? `${numero} ${titulo}` : titulo;
        // Con número se admite otra puntuación o mayúsculas; sin él, solo el título idéntico.
        const buscado = numero ? new RegExp(`(?<![\\d.])${escapar(numero)}[.\\s-]+${escapar(titulo)}`, 'i') : new RegExp(escapar(titulo));
        // Con tope: un título que no aparece no debe recorrer todo el informe ni saltarse las secciones que siguen.
        for (let i = desde.i; i < Math.min(hojas.length, desde.i + MAX_HOJAS_POR_SECCION); i += 1) {
          if (indices[i]) continue;
          const salto = i === desde.i ? desde.en : 0;
          const en = hojas[i].slice(salto).search(buscado) + salto;
          if (en < salto) continue;
          halladas.push({ i, en, titulo: rotulo });
          desde = { i, en: en + rotulo.length };
          break;
        }
      }
    }
    return halladas;
  }

  /** Tema del requisito; los de la lista de Ciudad y Bahía usan como tema su propia regla. */
  function reglaGeneral(id) {
    if (REGLAS_GENERALES[id]) return REGLAS_GENERALES[id];
    const propia = REGLAS[id] || {};
    const tema = propia.anexos || propia.cuerpo;
    return tema && { cuerpo: propia.cuerpo || tema, foto: tema };
  }

  function sugerirGeneral(ids, textos, indice) {
    const hojas = sinMarco(textos);
    const indices = hojas.map(esIndice);
    const secciones = seccionesDelIndice(hojas, indices);
    const seccionEn = (i, en) => secciones.filter((s) => s.i < i || (s.i === i && s.en <= en)).pop();
    const fotos = hojas.map((t) => (t.length > MAX_HOJA_DE_FOTOS ? [] : [...t.matchAll(PIE_DE_FOTO)]
      .map((m) => {
        // "Barrido. Lugar: X – Fuente: Y, enero 2026. Programa de Tránsito": lo último es el título que sigue en la hoja.
        const pie = m[2].replace(/(Fuente\s*:[^.]*\.).*$/i, '$1').trim();
        return { pie: pie.split(/\.?\s*\b(?:Lugar|Fuente)\s*:/i)[0], titulo: acortar(`Foto ${m[1]}: ${pie}`, MAX_TITULO_FOTO) };
      })));
    const resultado = {};
    for (const id of ids) {
      const regla = reglaGeneral(id);
      const delCuerpo = [];
      const deFotos = [];
      hojas.forEach((t, i) => {
        if (!regla || i === 0 || t.length < MIN_CUERPO || fotos[i].length || indices[i] || delCuerpo.length >= MAX_PAGINAS) return;
        const halladas = [];
        for (const m of t.matchAll(new RegExp(regla.cuerpo, 'gi'))) {
          const seccion = seccionEn(i, m.index);
          const propia = Boolean(seccion) && regla.cuerpo.test(seccion.titulo); // la sección trata de este requisito
          if (!propia && seccion && (SIN_EVIDENCIA.test(seccion.titulo) || (!esDeFormacion(regla) && FORMACION.test(seccion.titulo)))) continue;
          const fin = m.index + m[0].length;
          const oracion = oracionDe(t, m.index, fin);
          if (convence(regla, oracion.texto)) halladas.push({ frase: fraseDe(oracion, m.index, fin), seccion, propia });
        }
        const mejor = halladas.find((h) => h.propia) || halladas[0];
        if (!mejor) return;
        const { seccion, frase } = mejor;
        delCuerpo.push({
          pagina: i + 1,
          titulo: seccion ? acortar(seccion.titulo) : seccionDe(hojas, i + 1, regla.cuerpo),
          frase,
        });
      });
      fotos.forEach((pies, i) => {
        for (const f of pies) if (regla && regla.foto.test(f.pie) && convence(regla, f.pie)) deFotos.push({ pagina: i + 1, titulo: f.titulo });
      });
      const elegidos = [...delCuerpo, ...deFotos].slice(0, MAX_LUGARES_GENERAL);
      const porTitulo = [regla && regla.foto, REGLAS[id] && REGLAS[id].anexos].filter(Boolean);
      resultado[id] = { sinRegla: !regla, anexos: indice.filter((a) => porTitulo.some((r) => r.test(a.titulo))), paginas: [...new Set(elegidos.map((l) => l.pagina))], secciones: elegidos };
    }
    return resultado;
  }

  /** Devuelve, por id de requisito, los anexos y las páginas donde conviene mirar. */
  function sugerir(ids, textos, indice) {
    // REGLAS está calibrada con dos informes: el Mensual No. 34 (anexos "9.B") y los semestrales de Matasnillo
    // ("Anexo No. 5", número entero). En cualquier otro formato manda la búsqueda por tema.
    const mensualConocido = indice.some((a) => /^\d+\.[A-Z]/.test(a.numero));
    const semestralConocido = indice.some((a) => typeof a.numero === 'number');
    const general = mensualConocido ? {} : sugerirGeneral(ids, textos, indice);
    const inicioAnexos = indice.length ? indice[0].pagina : textos.length + 1;
    const enCuerpo = (t, pagina) => pagina < inicioAnexos && !INDICE.test(t);
    const enMatriz = (t, pagina) => pagina < inicioAnexos && ENCABEZADO_RESOLUCION.test(t);
    const resultado = {};
    for (const id of ids) {
      if (REGLAS_GENERALES[id] && !mensualConocido) {
        resultado[id] = general[id];
        continue;
      }
      const regla = REGLAS[id] || {};
      const delCuerpo = regla.cuerpo ? buscarPaginas(textos, regla.cuerpo, enCuerpo) : [];
      const deMatriz = regla.matrizResolucion ? buscarPaginas(textos, regla.matrizResolucion, enMatriz) : [];
      resultado[id] = {
        sinRegla: !REGLAS[id], // sin regla no hay búsqueda: la ausencia no demuestra nada
        anexos: regla.anexos ? indice.filter((a) => regla.anexos.test(a.titulo)) : [],
        paginas: [...delCuerpo, ...deMatriz],
        // Por página, el título de sección para citarlo en la observación o la referencia.
        secciones: [
          ...delCuerpo.map((p) => ({ pagina: p, titulo: seccionDe(textos, p, regla.cuerpo) })),
          ...deMatriz.map((p) => ({ pagina: p, titulo: seccionDe(textos, p, regla.matrizResolucion) })),
        ],
      };
      const vacio = !resultado[id].anexos.length && !resultado[id].paginas.length;
      if (vacio && !semestralConocido && !mensualConocido && reglaGeneral(id)) resultado[id] = general[id];
    }
    return resultado;
  }

  /** Añade a cada anexo sus hojas, sin contar la carátula, y cuántas no tienen texto. */
  function rangos(indice, textos, tieneTexto) {
    return indice.map((anexo, i) => {
      const desde = anexo.pagina + 1;
      const hasta = i + 1 < indice.length ? indice[i + 1].pagina - 1 : textos.length;
      const hojas = Math.max(0, hasta - desde + 1);
      const escaneadas = textos.slice(desde - 1, hasta).filter((t) => !tieneTexto(t)).length;
      return { ...anexo, desde, hasta, hojas, escaneadas };
    });
  }

  const MAX_TITULO_REFERENCIA = 68; // junto con la página, cabe en dos líneas de la columna

  /** Título corto para citar un anexo: "Anexo 13: Registro de inspección de Extintores". */
  function tituloResumido(anexo) {
    const titulo = anexo.titulo
      .replace(/\s*\(?NO APLICA.*$/i, '')
      .replace(/\s*(?:vigentes?\s+)?(?:para|al finalizar|de)\s+este\s+periodo.*$/i, '')
      .replace(/[\s.:]+$/, '');
    const completo = sanear(`Anexo ${anexo.numero}: ${titulo}`);
    if (completo.length <= MAX_TITULO_REFERENCIA) return completo;
    const corte = completo.slice(0, MAX_TITULO_REFERENCIA).replace(/\s+\S*$/, '');
    return `${corte.replace(/[\s,;:(]+$/, '')}…`;
  }

  const nombreRequisito = (texto) => texto.replace(/\s*\(.*$/, '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');

  /** Frases listas para usar, según lo que se encontró para el requisito. */
  function frases(id, texto, evidencia, estado) {
    const fila = ['Registros incompletos', 'Fechas fuera del periodo', 'Sin firma', 'Documento ilegible'];
    if (evidencia && evidencia.anexos.some((a) => a.noAplica)) fila.unshift('El informe indica que no aplica para este periodo');
    const sinEvidencia = evidencia && !evidencia.anexos.length && !evidencia.paginas.length;
    if (estado === 'si' || (evidencia && evidencia.sinRegla) || (!sinEvidencia && estado !== 'no')) return { fila, generales: [] };
    const nombre = nombreRequisito(texto);
    const cierre = 'correspondiente al período evaluado, a fin de sustentar el cumplimiento ambiental y permitir la aprobación del documento.';
    const generales = /^(pma|res)/.test(id)
      ? [`No se evidencia dentro del Informe Semestral el cumplimiento de: ${nombre}.`, `Se debe incluir en el informe la evidencia de cumplimiento de: ${nombre}, ${cierre}`]
      : [`No se evidencia dentro del Informe Semestral: ${nombre}. Este soporte es necesario para validar la implementación de las medidas establecidas en el PMA.`, `Se debe incluir en el informe: ${nombre}, ${cierre}`];
    return { fila, generales };
  }

  // "Informe Mensual No. 34", "N°6", "Nº 6" o "Nro. 6" (NFKC convierte "º" en "o").
  const INFORME_MENSUAL = 'Informe\\s+Mensual\\s+N(?:ro|[°ºo.])*\\s*\\d+';

  /**
   * Lista que corresponde al informe según sus primeras páginas, o '' si no se reconoce.
   * El mensual va primero: su matriz también cita la resolución IA-067-2005.
   * Un semestral solo se propone a quien revisa un mensual si el informe dice que es semestral.
   */
  function listaProbable(textos, actual = '') {
    const inicio = textos.slice(0, 8).join(' ').replace(/\s+/g, ' ');
    const portada = (textos[0] || '').replace(/\s+/g, ' ');
    const semestral = /semestr/i;
    if (new RegExp(INFORME_MENSUAL, 'i').test(inicio) || (/\binforme\b.{0,60}\bmensual\b/i.test(portada) && !semestral.test(portada))) return 'mensual-r-pa03-20';
    if (actual === 'mensual-r-pa03-20' && !semestral.test(inicio)) return '';
    if (/DEIA-IA-166-2018|Arraij[aá]n/i.test(inicio)) return 'deia-166-2018';
    if (/IA-?\s?067-2005|Ciudad\s+y\s+(?:la\s+)?Bah[ií]a/i.test(inicio)) return 'esia-067-2005';
    return '';
  }

  const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  const MES = `(${MESES.join('|')}|SETIEMBRE)`;

  /** Mes del informe ("JULIO-26"): el del título; si no, aquel en que cierra el periodo; si no, el de la portada. */
  function mesDelInforme(unido, portada) {
    const dia = '\\d{1,2}(?:ro|[°ºo])?';
    const anio = '(?:\\s*(?:del?|,|-|–)?\\s*)20(\\d{2})\\b';
    const guion = '\\s*(?:[–-]|\\bal?\\b|\\bhasta\\b)\\s*(?:el\\s+)?';
    const buscar = (texto, expresion) => texto.match(new RegExp(expresion, 'iu'));
    const m = buscar(unido, `${INFORME_MENSUAL}\\s*[–-]?\\s*${MES}${anio}`)
      || buscar(unido, `${dia}(?:\\s+(?:de\\s+)?(?:${MES.replace('(', '(?:')})(?:\\s*(?:del?|,)?\\s*20\\d{2})?)?${guion}${dia}\\s+(?:de\\s+)?${MES}${anio}`)
      || buscar(portada, `${MES}${anio}`)
      || buscar(unido, `mes\\s+de\\s+${MES}${anio}`);
    if (m) return `${m[1].toUpperCase().replace('SETIEMBRE', 'SEPTIEMBRE')}-${m[2]}`;
    const n = buscar(unido, `\\d{1,2}[/-]\\d{1,2}[/-]20\\d{2}${guion}\\d{1,2}[/-](\\d{1,2})[/-]20(\\d{2})`);
    return n && MESES[n[1] - 1] ? `${MESES[n[1] - 1]}-${n[2]}` : '';
  }

  // Un nombre propio son palabras con mayúscula inicial y sus enlaces; estas marcan el dato siguiente de la portada.
  const OTRO_DATO = ['Representante', 'Cliente', 'Versión', 'Version', 'Fecha', 'Informe', 'Ubicación', 'Financiador', 'Elaboró', 'Elaborado', 'Revisó', 'Revisado', 'Preparado', 'Período', 'Periodo', 'Contrato', 'Contratista', 'Supervisión', 'Supervisor', 'Promotor', 'Proyecto', 'Gerente', 'Código', 'Página', 'Tabla', ...MESES.map((m) => m[0] + m.slice(1).toLowerCase())]
    .flatMap((p) => [p, p.toUpperCase()]).join('|');
  const NOMBRE = `(?:(?!(?:${OTRO_DATO})(?!\\p{L}))(?:[\\p{Lu}\\d&][\\p{L}\\d&.,/-]*|del?|la|los|y|e)(?:\\s+|$)){1,8}`;

  function contratistaDelInforme(unido) {
    const m = unido.match(/empresa\s+(.{4,80}?),?\s+es (?:adjudicada|la contratista)/i)
      || unido.match(new RegExp(`(?:CONTRATISTA|Contratista)\\s*:\\s*(${NOMBRE})`, 'u'))
      || unido.match(new RegExp(`((?:CONSORCIO|Consorcio|CONSTRUCTORA|Constructora)\\s+(?=[\\p{Lu}\\d])${NOMBRE})`, 'u'));
    return m ? m[1].trim().replace(/(?:[\s,;:-]+|\s(?:del?|la|los|y|e))+$/, '') : '';
  }

  function proyectoDelInforme(unido, portada) {
    // Semestrales: entre paréntesis; mensuales: entre comillas; otros: "Proyecto: …" o en mayúsculas en la portada.
    const m = unido.match(/\(([^()]{0,200}(?:DISEÑO|CONSTRUCCI[OÓ]N)[^()]{0,200})\)/)
      || unido.match(/[“"]([^“”"]{0,200}Construcci[oó]n[^“”"]{0,200})[”"]/i)
      || portada.match(/\bPROYECTO\s*:\s*[“"]?(.{10,250}?)[”"]?\s*(?=\b(?:INFORME|PER[IÍ]ODO|CLIENTE|CONTRAT|PROMOTOR|FECHA|MES|UBICACI|ELABOR|PREPAR)|$)/i)
      || portada.match(/\b((?:ESTUDIO|DISEÑO|CONSTRUCCI[OÓ]N|REHABILITACI[OÓ]N|MEJORAMIENTO|AMPLIACI[OÓ]N)\s[^a-záéíóúñ]{10,250}?)\s*(?=\b(?:INFORME|PER[IÍ]ODO|CLIENTE|CONTRAT|PROMOTOR|FECHA)|$)/);
    return m ? m[1].trim().slice(0, 300) : '';
  }

  /** Lee del propio informe los datos que encabezan la ficha, si los encuentra. */
  function datosDelInforme(textos) {
    // Algunos informes traen la portada como imagen: el periodo aparece más adelante.
    const unido = textos.slice(0, 8).join(' ').replace(/\s+/g, ' ');
    const portada = (textos[0] || '').replace(/\s+/g, ' ');
    const rango = '(.{1,40}?\\d{4})\\s*[–-]\\s*(.{1,40}?\\d{4})';
    const periodo = ['Per[ií]odo del Informe:', 'Fase de construcci[oó]n:', 'periodo semestral:']
      .map((rotulo) => unido.match(new RegExp(`${rotulo}\\s*${rango}`, 'i')))
      .find(Boolean);
    return {
      periodo: periodo ? sanear(`${periodo[1]} – ${periodo[2]}`.toUpperCase()) : '',
      proyecto: sanear(proyectoDelInforme(unido, portada)),
      contratista: sanear(contratistaDelInforme(unido)),
      mes: sanear(mesDelInforme(unido, portada)),
    };
  }

  return { sugerir, seccionDe, listaProbable, datosDelInforme, rangos, frases, tituloResumido, REGLAS };
})();

if (typeof module !== 'undefined') module.exports = Evidencia;
