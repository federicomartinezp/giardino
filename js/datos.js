/* Todo lo que se edita sin tocar el resto: nombre, pisos, textos y enlaces.
   BOCETO: metros, pisos y prestaciones son inventados. Reemplazar por los datos reales de Giardino I. */
const DATOS = {
  cartel: 'GIARDINO I',
  pisos: 12,            // cantidad de pisos sobre planta baja
  pisoDestacado: 7,     // piso del departamento que se recorre
  consulta: 'https://www.instagram.com/giardinodesarrollos/',
  puntos: [
    { id: 'terraza', nombre: 'Terraza', lado: 'izq', dato: 'Piso 13, 180 m²', texto: 'Pérgola, mesa larga y solárium, con la ciudad alrededor. De uso común para todos los departamentos.', ir: 'terraza', accion: 'Subir a la terraza' },
    { id: 'depto', nombre: 'Departamento 7 B', lado: 'der', dato: '3 ambientes, 88 m² cubiertos', texto: 'Living, comedor y cocina en un solo ambiente que termina en el balcón. Dos dormitorios y baño completo.', ir: 'living', accion: 'Entrar al departamento' },
    { id: 'fachada', nombre: 'Fachada', lado: 'izq', dato: '12 pisos, 2 por planta', texto: 'Una columna central de ladrillo entre dos cuerpos de hormigón claro. Materiales que envejecen bien y casi no piden mantenimiento.' },
    { id: 'balcones', nombre: 'Balcones', lado: 'der', dato: '7 m² por departamento', texto: 'Profundos y con baranda de vidrio, para que la vista no se corte.', ir: 'balcon', accion: 'Salir al balcón' },
    { id: 'hall', nombre: 'Hall', lado: 'izq', dato: 'Recepción y dos ascensores', texto: 'Acceso vidriado bajo el alero, con madera, piedra y luz cálida.', ir: 'hall', accion: 'Entrar al hall' },
    { id: 'cocheras', nombre: 'Cocheras', lado: 'der', dato: '16 cubiertas, con bauleras', texto: 'En el subsuelo, con entrada propia desde la calle y ascensor directo a cada piso.', ir: 'cocheras', accion: 'Bajar a las cocheras' }
  ],
  // dato breve que acompaña a cada ambiente del recorrido
  ambientes: {
    living: ['Living comedor', '24 m², salida al balcón'], cocina: ['Cocina', 'Integrada, con barra'], dorm: ['Dormitorio principal', '20 m², placard de pared a pared'], dorm2: ['Segundo dormitorio', '14 m², con escritorio'], bano: ['Baño', 'Ducha a ras de piso'], balcon: ['Balcón', '7 m², vista abierta'],
    hall: ['Hall', 'Acceso y dos ascensores'], cocheras: ['Cocheras', '16 cubiertas, con bauleras'], terraza: ['Terraza', '180 m² de uso común']
  }
};
