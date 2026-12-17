/*
  Práctica 3: registros PIPO y PISO de 4 bits
  Arduino UNO. Un solo registro de 4 flip-flops D con carga paralela hace las dos funciones:
    PIPO: con CARGA = 1, el flanco de reloj copia D3..D0 a Q3..Q0 (entra y sale en paralelo).
    PISO: después de cargar, con CARGA = 0 cada flanco corre el registro a la derecha y el
          dato sale bit por bit por SO = Q0 (primero el menos significativo).

  Ecuación de entrada de cada flip-flop (un multiplexor 2:1 por bit, selector = CARGA):
      Di = CARGA * Di(paralelo) + CARGA' * Q(i+1)        con Q4 = 0
  Equivalente en hardware: dos 74HC74 (4 flip-flops D) y un 74HC157 (4 MUX 2:1), o un 74HC165.

  Conexiones (botones entre el pin y GND, con INPUT_PULLUP: presionado = LOW):
    D2  botón CLK     cada pulsación es un flanco de reloj
    D3  botón CARGA   presionado = cargar en paralelo; suelto = correr
    D4  botón CLR     borrado asíncrono
    D5..D8  LEDs Q3, Q2, Q1, Q0 (salida paralela), cada uno con 220 ohms a GND
    D9  LED SO (salida serie = Q0)
    A5  potenciómetro DATO: elige D3..D0 de 0000 a 1111 (se ve en el LCD)
    LCD 16x2: RS=A0, E=A1, D4=A2, D5=A3, D6=11, D7=12 (RW a GND, contraste con potenciómetro)
    D13 LED "L" de la placa: cambia de estado en cada flanco

  Monitor serie a 9600 baudios: l = pulso cargando, s = pulso corriendo,
  p = pulso con el botón CARGA como esté, c = CLR. Ejemplo: lsss
*/
#include <LiquidCrystal.h>

const uint8_t PIN_CLK = 2, PIN_CARGA = 3, PIN_CLR = 4;
const uint8_t PIN_Q[4] = {8, 7, 6, 5};        // Q0, Q1, Q2, Q3
const uint8_t PIN_SO = 9;
const uint8_t PIN_DATO = A5;
const uint8_t PIN_LATIDO = LED_BUILTIN;       // D13
const unsigned long REBOTE_MS = 30;
const int HISTERESIS = 6;

LiquidCrystal lcd(A0, A1, A2, A3, 11, 12);    // RS, E, D4, D5, D6, D7

bool Q[4] = {0, 0, 0, 0};       // salidas de los flip-flops (Q[0] = Q0 = SO)
uint8_t dato = 0;               // dato paralelo D3..D0 elegido con el potenciómetro
unsigned int pulsos = 0;
bool latido = false;

// Botón con antirrebote: acepta el cambio de inmediato y luego ignora el pin 30 ms.
struct Boton { uint8_t pin; bool nivel; unsigned long t; };
Boton bClk = {PIN_CLK, false, 0}, bCarga = {PIN_CARGA, false, 0}, bClr = {PIN_CLR, false, 0};

// Devuelve 1 al presionar, -1 al soltar y 0 si no cambió.
int8_t leer(Boton &b) {
  bool n = digitalRead(b.pin) == LOW;
  if (n != b.nivel && millis() - b.t >= REBOTE_MS) { b.nivel = n; b.t = millis(); return n ? 1 : -1; }
  return 0;
}

// Posición del potenciómetro dividido en n valores. La histéresis evita que el dato brinque
// cuando el cursor queda justo entre dos posiciones.
uint8_t nivelPot(uint8_t actual, int lectura, uint8_t n) {
  uint8_t nuevo = (long)lectura * n / 1024;
  if (nuevo == actual) return actual;
  long centro2 = (2L * actual + 1) * 1024 / n;     // doble del centro de la posición actual
  long dist2 = 2L * lectura - centro2;
  if (dist2 < 0) dist2 = -dist2;
  return dist2 > 1024 / n + 2 * HISTERESIS ? nuevo : actual;
}

