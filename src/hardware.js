// Montaje físico: de esta descripción salen el dibujo de la protoboard, la guía pin a pin,
// la tabla de pines y wokwi/diagram.json.
import { crearHW } from '../kit/hw.js';

export const hw = crearHW()
  .lcd()
  .pot('DATO', { col: 1, pin: 'A5', etiqueta: 'DATO (D3..D0)', corto: 'DATO', nota: 'Elige el dato paralelo de 0000 a 1111' })
  .boton('CLK', { col: 8, pin: 'D2', etiqueta: 'CLK', color: 'amarillo', cable: 'amarillo', tecla: 'c', nota: 'Reloj: cada pulsación es un flanco' })
  .boton('CARGA', { col: 12, pin: 'D3', etiqueta: 'CARGA', color: 'azul', cable: 'azul', tecla: 'l', modo: 'nivel', nota: 'Presionado = cargar en paralelo; suelto = correr' })
  .boton('CLR', { col: 16, pin: 'D4', etiqueta: 'CLR', color: 'rojo', cable: 'blanco', tecla: 'x', nota: 'Borrado asíncrono' })
  .led('Q3', { col: 19, pin: 'D5', color: 'rojo', cable: 'naranja', nota: 'Salida paralela, bit más significativo' })
  .led('Q2', { col: 21, pin: 'D6', color: 'rojo', cable: 'verde', nota: 'Salida paralela' })
  .led('Q1', { col: 23, pin: 'D7', color: 'rojo', cable: 'cafe', nota: 'Salida paralela' })
  .led('Q0', { col: 25, pin: 'D8', color: 'rojo', cable: 'rosa', nota: 'Salida paralela, bit menos significativo' })
  .led('SO', { col: 27, pin: 'D9', color: 'verde', etiqueta: 'SO (salida serie)', corto: 'SO', cable: 'turquesa', nota: 'Salida serie del PISO: siempre igual a Q0' })
  .pin('D13', 'Salida', 'LED integrado "L"', 'Cambia en cada flanco de reloj')
  .fin();
