// Catálogo de ejercicios. No contiene datos personales.
// Cada ejercicio: niveles progresivos, 2-3 tips de calidad, el "por qué",
// figuras (poses en un lienzo de 120 x 80) y su equivalente en Garmin (categoría, ejercicio).

const FLOOR = 72;
const SUPINE = { head: [20, 63], sh: [30, 67], hip: [58, 67], elbow: [42, 70], hand: [54, 70] };
const QUAD = { head: [87, 40], sh: [76, 44], hip: [42, 44], elbow: [76, 58], hand: [76, FLOOR], knee: [42, FLOOR], foot: [22, FLOOR] };
const STAND = { head: [60, 13], sh: [60, 21], hip: [60, 42], knee: [61, 57], foot: [60, FLOOR] };
const P = (...o) => Object.assign({}, ...o);

const EXERCISES = {
  // ---------- MOVILIDAD (diario) ----------
  gato: {
    name: 'Gato-camello suave', block: 'movilidad', g: [31, 7],
    why: { ayuda: 'soltar la rigidez de la mañana sin forzar la columna', beneficia: 'la movilidad de cada segmento lumbar y torácico', ganancia: 'menos dolor al incorporarte y mejor arranque del día' },
    tips: ['Movimiento lento y corto: busca soltar, no llegar al extremo.', 'Manos bajo hombros y rodillas bajo cadera.', 'Exhala al redondear la espalda, inhala al volver a neutro.'],
    levels: [{ label: '1 serie de 6 ciclos, rango pequeño', sets: 1, reps: 6 }, { label: '1 serie de 8 ciclos', sets: 1, reps: 8 }, { label: '2 series de 8 ciclos', sets: 2, reps: 8 }],
    poses: [
      P(QUAD, { label: 'Redondea la espalda', head: [86, 53], spine: [59, 30], arrows: [[59, 32, 59, 20]] }),
      P(QUAD, { label: 'Regresa a neutro', notes: [[59, 36, 'espalda recta']] }),
    ],
  },
  basculacion: {
    name: 'Basculación pélvica (Williams)', block: 'movilidad', g: [35, 28],
    why: { ayuda: 'aprender a controlar la pelvis y quitar carga a las facetas', beneficia: 'la activación del abdomen profundo', ganancia: 'una postura más estable al caminar y al estar de pie' },
    tips: ['Aplana suavemente la zona lumbar contra el piso, sin empujar con los pies.', 'Mantén 5 segundos respirando normal.', 'Glúteos y hombros relajados.'],
    levels: [{ label: '1 serie de 8 × 5 s', sets: 1, reps: 8, sec: 5 }, { label: '2 series de 8 × 5 s', sets: 2, reps: 8, sec: 5 }, { label: '2 series de 10 × 8 s', sets: 2, reps: 10, sec: 8 }],
    poses: [
      P(SUPINE, { label: 'Curva natural', spine: [44, 58], knee: [74, 51], foot: [88, FLOOR], notes: [[44, 54, 'hueco']] }),
      P(SUPINE, { label: 'Aplana la zona lumbar', knee: [74, 51], foot: [88, FLOOR], arrows: [[44, 50, 44, 63]] }),
    ],
  },
  rodillasPecho: {
    name: 'Rodillas al pecho (Williams)', block: 'movilidad', g: [31, 52],
    why: { ayuda: 'abrir el espacio de las facetas lumbares con flexión suave', beneficia: 'la relajación de la musculatura lumbar y glútea', ganancia: 'alivio rápido cuando amaneces rígido' },
    tips: ['Primero una rodilla, luego las dos. Sin jalones.', 'Jala desde detrás de los muslos, sin presionar la rodilla.', 'Mantén 15-20 s respirando lento.'],
    levels: [{ label: 'Una rodilla, 3 × 15 s por lado', sets: 3, sec: 15 }, { label: 'Dos rodillas, 3 × 20 s', sets: 3, sec: 20 }, { label: 'Dos rodillas, 4 × 30 s', sets: 4, sec: 30 }],
    poses: [
      P(SUPINE, { label: 'Inicio', knee: [74, 51], foot: [88, FLOOR], arrows: [[82, 44, 74, 30, 60, 36]] }),
      P(SUPINE, { label: 'Abraza los muslos', knee: [46, 45], foot: [63, 46], elbow: [37, 57], hand: [50, 50] }),
    ],
  },
  isquios: {
    name: 'Estiramiento de isquiotibiales con toalla', block: 'movilidad', g: [31, 44],
    why: { ayuda: 'que la pelvis no tire de la zona lumbar al agacharte', beneficia: 'la flexibilidad de la parte posterior del muslo', ganancia: 'una bisagra de cadera más cómoda y segura' },
    tips: ['La otra pierna doblada con el pie en el piso.', 'Espalda baja apoyada todo el tiempo.', 'Siente estiramiento en el muslo, nunca hormigueo en la pierna.'],
    levels: [{ label: '2 × 20 s por pierna', sets: 2, sec: 20 }, { label: '3 × 30 s por pierna', sets: 3, sec: 30 }],
    poses: [
      P(SUPINE, { label: 'Pierna estirada arriba, toalla en el pie', knee: [68, 48], foot: [78, 29], knee2: [74, 51], foot2: [88, FLOOR], elbow: [46, 54], hand: [62, 46], strap: [[62, 46], [79, 28]] }),
    ],
  },
  piriforme: {
    name: 'Estiramiento de glúteo (figura 4)', block: 'movilidad', g: [31, 53],
    why: { ayuda: 'aflojar el glúteo, donde se irradia la molestia lumbar', beneficia: 'la movilidad de cadera', ganancia: 'menos tensión en la zona glútea y lumbar baja' },
    tips: ['Cruza el tobillo sobre la rodilla contraria.', 'Jala el muslo de abajo hacia el pecho sin despegar la cabeza.', 'Mantén 20-30 s respirando.'],
    levels: [{ label: '2 × 20 s por lado', sets: 2, sec: 20 }, { label: '3 × 30 s por lado', sets: 3, sec: 30 }],
    poses: [
      P(SUPINE, { label: 'Tobillo sobre rodilla, jala hacia ti', knee: [62, 45], foot: [76, 49], knee2: [76, 50], foot2: [88, FLOOR], elbow: [46, 56], hand: [66, 54], arrows: [[92, 44, 86, 30, 72, 32]] }),
    ],
  },
  mckenzie: {
    name: 'McKenzie progresivo (extensión en el piso)', block: 'movilidad', g: [13, 38],
    caution: 'Sube de nivel solo si el dolor no aumenta ni baja a la pierna. Si duele, regresa al nivel 1. Confírmalo con tu fisio.',
    why: { ayuda: 'recuperar la extensión de forma controlada y sin carga', beneficia: 'la tolerancia de la columna a estar erguida', ganancia: 'menos dolor al enderezarte después de estar sentado' },
    tips: ['Abdomen y glúteos relajados: los brazos hacen el trabajo.', 'La cadera se queda pegada al piso.', 'Para de inmediato si el dolor se dispersa o baja por la pierna.'],
    levels: [{ label: 'Boca abajo, 2 min respirando', sets: 1, sec: 120 }, { label: 'Apoyado en codos, 3 × 30 s', sets: 3, sec: 30 }, { label: 'Apoyado en codos, 3 × 60 s', sets: 3, sec: 60 }, { label: 'Extensión parcial con manos, 1 × 8 lentas (solo media altura)', sets: 1, reps: 8 }],
    poses: [
      { label: 'Nivel 1: boca abajo', head: [97, 65], sh: [87, 68], hip: [54, 68], knee: [34, 69], foot: [14, 69], elbow: [94, 71], hand: [106, 71] },
      { label: 'Nivel 2-3: sobre codos', head: [94, 46], sh: [84, 54], hip: [54, 68], spine: [66, 66], elbow: [84, FLOOR], hand: [100, FLOOR], knee: [34, 69], foot: [14, 69], notes: [[50, 62, 'cadera abajo']] },
    ],
  },

  // ---------- CORE Y PISO ----------
  puente: {
    name: 'Puente de glúteo', block: 'core', g: [10, 11],
    why: { ayuda: 'que la cadera haga el trabajo en lugar de la zona lumbar', beneficia: 'la fuerza del glúteo, clave en la marcha', ganancia: 'caminar y levantarte con menos carga en la espalda' },
    tips: ['Sube hasta formar una línea hombro-cadera-rodilla. No arquees de más.', 'Aprieta glúteos arriba 2 s.', 'Empuja con los talones.'],
    levels: [{ label: '2 × 8, pausa 2 s arriba', sets: 2, reps: 8 }, { label: '3 × 10', sets: 3, reps: 10 }, { label: '3 × 12, pausa 3 s', sets: 3, reps: 12 }, { label: '3 × 8 con mancuerna de 10 kg en la cadera', sets: 3, reps: 8, kg: 10 }],
    poses: [
      P(SUPINE, { label: 'Abajo', knee: [74, 51], foot: [88, FLOOR], arrows: [[60, 62, 60, 50]] }),
      P(SUPINE, { label: 'Arriba: hombro-cadera-rodilla en línea', sh: [30, 66], hip: [56, 54], knee: [76, 47], foot: [88, FLOOR] }),
    ],
  },
  puenteMarcha: {
    name: 'Puente con marcha', block: 'core', g: [10, 24],
    why: { ayuda: 'mantener la pelvis estable apoyado en una sola pierna', beneficia: 'glúteos y control de cadera para la marcha', ganancia: 'caminar con más estabilidad y menos carga lumbar' },
    tips: ['Sube al puente y mantén la cadera nivelada.', 'Levanta un pie pocos centímetros, alterna lento.', 'Si la cadera se cae o gira, baja el rango.'],
    levels: [{ label: '2 × 6 por lado', sets: 2, reps: 6 }, { label: '3 × 8 por lado', sets: 3, reps: 8 }, { label: '3 × 10 por lado', sets: 3, reps: 10 }],
    poses: [
      P(SUPINE, { label: 'Puente arriba', sh: [30, 66], hip: [56, 54], knee: [76, 47], foot: [88, FLOOR] }),
      P(SUPINE, { label: 'Levanta un pie sin que la cadera caiga', sh: [30, 66], hip: [56, 54], knee: [76, 47], foot: [88, FLOOR], knee2: [64, 36], foot2: [82, 39], arrows: [[92, 50, 92, 38]] }),
    ],
  },
  birddog: {
    name: 'Bird-dog (perro de caza)', block: 'core', g: [11, 19],
    why: { ayuda: 'mantener la columna quieta mientras mueves brazos y piernas', beneficia: 'la estabilidad lumbar contra la rotación', ganancia: 'resistencia de espalda para el día y para el gimnasio' },
    tips: ['Imagina un vaso de agua en tu espalda baja: no se debe caer.', 'Extiende brazo y pierna contraria solo hasta la horizontal.', 'Mantén 6-8 s y regresa lento.'],
    levels: [{ label: 'Solo piernas, 2 × 5 por lado', sets: 2, reps: 5 }, { label: 'Brazo y pierna, 2 × 6 por lado (6 s)', sets: 2, reps: 6, sec: 6 }, { label: 'Brazo y pierna, 3 × 8 por lado (8 s)', sets: 3, reps: 8, sec: 8 }],
    poses: [
      P(QUAD, { label: 'Inicio en 4 puntos' }),
      P(QUAD, { label: 'Brazo y pierna contraria', elbow: [90, 42], hand: [104, 41], elbow2: [76, 58], hand2: [76, FLOOR], knee: [24, 44], foot: [6, 44], knee2: [42, FLOOR], foot2: [22, FLOOR], arrows: [[98, 35, 112, 35], [16, 37, 4, 37]] }),
    ],
  },
  deadbug: {
    name: 'Dead bug', block: 'core', g: [11, 1],
    why: { ayuda: 'activar el abdomen sin cargar la columna', beneficia: 'el control del core en posición segura', ganancia: 'una base firme para levantar peso' },
    tips: ['La zona lumbar se queda en contacto con el piso todo el tiempo.', 'Exhala largo mientras extiendes.', 'Si la espalda se despega, acorta el movimiento.'],
    levels: [{ label: 'Solo talones al piso, 2 × 6 por lado', sets: 2, reps: 6 }, { label: 'Brazo y pierna contraria, 2 × 6 por lado', sets: 2, reps: 6 }, { label: 'Brazo y pierna contraria, 3 × 8 por lado', sets: 3, reps: 8 }],
    poses: [
      { label: 'Brazos arriba, rodillas a 90°', head: [28, 63], sh: [38, 67], hip: [66, 67], knee: [66, 47], foot: [84, 47], elbow: [38, 53], hand: [38, 40] },
      { label: 'Estira brazo y pierna contraria', head: [28, 63], sh: [38, 67], hip: [66, 67], knee: [84, 59], foot: [102, 63], elbow: [26, 63], hand: [13, 63], knee2: [66, 47], foot2: [84, 47], elbow2: [38, 53], hand2: [38, 40], arrows: [[34, 38, 20, 40, 14, 55], [90, 44, 102, 48, 104, 57]] },
    ],
  },
  curlup: {
    name: 'Curl-up de McGill', block: 'core', g: [6, 36],
    why: { ayuda: 'fortalecer el abdomen sin doblar la columna lumbar', beneficia: 'la rigidez protectora del tronco', ganancia: 'menos episodios de dolor al cargar o girar' },
    tips: ['Manos bajo la zona lumbar para conservar su curva natural.', 'Levanta solo cabeza y hombros unos centímetros, como un bloque.', 'Mantén 8-10 s y respira.'],
    levels: [{ label: '3 × 6 s, descanso 10 s', sets: 3, sec: 6 }, { label: '5-3-1 repeticiones × 8 s', sets: 3, sec: 8 }, { label: '6-4-2 repeticiones × 10 s', sets: 3, sec: 10 }],
    poses: [
      { label: 'Una rodilla doblada, manos bajo la espalda', head: [20, 63], sh: [30, 67], hip: [58, 67], knee: [72, 51], foot: [86, FLOOR], knee2: [78, 68], foot2: [98, 69], elbow: [42, 70], hand: [50, 69] },
      { label: 'Despega solo cabeza y hombros', head: [22, 55], sh: [31, 62], hip: [58, 67], knee: [72, 51], foot: [86, FLOOR], knee2: [78, 68], foot2: [98, 69], elbow: [42, 69], hand: [50, 69], arrows: [[12, 60, 14, 48]], notes: [[24, 42, 'pocos cm']] },
    ],
  },
  plancha: {
    name: 'Plancha lateral', block: 'core', g: [19, 66],
    why: { ayuda: 'evitar que la columna se doble de lado', beneficia: 'los músculos laterales del tronco (cuadrado lumbar, oblicuos)', ganancia: 'cargar bolsas, maletas o tanque sin dolor' },
    tips: ['Codo bajo el hombro y cadera alineada con el cuerpo.', 'No dejes caer la cadera hacia el piso.', 'Mejor varias de 10 s bien hechas que una larga mal hecha.'],
    levels: [{ label: 'Con rodillas, 3 × 10 s por lado', sets: 3, sec: 10 }, { label: 'Con rodillas, 4 × 15 s por lado', sets: 4, sec: 15 }, { label: 'Completa (pies), 3 × 10 s por lado', sets: 3, sec: 10 }, { label: 'Completa, 4 × 15 s por lado', sets: 4, sec: 15 }],
    poses: [
      { label: 'Apoyo en rodillas, cadera arriba', head: [27, 44], sh: [34, 53], hip: [62, 60], knee: [82, FLOOR], foot: [96, 64], elbow: [34, FLOOR], hand: [46, FLOOR], arrows: [[62, 71, 62, 65]] },
      { label: 'Completa: línea recta', head: [24, 44], sh: [32, 53], hip: [64, 61], knee: [84, 66], foot: [104, 71], elbow: [32, FLOOR], hand: [44, FLOOR] },
    ],
  },
  planchaFrontal: {
    name: 'Plancha frontal', block: 'core', g: [19, 22],
    why: { ayuda: 'sostener el tronco firme sin que la zona lumbar se hunda', beneficia: 'abdomen y estabilidad de toda la columna', ganancia: 'una base firme para cargar y para la fuerza' },
    tips: ['Codos bajo hombros; cuerpo en línea de cabeza a rodillas (o pies).', 'Aprieta glúteos y abdomen: la espalda no se hunde.', 'Respira normal, sin aguantar el aire.'],
    levels: [{ label: 'En rodillas, 3 × 10 s', sets: 3, sec: 10 }, { label: 'En rodillas, 3 × 20 s', sets: 3, sec: 20 }, { label: 'Completa, 3 × 10 s', sets: 3, sec: 10 }, { label: 'Completa, 3 × 20 s', sets: 3, sec: 20 }],
    poses: [
      { label: 'En rodillas', head: [89, 53], sh: [80, 58], hip: [52, 64], knee: [32, FLOOR], foot: [16, 63], elbow: [80, FLOOR], hand: [95, FLOOR] },
      { label: 'Completa: línea recta', head: [89, 53], sh: [80, 58], hip: [50, 64], knee: [30, 67], foot: [10, 71], elbow: [80, FLOOR], hand: [95, FLOOR] },
    ],
  },
  abduccion: {
    name: 'Abducción de cadera de lado', block: 'core', g: [11, 21],
    why: { ayuda: 'fortalecer el glúteo medio, que estabiliza la pelvis al caminar', beneficia: 'el equilibrio de cadera, útil cuando una pierna es un poco más corta', ganancia: 'marcha más pareja y menos carga lumbar' },
    tips: ['Acostado de lado, cuerpo en línea recta.', 'Sube la pierna de arriba con el talón ligeramente hacia atrás.', 'La cadera no rueda hacia atrás.'],
    levels: [{ label: '2 × 8 por lado', sets: 2, reps: 8 }, { label: '3 × 10 por lado', sets: 3, reps: 10 }, { label: '3 × 12 por lado, pausa 2 s arriba', sets: 3, reps: 12 }],
    poses: [
      { label: 'De lado, piernas juntas', head: [13, 59], sh: [24, 66], hip: [56, 67], elbow: [18, FLOOR], hand: [8, 65], knee: [78, 68], foot: [100, 69], knee2: [78, 70], foot2: [100, 71] },
      { label: 'Sube la pierna de arriba', head: [13, 59], sh: [24, 66], hip: [56, 67], elbow: [18, FLOOR], hand: [8, 65], knee: [77, 60], foot: [97, 52], knee2: [78, 70], foot2: [100, 71], arrows: [[106, 66, 112, 58, 106, 50]] },
    ],
  },

  // ---------- FUERZA (Weider + mancuernas) ----------
  sentadilla: {
    name: 'Sentadilla a cajón (goblet)', block: 'fuerza', g: [28, 37], weighted: true,
    why: { ayuda: 'levantarte de la silla y del auto sin dolor', beneficia: 'la fuerza de piernas y glúteos cuidando la rodilla', ganancia: 'más energía en la marcha y menos carga en la columna' },
    tips: ['Siéntate atrás hacia el cajón, rodillas en dirección de los pies.', 'Pecho arriba y la mancuerna pegada al pecho.', 'Exhala al subir; nunca aguantes la respiración.'],
    levels: [{ label: 'Sin peso a cajón alto, 2 × 8', sets: 2, reps: 8, kg: 0 }, { label: 'Sin peso, 3 × 10', sets: 3, reps: 10, kg: 0 }, { label: 'Goblet 7 kg, 3 × 10', sets: 3, reps: 10, kg: 7 }, { label: 'Goblet 10 kg, 3 × 10', sets: 3, reps: 10, kg: 10 }, { label: 'Goblet 10 kg, 3 × 12, bajada en 3 s', sets: 3, reps: 12, kg: 10 }],
    poses: [
      P(STAND, { label: 'De pie, mancuerna al pecho', elbow: [64, 32], hand: [68, 27], db: [70, 27, 'v'], box: [30, 52, 18, 20], arrows: [[52, 34, 42, 40, 40, 50]] }),
      { label: 'Siéntate atrás al cajón', head: [63, 27], sh: [57, 33], hip: [44, 50], knee: [62, 52], foot: [62, FLOOR], elbow: [62, 42], hand: [66, 37], db: [68, 37, 'v'], box: [30, 52, 18, 20] },
    ],
  },
  bisagra: {
    name: 'Bisagra de cadera (peso muerto rumano)', block: 'fuerza', g: [8, 23], weighted: true,
    caution: 'Empieza con el palo de escoba. Solo agrega peso si no hay dolor al día siguiente.',
    why: { ayuda: 'agacharte a levantar cosas usando la cadera, no la espalda', beneficia: 'glúteos e isquiotibiales, la cadena que protege la zona lumbar', ganancia: 'cargar en la vida diaria (y el equipo de buceo) con seguridad' },
    tips: ['Lleva la cadera hacia atrás como si cerraras una puerta con los glúteos.', 'Espalda neutra todo el tiempo: el palo toca cabeza, espalda alta y sacro.', 'Baja solo hasta media espinilla o hasta donde la espalda siga recta.'],
    levels: [{ label: 'Con palo de escoba en la espalda, 2 × 8', sets: 2, reps: 8, kg: 0 }, { label: 'Con palo, 3 × 10', sets: 3, reps: 10, kg: 0 }, { label: '2 mancuernas de 7 kg, 3 × 8', sets: 3, reps: 8, kg: 14 }, { label: '2 mancuernas de 7 kg, 3 × 10', sets: 3, reps: 10, kg: 14 }, { label: '2 mancuernas de 10 kg, 3 × 8', sets: 3, reps: 8, kg: 20 }, { label: '2 mancuernas de 10 kg, 3 × 10', sets: 3, reps: 10, kg: 20 }],
    poses: [
      P(STAND, { label: 'De pie, mancuernas al frente', elbow: [61, 32], hand: [61, 43], db: [61, 46, 'v'] }),
      { label: 'Cadera atrás, espalda recta', head: [80, 22], sh: [72, 27], hip: [52, 42], knee: [59, 57], foot: [60, FLOOR], elbow: [71, 39], hand: [70, 50], db: [70, 53, 'v'], arrows: [[46, 36, 34, 36]], notes: [[96, 12, 'espalda recta']] },
    ],
  },
  remoMancuerna: {
    name: 'Remo con mancuerna apoyado', block: 'fuerza', g: [23, 2], weighted: true,
    why: { ayuda: 'mejorar la postura y fortalecer la espalda alta', beneficia: 'dorsales y escápulas, con la columna apoyada', ganancia: 'hombros atrás y menos tensión al estar sentado' },
    tips: ['Tronco quieto: no gires el torso al subir la mancuerna.', 'Lleva el codo hacia la cadera, no hacia el techo.', 'Mano y rodilla bien apoyadas en la banca.'],
    levels: [{ label: '7 kg, 2 × 10 por lado', sets: 2, reps: 10, kg: 7 }, { label: '7 kg, 3 × 12 por lado', sets: 3, reps: 12, kg: 7 }, { label: '10 kg, 3 × 10 por lado', sets: 3, reps: 10, kg: 10 }, { label: '10 kg, 3 × 12 por lado', sets: 3, reps: 12, kg: 10 }],
    poses: [
      { label: 'Brazo abajo, apoyo en banca', head: [95, 42], sh: [84, 46], hip: [56, 46], knee: [46, 58], foot: [42, FLOOR], knee2: [62, 50], foot2: [76, 50], elbow2: [88, 49], hand2: [92, 52], elbow: [83, 58], hand: [82, 68], db: [82, 70], bench: [54, 52, 44], arrows: [[70, 66, 70, 54]] },
      { label: 'Codo hacia la cadera', head: [95, 42], sh: [84, 46], hip: [56, 46], knee: [46, 58], foot: [42, FLOOR], knee2: [62, 50], foot2: [76, 50], elbow2: [88, 49], hand2: [92, 52], elbow: [70, 40], hand: [75, 50], db: [75, 52], bench: [54, 52, 44] },
    ],
  },
  pressPecho: {
    name: 'Press de pecho en Weider (sentado)', block: 'fuerza', g: [0, null], weighted: true,
    why: { ayuda: 'mantener fuerza de empuje sin cargar la columna', beneficia: 'pecho, hombros y tríceps con la espalda apoyada', ganancia: 'fuerza útil para empujar, cargar y nadar' },
    tips: ['Espalda completa contra el respaldo, sin arquear.', 'Exhala al empujar; no bloquees los codos.', 'Peso con el que termines la serie con 2-3 repeticiones de reserva.'],
    levels: [{ label: 'Peso ligero, 2 × 12', sets: 2, reps: 12 }, { label: 'Ligero-moderado, 3 × 12', sets: 3, reps: 12 }, { label: 'Moderado, 3 × 10', sets: 3, reps: 10 }, { label: 'Moderado +1 placa, 3 × 10', sets: 3, reps: 10 }],
    poses: [
      { label: 'Manos a la altura del pecho', head: [40, 22], sh: [40, 30], hip: [40, 52], knee: [56, 52], foot: [56, FLOOR], elbow: [32, 36], hand: [48, 31], pad: [35, 18, 52], arrows: [[54, 24, 68, 24]] },
      { label: 'Empuja al frente, exhala', head: [40, 22], sh: [40, 30], hip: [40, 52], knee: [56, 52], foot: [56, FLOOR], elbow: [53, 31], hand: [66, 30], pad: [35, 18, 52] },
    ],
  },
  jalon: {
    name: 'Jalón en polea alta (Weider)', block: 'fuerza', g: [21, 13], weighted: true,
    why: { ayuda: 'fortalecer la espalda que sostiene la columna', beneficia: 'dorsales, músculo que se conecta con la zona lumbar', ganancia: 'mejor postura y espalda más estable' },
    tips: ['Tronco casi vertical: no te eches hacia atrás para jalar.', 'Baja la barra al pecho llevando codos hacia abajo y atrás.', 'Sube controlado en 2-3 s.'],
    levels: [{ label: 'Ligero, 2 × 12', sets: 2, reps: 12 }, { label: 'Ligero-moderado, 3 × 12', sets: 3, reps: 12 }, { label: 'Moderado, 3 × 10', sets: 3, reps: 10 }, { label: 'Moderado +1 placa, 3 × 10', sets: 3, reps: 10 }],
    poses: [
      { label: 'Brazos arriba', head: [50, 23], sh: [50, 30], hip: [50, 52], knee: [66, 52], foot: [66, FLOOR], elbow: [52, 18], hand: [53, 7], cable: [[53, 0], [53, 7]], bar: [42, 7, 64, 7], arrows: [[72, 10, 72, 26]] },
      { label: 'Barra al pecho, tronco recto', head: [50, 23], sh: [50, 30], hip: [50, 52], knee: [66, 52], foot: [66, FLOOR], elbow: [46, 39], hand: [56, 30], cable: [[56, 0], [56, 30]], bar: [46, 30, 68, 30] },
    ],
  },
  pallof: {
    name: 'Pallof press (anti-rotación)', block: 'fuerza', g: [5, 6], weighted: true,
    why: { ayuda: 'proteger la columna justo en el movimiento que te duele: el giro', beneficia: 'el core que frena la rotación', ganancia: 'girar en la vida diaria sin que la espalda “se queje”' },
    tips: ['Párate de lado a la polea; el cable quiere girarte y tú no lo dejas.', 'Empuja las manos al frente y mantén 2-3 s sin rotar.', 'Rodillas ligeramente flexionadas y glúteos activos.'],
    levels: [{ label: 'Muy ligero, 2 × 8 por lado', sets: 2, reps: 8 }, { label: 'Ligero, 3 × 10 por lado', sets: 3, reps: 10 }, { label: 'Ligero, 3 × 10 con pausa 5 s', sets: 3, reps: 10, sec: 5 }, { label: 'Moderado, 3 × 10 con pausa 5 s', sets: 3, reps: 10, sec: 5 }],
    poses: [
      { label: 'Vista desde arriba: manos al pecho', top: true, raw: '<rect class="propf" x="4" y="30" width="10" height="10" rx="2"/><line class="cable" x1="14" y1="35" x2="60" y2="52"/><line class="trunk" x1="45" y1="38" x2="75" y2="38"/><line class="limb" x1="45" y1="38" x2="52" y2="50"/><line class="limb" x1="52" y1="50" x2="60" y2="52"/><line class="limb" x1="75" y1="38" x2="68" y2="50"/><line class="limb" x1="68" y1="50" x2="60" y2="52"/><circle class="head" cx="60" cy="37" r="6"/><circle class="db" cx="60" cy="53" r="2.5"/>', notes: [[60, 12, 'polea a tu lado']] },
      { label: 'Empuja al frente sin girar', top: true, raw: '<rect class="propf" x="4" y="30" width="10" height="10" rx="2"/><line class="cable" x1="14" y1="35" x2="60" y2="72"/><line class="trunk" x1="45" y1="38" x2="75" y2="38"/><line class="limb" x1="45" y1="38" x2="60" y2="72"/><line class="limb" x1="75" y1="38" x2="60" y2="72"/><circle class="head" cx="60" cy="37" r="6"/><circle class="db" cx="60" cy="73" r="2.5"/>', arrows: [[88, 30, 96, 40, 88, 50]], notes: [[60, 12, 'no dejes que te gire'], [100, 58, '✕']] },
    ],
  },
  maleta: {
    name: 'Caminata de maleta (una mancuerna)', block: 'fuerza', g: [3, 1], weighted: true,
    why: { ayuda: 'que la columna no se incline cuando cargas de un lado', beneficia: 'los estabilizadores laterales y el agarre', ganancia: 'cargar bolsas, maletas o el tanque de buceo sin dolor' },
    tips: ['Camina erguido: los hombros se quedan nivelados.', 'Pasos cortos y controlados.', 'Cambia de mano y repite del otro lado.'],
    levels: [{ label: '7 kg, 2 × 20 m por lado', sets: 2, reps: 20, kg: 7 }, { label: '10 kg, 2 × 20 m por lado', sets: 2, reps: 20, kg: 10 }, { label: '10 kg, 3 × 30 m por lado', sets: 3, reps: 30, kg: 10 }],
    poses: [
      { label: 'De frente: hombros nivelados', front: true, head: [60, 11], sh: [50, 21], sh2: [70, 21], hip: [54, 42], hip2: [66, 42], knee: [54, 57], foot: [53, FLOOR], knee2: [66, 57], foot2: [67, FLOOR], elbow: [46, 31], hand: [45, 42], db: [45, 47, 'v'], elbow2: [74, 31], hand2: [75, 41], raw: '<line class="guide" x1="34" y1="21" x2="86" y2="21"/>', notes: [[90, 24, 'nivel', 'start']] },
    ],
  },

  // ---------- CARDIO ----------
  remoC2: {
    name: 'Remo Concept2', block: 'cardio', g: [42, 0], cardio: 'rowing',
    caution: 'Damper en 3-4. Al final del jalón inclínate solo un poco hacia atrás (posición de las 11).',
    why: { ayuda: 'mejorar el corazón sin impacto en rodillas ni columna', beneficia: 'piernas, espalda y capacidad aeróbica al mismo tiempo', ganancia: 'más resistencia, mejor presión arterial y mejor sueño' },
    tips: ['Orden: piernas, tronco, brazos. Al regresar: brazos, tronco, piernas.', 'Bisagra desde la cadera con espalda neutra; no te encorves al llegar adelante.', 'Termina con una inclinación ligera hacia atrás. No te recuestes.'],
    levels: [{ label: '10 min muy suave, 18-20 paladas/min', min: 10 }, { label: '15 min suave', min: 15 }, { label: '20 min en zona 2', min: 20 }, { label: '25 min en zona 2', min: 25 }, { label: '30 min en zona 2', min: 30 }, { label: '35 min en zona 2', min: 35 }, { label: '40 min en zona 2', min: 40 }, { label: '30 min zona 2 + 4 × 1 min firme (zona 3-4)', min: 34, intervals: 4 }, { label: '30 min zona 2 + 6 × 1 min firme', min: 36, intervals: 6 }],
    poses: [
      { label: 'Agarre: piernas dobladas, tronco adelante', head: [61, 30], sh: [54, 36], hip: [38, 58], knee: [57, 42], foot: [68, 59], elbow: [66, 42], hand: [78, 44], rower: true, floor: false, arrows: [[44, 68, 28, 68]], notes: [[70, 78, 'empuja con piernas']] },
      { label: 'Final: tronco apenas atrás', head: [30, 30], sh: [33, 37], hip: [40, 58], knee: [58, 56], foot: [76, 59], elbow: [27, 48], hand: [42, 47], rower: true, floor: false, notes: [[22, 20, 'poco atrás']] },
    ],
  },
  caminata: {
    name: 'Caminata', block: 'cardio', cardio: 'walking',
    why: { ayuda: 'mover la columna de forma natural y nutrir los discos', beneficia: 'la circulación, la presión arterial y el ánimo', ganancia: 'menos rigidez y mejor descanso' },
    tips: ['Usa tu calzado y plantilla habituales.', 'Paso natural, brazos sueltos y mirada al frente.', 'Ritmo en el que puedas platicar (zona 2).'],
    levels: [{ label: '20 min', min: 20 }, { label: '30 min', min: 30 }, { label: '45 min', min: 45 }],
    poses: [
      P(STAND, { label: 'Paso natural', knee: [54, 57], foot: [48, FLOOR], knee2: [66, 56], foot2: [72, FLOOR], elbow: [56, 31], hand: [52, 40], elbow2: [64, 31], hand2: [70, 38] }),
    ],
  },
};

