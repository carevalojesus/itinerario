export type Parada = {
  id: string;
  hora: string;
  t: string; // 24h, para resaltar "ahora"
  titulo: string;
  desc: string; // puede llevar HTML
  mapa?: string;
  foto?: string; // foto libre del lugar (Wikimedia Commons)
  detalle: string; // descripción ampliada para la subpágina
  tips: string[];
  datos: string[]; // datos curiosos
};

export type Dia = {
  id: string;
  fecha: string;
  num: string;
  titulo: string;
  sub: string;
  boda?: boolean;
  paradas: Parada[];
};

export const dias: Dia[] = [
  {
    id: 'jueves',
    fecha: '2026-08-27',
    num: '27',
    titulo: 'Llegada y centro histórico',
    sub: 'Descansamos del viaje y por la tarde caminamos el corazón colonial.',
    paradas: [
      {
        id: 'llegada',
        foto: '/lugares/aeropuerto.jpg',
        hora: '5:35 AM',
        t: '05:35',
        titulo: 'Llegada — Aeropuerto de Trujillo (TRU)',
        desc: 'Vuelo LATAM desde Iquitos vía Lima: LA2165 sale 00:05, conexión de 2 h 25 en Lima, LA2131 aterriza 5:35. Taxi al centro: ~20 min.',
        mapa: 'https://maps.google.com/?q=Aeropuerto+Carlos+Martinez+de+Pinillos+Trujillo',
        detalle:
          'El aeropuerto Carlos Martínez de Pinillos es pequeño y se sale rápido: en 15 minutos ya deberíamos estar en el taxi. A esa hora todavía es de noche y el invierno costero se siente — el cambio desde el calor de Iquitos va a ser brusco.',
        tips: [
          'Tener la casaca a la mano en el equipaje de cabina: a las 5:35 am hará unos 14 °C con humedad.',
          'Tomar taxi del counter oficial o pedir uno por aplicativo; al centro cuesta alrededor de S/ 25–35.',
          'Sacar algo de efectivo en Lima o en el aeropuerto: en el día a día trujillano (taxis, mercados, propinas) manda el efectivo.',
        ],
        datos: [
          'El aeropuerto está en realidad más cerca de Huanchaco que del centro de Trujillo — el viernes pasaremos casi por la puerta.',
          'La neblina baja y persistente del invierno costero peruano tiene nombre propio: garúa.',
        ],
      },
      {
        id: 'alojamiento',
        hora: '8:30 AM',
        t: '08:30',
        titulo: 'Alojamiento — Urb. Las Quintanas',
        desc: 'Frente a la SUNAT de Las Quintanas, cerca del Coliseo Gran Chimú. El anfitrión confirmó que podemos entrar desde las 8:30 (check-in oficial: 2 pm); mientras tanto, desayuno cerca. Ducha y siesta reparadora.',
        mapa: 'https://goo.gl/maps/kZKWvqZfN7Lsb1TS6',
        detalle:
          'Las Quintanas es una urbanización tranquila y residencial, a unos 15–20 minutos a pie del centro histórico. Llegaremos alrededor de las 6 de la mañana, así que el plan es desayunar por la zona con calma y entrar a las 8:30, cuando el anfitrión nos abra.',
        tips: [
          'Guardar la ubicación en Google Maps sin conexión y tener el WhatsApp del anfitrión a la mano.',
          'La referencia mágica para cualquier taxista: "frente a la SUNAT de Las Quintanas".',
          'Buscar una panadería cercana para el desayuno de espera — pan de piso caliente y café pasado es el desayuno trujillano clásico.',
        ],
        datos: [
          'El Coliseo Gran Chimú, la otra referencia de la cuadra, fue durante años la casa del vóley y el básquet trujillano.',
          'El nombre "Gran Chimú" viene del reino cuya capital, Chan Chan, visitaremos el viernes.',
        ],
      },
      {
        id: 'plaza',
        foto: '/lugares/plaza.jpg',
        hora: '4:00 PM',
        t: '16:00',
        titulo: 'Plaza de Armas',
        desc: 'Una de las plazas más bonitas del Perú, rodeada de casonas de colores. Cerca están la Casa Urquiaga y la Casa de la Emancipación (entrada libre).',
        mapa: 'https://maps.google.com/?q=Plaza+de+Armas+de+Trujillo',
        detalle:
          'El corazón fundacional de Trujillo: una plaza amplia rodeada de casonas republicanas pintadas de amarillo, azul y rojo, con el Monumento a la Libertad al centro. A media cuadra están dos casonas que se visitan gratis: la Casa Urquiaga (del Banco Central) y la Casa de la Emancipación.',
        tips: [
          'La mejor luz para fotos es justo la de nuestra visita: el atardecer enciende el amarillo de las fachadas.',
          'Entrar a la Casa Urquiaga: es gratis y conserva el escritorio que usó Simón Bolívar.',
          'Las rejas de hierro forjado de las ventanas son la firma arquitectónica de Trujillo — vale la pena mirarlas de cerca.',
        ],
        datos: [
          'Desde esta plaza Trujillo proclamó su independencia el 29 de diciembre de 1820 — fue la primera ciudad importante del Perú en hacerlo.',
          'El Monumento a la Libertad es obra del escultor alemán Edmund Müller y se inauguró en 1929.',
          'A Trujillo se le llama "ciudad de la eterna primavera" por su clima templado todo el año — y es la capital nacional de la marinera.',
        ],
      },
      {
        id: 'catedral',
        foto: '/lugares/catedral.jpg',
        hora: '5:00 PM',
        t: '17:00',
        titulo: 'Catedral de Trujillo',
        desc: 'La conocemos hoy con calma por dentro — el sábado estaremos aquí para la boda. El arte del interior es lo mejor de la visita.',
        mapa: 'https://maps.google.com/?q=Catedral+de+Trujillo',
        detalle:
          'La Catedral amarilla de la esquina de la Plaza de Armas. Hoy la recorremos como visitantes, con tiempo para los retablos barrocos y la pinacoteca; el sábado volveremos vestidos de boda. Conocerla antes hace la ceremonia más especial.',
        tips: [
          'La entrada es libre fuera del horario de misa; conviene preguntar por el museo catedralicio y sus criptas.',
          'Ubicar hoy las puertas y los alrededores: el sábado llegaremos con tiempo justo y ya sabremos exactamente dónde es todo.',
          'Vestimenta respetuosa para entrar, como en cualquier templo activo.',
        ],
        datos: [
          'Se construyó entre 1647 y 1666, y tras el terremoto de 1759 fue reconstruida — ha sobrevivido a varios sismos grandes.',
          'Tiene rango de basílica menor otorgado por el Vaticano.',
        ],
      },
      {
        id: 'cena-vallejo',
        hora: '7:00 PM',
        t: '19:00',
        titulo: 'Cena — El Rincón de Vallejo',
        desc: 'Norteño clásico en casona histórica: shambar, cabrito, arroz con pato.',
        mapa: 'https://maps.google.com/?q=El+Rincon+de+Vallejo+Trujillo',
        detalle:
          'Restaurante de comida norteña de toda la vida, en una casona del centro. Es la primera cena en Trujillo, así que va lo clásico: cabrito a la norteña o arroz con pato, con cancha serrana y chicha de jora.',
        tips: [
          'El shambar (la sopa emblema de Trujillo) solo se sirve los lunes — hoy jueves toca cabrito o arroz con pato.',
          'Las porciones norteñas son generosas: un plato para compartir más una entrada suele bastar.',
          'Probar la chicha de jora o la chicha morada de jarra, no embotellada.',
        ],
        datos: [
          'El nombre homenajea a César Vallejo, el poeta peruano más universal, que vivió y estudió en Trujillo.',
          'El arroz con pato norteño se cocina con chicha de jora y culantro — de ahí su color verde.',
        ],
      },
    ],
  },
  {
    id: 'viernes',
    fecha: '2026-08-28',
    num: '28',
    titulo: 'Chan Chan y Huanchaco',
    sub: 'Día completo hacia el oeste: barro milenario y atardecer en el mar.',
    paradas: [
      {
        id: 'chanchan',
        foto: '/lugares/chanchan.jpg',
        hora: '9:30 AM',
        t: '09:30',
        titulo: 'Chan Chan',
        desc: 'La ciudad de barro más grande de América. Bloqueador, agua y guía en la entrada — el boleto incluye el museo de sitio y la Huaca Arco Iris.',
        mapa: 'https://maps.google.com/?q=Chan+Chan+museo+de+sitio+Trujillo',
        detalle:
          'La capital del reino Chimú: 20 km² de ciudad de adobe con murallas de hasta 12 metros, frisos de olas, peces y pelícanos tallados en barro. Se visita el palacio Nik An (el mejor conservado), y el boleto incluye también el museo de sitio y la Huaca Arco Iris. Es el lugar que inspiró el diseño de esta página — el friso de olas del encabezado es de aquí.',
        tips: [
          'Ir temprano como tenemos planeado: a mediodía el sol sobre el barro pega fuerte y no hay una sola sombra.',
          'Contratar guía en la entrada — sin explicación son paredes de barro; con ella, una capital imperial.',
          'El boleto vale por dos días e incluye museo de sitio, Huaca Arco Iris y Huaca Esmeralda: guardarlo.',
          'Agua, bloqueador, gorro y lentes: el reflejo del sol en la arena es serio.',
        ],
        datos: [
          'Es la ciudad de adobe más grande de América y Patrimonio de la Humanidad UNESCO desde 1986.',
          'En su apogeo (siglo XV) vivían unas 30,000 personas en sus diez palacios amurallados.',
          'Los chimú fueron conquistados por los incas hacia 1470, apenas 60 años antes de la llegada de los españoles.',
          'Los frisos de olas y redes de pesca honran al mar: los chimú adoraban a la luna y al océano, no al sol como los incas.',
        ],
      },
      {
        id: 'huanchaco',
        foto: '/lugares/huanchaco.jpg',
        hora: '1:00 PM',
        t: '13:00',
        titulo: 'Huanchaco',
        desc: 'Ceviche en el malecón, foto con los caballitos de totora y, si nos animamos, un paseo en uno. Nos quedamos hasta el atardecer.',
        mapa: 'https://maps.google.com/?q=Playa+Huanchaco',
        detalle:
          'El balneario histórico de Trujillo: malecón de cevicherías, muelle de 1891 y los caballitos de totora parados en la orilla como hace tres mil años. El plan es largo y sin apuro: almuerzo marino, caminata, quizá un paseo en caballito, y quedarnos hasta que el sol caiga en el mar.',
        tips: [
          'Pedir el ceviche en el malecón mirando el mar; el de pescado del día nunca falla.',
          'El paseo en caballito de totora con pescador cuesta unos S/ 20–30 — prepararse para mojarse un poco.',
          'Subir al muelle para el atardecer: la entrada cuesta céntimos y es el mejor mirador.',
          'El mar peruano es frío y en agosto más: el plan es mirarlo, no bañarse.',
        ],
        datos: [
          'Los caballitos de totora se usan aquí desde hace unos 3,000 años — los moche ya los tallaban en su cerámica.',
          'Huanchaco es Reserva Mundial de Surf, una de las pocas del planeta.',
          'La totora se cultiva en pozas excavadas junto a la playa llamadas wachaques, alimentadas por agua subterránea.',
        ],
      },
    ],
  },
  {
    id: 'sabado',
    fecha: '2026-08-29',
    num: '29',
    titulo: 'Día de la boda',
    sub: 'Ceremonia en la Catedral y recepción en la campiña de Laredo.',
    boda: true,
    paradas: [
      {
        id: 'ceremonia',
        foto: '/lugares/catedral.jpg',
        hora: '11:00 AM',
        t: '11:00',
        titulo: 'Catedral de Trujillo — ceremonia 11:30',
        desc: 'Llegamos 30 minutos antes. Del alojamiento son ~10 minutos en taxi.',
        mapa: 'https://maps.google.com/?q=Catedral+de+Trujillo',
        detalle:
          'El gran día. La ceremonia es a las 11:30 en la Catedral que ya conocimos el jueves; llegamos 11:00 para encontrar sitio con calma y acompañar desde el inicio. Del alojamiento son unos 10 minutos en taxi.',
        tips: [
          'Salir 10:40 a más tardar: los sábados el centro se congestiona con otras bodas y eventos.',
          'Celulares en silencio antes de entrar, y las fotos mejor desde el sitio — los novios tienen su fotógrafo.',
          'Llevar los regalos o sobres ya listos desde el alojamiento para no pensar en eso después.',
        ],
        datos: [
          'Casarse en la Catedral de Trujillo requiere reserva con meses de anticipación — es de los templos más solicitados del norte.',
          'La acústica de la nave central hace que el coro se escuche mejor desde las bancas del medio.',
        ],
      },
      {
        id: 'recepcion',
        hora: '2:00 PM',
        t: '14:00',
        titulo: 'Recepción — Los Pinos Casa de Campo',
        desc: 'En la campiña de Laredo (25–30 min desde la Catedral). El tramo final es trocha: taxi coordinado ida y vuelta, y guardamos el número del conductor para el regreso de noche.',
        mapa: 'https://maps.google.com/?q=-8.0830036,-78.9777379',
        detalle:
          'La fiesta es en una casa de campo en la campiña de Laredo, entre cañaverales, a 25–30 minutos de la Catedral. El último tramo es trocha sin señal estable, así que la logística del taxi es lo único que hay que dejar amarrado: mismo conductor ida y vuelta.',
        tips: [
          'Guardar el pin de la ubicación sin conexión antes de salir: en la trocha la señal se cae.',
          'Acordar con el taxista la hora del recojo y guardar su número — de noche no pasan taxis por ahí.',
          'Llevar abrigo para la noche: la campiña refresca fuerte después del atardecer.',
          'Efectivo para el regreso y cualquier imprevisto: por la zona no hay cajeros.',
        ],
        datos: [
          'Laredo es tierra azucarera: los cañaverales que rodean la carretera alimentaron uno de los ingenios más antiguos del Perú.',
          'La campiña de Moche y Laredo es famosa por su clima: unos grados más cálido que Trujillo ciudad.',
        ],
      },
    ],
  },
  {
    id: 'domingo',
    fecha: '2026-08-30',
    num: '30',
    titulo: 'Huacas de Moche y despedida',
    sub: 'La huella Moche por la mañana; en la noche volamos de regreso.',
    paradas: [
      {
        id: 'huacas',
        foto: '/lugares/huacas.jpg',
        hora: '10:00 AM',
        t: '10:00',
        titulo: 'Huacas del Sol y de la Luna',
        desc: 'Se visita la Huaca de la Luna: murales polícromos impresionantes y buen museo. Abre de 9 a 3; la visita guiada está incluida.',
        mapa: 'https://maps.google.com/?q=Huaca+de+la+Luna+Moche',
        detalle:
          'El santuario moche al pie del cerro Blanco. Se visita la Huaca de la Luna, un templo construido en capas durante seis siglos, con murales en rojo, amarillo, blanco y negro que conservan su color original. El museo Huacas de Moche, al lado, redondea la visita.',
        tips: [
          'Llegando a las 10 vamos sobrados: la última entrada es ~2:30 pm y la visita guiada (incluida) toma una hora y media.',
          'No perderse el museo de sitio al final — las cerámicas moche están entre las mejores del mundo antiguo.',
          'La Huaca del Sol solo se ve de lejos: no está abierta al público, la foto se toma desde la explanada.',
        ],
        datos: [
          'La Huaca de la Luna son en realidad seis templos superpuestos: cada ~100 años los moche enterraban el anterior y construían encima.',
          'El rostro que se repite en los murales es Ai Apaec, "el degollador", la deidad principal moche.',
          'La Huaca del Sol llegó a tener unos 140 millones de adobes; los españoles desviaron el río Moche en el siglo XVII para deshacerla buscando tesoros.',
          'Muchos adobes llevan marcas de fabricante: cada comunidad firmaba los suyos como tributo.',
        ],
      },
      {
        id: 'almuerzo-jarandillo',
        hora: '1:30 PM',
        t: '13:30',
        titulo: 'Almuerzo — Jarandillo Norteño',
        desc: 'Despedida con arroz con pato y cabrito. Atiende solo hasta las 5 pm.',
        mapa: 'https://maps.google.com/?q=Jarandillo+Norte%C3%B1o+Trujillo',
        detalle:
          'El almuerzo de despedida, con calma y sin plan después hasta la noche. Última oportunidad de comida norteña de verdad antes de volver a los juanes y la cecina de Iquitos.',
        tips: [
          'Pedir lo que haya quedado pendiente del jueves: si fue cabrito, hoy arroz con pato — o al revés.',
          'Cierra a las 5 pm, pero llegando 1:30 hay tiempo de sobra para sobremesa larga.',
          'Comprar aquí cerca el King Kong para llevar — mejor hoy que mañana con el apuro del vuelo.',
        ],
        datos: [
          'El King Kong de manjar blanco nació en Lambayeque en los años 30; el nombre se lo puso el público por la película de 1933, por su tamaño.',
          'El cabrito norteño se macera en chicha de jora — la técnica viene de la cocina mochica.',
        ],
      },
      {
        id: 'maletas',
        hora: '4:30 PM',
        t: '16:30',
        titulo: 'Descanso y maletas',
        desc: 'Siesta temprana y maletas listas: <strong>el vuelo sale hoy mismo en la noche</strong>, no el lunes. Ojo: el check-out es a las 12 pm — coordinar por WhatsApp con el anfitrión salida tardía o dejar las maletas guardadas.',
        detalle:
          'Tarde de recuperación antes del vuelo nocturno. El check-out oficial fue a las 12, así que esta parte depende de lo coordinado con el anfitrión: salida tardía o maletas guardadas y un café por la zona.',
        tips: [
          'Escribirle al anfitrión desde el sábado (mejor antes) para amarrar la salida tardía o el guardado de maletas.',
          'Cargar los dos celulares al 100%: la noche es larga — taxi, dos vuelos y una conexión.',
          'Dejar a la mano documentos, casacas y el King Kong; lo demás, cerrado.',
          'Hacer el check-in online de LATAM desde hoy para elegir asientos juntos.',
        ],
        datos: [
          'El timing del itinerario fue exacto: mañana lunes cierran Chan Chan y las Huacas — no dejamos nada arqueológico pendiente.',
        ],
      },
      {
        id: 'salida-aeropuerto',
        foto: '/lugares/aeropuerto.jpg',
        hora: '8:30 PM',
        t: '20:30',
        titulo: 'Salida al aeropuerto',
        desc: 'Taxi al aeropuerto (~20 min) para estar 2 horas antes del vuelo.',
        mapa: 'https://maps.google.com/?q=Aeropuerto+Carlos+Martinez+de+Pinillos+Trujillo',
        detalle:
          'Salida con margen: taxi de 20 minutos para estar 8:50 en el aeropuerto, dos horas antes del vuelo. TRU es pequeño y de noche está tranquilo, así que el margen es comodidad, no necesidad.',
        tips: [
          'Reservar el taxi con anticipación: domingo en la noche hay menos circulando.',
          'Equipaje de mano con lo esencial de la noche: documentos, cargadores, casacas y agua vacía para llenar después del control.',
        ],
        datos: [
          'El aeropuerto lleva el nombre de Carlos Martínez de Pinillos, aviador trujillano pionero que en 1937 unió América en un vuelo de buena voluntad.',
        ],
      },
      {
        id: 'vuelo-regreso',
        hora: '10:35 PM',
        t: '22:35',
        titulo: 'Vuelo de regreso — LA2080',
        desc: 'Trujillo → Lima (23:50), conexión de 3 h 20, y LA2231 Lima 03:10 → Iquitos 05:00 del lunes 31.',
        detalle:
          'El regreso a casa: LA2080 a Lima llegando 23:50, conexión larga de madrugada, y LA2231 que aterriza en Iquitos a las 5:00 am del lunes. Noche movida, pero despertamos —más o menos— en casa.',
        tips: [
          'En la conexión de 3 h 20 buscar la zona más tranquila del terminal doméstico para dormitar por turnos.',
          'No facturar las casacas: la madrugada limeña en el aeropuerto es fría.',
          'Poner alarmas para el embarque de las 3:10 — es la hora exacta del sueño profundo.',
        ],
        datos: [
          'Entre el jueves y el lunes habremos volado 4 tramos y unos 2,600 km — todo en Airbus A320.',
          'Iquitos nos recibirá con unos 10 °C más que Trujillo: de la garúa al vapor amazónico en una noche.',
        ],
      },
    ],
  },
];
