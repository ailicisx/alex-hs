// Catálogo de ejercicios. No contiene datos personales.
// Cada ejercicio: niveles progresivos, 2-3 tips de calidad y el "por qué".
// Las figuras se dibujan con poses (coordenadas en un lienzo de 120 x 80).

const FLOOR = 72;

const EXERCISES = {
  // ---------- BLOQUE DIARIO: MOVILIDAD Y CONTROL ----------
  gato: {
    name: 'Gato-camello suave',
    block: 'movilidad',
    why: {
      ayuda: 'soltar la rigidez de la mañana sin forzar la columna',
      beneficia: 'la movilidad de cada segmento lumbar y torácico',
      ganancia: 'menos dolor al incorporarte y mejor arranque del día',
    },
    tips: [
      'Movimiento lento y corto: busca soltar, no llegar al extremo.',
      'Manos bajo hombros y rodillas bajo cadera.',
      'Exhala al redondear la espalda, inhala al volver a neutro.',
    ],
    levels: [
      { label: '1 serie de 6 ciclos, rango pequeño', sets: 1, reps: 6 },
      { label: '1 serie de 8 ciclos', sets: 1, reps: 8 },
      { label: '2 series de 8 ciclos', sets: 2, reps: 8 },
    ],
    poses: [
      { label: 'Redondear', spine: [58, 36], head: [84, 52], sh: [74, 46], hip: [42, 46], elbow: [74, 59], hand: [74, FLOOR], knee: [42, FLOOR], foot: [22, FLOOR], floor: true },
      { label: 'Neutro', head: [86, 40], sh: [74, 44], hip: [42, 44], elbow: [74, 58], hand: [74, FLOOR], knee: [42, FLOOR], foot: [22, FLOOR], floor: true },
    ],
  },
  basculacion: {
    name: 'Basculación pélvica (Williams)',
    block: 'movilidad',
    why: {
      ayuda: 'aprender a controlar la pelvis y quitar carga a las facetas',
      beneficia: 'la activación del abdomen profundo',
      ganancia: 'una postura más estable al caminar y al estar de pie',
    },
    tips: [
      'Aplana suavemente la zona lumbar contra el piso, sin empujar con los pies.',
      'Mantén 5 segundos respirando normal.',
      'Glúteos y hombros relajados.',
    ],
    levels: [
      { label: '1 serie de 8 × 5 s', sets: 1, reps: 8, sec: 5 },
      { label: '2 series de 8 × 5 s', sets: 2, reps: 8, sec: 5 },
      { label: '2 series de 10 × 8 s', sets: 2, reps: 10, sec: 8 },
    ],
    poses: [
      { label: 'Aplana la espalda', head: [20, 64], sh: [30, 68], hip: [58, 68], knee: [74, 52], foot: [88, FLOOR], elbow: [42, 70], hand: [54, 70], floor: true, arrow: [44, 60, 44, 68] },
    ],
  },
  rodillasPecho: {
    name: 'Rodillas al pecho (Williams)',
    block: 'movilidad',
    why: {
      ayuda: 'abrir el espacio de las facetas lumbares (flexión suave)',
      beneficia: 'la relajación de la musculatura lumbar y glútea',
      ganancia: 'alivio rápido cuando amaneces rígido',
    },
    tips: [
      'Primero una rodilla, luego las dos. Sin jalones.',
      'Jala desde detrás de los muslos, sin presionar la rodilla.',
      'Mantén 15-20 s respirando lento.',
    ],
    levels: [
      { label: 'Una rodilla, 3 × 15 s por lado', sets: 3, sec: 15 },
      { label: 'Dos rodillas, 3 × 20 s', sets: 3, sec: 20 },
      { label: 'Dos rodillas, 4 × 30 s', sets: 4, sec: 30 },
    ],
    poses: [
      { label: 'Inicio', head: [20, 64], sh: [30, 68], hip: [58, 68], knee: [74, 52], foot: [88, FLOOR], elbow: [42, 70], hand: [54, 70], floor: true },
      { label: 'Rodillas al pecho', head: [20, 64], sh: [30, 68], hip: [58, 68], knee: [46, 48], foot: [62, 50], elbow: [36, 58], hand: [48, 52], floor: true },
    ],
  },
  isquios: {
    name: 'Estiramiento de isquiotibiales con toalla',
    block: 'movilidad',
    why: {
      ayuda: 'que la pelvis no tire de la zona lumbar al agacharte',
      beneficia: 'la flexibilidad de la parte posterior del muslo',
      ganancia: 'una bisagra de cadera más cómoda y segura',
    },
    tips: [
      'La otra pierna doblada con el pie en el piso.',
      'Espalda baja apoyada todo el tiempo.',
      'Siente estiramiento en el muslo, nunca hormigueo en la pierna.',
    ],
    levels: [
      { label: '2 × 20 s por pierna', sets: 2, sec: 20 },
      { label: '3 × 30 s por pierna', sets: 3, sec: 30 },
    ],
    poses: [
      { label: 'Pierna arriba con toalla', head: [20, 64], sh: [30, 68], hip: [58, 68], knee: [74, 52], foot: [88, FLOOR], knee2: [70, 50], foot2: [80, 32], elbow: [44, 56], hand: [60, 46], strap: [[60, 46], [80, 30]], floor: true },
    ],
  },
  mckenzie: {
    name: 'McKenzie progresivo (extensión en el piso)',
    block: 'movilidad',
    caution: 'Sube de nivel solo si el dolor no aumenta ni baja a la pierna. Si duele, regresa al nivel 1. Confírmalo con tu fisio.',
    why: {
      ayuda: 'recuperar la extensión de forma controlada y sin carga',
      beneficia: 'la tolerancia de la columna a estar erguida',
      ganancia: 'menos dolor al enderezarte después de estar sentado',
    },
    tips: [
      'Abdomen y glúteos relajados: los brazos hacen el trabajo.',
      'La cadera se queda pegada al piso.',
      'Para de inmediato si el dolor se dispersa o baja por la pierna.',
    ],
    levels: [
      { label: 'Boca abajo, 2 min respirando', sets: 1, sec: 120 },
      { label: 'Apoyado en codos, 3 × 30 s', sets: 3, sec: 30 },
      { label: 'Apoyado en codos, 3 × 60 s', sets: 3, sec: 60 },
      { label: 'Extensión parcial con manos, 1 × 8 lentas (solo media altura)', sets: 1, reps: 8 },
    ],
    poses: [
      { label: 'Boca abajo', head: [96, 66], sh: [86, 68], hip: [54, 68], knee: [34, 69], foot: [14, 69], elbow: [94, 72], hand: [100, 72], floor: true },
      { label: 'Sobre codos', head: [92, 48], sh: [84, 56], hip: [54, 68], knee: [34, 69], foot: [14, 69], elbow: [84, FLOOR], hand: [98, FLOOR], spine: [66, 66], floor: true },
    ],
  },

  // ---------- BLOQUE DIARIO: CORE (estabilidad) ----------
  puente: {
    name: 'Puente de glúteo',
    block: 'core',
    why: {
      ayuda: 'que la cadera haga el trabajo en lugar de la zona lumbar',
      beneficia: 'la fuerza del glúteo, clave en la marcha',
      ganancia: 'caminar y levantarte con menos carga en la espalda',
    },
    tips: [
      'Sube hasta formar una línea hombro-cadera-rodilla. No arquees de más.',
      'Aprieta glúteos arriba 2 s.',
      'Empuja con los talones.',
    ],
    levels: [
      { label: '2 × 8, pausa 2 s arriba', sets: 2, reps: 8 },
      { label: '3 × 10', sets: 3, reps: 10 },
      { label: '3 × 12, pausa 3 s', sets: 3, reps: 12 },
      { label: '3 × 8 con mancuerna de 10 kg en la cadera', sets: 3, reps: 8, kg: 10 },
    ],
    poses: [
      { label: 'Abajo', head: [20, 64], sh: [30, 68], hip: [58, 68], knee: [74, 52], foot: [88, FLOOR], elbow: [42, 70], hand: [54, 70], floor: true },
      { label: 'Arriba', head: [20, 64], sh: [30, 67], hip: [58, 54], knee: [78, 46], foot: [88, FLOOR], elbow: [42, 70], hand: [54, 70], floor: true },
    ],
  },
  birddog: {
    name: 'Bird-dog (perro de caza)',
    block: 'core',
    why: {
      ayuda: 'mantener la columna quieta mientras mueves brazos y piernas',
      beneficia: 'la estabilidad lumbar contra la rotación',
      ganancia: 'resistencia de espalda para el día y para el gimnasio',
    },
    tips: [
      'Imagina un vaso de agua en tu espalda baja: no se debe caer.',
      'Extiende brazo y pierna contraria solo hasta la horizontal.',
      'Mantén 6-8 s y regresa lento.',
    ],
    levels: [
      { label: 'Solo piernas, 2 × 5 por lado', sets: 2, reps: 5 },
      { label: 'Brazo y pierna, 2 × 6 por lado (6 s)', sets: 2, reps: 6, sec: 6 },
      { label: 'Brazo y pierna, 3 × 8 por lado (8 s)', sets: 3, reps: 8, sec: 8 },
    ],
    poses: [
      { label: 'Inicio', head: [84, 40], sh: [74, 44], hip: [42, 44], elbow: [74, 58], hand: [74, FLOOR], knee: [42, FLOOR], foot: [22, FLOOR], floor: true },
      { label: 'Brazo y pierna', head: [84, 40], sh: [74, 44], hip: [42, 44], elbow: [74, 58], hand: [74, FLOOR], knee: [42, FLOOR], foot: [22, FLOOR], elbow2: [88, 43], hand2: [102, 42], knee2: [24, 44], foot2: [6, 44], floor: true },
    ],
  },
  deadbug: {
    name: 'Dead bug',
    block: 'core',
    why: {
      ayuda: 'activar el abdomen sin cargar la columna',
      beneficia: 'el control del core en posición segura',
      ganancia: 'una base firme para levantar peso',
    },
    tips: [
      'La zona lumbar se queda en contacto con el piso todo el tiempo.',
      'Exhala largo mientras extiendes.',
      'Si la espalda se despega, acorta el movimiento.',
    ],
    levels: [
      { label: 'Solo talones al piso, 2 × 6 por lado', sets: 2, reps: 6 },
      { label: 'Brazo y pierna contraria, 2 × 6 por lado', sets: 2, reps: 6 },
      { label: 'Brazo y pierna contraria, 3 × 8 por lado', sets: 3, reps: 8 },
    ],
    poses: [
      { label: 'Inicio', head: [30, 64], sh: [40, 68], hip: [68, 68], knee: [68, 48], foot: [86, 48], elbow: [40, 54], hand: [40, 40], floor: true },
      { label: 'Extiende', head: [30, 64], sh: [40, 68], hip: [68, 68], knee: [68, 48], foot: [86, 48], elbow: [40, 54], hand: [40, 40], elbow2: [28, 62], hand2: [14, 62], knee2: [86, 60], foot2: [104, 64], floor: true },
    ],
  },
  curlup: {
    name: 'Curl-up de McGill',
    block: 'core',
    why: {
      ayuda: 'fortalecer el abdomen sin doblar la columna lumbar',
      beneficia: 'la rigidez protectora del tronco',
      ganancia: 'menos episodios de dolor al cargar o girar',
    },
    tips: [
      'Manos bajo la zona lumbar para conservar su curva natural.',
      'Levanta solo cabeza y hombros unos centímetros, como un bloque.',
      'Mantén 8-10 s y respira.',
    ],
    levels: [
      { label: '3 × 6 s, descanso 10 s', sets: 3, sec: 6 },
      { label: '5-3-1 repeticiones × 8 s', sets: 3, sec: 8 },
      { label: '6-4-2 repeticiones × 10 s', sets: 3, sec: 10 },
    ],
    poses: [
      { label: 'Inicio', head: [20, 64], sh: [30, 68], hip: [58, 68], knee: [72, 52], foot: [86, FLOOR], knee2: [76, 69], foot2: [96, 70], elbow: [44, 70], hand: [56, 70], floor: true },
      { label: 'Elevación mínima', head: [22, 56], sh: [31, 63], hip: [58, 68], knee: [72, 52], foot: [86, FLOOR], knee2: [76, 69], foot2: [96, 70], elbow: [44, 70], hand: [56, 70], floor: true },
    ],
  },
  plancha: {
    name: 'Plancha lateral',
    block: 'core',
    why: {
      ayuda: 'evitar que la columna se doble de lado',
      beneficia: 'los músculos laterales del tronco (cuadrado lumbar, oblicuos)',
      ganancia: 'cargar bolsas, maletas o tanque sin dolor',
    },
    tips: [
      'Codo bajo el hombro y cadera alineada con el cuerpo.',
      'No dejes caer la cadera hacia el piso.',
      'Mejor varias de 10 s bien hechas que una larga mal hecha.',
    ],
    levels: [
      { label: 'Con rodillas, 3 × 10 s por lado', sets: 3, sec: 10 },
      { label: 'Con rodillas, 4 × 15 s por lado', sets: 4, sec: 15 },
      { label: 'Completa (pies), 3 × 10 s por lado', sets: 3, sec: 10 },
      { label: 'Completa, 4 × 15 s por lado', sets: 4, sec: 15 },
    ],
    poses: [
      { label: 'Con rodillas', head: [28, 46], sh: [34, 54], hip: [62, 62], knee: [80, FLOOR], foot: [68, 62], elbow: [34, FLOOR], hand: [46, FLOOR], floor: true },
      { label: 'Completa', head: [24, 46], sh: [32, 54], hip: [64, 61], knee: [84, 66], foot: [104, FLOOR], elbow: [32, FLOOR], hand: [44, FLOOR], floor: true },
    ],
  },

  // ---------- FUERZA (Weider + mancuernas) ----------
  sentadilla: {
    name: 'Sentadilla a cajón (goblet)',
    block: 'fuerza',
    why: {
      ayuda: 'levantarte de la silla y del auto sin dolor',
      beneficia: 'la fuerza de piernas y glúteos cuidando la rodilla',
      ganancia: 'más energía en la marcha y menos carga en la columna',
    },
    tips: [
      'Siéntate atrás hacia el cajón, rodillas en dirección de los pies.',
      'Pecho arriba y la mancuerna pegada al pecho.',
      'Exhala al subir; nunca aguantes la respiración.',
    ],
    levels: [
      { label: 'Sin peso a cajón alto, 2 × 8', sets: 2, reps: 8, kg: 0 },
      { label: 'Sin peso, 3 × 10', sets: 3, reps: 10, kg: 0 },
      { label: 'Goblet 7 kg, 3 × 10', sets: 3, reps: 10, kg: 7 },
      { label: 'Goblet 10 kg, 3 × 10', sets: 3, reps: 10, kg: 10 },
      { label: 'Goblet 10 kg, 3 × 12, bajada en 3 s', sets: 3, reps: 12, kg: 10 },
    ],
    poses: [
      { label: 'De pie', head: [62, 11], sh: [62, 19], hip: [60, 42], knee: [62, 57], foot: [60, FLOOR], elbow: [64, 32], hand: [68, 26], db: [70, 25], box: [30, 52, 18, 20], floor: true },
      { label: 'Sentado al cajón', head: [62, 26], sh: [57, 32], hip: [44, 50], knee: [62, 52], foot: [62, FLOOR], elbow: [60, 42], hand: [65, 37], db: [67, 36], box: [30, 52, 18, 20], floor: true },
    ],
  },
  bisagra: {
    name: 'Bisagra de cadera (peso muerto rumano)',
    block: 'fuerza',
    caution: 'Empieza con el palo de escoba. Solo agrega peso si no hay dolor al día siguiente.',
    why: {
      ayuda: 'agacharte a levantar cosas usando la cadera, no la espalda',
      beneficia: 'glúteos e isquiotibiales, la cadena que protege la zona lumbar',
      ganancia: 'cargar en la vida diaria (y el equipo de buceo) con seguridad',
    },
    tips: [
      'Lleva la cadera hacia atrás como si cerraras una puerta con los glúteos.',
      'Espalda neutra todo el tiempo: el palo toca cabeza, espalda alta y sacro.',
      'Baja solo hasta media espinilla o hasta donde la espalda siga recta.',
    ],
    levels: [
      { label: 'Con palo de escoba en la espalda, 2 × 8', sets: 2, reps: 8, kg: 0 },
      { label: 'Con palo, 3 × 10', sets: 3, reps: 10, kg: 0 },
      { label: '2 mancuernas de 7 kg, 3 × 8', sets: 3, reps: 8, kg: 14 },
      { label: '2 mancuernas de 7 kg, 3 × 10', sets: 3, reps: 10, kg: 14 },
      { label: '2 mancuernas de 10 kg, 3 × 8', sets: 3, reps: 8, kg: 20 },
      { label: '2 mancuernas de 10 kg, 3 × 10', sets: 3, reps: 10, kg: 20 },
    ],
    poses: [
      { label: 'De pie', head: [60, 11], sh: [60, 19], hip: [60, 42], knee: [61, 57], foot: [60, FLOOR], elbow: [60, 31], hand: [61, 43], db: [61, 45], floor: true },
      { label: 'Cadera atrás', head: [77, 22], sh: [70, 27], hip: [52, 42], knee: [60, 57], foot: [60, FLOOR], elbow: [70, 38], hand: [69, 50], db: [69, 52], floor: true },
    ],
  },
  remoMancuerna: {
    name: 'Remo con mancuerna apoyado',
    block: 'fuerza',
    why: {
      ayuda: 'mejorar la postura y fortalecer la espalda alta',
      beneficia: 'dorsales y escápulas, con la columna apoyada',
      ganancia: 'hombros atrás y menos tensión al estar sentado',
    },
    tips: [
      'Tronco quieto: no gires el torso al subir la mancuerna.',
      'Lleva el codo hacia la cadera, no hacia el techo.',
      'Mano y rodilla bien apoyadas en la banca.',
    ],
    levels: [
      { label: '7 kg, 2 × 10 por lado', sets: 2, reps: 10, kg: 7 },
      { label: '7 kg, 3 × 12 por lado', sets: 3, reps: 12, kg: 7 },
      { label: '10 kg, 3 × 10 por lado', sets: 3, reps: 10, kg: 10 },
      { label: '10 kg, 3 × 12 por lado', sets: 3, reps: 12, kg: 10 },
    ],
    poses: [
      { label: 'Abajo', head: [94, 42], sh: [84, 46], hip: [56, 46], knee: [46, 58], foot: [42, FLOOR], knee2: [62, 50], foot2: [74, 50], elbow: [88, 49], hand: [92, 52], elbow2: [82, 58], hand2: [80, 68], db: [80, 70], bench: [54, 52, 44], floor: true },
      { label: 'Codo arriba', head: [94, 42], sh: [84, 46], hip: [56, 46], knee: [46, 58], foot: [42, FLOOR], knee2: [62, 50], foot2: [74, 50], elbow: [88, 49], hand: [92, 52], elbow2: [68, 40], hand2: [74, 50], db: [74, 52], bench: [54, 52, 44], floor: true },
    ],
  },
  pressPecho: {
    name: 'Press de pecho en Weider (sentado)',
    block: 'fuerza',
    why: {
      ayuda: 'mantener fuerza de empuje sin cargar la columna',
      beneficia: 'pecho, hombros y tríceps con la espalda apoyada',
      ganancia: 'fuerza útil para empujar, cargar y nadar',
    },
    tips: [
      'Espalda completa contra el respaldo, sin arquear.',
      'Exhala al empujar; no bloquees los codos.',
      'Peso con el que termines la serie con 2-3 repeticiones de reserva.',
    ],
    levels: [
      { label: 'Peso ligero, 2 × 12', sets: 2, reps: 12 },
      { label: 'Ligero-moderado, 3 × 12', sets: 3, reps: 12 },
      { label: 'Moderado, 3 × 10', sets: 3, reps: 10 },
      { label: 'Moderado +1 placa, 3 × 10', sets: 3, reps: 10 },
    ],
    poses: [
      { label: 'Manos al pecho', head: [40, 22], sh: [40, 30], hip: [40, 52], knee: [56, 52], foot: [56, FLOOR], elbow: [32, 36], hand: [48, 31], pad: [35, 18, 52], floor: true },
      { label: 'Empuja', head: [40, 22], sh: [40, 30], hip: [40, 52], knee: [56, 52], foot: [56, FLOOR], elbow: [53, 31], hand: [66, 30], pad: [35, 18, 52], floor: true },
    ],
  },
  jalon: {
    name: 'Jalón en polea alta (Weider)',
    block: 'fuerza',
    why: {
      ayuda: 'fortalecer la espalda que sostiene la columna',
      beneficia: 'dorsales, músculo que se conecta con la zona lumbar',
      ganancia: 'mejor postura y espalda más estable',
    },
    tips: [
      'Tronco casi vertical: no te eches hacia atrás para jalar.',
      'Baja la barra al pecho llevando codos hacia abajo y atrás.',
      'Sube controlado en 2-3 s.',
    ],
    levels: [
      { label: 'Ligero, 2 × 12', sets: 2, reps: 12 },
      { label: 'Ligero-moderado, 3 × 12', sets: 3, reps: 12 },
      { label: 'Moderado, 3 × 10', sets: 3, reps: 10 },
      { label: 'Moderado +1 placa, 3 × 10', sets: 3, reps: 10 },
    ],
    poses: [
      { label: 'Brazos arriba', head: [50, 23], sh: [50, 30], hip: [50, 52], knee: [66, 52], foot: [66, FLOOR], elbow: [52, 18], hand: [52, 6], cable: [[52, 0], [52, 6]], floor: true },
      { label: 'Barra al pecho', head: [50, 23], sh: [50, 30], hip: [50, 52], knee: [66, 52], foot: [66, FLOOR], elbow: [46, 38], hand: [56, 28], cable: [[56, 0], [56, 28]], floor: true },
    ],
  },
  pallof: {
    name: 'Pallof press (anti-rotación)',
    block: 'fuerza',
    why: {
      ayuda: 'proteger la columna justo en el movimiento que te duele: el giro',
      beneficia: 'el core que frena la rotación',
      ganancia: 'girar en la vida diaria sin que la espalda “se queje”',
    },
    tips: [
      'Párate de lado a la polea; el cable quiere girarte y tú no lo dejas.',
      'Empuja las manos al frente y mantén 2-3 s sin rotar.',
      'Rodillas ligeramente flexionadas y glúteos activos.',
    ],
    levels: [
      { label: 'Muy ligero, 2 × 8 por lado', sets: 2, reps: 8 },
      { label: 'Ligero, 3 × 10 por lado', sets: 3, reps: 10 },
      { label: 'Ligero, 3 × 10 con pausa 5 s', sets: 3, reps: 10, sec: 5 },
      { label: 'Moderado, 3 × 10 con pausa 5 s', sets: 3, reps: 10, sec: 5 },
    ],
    poses: [
      { label: 'Manos al pecho', head: [60, 11], sh: [60, 19], hip: [60, 42], knee: [62, 57], foot: [60, FLOOR], elbow: [63, 33], hand: [68, 28], cable: [[6, 30], [68, 28]], post: 6, floor: true },
      { label: 'Empuja y resiste', head: [60, 11], sh: [60, 19], hip: [60, 42], knee: [62, 57], foot: [60, FLOOR], elbow: [72, 26], hand: [86, 27], cable: [[6, 30], [86, 27]], post: 6, floor: true },
    ],
  },
  maleta: {
    name: 'Caminata de maleta (una mancuerna)',
    block: 'fuerza',
    why: {
      ayuda: 'que la columna no se incline cuando cargas de un lado',
      beneficia: 'los estabilizadores laterales y el agarre',
      ganancia: 'cargar bolsas, maletas o el tanque de buceo sin dolor',
    },
    tips: [
      'Camina erguido: los hombros se quedan nivelados.',
      'Pasos cortos y controlados.',
      'Cambia de mano y repite del otro lado.',
    ],
    levels: [
      { label: '7 kg, 2 × 20 m por lado', sets: 2, reps: 20, kg: 7 },
      { label: '10 kg, 2 × 20 m por lado', sets: 2, reps: 20, kg: 10 },
      { label: '10 kg, 3 × 30 m por lado', sets: 3, reps: 30, kg: 10 },
    ],
    poses: [
      { label: 'Erguido, hombros nivelados', head: [60, 11], sh: [60, 19], hip: [60, 42], knee: [56, 57], foot: [52, FLOOR], knee2: [65, 57], foot2: [70, FLOOR], elbow: [60, 31], hand: [60, 43], db: [60, 46], floor: true },
    ],
  },

  // ---------- CARDIO ----------
  remoC2: {
    name: 'Remo Concept2',
    block: 'cardio',
    caution: 'Damper en 3-4. Al final del jalón inclínate solo un poco hacia atrás (posición de las 11).',
    why: {
      ayuda: 'mejorar el corazón sin impacto en rodillas ni columna',
      beneficia: 'piernas, espalda y capacidad aeróbica al mismo tiempo',
      ganancia: 'más resistencia, mejor presión arterial y mejor sueño',
    },
    tips: [
      'Orden: piernas, tronco, brazos. Al regresar: brazos, tronco, piernas.',
      'Bisagra desde la cadera con espalda neutra; no te encorves al llegar adelante.',
      'Termina con una inclinación ligera hacia atrás. No te recuestes.',
    ],
    levels: [
      { label: '10 min muy suave, 18-20 paladas/min', min: 10 },
      { label: '15 min suave', min: 15 },
      { label: '20 min en zona 2', min: 20 },
      { label: '25 min en zona 2', min: 25 },
      { label: '30 min en zona 2', min: 30 },
      { label: '35 min en zona 2', min: 35 },
      { label: '40 min en zona 2', min: 40 },
      { label: '30 min zona 2 + 4 × 1 min firme (zona 3-4)', min: 34 },
      { label: '30 min zona 2 + 6 × 1 min firme', min: 36 },
    ],
    poses: [
      { label: 'Agarre (adelante)', head: [60, 30], sh: [54, 36], hip: [38, 58], knee: [56, 42], foot: [68, 60], elbow: [66, 42], hand: [78, 44], rower: true },
      { label: 'Final (atrás)', head: [30, 30], sh: [33, 37], hip: [40, 58], knee: [58, 56], foot: [76, 60], elbow: [26, 48], hand: [42, 47], rower: true },
    ],
  },
  caminata: {
    name: 'Caminata',
    block: 'cardio',
    why: {
      ayuda: 'mover la columna de forma natural y nutrir los discos',
      beneficia: 'la circulación, la presión arterial y el ánimo',
      ganancia: 'menos rigidez y mejor descanso',
    },
    tips: [
      'Usa tu calzado y plantilla habituales.',
      'Paso natural, brazos sueltos y mirada al frente.',
      'Ritmo en el que puedas platicar (zona 2).',
    ],
    levels: [
      { label: '20 min', min: 20 },
      { label: '30 min', min: 30 },
      { label: '45 min', min: 45 },
    ],
    poses: [
      { label: 'Paso natural', head: [60, 11], sh: [60, 19], hip: [60, 42], knee: [54, 57], foot: [48, FLOOR], knee2: [66, 56], foot2: [72, FLOOR], elbow: [56, 30], hand: [52, 40], elbow2: [64, 30], hand2: [70, 38], floor: true },
    ],
  },
};

