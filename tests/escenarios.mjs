// Guiones que se ejecutan igual en el modelo de la página y en el sketch compilado.
import { lecturaDe } from '../kit/arduino.js';

const D = (k) => lecturaDe(k, 16);
export const escenarios = [
  { nombre: 'PIPO y PISO con los botones: cargar 1011 y sacarlo por SO', ini: { DATO: D(11) }, pasos: [
    ['presionar', 'CARGA'], ['pulsar', 'CLK'], ['soltar', 'CARGA'],
    ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'] ] },
  { nombre: 'el dato cambia después de la carga y el potenciómetro tiene histéresis', ini: { DATO: D(5) }, pasos: [
    ['presionar', 'CARGA'], ['pulsar', 'CLK'], ['soltar', 'CARGA'], ['pot', 'DATO', D(10)], ['pulsar', 'CLK'],
    ['pot', 'DATO', 0], ['pot', 'DATO', 1023], ['pot', 'DATO', 512], ['pot', 'DATO', 520], ['pot', 'DATO', 510], ['pot', 'DATO', 470],
    ['presionar', 'CARGA'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['soltar', 'CARGA'], ['pulsar', 'CLK'] ] },
  { nombre: 'CLR asíncrono y CLR sostenido durante el reloj', ini: { DATO: D(15) }, pasos: [
    ['presionar', 'CARGA'], ['pulsar', 'CLK'], ['pulsar', 'CLR'], ['pulsar', 'CLK'],
    ['presionar', 'CLR'], ['pulsar', 'CLK'], ['soltar', 'CLR'], ['pulsar', 'CLK'], ['soltar', 'CARGA'], ['pulsar', 'CLK'] ] },
  { nombre: 'órdenes por el monitor serie y reinicio', ini: { DATO: D(9) }, pasos: [
    ['enviar', 'l'], ['enviar', 'sss'], ['enviar', 'LSc'], ['enviar', 'p'], ['presionar', 'CARGA'], ['enviar', 'p'], ['enviar', 's'],
    ['soltar', 'CARGA'], ['pot', 'DATO', D(6)], ['reiniciar'], ['enviar', 'ls'] ] },
];