void imprimirDato(Print &p) { for (int8_t i = 3; i >= 0; i--) p.print((dato >> i) & 1); }
void imprimirQ(Print &p) { for (int8_t i = 3; i >= 0; i--) p.print(Q[i] ? 1 : 0); }

void mostrar() {
  for (uint8_t i = 0; i < 4; i++) digitalWrite(PIN_Q[i], Q[i] ? HIGH : LOW);
  digitalWrite(PIN_SO, Q[0] ? HIGH : LOW);             // salida serie
  digitalWrite(PIN_LATIDO, latido ? HIGH : LOW);
  lcd.setCursor(0, 0);
  lcd.print(F("D=")); imprimirDato(lcd);
  if (bCarga.nivel) lcd.print(F("  CARGAR  ")); else lcd.print(F("  CORRER  "));
  lcd.setCursor(0, 1);
  lcd.print(F("Q=")); imprimirQ(lcd);
  lcd.print(F("  SO=")); lcd.print(Q[0] ? 1 : 0);
  lcd.print(F("    "));
}

// Flanco de subida del reloj común: cada flip-flop carga lo que entrega su multiplexor.
void flanco(bool carga) {
  if (carga) {
    for (uint8_t i = 0; i < 4; i++) Q[i] = (dato >> i) & 1;   // Di = dato paralelo
  } else {
    for (uint8_t i = 0; i < 3; i++) Q[i] = Q[i + 1];          // Di = Q(i+1)
    Q[3] = 0;                                                 // entrada serie a tierra
  }
  if (bClr.nivel) for (uint8_t i = 0; i < 4; i++) Q[i] = 0;   // CLR tiene prioridad
  pulsos++;
  latido = !latido;
  mostrar();
  Serial.print(F("n=")); Serial.print(pulsos);
  Serial.print(F(" CARGA=")); Serial.print(carga ? 1 : 0);
  Serial.print(F(" D=")); imprimirDato(Serial);
  Serial.print(F(" Q3..Q0=")); imprimirQ(Serial);
  Serial.print(F(" SO=")); Serial.println(Q[0] ? 1 : 0);
}

void borrar() {
  for (uint8_t i = 0; i < 4; i++) Q[i] = 0;
  mostrar();
  Serial.println(F("CLR -> Q3..Q0=0000 SO=0"));
}

void setup() {
  pinMode(PIN_CLK, INPUT_PULLUP);
  pinMode(PIN_CARGA, INPUT_PULLUP);
  pinMode(PIN_CLR, INPUT_PULLUP);
  for (uint8_t i = 0; i < 4; i++) pinMode(PIN_Q[i], OUTPUT);
  pinMode(PIN_SO, OUTPUT);
  pinMode(PIN_LATIDO, OUTPUT);
  lcd.begin(16, 2);
  dato = (long)analogRead(PIN_DATO) * 16 / 1024;
  Serial.begin(9600);
  Serial.println(F("Practica 3: registros PIPO y PISO de 4 bits"));
  Serial.println(F("CLK=D2 CARGA=D3 CLR=D4. Serial: l=cargar s=correr p=pulso c=CLR"));
  Serial.print(F("D=")); imprimirDato(Serial); Serial.println();
  Serial.println(F("n=0 Q3..Q0=0000 SO=0"));
  mostrar();
}

void loop() {
  uint8_t d = nivelPot(dato, analogRead(PIN_DATO), 16);       // dato paralelo
  if (d != dato) {
    dato = d;
    mostrar();
    Serial.print(F("D=")); imprimirDato(Serial); Serial.println();
  }
  if (leer(bCarga) != 0) mostrar();                           // CARGA es un nivel
  if (leer(bClr) == 1) borrar();
  if (leer(bClk) == 1) flanco(bCarga.nivel);

  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'l' || c == 'L') flanco(true);
    else if (c == 's' || c == 'S') flanco(false);
    else if (c == 'p' || c == 'P') flanco(bCarga.nivel);
    else if (c == 'c' || c == 'C') borrar();
  }
}