// Calentamiento fijo (no progresa)
EXERCISES.remoC2warm = {
  name: 'Calentamiento en Concept2', block: 'calentamiento', fixed: true, g: [42, 0], warm: true,
  why: { ayuda: 'preparar músculos y articulaciones antes de la fuerza', beneficia: 'la temperatura y la lubricación de las articulaciones', ganancia: 'menor riesgo de molestias durante la sesión' },
  tips: EXERCISES.remoC2.tips,
  levels: [{ label: '5 min muy suave', min: 5 }],
  poses: EXERCISES.remoC2.poses,
};

// Rutinas
const ROUTINES = {
  fuerza: { name: 'Fuerza + core', short: 'Fuerza', minutes: 50, train: true,
    items: ['remoC2warm', 'gato', 'puente', 'birddog', 'curlup', 'plancha', 'sentadilla', 'bisagra', 'remoMancuerna', 'pressPecho', 'jalon', 'pallof', 'maleta', 'mckenzie'] },
  cardio: { name: 'Remo + piso', short: 'Remo + piso', minutes: 50, train: true,
    items: ['remoC2', 'gato', 'basculacion', 'puenteMarcha', 'deadbug', 'planchaFrontal', 'abduccion', 'rodillasPecho', 'piriforme', 'isquios', 'mckenzie'] },
  descanso: { name: 'Descanso activo', short: 'Movilidad', minutes: 12, train: false,
    items: ['gato', 'basculacion', 'rodillasPecho', 'piriforme', 'isquios', 'mckenzie'] },
  suave: { name: 'Día de cuidado: movilidad + caminata', short: 'Cuidado', minutes: 40, train: false,
    items: ['gato', 'basculacion', 'rodillasPecho', 'piriforme', 'isquios', 'caminata'] },
};

const ALARMS = [
  'Debilidad nueva o que empeora en una pierna',
  'Adormecimiento en la zona de la entrepierna o “silla de montar”',
  'Problemas nuevos para orinar o controlar el intestino',
  'Fiebre con dolor de espalda intenso',
  'Dolor que baja por la pierna y no cede',
];

// Nombres de categorías de ejercicio de Garmin (FIT) para mostrar al importar
const GARMIN_CAT = { 0: 'Press de pecho', 3: 'Cargada', 5: 'Core', 6: 'Abdominal', 8: 'Peso muerto', 10: 'Puente', 11: 'Estabilidad de cadera', 13: 'Extensión', 19: 'Plancha', 21: 'Jalón', 23: 'Remo', 24: 'Press de hombro', 28: 'Sentadilla', 31: 'Calentamiento', 35: 'Movimiento', 42: 'Remo ergómetro', 65534: 'Sin identificar' };
