/**
 * Textos de la app en español (idioma base).
 *
 * Este objeto define las claves: `en.ts` debe tener exactamente las mismas
 * (si falta una, TypeScript avisa). Los textos con datos son funciones.
 */
import type { Resultado } from '@/torneo/estadisticas';

/** "1 partido" / "3 partidos" */
const n = (k: number, uno: string, varios: string) => `${k} ${k === 1 ? uno : varios}`;

export const es = {
  codigo: 'es',
  /** Separador decimal ("1,5") */
  decimal: ',',
  /** Para ordenar nombres alfabéticamente */
  orden: 'es',

  comun: {
    cancelar: 'Cancelar',
    cerrar: 'Cerrar',
    vs: 'VS',
    eliminado: '(eliminado)',
    porDefinir: 'Por definir',
    jugadores: (k: number) => n(k, 'jugador', 'jugadores'),
    partidos: (k: number) => n(k, 'partido', 'partidos'),
    golesDe: (nombre: string) => `Goles de ${nombre}`,
    penales: (pen: string) => `(${pen} pen.)`,
  },

  pestanas: {
    liga: 'Liga',
    fixture: 'Fixture',
    eliminatoria: 'Eliminatoria',
    estadisticas: 'Estadísticas',
  },

  cabecera: {
    liga: 'Tabla de posiciones',
    fix: 'Fixture y fechas',
    copa: 'Llaves eliminatorias',
    stats: 'Estadísticas',
    jugadores: 'Jugadores',
    volver: 'Volver',
    nombreTorneo: 'Nombre del torneo',
    ayudaJugadores:
      'Agrega a los jugadores con su club. Aquí puedes cambiar sus datos; la tabla se calcula sola con los partidos.',
    jugadorOEquipo: 'Jugador o equipo',
    clubOpcional: 'Club (opcional)',
    clubEtiqueta: 'Club con el que juega',
    agregar: '+ Agregar',
  },

  menu: {
    estilo: 'Estilo',
    estiloDe: (nombre: string) => `Estilo ${nombre}`,
    idioma: 'Idioma',
    idiomaDe: (nombre: string) => `Idioma: ${nombre}`,
    auto: 'Auto',
    respaldo: 'Respaldo',
    respaldoDetalle: 'Exportar · importar · vaciar',
    misTorneos: 'Mis torneos',
    guardados: (k: number) => n(k, 'guardado', 'guardados'),
    jugadores: 'Jugadores',
    privacidad: 'Privacidad',
    privacidadDetalle: 'Política de privacidad',
    cerrar: 'Cerrar menú',
    abrir: 'Abrir menú: jugadores, torneos, estilo e idioma',
  },

  temas: { clasico: 'Estadio', dia: 'Claro', noche: 'Oscuro' },

  carga: 'Cargando Sofa Cup',

  bienvenida: {
    saludo: 'Bienvenido a Sofa Cup',
    pregunta: '¿Cómo se llama tu torneo?',
    nuevo: 'Nuevo torneo',
    nota: 'Después puedes cambiarlo y crear todos los torneos que quieras.',
    ejemplo: 'Ej. Copa Psicola',
    etiqueta: 'Nombre del torneo nuevo',
    crear: 'Crear torneo',
    o: 'o',
    continuar: 'Continuar torneo',
    guardados: (k: number) => n(k, 'torneo guardado', 'torneos guardados'),
  },

  liga: {
    columnas: {
      pos: ['POS', 'Posición'],
      equipo: ['EQUIPO', 'Equipo'],
      pj: ['PJ', 'Partidos jugados'],
      pg: ['PG', 'Ganados'],
      pe: ['PE', 'Empatados'],
      pp: ['PP', 'Perdidos'],
      gf: ['GF', 'Goles a favor'],
      gc: ['GC', 'Goles en contra'],
      dg: ['DG', 'Diferencia de goles'],
      pts: ['PTS', 'Puntos'],
      forma: ['ÚLT. 5', 'Últimos cinco resultados'],
    } as Record<string, [string, string]>,
    sinJugadores: 'Aún no hay jugadores en este torneo.',
    agregarJugadores: 'Agregar jugadores',
    lider: 'Líder',
    puestos: 'Puestos 2 a 4',
    ultimo: 'Último lugar',
    orden: 'Orden: puntos, luego diferencia de goles, luego goles a favor y, si sigue el empate, por nombre.',
    fila: (pos: number, nombre: string, pts: number, pj: number, dg: string) =>
      `${pos}°, ${nombre}: ${pts} puntos, ${pj} jugados, diferencia ${dg}`,
    agregarPartido: 'Agregar partido',
    local: 'Local…',
    visita: 'Visita…',
    equipoLocal: 'Equipo local',
    equipoVisita: 'Equipo visitante',
    localMin: 'local',
    visitaMin: 'visita',
    sumar: 'Sumar a la tabla',
    verManuales: (k: number) => `Ver resultados manuales (${k})`,
    anotados: (k: number) => `Partidos anotados a mano (${k})`,
    deshacer: (a: string, b: string) => `Deshacer ${a} contra ${b}`,
  },

  fixture: {
    formato: 'Formato',
    soloIda: 'Solo ida',
    idaVuelta: 'Ida y vuelta',
    rey: 'El que gana sigue',
    ayudaRey:
      'El ganador se queda en cancha y el que pierde va al final de la fila. Si empatan, se definen por penales en el mismo partido. Se juega sin fin: tú decides cuándo parar.',
    deCero: 'Empezar la tabla de cero',
    empezar: 'Empezar a jugar',
    generar: 'Generar fixture',
    reemplazaRey: 'la partida de «el que gana sigue»',
    reemplazaFixture: 'el fixture',
    confirmarCero: (que: string) =>
      `Se reemplaza ${que} y la tabla vuelve a 0 (se borran los partidos sumados). ¿Seguir?`,
    confirmarMantener: (que: string) =>
      `Se reemplaza ${que}; la tabla y los partidos ya sumados se mantienen. ¿Seguir?`,
    siEmpezar: 'Sí, empezar',
    siGenerar: 'Sí, generar',
    pocos: 'Agrega al menos 2 jugadores para armar el fixture.',
    explicacion: (k: number) =>
      `Hay ${k} jugadores. Elige el formato y aprieta «Generar fixture»: se arma el calendario completo y te va diciendo quién juega. O elige «El que gana sigue»: el ganador se queda en cancha.`,
    elegido: 'PARTIDO ELEGIDO',
    proximo: 'PRÓXIMO PARTIDO',
    fecha: (k: number) => `FECHA ${k}`,
    jugadosDe: (a: number, b: number) => `${a} de ${b} partidos jugados`,
    terminado: '¡Fixture terminado!',
    campeonLiga: 'Campeón de la liga: ',
    fueraDelFixture: (nombres: string, varios: boolean) =>
      varios
        ? `${nombres} no están en el fixture. Genera uno nuevo para incluirlos.`
        : `${nombres} no está en el fixture. Genera uno nuevo para incluirlo.`,
    verResultados: (a: number, b: number) => `Ver resultados del fixture (${a}/${b})`,
    guardar: 'Guardar resultado',
    resumen: (a: number, b: number) => `Fixture · ${a} de ${b} jugados`,
    fechaN: (k: number) => `Fecha ${k}`,
    vuelta: ' · vuelta',
    descansa: 'Descansa: ',
    deshacerResultado: 'Deshacer resultado',
    jugarAhora: (a: string, b: string) => `Jugar ${a} contra ${b} ahora`,
    vsMin: 'vs',
  },

  rey: {
    victorias: (k: number) => n(k, 'victoria seguida', 'victorias seguidas'),
    pocos: 'Hacen falta al menos 2 jugadores para jugar «el que gana sigue».',
    enFila: 'En la fila',
    nadieEspera: 'Nadie más espera: juegan siempre estos dos.',
    record: 'Récord',
    sinRecord: 'Todavía nadie gana un partido.',
    deshacer: 'Deshacer último partido',
    jugados: (k: number) => `Partidos jugados · ${k}`,
    etiqueta: (k: number) => `EL QUE GANA SIGUE · PARTIDO ${k}`,
    penalesDe: (nombre: string) => `Penales de ${nombre}`,
    empatePenales: 'Empate · se define por penales',
    conRacha: (a: string, racha: string, b: string) => `${a} está en cancha con ${racha}. Entra ${b}.`,
    defiende: (a: string, b: string) => `${a} defiende la cancha. Entra ${b}.`,
  },

  copa: {
    formatos: {
      16: 'Octavos de final (16)',
      8: 'Cuartos de final (8)',
      4: 'Cuadrangular (4)',
      2: 'Final directa (2)',
    } as Record<number, string>,
    rondas: { 8: 'Octavos', 4: 'Cuartos', 2: 'Semifinal', 1: 'Final' } as Record<number, string>,
    rondaDe: (k: number) => `Ronda de ${k}`,
    campeon: 'Campeón',
    vacio: 'Elige el formato y aprieta «Generar llaves».',
    formato: 'Formato',
    minimo: 'Agrega al menos 2 equipos',
    cruces: 'Cruces',
    segunTabla: 'Según la tabla',
    sorteo: 'Sorteo',
    generar: 'Generar llaves',
    reemplazar: 'Ya hay una eliminatoria. ¿Reemplazarla?',
    siReemplazar: 'Sí, reemplazar',
    necesitas: 'Necesitas al menos 2 equipos en la Liga para armar una eliminatoria.',
    entranPrimeros: (s: number, k: number) => `Entran los ${s} primeros de la tabla (hay ${k} equipos).`,
    entranTodos: (s: number) => `Entran los ${s} equipos.`,
    penales: 'Penales',
    penalesDe: (nombre: string) => `Penales ${nombre}`,
    golesPorDefinir: 'Goles de por definir',
  },

  jugadores: {
    vacio: 'Todavía no hay jugadores. Escribe el nombre (y su club, si quieres) arriba y toca «+ Agregar».',
    plantel: (k: number) => `Plantel (${k})`,
    ayuda: 'Toca un nombre o un club para editarlo.',
    confirmar: (nombre: string) =>
      `¿Eliminar a "${nombre}" del torneo? Los partidos que ya jugó siguen contando para sus rivales.`,
    siEliminar: 'Sí, eliminar',
    nombreDe: (nombre: string) => `Nombre de ${nombre}`,
    agregarClub: '+ Agregar club',
    clubDe: (nombre: string) => `Club de ${nombre}`,
    resumen: (pos: number, pts: number, pj: number, g: number, e: number, p: number) =>
      `${pos}° lugar · ${pts} pts · ${pj} PJ · ${g}G ${e}E ${p}P`,
    eliminarA: (nombre: string) => `Eliminar a ${nombre}`,
  },

  stats: {
    minimo: 'Agrega al menos 2 jugadores para ver estadísticas.',
    irJugadores: 'Ir a Jugadores',
    sinPartidos:
      'Todavía no hay partidos registrados. Juega el fixture, suma partidos en la Liga o en la Eliminatoria y aquí aparecen las estadísticas.',
    ranking: 'Ranking',
    jugador: 'Jugador',
    unoVsUno: 'Uno vs uno',
    seCuentan: (k: number) =>
      `Se cuentan ${n(k, 'partido registrado', 'partidos registrados')} (fixture, el que gana sigue, anotados a mano y eliminatoria).`,

    // Resultados
    resultado: { G: 'victoria', E: 'empate', P: 'derrota' } as Record<Resultado, string>,
    letra: { G: 'G', E: 'E', P: 'P' } as Record<Resultado, string>,
    tipo: {
      Fixture: 'Fixture',
      Manual: 'Manual',
      Eliminatoria: 'Eliminatoria',
      'Gana sigue': 'Gana sigue',
    } as Record<string, string>,
    ninguno: 'ninguno',
    ultimos: (lista: string) => `Últimos resultados: ${lista}`,

    // Ranking
    columnas: [
      ['JUGADOR', 'Jugador'],
      ['PJ', 'Partidos jugados'],
      ['G-E-P', 'Ganados, empatados y perdidos'],
      ['% VICT.', 'Porcentaje de victorias'],
      ['GOLES/P', 'Goles por partido'],
      ['RECIBE/P', 'Goles recibidos por partido'],
      ['INVICTO', 'Invicto actual: partidos seguidos sin perder'],
      ['VALLA INV.', 'Valla invicta actual: partidos seguidos sin recibir goles'],
      ['ÚLTIMOS 5', 'Últimos cinco resultados'],
    ] as [string, string][],
    goleador: 'Más goleador',
    golesPorPartido: (x: string) => `${x} goles por partido`,
    defensa: 'Mejor defensa',
    recibidosPorPartido: (x: string) => `${x} goles recibidos por partido`,
    mejorRacha: 'Mejor racha',
    victoriasSeguidas: (k: number) => n(k, 'victoria seguida', 'victorias seguidas'),
    mayorInvicto: 'Mayor invicto',
    seguidosSinPerder: (k: number) => n(k, 'partido seguido sin perder', 'partidos seguidos sin perder'),
    masVallas: 'Mejor valla invicta',
    sinRecibir: (k: number) => n(k, 'partido seguido sin recibir goles', 'partidos seguidos sin recibir goles'),

    // Ficha del jugador
    eligeJugador: 'Elige un jugador',
    sinJugar: (nombre: string) => `${nombre} todavía no juega partidos.`,
    partidos: 'Partidos',
    gep: 'Gan · Emp · Perd',
    victorias: 'Victorias',
    golesPP: 'Goles por partido',
    recibePP: 'Recibe por partido',
    diferencia: 'Diferencia total',
    golesTotales: 'Goles totales',
    aFavorEnContra: (a: string | number, b: string | number) => `A favor: ${a}\nEn contra: ${b}`,
    promedio: 'Promedio de goles por partido',
    invicto: 'Invicto (partidos seguidos sin perder)',
    sinInvicto: 'sin invicto',
    actualMejor: (a: string, b: string) => `Actual: ${a}\nMejor: ${b}`,
    vallas: 'Valla invicta (partidos seguidos sin recibir goles)',
    sinValla: 'ninguna',
    rachaActual: 'Racha actual',
    racha: (r: Resultado, k: number) => {
      const nombre = { G: 'victoria', E: 'empate', P: 'derrota' }[r] + (k > 1 ? 's' : '');
      const seguida = (r === 'E' ? 'seguido' : 'seguida') + (k > 1 ? 's' : '');
      return `${k} ${nombre} ${seguida}`;
    },
    sinVictorias: 'Sin victorias aún',
    mayorGoleada: 'Mayor goleada',
    goleadaA: (marcador: string, riv: string) => `${marcador} a ${riv}`,
    peorDerrota: 'Peor derrota',
    derrotaContra: (marcador: string, riv: string) => `${marcador} contra ${riv}`,
    nuncaPerdio: 'Nunca ha perdido',
    favorito: 'Su cliente favorito',
    leGano: (nombre: string, k: number) => `${nombre} (le ganó ${n(k, 'vez', 'veces')})`,
    papa: 'Su papá',
    perdio: (nombre: string, k: number) => `${nombre} (perdió ${n(k, 'vez', 'veces')})`,
    nadie: 'Nadie todavía',

    // Uno vs uno
    jugadorN: (k: number) => `Jugador ${k}`,
    elige: 'Elige',
    noSeEnfrentan: (a: string, b: string) => `${a} y ${b} todavía no se enfrentan.`,
    resumenH2H: (a: string, ga: number, e: number, b: string, gb: number) =>
      `${a} ${ga} victorias, ${e} empates, ${b} ${gb} victorias`,
    empates: 'Empates',
    entreEllos: 'Partidos entre ellos',
    goles: 'Goles',
    golesTotal: 'Goles por partido (total)',
    soloEmpates: 'Solo empates',
    dominio: 'Dominio',
    manda: (nombre: string) => `${nombre} manda`,
    parejos: 'Parejos',

    // Historial
    historial: 'Historial',
    verMas: (k: number) => `Ver más (${n(k, 'partido', 'partidos')})`,
  },

  torneos: {
    titulo: 'Mis torneos',
    nombreEj: 'Nombre (ej. Copa Psicola)',
    nuevo: '+ Nuevo torneo',
    guardados: (k: number) => `Guardados (${k})`,
    nuevoNombre: (t: string) => `Nuevo nombre para ${t}`,
    guardarNombre: 'Guardar nombre',
    cancelarEdicion: 'Cancelar edición',
    abrir: (t: string) => `Abrir ${t}`,
    abierto: ' · abierto',
    renombrar: (t: string) => `Cambiar nombre de ${t}`,
    eliminar: (t: string) => `Eliminar ${t}`,
    confirmar: (t: string) => `¿Eliminar "${t}"? Se borran sus jugadores, partidos y llaves. No se puede deshacer.`,
    siEliminar: 'Sí, eliminar',
  },

  resultados: {
    fixture: 'Resultados del fixture',
    manuales: 'Resultados manuales',
    vacio: 'Todavía no hay partidos jugados.',
  },

  respaldo: {
    titulo: 'Respaldo',
    abierto: 'Torneo abierto: ',
    exportar: 'Exportar',
    exportarTexto: (t: string) => `Crea un archivo .json con «${t}». `,
    web: 'Se descarga en tu equipo.',
    movil: 'Puedes guardarlo en Drive, Descargas o enviarlo por WhatsApp.',
    exportarBoton: 'Exportar respaldo',
    importar: 'Importar',
    importarTexto: 'Elige un archivo de respaldo. Se agrega como un torneo nuevo; el abierto no se toca.',
    importarBoton: 'Importar respaldo',
    comoTexto: '¿Tienes el respaldo como texto? Pégalo aquí',
    vaciar: 'Vaciar torneo',
    vaciarTexto: (t: string) =>
      `Borra jugadores, partidos, fixture y eliminatoria de «${t}». Los demás torneos no se tocan. No se puede deshacer.`,
    vaciarConfirmar: (t: string) =>
      `¿Vaciar "${t}"? Se borran sus jugadores, partidos, fixture y eliminatoria. Los demás torneos no se tocan.`,
    siVaciar: 'Sí, vaciar',
    nota: 'Todo se guarda solo en este dispositivo: exporta un respaldo de vez en cuando para no perder tus torneos.',
    pegar: 'Pegar respaldo',
    pegarNota: 'Pega aquí el contenido del respaldo. Se agregará como un torneo nuevo.',
    textoEtiqueta: 'Texto del respaldo',
    descargado: 'Respaldo descargado ✓',
    noSeCreo: 'No se pudo crear el archivo de respaldo.',
    noSeLeyo: (motivo: string) => `No se pudo leer ese archivo: ${motivo}`,
    sinCompartir: 'Compartir no está disponible en este dispositivo.',
    dialogo: 'Guardar o enviar respaldo',
  },

  /** Mensajes cortos (avisos) */
  avisos: {
    noGuardo: 'No se pudo guardar (almacenamiento lleno o bloqueado). Exporta un respaldo.',
    noLeyo: 'No se pudo leer lo guardado en este dispositivo.',
    nuevoTorneo: 'Nuevo torneo',
    creado: (t: string) => `Torneo "${t}" creado ✓`,
    escribeNombre: 'Escribe un nombre para el torneo.',
    nombreActualizado: 'Nombre actualizado ✓',
    torneoEliminado: 'Torneo eliminado ✓',
    yaEsta: 'Ese equipo ya está en la tabla.',
    nombreVacio: 'El nombre no puede quedar vacío.',
    repetido: 'Ya hay otro jugador con ese nombre.',
    jugadorActualizado: 'Jugador actualizado ✓',
    eliminado: (nombre: string) => `${nombre} eliminado ✓`,
    eligeDos: 'Elige los dos equipos.',
    contraSiMismo: 'Un equipo no puede jugar contra sí mismo.',
    revisaMarcador: 'Revisa el marcador.',
    sumado: (marcador: string) => `Sumado: ${marcador} ✓`,
    partidoDeshecho: 'Partido deshecho ✓',
    fixtureListo: 'Fixture listo ✓',
    resultadoDeshecho: 'Resultado deshecho ✓',
    aJugar: '¡A jugar! El que gana sigue ✓',
    anotaPenales: 'Empataron: anota el resultado de los penales.',
    penalesEmpatados: 'Los penales no pueden quedar empatados.',
    pen: (a: number, b: number) => ` (${a}-${b} pen.)`,
    sigue: (marcador: string, nombre: string) => `${marcador} · sigue ${nombre} ✓`,
    ultimoDeshecho: 'Último partido deshecho ✓',
    insuficientes: 'No hay equipos suficientes para ese formato.',
    llaves: 'Llaves generadas ✓',
    vacio: 'El respaldo está vacío.',
    noJson: 'Ese contenido no es un respaldo (no es un JSON válido).',
    noRespaldo: 'Ese JSON no es un respaldo de Sofa Cup (no tiene jugadores).',
    importado: (t: string) => `Respaldo importado como "${t}" ✓`,
    importados: (k: number) => `${k} torneos importados ✓`,
    noImporto: (motivo: string) => `No se pudo importar: ${motivo}`,
  },
};

export type Textos = typeof es;
