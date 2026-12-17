// Texto de la práctica: objetivo, marco teórico, cuestionario del enunciado y cierre.
export const contenido = {
  objetivo: `<p>Construir y comparar dos registros de 4 bits con carga paralela y reloj común: el PIPO, que entrega el dato en paralelo, y el PISO, que lo entrega en serie. Obtener el diagrama lógico de ambos y su tabla de funcionamiento (entradas, pulsos y salidas).</p>`,
  teoria: [
    { t: 'Registro PIPO', html: `<p>En el PIPO (<i>parallel in, parallel out</i>) cada flip-flop D tiene su propia entrada y su propia salida. En un flanco de reloj los cuatro copian a la vez D3..D0 a Q3..Q0 y conservan el dato hasta el siguiente flanco de carga. No convierte ni desplaza nada: es un registro de almacenamiento, la base de los registros de un procesador y de los puertos de salida.</p>` },
    { t: 'Registro PISO', html: `<p>El PISO (<i>parallel in, serial out</i>) también carga los cuatro bits en un solo flanco, pero después los entrega uno por uno por una sola línea. Para eso necesita dos modos, y un multiplexor 2:1 en la entrada de cada flip-flop que elija entre ellos:</p>
<ul><li><b>Cargar</b> (CARGA = 1): cada flip-flop recibe su bit paralelo.</li><li><b>Correr</b> (CARGA = 0): cada flip-flop recibe la salida de su vecino, y el registro se desplaza una posición por pulso.</li></ul>
<p><code>Di = CARGA·Di + CARGA'·Q(i+1)</code>, con la entrada serie de Q3 a tierra, y <code>SO = Q0</code>.</p>
<p>Al cargar, D0 queda de inmediato en SO; cada corrimiento pone en SO el siguiente bit (D1, D2, D3). El dato sale empezando por el bit menos significativo.</p>` },
    { t: 'Un solo circuito para los dos', html: `<p>El PISO contiene al PIPO: si después de cargar se leen las cuatro Q en lugar de correr, se tiene un PIPO. Por eso aquí hay un solo registro con cinco LEDs: Q3..Q0 son la salida paralela y SO la salida serie. Es el mismo principio de los registros universales como el 74HC194.</p>` },
    { t: 'Cómo lo hace el Arduino UNO', html: `<p>Los flip-flops son el arreglo <code>Q[4]</code>. La función <code>flanco(carga)</code> es el reloj común: si <code>carga</code> vale 1 copia los bits del dato; si vale 0 recorre el arreglo copiando a cada posición su vecina y mete un 0 en Q3. El <code>if</code> es el multiplexor. Como el material no incluye interruptores, el dato paralelo se elige con un potenciómetro leído en 16 posiciones, y el LCD muestra el dato, el modo, el contenido del registro y la salida serie.</p>` },
  ],
  equivalente: [
    ['2 × 74HC74', 'Doble flip-flop D con CLR y PRE asíncronos', 'Los 4 flip-flops: arreglo <code>Q[4]</code>'],
    ['74HC157', 'Cuatro multiplexores 2:1 con selector común', 'La lógica de carga o corrimiento: el <code>if (carga)</code>'],
    ['74HC165 / 74HC166', 'Registro PISO de 8 bits integrado', 'Todo el PISO en un solo circuito'],
    ['74HC175', 'Cuatro flip-flops D con reloj y CLR comunes', 'Un PIPO de 4 bits en un solo circuito'],
    ['DIP switch + 4 resistencias de 10 kΩ', 'Entradas paralelas D3..D0', 'El potenciómetro leído en 16 posiciones'],
  ],
  cuestionario: [
    { p: '¿Cuál es la diferencia principal entre PIPO y PISO?', r: `<p>La forma de entregar el dato. Los dos lo reciben en paralelo en un solo flanco. El PIPO lo entrega también en paralelo: los cuatro bits están disponibles a la vez en Q3..Q0, con cuatro líneas de salida. El PISO lo entrega en serie por una sola línea (SO), un bit por pulso, así que convierte de paralelo a serie y necesita además la lógica de carga o corrimiento.</p>` },
    { p: '¿Cuántos pulsos se necesitan para transmitir 4 bits con PISO?', r: `<p>Cuatro: uno de carga y tres de corrimiento. El pulso de carga deja D0 en SO; cada uno de los tres siguientes pone en SO a D1, D2 y D3. Un quinto pulso (cuarto corrimiento) solo vacía el registro. En general, N bits requieren N pulsos: 1 de carga y N − 1 de corrimiento.</p>` },
    { p: '¿Qué ocurre si cambia el dato de entrada después de la carga?', r: `<p>Nada, hasta que haya otro flanco con CARGA = 1. Los flip-flops solo leen su entrada en el flanco, y en modo de corrimiento el multiplexor desconecta las entradas paralelas. La demostración "El dato cambia después de la carga" lo muestra: se carga 1011, se mueve el potenciómetro a 0100 y el registro sigue corriendo el 1011.</p>` },
    { p: '¿Por qué los cuatro flip-flops deben usar el mismo reloj?', r: `<p>Porque el corrimiento depende de que todos capturen en el mismo instante el valor <em>anterior</em> de su vecino. Con un reloj común cada bit avanza exactamente una posición por pulso, y en la carga los cuatro bits entran a la vez, sin que por un momento el registro tenga una mezcla del dato viejo y el nuevo.</p>` },
    { p: '¿Qué sucede si dos flip-flops reciben relojes diferentes?', r: `<p>El registro deja de ser síncrono. Si un flip-flop recibe su flanco después que su vecino, lee el valor que el vecino ya actualizó y el bit avanza dos posiciones (o se duplica); si lo recibe antes, puede violar el tiempo de <i>hold</i> y quedar en un estado metaestable. En la carga, una parte del dato entraría antes que la otra. El resultado depende de los retardos y no es repetible.</p>` },
    { p: '¿Qué ventaja tiene PISO para reducir líneas de comunicación?', r: `<p>Envía N bits por una sola línea de datos, más el reloj y la señal de carga, en lugar de N líneas. El costo es tiempo: N pulsos en vez de uno. Con un 74HC165, por ejemplo, un microcontrolador lee 8 interruptores con 3 pines, y encadenando registros lee 16 o 24 con los mismos 3.</p>` },
    { p: '¿Cómo modificarías el circuito para correr a la izquierda?', r: `<p>Cambiando la fuente de la entrada 0 de cada multiplexor: en lugar de Q(i+1) se conecta Q(i−1). La ecuación queda <code>Di = CARGA·Di + CARGA'·Q(i−1)</code>, la entrada serie pasa a Q0 y la salida serie se toma de Q3, de modo que el dato sale empezando por el bit más significativo. En el sketch basta recorrer el arreglo al revés (<code>Q[i] = Q[i-1]</code>, de 3 a 1) y poner <code>Q[0] = 0</code>. Para tener los dos sentidos se usa un multiplexor más grande con una señal de dirección, que es la práctica 4.</p>` },
  ],
  decisiones: [
    'Todo se implementa en el Arduino UNO, como autorizó la profesora (el enunciado ya lo permitía como alternativa). Los 74HC74 aparecen solo como equivalente teórico.',
    'Nota del enunciado: el PISO necesita lógica de carga o corrimiento (un MUX 2:1 por bit) que no viene en la lista de material, y para tener PIPO y PISO armados a la vez harían falta 4 circuitos integrados, no 2. Aquí un solo registro con carga paralela hace las dos funciones: se lee en paralelo (PIPO) o se corre hacia SO (PISO).',
    'El material disponible no tiene interruptores: el dato D3..D0 se elige con un potenciómetro dividido en 16 posiciones, con histéresis para que no brinque entre dos valores. El LCD lo muestra en binario.',
    'CARGA es un nivel (presionado = cargar) y CLK un pulso aparte. La salida serie tiene su propio LED aunque eléctricamente es Q0, para que se vea como una línea distinta.',
    'Al correr entran ceros por Q3 (entrada serie a tierra), así el registro queda en 0000 después de sacar el dato.',
  ],
  problemas: [
    { p: 'El potenciómetro, justo entre dos posiciones, hacía parpadear el dato entre dos valores.', s: 'Histéresis: el dato solo cambia cuando la lectura se aleja del centro de la posición actual más de medio paso y un margen.' },
    { p: 'Con el botón CARGA presionado y un rebote en CLK se cargaba y corría en el mismo toque.', s: 'Antirrebote por software en los tres botones: se acepta el primer cambio y se ignora el pin 30 ms.' },
    { p: 'No quedaba claro cuántos pulsos lleva transmitir el dato.', s: 'La tabla de funcionamiento marca cada pulso como carga o corrimiento, y SO tiene su propia columna y su propio LED.' },
    { p: 'El LCD se veía vacío aunque el cableado era correcto.', s: 'Era el contraste: se ajusta con el segundo potenciómetro hasta que aparecen los caracteres.' },
  ],
  conclusiones: `<p>PIPO y PISO comparten la carga paralela y se distinguen por la salida. El PIPO entrega los cuatro bits en el mismo pulso en que los recibe, a cambio de cuatro líneas; el PISO usa una sola línea y tarda cuatro pulsos (uno de carga y tres de corrimiento). Las pruebas lo confirman para los 16 datos posibles: al cargar, Q3..Q0 es igual al dato, y al correr, SO entrega D0, D1, D2 y D3 en ese orden.</p>
<p>La pieza que hace posible el PISO es el multiplexor 2:1 en cada entrada D; sin él no hay forma de elegir entre cargar y correr. Y como el dato solo entra en el flanco de carga, cambiar las entradas después no altera lo que se está transmitiendo. El mismo circuito con otro multiplexor da el corrimiento a la izquierda y el registro bidireccional de la práctica 4.</p>`,
};
