export type Restaurante = {
  nombre: string;
  especialidad: string;
  direccion: string;
  zona: string;
  puntuacion: number; // referencial, de reseñas públicas
  mapa: string;
  plan?: string; // si está en el itinerario
};

export const zonas = ['Cerca del alojamiento', 'Centro histórico', 'Huanchaco'];

export const restaurantes: Restaurante[] = [
  {
    nombre: 'Mar Picante',
    especialidad: 'Ceviche mixto, chicharrones de mariscos y pescado del día — la cevichería clásica de Trujillo, ideal de mediodía.',
    direccion: 'Av. Húsares de Junín 412',
    zona: 'Cerca del alojamiento',
    puntuacion: 4.1,
    mapa: 'https://maps.google.com/?q=Mar+Picante+Husares+de+Junin+Trujillo',
  },
  {
    nombre: "Squalo's",
    especialidad: 'Mariscos de especialidad con carta criolla amplia; ambiente más tranquilo, abre todos los días para almorzar.',
    direccion: 'Díaz de Cienfuegos 256, Urb. La Merced',
    zona: 'Cerca del alojamiento',
    puntuacion: 4.4,
    mapa: 'https://maps.google.com/?q=Squalos+Trujillo',
  },
  {
    nombre: 'El Rincón de Vallejo',
    especialidad: 'Norteño de toda la vida: cabrito, arroz con pato y el shambar de los lunes, en casona del centro.',
    direccion: 'Jr. Orbegoso 303, Centro',
    zona: 'Centro histórico',
    puntuacion: 4.2,
    mapa: 'https://maps.google.com/?q=El+Rincon+de+Vallejo+Trujillo',
    plan: 'Cena del jueves 27',
  },
  {
    nombre: 'Casona Deza',
    especialidad: 'Café, pizzas artesanales y postres en una casona colonial hermosa — perfecto para la tarde.',
    direccion: 'Jr. Independencia 630, Centro',
    zona: 'Centro histórico',
    puntuacion: 4.5,
    mapa: 'https://maps.google.com/?q=Casona+Deza+Trujillo',
  },
  {
    nombre: 'El Celler de Cler',
    especialidad: 'Cena con balcón colonial de esquina: carnes, pastas y coctelería, con vista al centro iluminado.',
    direccion: 'Jr. Independencia 588, Centro',
    zona: 'Centro histórico',
    puntuacion: 4.4,
    mapa: 'https://maps.google.com/?q=El+Celler+de+Cler+Trujillo',
  },
  {
    nombre: 'El Mochica',
    especialidad: 'Norteño clásico y generoso: cabrito, sudados y piqueos — institución trujillana desde hace décadas.',
    direccion: 'Jr. Bolívar 462, Centro',
    zona: 'Centro histórico',
    puntuacion: 4.2,
    mapa: 'https://maps.google.com/?q=El+Mochica+Bolivar+Trujillo',
  },
  {
    nombre: 'Jarandillo Norteño',
    especialidad: 'Arroz con pato y cabrito de campo — la despedida norteña del domingo. Atiende solo hasta las 5 pm.',
    direccion: 'Trujillo',
    zona: 'Centro histórico',
    puntuacion: 4.5,
    mapa: 'https://maps.google.com/?q=Jarandillo+Norte%C3%B1o+Trujillo',
    plan: 'Almuerzo del domingo 30',
  },
  {
    nombre: 'Big Ben',
    especialidad: 'Mariscos finos frente al mar: lenguado, langostinos y ceviche con vista al muelle.',
    direccion: 'Av. Larco 1184, Huanchaco',
    zona: 'Huanchaco',
    puntuacion: 4.4,
    mapa: 'https://maps.google.com/?q=Big+Ben+Huanchaco',
    plan: 'Opción para el viernes 28',
  },
  {
    nombre: 'Restaurante El Caribe',
    especialidad: 'Cevichería de pescadores en el malecón: sencilla, fresca y con el mar al frente.',
    direccion: 'Malecón de Huanchaco',
    zona: 'Huanchaco',
    puntuacion: 4.2,
    mapa: 'https://maps.google.com/?q=El+Caribe+Huanchaco',
  },
];
