import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearSim, filasTabla, tramosCarta } from '../kit/sim.js';
import { lecturaDe, nivelPot } from '../kit/arduino.js';
import { modelo, siguiente, cargar, serializar } from '../src/modelo.js';

const bitsDe = (v) => [0, 1, 2, 3].map((i) => (v >> i) & 1);

test('PIPO: un solo flanco con CARGA = 1 copia D3..D0 a Q3..Q0, para los 16 datos', () => {
  for (let d = 0; d < 16; d++) assert.equal(cargar(d), d.toString(2).padStart(4, '0'));
});
test('PISO: tras la carga, SO entrega D0, D1, D2 y D3 en ese orden, para los 16 datos', () => {
  for (let d = 0; d < 16; d++) {
    const { so } = serializar(d);
    assert.equal(so, bitsDe(d).join(''));
  }
});
test('PISO: 4 bits necesitan 4 pulsos (1 de carga y 3 de corrimiento); un pulso más vacía el registro', () => {
  assert.deepEqual(serializar(0b1011, 3), { so: '1101', q: '0001' });
  assert.deepEqual(serializar(0b1011, 4), { so: '11010', q: '0000' });
});
test('si el dato cambia después de la carga, el registro no se entera hasta la siguiente carga', () => {
  let q = siguiente([0, 0, 0, 0], 0b1011, 1);
  q = siguiente(q, 0b0100, 0);
  assert.deepEqual(q, [1, 0, 1, 0]); // 0101: es 1011 corrido, no 0100
  assert.deepEqual(siguiente(q, 0b0100, 1), [0, 0, 1, 0]);
});
test('ecuación de entrada Di = CARGA·Di + CARGA\'·Q(i+1) en las 512 combinaciones', () => {
  for (let v = 0; v < 16; v++) for (let d = 0; d < 16; d++) for (const c of [0, 1]) {
    const q = bitsDe(v); const din = bitsDe(d);
    const s = siguiente(q, d, c);
    for (let i = 0; i < 4; i++) {
      const vecino = i < 3 ? q[i + 1] : 0;
      assert.equal(s[i], (c & din[i]) | ((c ^ 1) & vecino));
    }
  }
});
test('CLR tiene prioridad sobre la carga y el corrimiento', () => {
  assert.deepEqual(siguiente([1, 1, 1, 1], 15, 1, 1), [0, 0, 0, 0]);
  assert.deepEqual(siguiente([1, 1, 1, 1], 15, 0, 1), [0, 0, 0, 0]);
});
test('el potenciómetro recorre los 16 datos y no brinca en la frontera entre dos', () => {
  const sim = crearSim(modelo);
  for (let k = 0; k < 16; k++) { sim.pot('DATO', lecturaDe(k, 16)); assert.equal(sim.est.d, k); }
  sim.pot('DATO', 0); assert.equal(sim.est.d, 0);
  sim.pot('DATO', 1023); assert.equal(sim.est.d, 15);
  assert.equal(nivelPot(8, 510, 16), 8); // 510 ya es la posición 7, pero está dentro de la histéresis
  assert.equal(nivelPot(8, 470, 16), 7);
});
test('el LCD muestra el dato, el modo, el registro y la salida serie en 16 columnas', () => {
  const sim = crearSim(modelo);
  sim.pot('DATO', lecturaDe(11, 16));
  assert.deepEqual(sim.salidas().lcd, ['D=1011  CORRER', 'Q=0000  SO=0']);
  sim.presionar('CARGA'); sim.pulsar('CLK');
  assert.deepEqual(sim.salidas().lcd, ['D=1011  CARGAR', 'Q=1011  SO=1']);
  for (const l of sim.salidas().lcd) assert.ok(l.length <= 16);
});
test('tabla y carta de tiempos salen del mismo historial', () => {
  const sim = crearSim(modelo);
  sim.pot('DATO', lecturaDe(11, 16));
  sim.presionar('CARGA'); sim.pulsar('CLK'); sim.soltar('CARGA');
  for (let i = 0; i < 4; i++) sim.pulsar('CLK');
  const cols = [{ k: 'n' }, { k: 'CARGA', de: 'antes' }, { k: 'Q3' }, { k: 'Q2' }, { k: 'Q1' }, { k: 'Q0' }, { k: 'SO' }];
  const filas = filasTabla(sim.hist, cols);
  assert.deepEqual(filas.map((f) => f.celdas.join('')), ['0000000', '1110111', '2001011', '3000100', '4000011', '5000000']);
  const tr = tramosCarta(sim.hist);
  const flancos = tr.filter((t) => t.flanco);
  assert.deepEqual(flancos.map((t) => `${t.n}${t.v.Q3}${t.v.Q2}${t.v.Q1}${t.v.Q0}${t.v.SO}`), ['110111', '201011', '300100', '400011', '500000']);
  // En la carta, CARGA ya vale lo correcto en el medio ciclo anterior a cada flanco.
  flancos.forEach((f, i) => assert.equal(tr[tr.indexOf(f) - 1].v.CARGA, i === 0 ? 1 : 0));
});
test('órdenes por el monitor serie: l carga, s corre, c borra', () => {
  const sim = crearSim(modelo);
  sim.pot('DATO', lecturaDe(9, 16));
  sim.enviar('lss');
  assert.deepEqual(sim.est.q, [0, 1, 0, 0]); // 1001 corrido dos veces = 0010
  assert.equal(sim.senales().CARGA, 0);
  sim.enviar('c');
  assert.deepEqual(sim.est.q, [0, 0, 0, 0]);
  assert.equal(sim.serie.at(-1), 'CLR -> Q3..Q0=0000 SO=0');
});
test('RESET de la placa regresa al estado inicial y conserva el potenciómetro', () => {
  const sim = crearSim(modelo);
  sim.pot('DATO', lecturaDe(6, 16)); sim.enviar('l'); sim.reiniciar();
  assert.deepEqual(sim.est.q, [0, 0, 0, 0]);
  assert.equal(sim.est.d, 6);
  assert.equal(sim.hist.length, 1);
});
