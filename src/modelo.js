// Modelo único del registro de 4 bits con carga paralela: PIPO (se lee en Q3..Q0) y PISO (sale
// en serie por SO). De aquí salen la protoboard, el LCD, la tabla de funcionamiento, la carta de
// tiempos, el circuito lógico y el monitor serie; el sketch hace exactamente lo mismo.
import { nivelPot, nivelInicial, bin } from '../kit/arduino.js';

export const N = 4;
const bits = (d) => [0, 1, 2, 3].map((i) => (d >> i) & 1);      // [D0, D1, D2, D3]
export const q3a0 = (q) => [...q].reverse().join('');

// Ecuación de entrada de cada flip-flop (un MUX 2:1 por bit, selector = CARGA):
//   Di = CARGA·Di(paralelo) + CARGA'·Q(i+1)      con Q4 = 0 (entrada serie a tierra)
// q = [Q0, Q1, Q2, Q3]; d = dato paralelo 0..15. Con CLR activo todo queda en 0.
export function siguiente(q, d, carga, clr = 0) {
  if (clr) return [0, 0, 0, 0];
  if (carga) return bits(d);
  return [q[1], q[2], q[3], 0];
}

function flanco(est, carga, clr) {
  const q = siguiente(est.q, est.d, carga, clr);
  const n = est.n + 1;
  return { est: { ...est, q, n, latido: est.latido ? 0 : 1 },
    serie: [`n=${n} CARGA=${carga ? 1 : 0} D=${bin(est.d, 4)} Q3..Q0=${q3a0(q)} SO=${q[0]}`], flanco: true };
}
function borrar(est) {
  return { est: { ...est, q: [0, 0, 0, 0] }, serie: ['CLR -> Q3..Q0=0000 SO=0'] };
}

export const modelo = {
  entradas: { CLK: { tipo: 'boton' }, CARGA: { tipo: 'boton' }, CLR: { tipo: 'boton' }, DATO: { tipo: 'pot', ini: 736 } },
  inicial: (ent) => ({ q: [0, 0, 0, 0], d: nivelInicial(ent.DATO, 16), n: 0, latido: 0, forzada: null }),
  arranque: (est) => ['Practica 3: registros PIPO y PISO de 4 bits', 'CLK=D2 CARGA=D3 CLR=D4. Serial: l=cargar s=correr p=pulso c=CLR',
    `D=${bin(est.d, 4)}`, 'n=0 Q3..Q0=0000 SO=0'],
  boton(est, id, ent) {
    if (id === 'CLK') return flanco(est, ent.CARGA, ent.CLR);
    if (id === 'CLR') return borrar(est);
    return null; // CARGA es un nivel: solo cambia la señal
  },
  // El potenciómetro elige el dato paralelo D3..D0 (16 posiciones, con histéresis).
  pot(est, id, ent) {
    const d = nivelPot(est.d, ent.DATO, 16);
    return d === est.d ? null : { est: { ...est, d }, serie: [`D=${bin(d, 4)}`] };
  },
  // Por Serial: l = pulso con CARGA=1, s = pulso con CARGA=0, p = pulso con el botón como esté, c = CLR.
  texto(est, txt, ent) {
    const pasos = [];
    let e = est;
    for (const c of txt.toLowerCase()) {
      if (c === 'l' || c === 's') {
        e = { ...e, forzada: c === 'l' ? 1 : 0 }; pasos.push({ est: e });
        const r = flanco(e, c === 'l', ent.CLR); e = r.est; pasos.push(r);
      } else if (c === 'p') { e = { ...e, forzada: null }; const r = flanco(e, ent.CARGA, ent.CLR); e = r.est; pasos.push(r); }
      else if (c === 'c') { const r = borrar(e); e = r.est; pasos.push(r); }
    }
    pasos.push({ est: { ...e, forzada: null } });
    return pasos;
  },
  senales(est, ent) {
    const s = { CARGA: est.forzada ?? (ent.CARGA ? 1 : 0), CLR: ent.CLR ? 1 : 0 };
    for (let i = 3; i >= 0; i--) s[`D${i}`] = (est.d >> i) & 1;
    for (let i = 3; i >= 0; i--) s[`Q${i}`] = est.q[i];
    s.SO = est.q[0];
    return s;
  },
  salidas: (est, ent) => ({
    pines: { D5: est.q[3], D6: est.q[2], D7: est.q[1], D8: est.q[0], D9: est.q[0], D13: est.latido },
    lcd: [`D=${bin(est.d, 4)}  ${ent.CARGA ? 'CARGAR' : 'CORRER'}`, `Q=${q3a0(est.q)}  SO=${est.q[0]}`],
  }),
  lecturaPot: (est) => `${bin(est.d, 4)} (${est.d})`,
  resumen: (est, ent) => `D3..D0 = ${bin(est.d, 4)}   ${ent.CARGA ? 'CARGA = 1 (cargar)' : 'CARGA = 0 (correr)'}   Q3..Q0 = ${q3a0(est.q)}   SO = ${est.q[0]}   pulsos = ${est.n}${ent.CLR ? '   CLR activo' : ''}`,
};

// PIPO: carga el dato d y devuelve Q3..Q0.
export const cargar = (d) => q3a0(siguiente([0, 0, 0, 0], d, 1));
// PISO: carga d y corre; devuelve lo que se ve en SO en cada pulso (el de carga y `corridas` corrimientos).
export function serializar(d, corridas = 3) {
  let q = siguiente([0, 0, 0, 0], d, 1);
  const so = [q[0]];
  for (let i = 0; i < corridas; i++) { q = siguiente(q, d, 0); so.push(q[0]); }
  return { so: so.join(''), q: q3a0(q) };
}
