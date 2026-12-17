# Práctica 3: Registros PISO y PIPO

Registro de 4 bits con carga paralela implementado en un **Arduino UNO**. Leído en paralelo es un PIPO; corrido hacia la salida serie es un PISO. Los flip-flops D y los multiplexores viven en el sketch; el circuito físico son tres pulsadores, cinco LEDs, dos potenciómetros y un LCD 16x2.

**Simulador en línea:** https://ddamianzr.github.io/practica3-registros-piso-pipo/

La página incluye la protoboard interactiva con el LCD, el circuito lógico equivalente (flip-flops D con MUX 2:1), la tabla de funcionamiento, la carta de tiempos, la guía de conexiones imprimible, el sketch y las 7 preguntas del enunciado respondidas. Todo sale de un solo modelo (`src/modelo.js`).

## Funcionamiento

`Di = CARGA·Di + CARGA'·Q(i+1)` (con Q4 = 0) y `SO = Q0`.

| Pulso | CARGA | D3..D0 | Q3 Q2 Q1 Q0 | SO | Operación |
|---|---|---|---|---|---|
| 0 | – | 1011 | 0 0 0 0 | 0 | inicio |
| 1 | 1 | 1011 | 1 0 1 1 | 1 | carga (PIPO) |
| 2 | 0 | 1011 | 0 1 0 1 | 1 | corre (PISO) |
| 3 | 0 | 1011 | 0 0 1 0 | 0 | corre |
| 4 | 0 | 1011 | 0 0 0 1 | 1 | corre |
| 5 | 0 | 1011 | 0 0 0 0 | 0 | corre |

SO entrega 1, 1, 0, 1: los bits D0, D1, D2 y D3.

## Conexiones

| Pin | Va a | Nota |
|---|---|---|
| 2 | Botón CLK → GND | cada pulsación es un flanco |
| 3 | Botón CARGA → GND | presionado = cargar; suelto = correr |
| 4 | Botón CLR → GND | borrado asíncrono |
| 5, 6, 7, 8 | LEDs Q3, Q2, Q1, Q0 | salida paralela; cada LED con 220 Ω a GND |
| 9 | LED SO | salida serie (igual a Q0) |
| A5 | Cursor del potenciómetro DATO | elige D3..D0 de 0000 a 1111 |
| A0, A1, A2, A3, 11, 12 | LCD RS, E, D4, D5, D6, D7 | `LiquidCrystal lcd(A0, A1, A2, A3, 11, 12)` |
| 13 | LED "L" de la placa | cambia en cada flanco |

La guía hoyo por hoyo, incluido el LCD y su potenciómetro de contraste, está en la sección **Armado** de la página (botón *Imprimir guía*).

## Archivos

- `arduino/registros_piso_pipo/registros_piso_pipo.ino`: sketch (librería LiquidCrystal, incluida en el IDE). Monitor Serie a 9600 baudios: `l` carga, `s` corre, `p` pulso, `c` CLR.
- `wokwi/diagram.json`: el mismo hardware para [Wokwi](https://wokwi.com/projects/new/arduino-uno).
- `src/`: modelo, hardware y contenido de la página. `kit/`: componentes comunes a las 10 prácticas (copia de [practicas-dsd](https://github.com/DDamianZR/practicas-dsd)).
- `tests/`: `npm test` (Node 20 o superior, sin dependencias).

## Pruebas

`npm test` verifica el PIPO y el PISO para los 16 datos, los límites, la ecuación de entrada en sus 512 combinaciones, la histéresis del potenciómetro, que el cableado dibujado sea eléctricamente correcto y que el sketch, compilado con g++ contra un Arduino simulado, produzca los mismos LEDs, el mismo LCD y el mismo Monitor Serie que el modelo de la página (se omite si no hay g++).

Para verlo en local: `npx serve .` o `python -m http.server` y abrir la dirección que indique (los módulos ES no cargan con `file://`).

Las otras prácticas: https://ddamianzr.github.io/practicas-dsd/
