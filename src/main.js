import { iniciarPractica } from '../kit/app.js';
import { lecturaDe } from '../kit/arduino.js';
import { modelo, cargar, serializar } from './modelo.js';
import { hw } from './hardware.js';
import { contenido } from './contenido.js';

const D = (k) => lecturaDe(k, 16);
const previo = (e) => (e.tipo === 'ini' ? e.v : e.antes);
const b4 = (v) => v.toString(2).padStart(4, '0');
const cargarDemo = (k) => [['pot', 'DATO', D(k)], ['nivel', 'CARGA', 1], ['pulsar', 'CLK'], ['nivel', 'CARGA', 0]];
const pulsos = (n) => Array.from({ length: n }, () => ['pulsar', 'CLK']);

iniciarPractica({
  num: 3,
  titulo: 'Registros PISO y PIPO',
  subtitulo: 'Carga paralela de 4 bits con salida paralela o serie en un Arduino UNO',
  modelo,
  hw,
  sketch: { ruta: 'arduino/registros_piso_pipo/registros_piso_pipo.ino', nombre: 'registros_piso_pipo.ino', librerias: 'LiquidCrystal (incluida en el Arduino IDE)' },
  ayuda: 'Gira el potenciómetro <b>DATO</b> para elegir D3..D0 (se ve en el LCD). <b>CARGA</b> se queda presionado al hacer clic: con CARGA presionado, <b>CLK</b> carga el dato en paralelo (PIPO); con CARGA suelto, cada pulso lo corre hacia SO (PISO). Teclas: <kbd>L</kbd> carga, <kbd>C</kbd> o <kbd>espacio</kbd> reloj, <kbd>X</kbd> CLR, <kbd>R</kbd> reinicio.',
  controles: {
    paso: { id: 'CLK', etiqueta: 'Pulso de reloj' },
    demos: [
      { nombre: 'PISO: cargar 1011 y sacarlo bit por bit por SO', pasos: [['reiniciar'], ...cargarDemo(11), ...pulsos(4)] },
      { nombre: 'PIPO: cargar 1011 y después 0110', pasos: [['reiniciar'], ...cargarDemo(11), ['espera', 700], ...cargarDemo(6)] },
      { nombre: 'El dato cambia después de la carga (pregunta 3)', pasos: [['reiniciar'], ...cargarDemo(11), ['pot', 'DATO', D(4)], ['espera', 700], ...pulsos(2)] },
      { nombre: 'Borrado con CLR', pasos: [...cargarDemo(15), ['espera', 600], ['pulsar', 'CLR']] },
    ],
  },
  tabla: {
    titulo: 'Tabla de funcionamiento',
    leyenda: 'Entradas en cada flanco de reloj y salidas después del flanco',
    columnas: [
      { k: 'n', t: 'Pulso', fmt: String },
      { k: 'CARGA', t: 'CARGA', de: 'antes', ayuda: '1 = cargar en paralelo, 0 = correr' },
      { k: 'D', t: 'D3..D0', fmt: (_, e) => { const s = previo(e); return `${s.D3}${s.D2}${s.D1}${s.D0}`; }, ayuda: 'Dato paralelo en el flanco' },
      { k: 'Q3', t: 'Q3', grupo: 'b' }, { k: 'Q2', t: 'Q2' }, { k: 'Q1', t: 'Q1' }, { k: 'Q0', t: 'Q0' },
      { k: 'SO', t: 'SO', grupo: 'b2', ayuda: 'Salida serie (igual a Q0)' },
      { k: 'op', t: 'Operación', fmt: (_, e) => (e.tipo === 'ini' ? 'inicio' : e.antes.CLR ? 'CLR' : e.antes.CARGA ? 'carga (PIPO)' : 'corre (PISO)') },
    ],
    nota: 'CARGA y D3..D0 son las entradas en el momento del flanco; Q3..Q0 y SO son las salidas después del flanco. Leer las cuatro Q es el PIPO; leer solo SO pulso a pulso es el PISO.',
  },
  serie: { ejemplo: 'lsss', nota: '<code>l</code> da un pulso cargando, <code>s</code> un pulso corriendo, <code>p</code> un pulso con el botón CARGA como esté y <code>c</code> es CLR. <code>lsss</code> carga el dato y lo saca completo por SO.' },
  carta: {
    senales: [
      { k: 'CLK', tipo: 'clk' },
      { k: 'CARGA', entrada: true, cls: 'entrada' },
      { k: 'D', etq: 'D3..D0', tipo: 'bus', de: (v) => `${v.D3}${v.D2}${v.D1}${v.D0}` },
      { k: 'Q3' }, { k: 'Q2' }, { k: 'Q1' }, { k: 'Q0' },
      { k: 'SO', etq: 'SO (serie)' },
    ],
    intro: 'Se dibuja con el mismo historial que llena la tabla: cada número de arriba es un pulso de reloj y corresponde al renglón con ese número. En el pulso de carga las cuatro Q cambian a la vez (PIPO); en los siguientes, SO va entregando D0, D1, D2 y D3 (PISO).',
  },
  logica: {
    titulo: 'Circuito lógico equivalente',
    intro: 'Cuatro flip-flops D con reloj común y un multiplexor 2:1 en cada entrada D. CARGA elige qué recibe cada flip-flop: su bit paralelo (entrada 1) o la salida del flip-flop de su izquierda (entrada 0). En el sketch ese multiplexor es el <code>if (carga)</code> de la función <code>flanco()</code>.',
    w: 990, h: 262,
    dibujar(e) {
      const my = 86; const paso = 195; const x0 = 132;
      const etapas = [3, 2, 1, 0].map((i, k) => {
        const mx = x0 + k * paso;
        const mux = e.mux2(mx, my, { nombre: `MUX${i}` });
        const ff = e.ffd(mx + 50, my + 8, { nombre: `FF${i}`, q: `Q${i}` });
        e.cable((v) => (v.CARGA ? v[`D${i}`] : (i < 3 ? v[`Q${i + 1}`] : 0)), [mux.y, ff.d]);
        const tD = e.terminal(mx - 6, my + 35, `D${i}`, `D${i}`);
        e.cable(`D${i}`, [tD, mux.i1]);
        // Selector, reloj y borrado comunes
        e.union('CARGA', mux.s[0], 186); e.cable('CARGA', [[mux.s[0], 186], mux.s]);
        e.union(null, ff.clk[0] - 12, 210); e.cable(null, [[ff.clk[0] - 12, 210], [ff.clk[0] - 12, ff.clk[1]], ff.clk]);
        e.union('CLR', ff.clr[0], 234); e.cable('CLR', [[ff.clr[0], 234], ff.clr]);
        return { i, mx, mux, ff };
      });
      // Entrada serie de la primera etapa: a tierra (entran ceros al correr)
      const tSI = e.terminal(etapas[0].mx - 60, my + 13, 'SI', () => 0);
      e.cable(() => 0, [tSI, etapas[0].mux.i0]);
      etapas.forEach((et, k) => {
        const q = et.ff.q; const xs = q[0] + 10; const sig = `Q${et.i}`;
        if (k < 3) {
          const sg = etapas[k + 1];
          e.cable(sig, [q, [xs, q[1]], [xs, my - 14], [sg.mx - 14, my - 14], [sg.mx - 14, my + 13], sg.mux.i0]);
          e.union(sig, xs, my - 14);
        } else {
          const tSO = e.terminal(q[0] + 64, q[1], 'SO', 'Q0', { lado: 'der' });
          e.cable(sig, [q, tSO]);
          e.union(sig, xs, q[1]);
          e.cable(sig, [[xs, q[1]], [xs, my - 14]]);
          e.texto(q[0] + 86, q[1] + 26, 'LED D9', { cls: 'tenue', ancla: 'middle' });
        }
        e.cable(sig, [[xs, my - 14], [xs, my - 38]]);
        e.texto(xs, my - 56, `Q${et.i}`, { ancla: 'middle' });
        e.texto(xs, my - 44, `LED D${8 - et.i}`, { cls: 'tenue', ancla: 'middle' });
      });
      const fin = etapas[3];
      const tCarga = e.terminal(78, 186, 'CARGA', 'CARGA'); e.cable('CARGA', [tCarga, [fin.mux.s[0], 186]]);
      const tClk = e.terminal(78, 210, 'CLK', null); e.cable(null, [tClk, [fin.ff.clk[0] - 12, 210]]);
      const tClr = e.terminal(78, 234, 'CLR', 'CLR'); e.cable('CLR', [tClr, [fin.ff.clr[0], 234]]);
      e.texto(972, 204, "Di = CARGA·Di + CARGA'·Q(i+1)", { cls: 'tenue', ancla: 'end' });
      e.texto(972, 220, 'SO = Q0', { cls: 'tenue', ancla: 'end' });
      e.vivo(972, 244, (v) => (v.CLR ? 'CLR activo' : v.CARGA ? 'CARGA = 1: cargar' : 'CARGA = 0: correr'), { ancla: 'end' });
    },
  },
  contenido,
  pruebas() {
    const datos = [0b1011, 0b0110, 0b0001, 0b1000, 0b0000, 0b1111];
    return {
      cab: ['Dato D3..D0', 'PIPO: Q3..Q0 esperado', 'Obtenido', 'PISO: SO esperado en 4 pulsos (D0 D1 D2 D3)', 'Obtenido'],
      filas: datos.map((d) => {
        const pipo = cargar(d); const piso = serializar(d).so;
        const esp = [0, 1, 2, 3].map((i) => (d >> i) & 1).join('');
        return { celdas: [`<code>${b4(d)}</code>`, `<code>${b4(d)}</code>`, `<code>${pipo}</code>`, `<code>${esp.split('').join(' ')}</code>`, `<code>${piso.split('').join(' ')}</code>`], ok: pipo === b4(d) && piso === esp };
      }),
    };
  },
});