// Rutinas por día de la semana (0 = domingo).
const BLOCK_DAILY = ['gato', 'basculacion', 'rodillasPecho', 'puente', 'birddog', 'deadbug', 'curlup', 'plancha', 'isquios', 'mckenzie'];

const ROUTINES = {
  fuerza: {
    name: 'Fuerza + core',
    minutes: 50,
    items: ['remoC2warm', 'gato', 'puente', 'birddog', 'curlup', 'plancha', 'sentadilla', 'bisagra', 'remoMancuerna', 'pressPecho', 'jalon', 'pallof', 'maleta', 'mckenzie'],
  },
  cardio: {
    name: 'Cardio + core',
    minutes: 45,
    items: ['remoC2', ...BLOCK_DAILY],
  },
  suave: {
    name: 'Movilidad + caminata',
    minutes: 40,
    items: ['gato', 'basculacion', 'rodillasPecho', 'isquios', 'caminata'],
  },
};

const WEEK = { 0: 'suave', 1: 'fuerza', 2: 'cardio', 3: 'fuerza', 4: 'cardio', 5: 'fuerza', 6: 'cardio' };

// Calentamiento fijo (no progresa)
EXERCISES.remoC2warm = {
  name: 'Calentamiento en Concept2',
  block: 'calentamiento',
  fixed: true,
  why: {
    ayuda: 'preparar músculos y articulaciones antes de la fuerza',
    beneficia: 'la temperatura y la lubricación de las articulaciones',
    ganancia: 'menor riesgo de molestias durante la sesión',
  },
  tips: EXERCISES.remoC2.tips,
  levels: [{ label: '5 min muy suave', min: 5 }],
  poses: EXERCISES.remoC2.poses,
};

const ALARMS = [
  'Debilidad nueva o que empeora en una pierna',
  'Adormecimiento en la zona de la entrepierna o “silla de montar”',
  'Problemas nuevos para orinar o controlar el intestino',
  'Fiebre con dolor de espalda intenso',
  'Dolor que baja por la pierna y no cede',
];
