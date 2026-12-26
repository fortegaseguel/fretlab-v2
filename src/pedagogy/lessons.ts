import type { Decision, Lesson, PrincipleId, RouteId, Source } from "./model";

// Content repository of the course: every lesson, with an identity that does not depend on its place in
// the sequence. Each line reads
//   id | where it is written | decision of the refactor | routes | principles | context
// «Where it is written» points to the content modules (src/units, the pilot guides and the V1 studies):
// «module:unit» for a lesson, «module:step:n» for an introductory step. The context, when there is one,
// tells the student why the lesson is here and what it adds to what came before.
// The order of study lives in sequence.ts; this file never says what comes first.
const text = `
que-es-fretlab | welcome:0 | crear |  | oido | 
musica-relaciones | welcome:1 | crear |  | intervalos,terceras | 
reposo-movimiento | welcome:2 | crear | oido,nofuncional | oido,semitonos | 
como-crece | welcome:3 | crear |  | transformo,motivos | 
como-funciona-leccion | welcome:4 | crear |  | oido | 
tu-mapa | welcome:5 | crear |  | quintas | 
primera-experiencia | welcome:6 | crear | frase,oido | oido | 
fundamental-primera-nota | layers:0 | contextualizar | frase,oido | arpegios,oido | Ahora la primera base es un I–V–I: la fundamental del I es casa y el V la hace desear volver. El blues sigue disponible en el selector de base, como otra manera de organizar.
una-nota-ritmos | layers:1 | conservar | frase,oido | motivos | 
celula-ritmica | phrasing:4 | reordenar | frase | motivos | Va aquí porque el ritmo no espera a la armonía: con una célula y una nota ya hay música.
silencio-frase | phrasing:3 | reordenar | frase | motivos | Callar es la primera decisión expresiva. Llega pronto para que el silencio forme parte de tu frase desde el principio.
que-son-intervalos | thirds:step:0 | conservar | mastil,oido | intervalos | 
escuchar-antes-tocar | thirds:0 | conservar | mastil,oido | intervalos,oido | 
reconocer-forma | thirds:1 | conservar | mastil,oido | intervalos | 
contar-trastes | navigation:10 | reordenar | mastil | intervalos | Llega al principio porque contar trastes es la manera más directa de medir un intervalo en la guitarra.
conectar-oido-mastil | thirds:3 | conservar | mastil,oido | intervalos,oido | 
escuchar-escala-intervalos | thirds:step:1 | conservar | mastil,oido | escalas | 
tercera-mayor-menor | layers:2 | ampliar | frase,oido | terceras | Mira también la tercera del V: es la sensible, la nota que sube medio tono hasta la tónica.
quinta-completa-triada | layers:4 | conservar | terceras | terceras | 
que-son-triadas | triads:step:0 | conservar | terceras,mastil | terceras | 
escuchar-escala-triadas | triads:step:1 | integrar | terceras,mastil | escalas | La misma escala del capítulo de intervalos, ahora oída como fuente de tríadas: escucha qué notas se apilan sobre cada grado.
sonoridad-triadas | triads:0 | dividir | terceras,mastil | terceras | Aquí solo te interesan las cuatro calidades. El iv menor que aparece al final es un préstamo: lo entenderás en el Bloque 5.
arpegios-triadas | triads:step:3 | conservar | terceras,mastil | arpegios | 
ivi-puerta | spiral:0 | crear | oido,terceras | semitonos,oido | 
oido-funcional | spiral:1 | crear | oido | oido | 
resolver-dos-voces | thirds:5 | reordenar | mastil,oido | semitonos | Es el corazón del I–V–I a dos voces: el tritono del V7 se cierra sobre la tercera y la fundamental del I.
conduccion-dos-direcciones | voice:3 | reordenar | terceras,tecnica | semitonos | Salir de casa y volver: el mismo I–V–I recorrido en los dos sentidos, con la nota común como apoyo.
enlazar-sin-saltar | layers:5 | ampliar | frase,oido | semitonos | Fíjate en el par I→V→I: la quinta del I es la fundamental del V, y esa nota común te deja enlazar sin saltar.
oido-triadas | triads:3 | contextualizar | oido | oido | Además de qué canta arriba, pregúntate si el acorde reposa o pide volver: así distingues el I del V.
jonico-mixolidio | spiral:2 | crear | color | escalas | 
mixolidio-septima | modes:3 | contextualizar | color,nofuncional | escalas | El mixolidio es la escala del V. En el rock también vive sobre un acorde que no resuelve: tiene doble vida.
pregunta-respuesta-capas | layers:3 | ampliar | frase,oido | motivos | La pregunta termina sobre el V y la respuesta sobre el I: tensión y reposo dichos con una melodía.
motivo-silencio-sincopa | phrasing:1 | reordenar | frase | motivos | Tus primeras frases: un motivo corto, un hueco y un acento que llega antes de tiempo.
hilo-conductor | layers:6 | ampliar | terceras | semitonos | El hilo que une los acordes por la nota más cercana es el germen de las notas guía del ii–V–I.
segunda-voz | thirds:2 | conservar | terceras | terceras | 
armonizar-melodia-dos-voces | thirds:4 | conservar | frase | intervalos | 
frases-triadas | triads:4 | conservar | frase | arpegios | 
fraseo-aplicacion-intervalos | thirds:step:4 | conservar | frase | motivos | 
aterrizar-nota | timing:5 | ampliar | frase | semitonos | Llegar al I por su fundamental, su tercera o su quinta: tres finales distintos para la misma vuelta a casa.
terminar-solo | solos:9 | ampliar | estilos | semitonos | Terminar es resolver: el final más claro es un V que cae en el I.
parada-oir | layers:7 | conservar | oido | oido | 
sin-dominante | spiral:11 | crear | nofuncional,oido | oido | 
blues-llamada-respuesta | styles:0 | reordenar | nofuncional,estilos | motivos | En el blues el I ya tiene séptima y no pide resolver: la casa se reconoce por insistencia, no por un V que vuelve.
rock-quintas-silencio | styles:3 | reordenar | nofuncional,estilos,tecnica | motivos | El rock se organiza por riffs y quintas sin tercera: el centro lo da la repetición.
pedal-nota-fija | development:7 | contextualizar | nofuncional,frase | motivos | Un pedal es otra manera de fijar el centro: la nota no se mueve y la armonía gira a su alrededor.
himno-alegria | repertoire:4 | contextualizar | estilos | oido | Casi todo es I y V7. Analiza cada final de frase: ¿reposa o pide seguir?
frere-jacques | repertoire:5 | contextualizar | estilos | oido | Un canon sobre un único acorde y su V: la melodía se superpone a sí misma sin perder el centro.
iv-prepara-plagal | spiral:3 | crear | oido | quintas,semitonos | 
i-iv-v-i | cadences:0 | dividir | oido | quintas,semitonos | La vuelta completa: el IV sale de casa, el V tensa y el I resuelve. El I–V–I ya lo conoces; aquí se añade la preparación.
progresiones-basicas-intervalos | thirds:step:3 | contextualizar | terceras | intervalos | Las progresiones básicas con dos voces: escucha qué función cumple cada acorde, reposo, preparación o tensión.
progresiones-basicas-triadas | triads:step:4 | contextualizar | terceras,mastil | terceras | I, IV y V con tríadas: tónica, subdominante y dominante tocadas en un grupo de cuerdas.
pregunta-respuesta-cadencia | phrasing:2 | ampliar | frase | motivos | La pregunta que termina en el V es una semicadencia; la respuesta que llega al I, una cadencia auténtica.
mastil-inversiones | triads:1 | reordenar | mastil | terceras | Las inversiones te dejan tocar I, IV y V en el mismo sitio del mástil.
resolucion-conduccion-triadas | triads:5 | ampliar | terceras | semitonos | Conservar una nota y mover las demás es el enlace I–IV–V por notas comunes.
progresiones-inversiones | triads:6 | contextualizar | terceras | semitonos | Cada acorde de estas progresiones tiene una función; las inversiones solo cambian cómo llega.
movimientos-minimos | voice:1 | contextualizar | terceras | semitonos | El camino corto entre acordes: tres pasos que sirven para cualquier progresión.
nota-comun-eje | voice:6 | conservar | terceras | semitonos | 
movimiento-contrario | voice:5 | conservar | terceras | semitonos | 
retardo-4-3 | voice:7 | conservar | terceras,tecnica | semitonos | 
caged | navigation:0 | conservar | mastil,tecnica | intervalos,arpegios | 
triadas-cerradas-432 | navigation:3 | conservar | mastil,tecnica | intervalos,arpegios | 
triadas-graves | navigation:4 | conservar | mastil,tecnica | intervalos,arpegios | 
cuatro-grupos-cuerdas | navigation:5 | conservar | mastil,tecnica | intervalos,arpegios | 
puentes-formas | navigation:8 | conservar | mastil,tecnica | intervalos,arpegios | 
triadas-abiertas | navigation:6 | conservar | mastil,tecnica | intervalos,arpegios | 
triadas-abiertas-cambian | navigation:7 | contextualizar | mastil,tecnica | semitonos | Tríadas abiertas sobre la vuelta con el IV: la misma conducción del I–IV–V con más aire entre las voces.
arpegios-tres-direcciones | navigation:1 | conservar | terceras | arpegios | 
fraseo-aplicacion-triadas | triads:step:5 | conservar | frase | arpegios | 
lidio-mayor-sin-gravedad | modes:2 | contextualizar | color | escalas | El lidio es la escala del IV: tiene las mismas notas que la tonalidad y su cuarta aumentada es la sensible de casa.
contorno | phrasing:5 | conservar | frase | motivos | 
cruzar-barra | phrasing:6 | conservar | frase | motivos | 
articulacion | phrasing:7 | conservar | tecnica | motivos | 
repetir-cambiar | phrasing:8 | conservar | frase | motivos | 
construir-cima | phrasing:9 | conservar | frase | motivos | 
llegar-antes-despues | timing:0 | conservar | frase | semitonos,motivos | 
anticipar-corchea | timing:3 | conservar | frase | semitonos,motivos | 
desplazar-acento | development:2 | integrar | frase | motivos | Primera de tres lecciones sobre agrupar de tres en tres: aquí el acento se desplaza sin perder el pulso.
transposicion | development:3 | conservar | frase | motivos | 
aumentar-disminuir | development:5 | conservar | frase | motivos | 
melodia-bajo-voz-interna | thirds:7 | conservar | terceras | terceras | 
mezclar-pentatonicas | pent:7 | conservar | nofuncional | escalas | 
quinta-disminuida-paso | pent:6 | conservar | nofuncional | escalas | 
blues-mayor | pent:10 | conservar | nofuncional | escalas | 
blue-notes | pent:11 | conservar | nofuncional | escalas | 
blues-ocho-compases | styles:13 | conservar | nofuncional | motivos | 
doce-compases-blues | solos:4 | conservar | nofuncional,estilos | motivos | 
blues-cambio-rapido | styles:11 | conservar | nofuncional | motivos | 
estrellita | repertoire:6 | contextualizar | estilos | oido | I–IV–I–V7: el IV aparece primero como paseo y luego como preparación.
cumpleanos | repertoire:9 | contextualizar | estilos | oido | I–V7–IV: encuentra el compás donde el IV cambia el color de la frase.
noche-paz | repertoire:11 | contextualizar | estilos | oido | I–V7–IV en un vals lento: el IV abre el paisaje y el V lo cierra.
joy-to-world | repertoire:13 | contextualizar | estilos | oido | I–IV–V7: una escala que baja sobre la vuelta completa.
repertorio-dos-voces | thirds:8 | conservar | mastil,oido | terceras | 
canciones-tres-voces | triads:8 | conservar | terceras | terceras | 
chord-melody-triadas | triads:7 | conservar | tecnica,terceras | arpegios | 
armonizar-intervalos | thirds:step:2 | conservar | terceras | terceras | 
armonizar-triadas | triads:step:2 | ampliar | terceras,mastil | terceras | Cada acorde de la escala pertenece a una familia: tónica, subdominante o dominante. Lo verás en el mapa de grados.
armonizar-escala-triadas | triads:2 | ampliar | terceras,mastil | quintas | Ordena los siete acordes por quintas, IV–I–V–II–VI–III–VII, y verás quién está cerca de quién.
que-son-tetradas | sevenths:step:0 | conservar | terceras | terceras,arpegios | 
escuchar-escala-tetradas | sevenths:step:1 | conservar | color | escalas | 
armonizar-tetradas | sevenths:step:2 | ampliar | terceras | quintas | Recorre también las tétradas en orden de quintas: cada una prepara a la siguiente.
una-voz-cambia | sevenths:3 | conservar | terceras | terceras | 
siete-tetradas-posicion | sevenths:6 | ampliar | mastil | quintas | Las siete tétradas en una posición, ahora también en el orden de quintas que lleva a casa.
familias-sustitucion | spiral:4 | crear | oido,terceras | transformo,terceras | 
elegir-intervalo-acorde | thirds:6 | contextualizar | mastil,oido | terceras | Las notas del acorde frente a las de la escala: la misma idea que deja a un acorde sustituir a otro por notas comunes.
saltos-notas-comunes | navigation:2 | ampliar | mastil,tecnica | terceras | Mantener las notas comunes al cambiar el bajo es la base física de la sustitución: vi por I, ii por IV.
inversiones-relativa | navigation:9 | ampliar | mastil,tecnica | terceras | La relativa menor comparte dos notas con la mayor: por eso el vi puede ocupar el sitio del I.
cadencia-rota | timing:2 | reordenar | oido | transformo | La cadencia rota es una sustitución: el V promete el I y llega el vi, su pariente cercano.
ii-v-i-mayor | cadences:2 | conservar | oido | quintas,terceras | 
tetradas-notas-guia | sevenths:0 | dividir | terceras | semitonos | Céntrate en el ii–V–I mayor: tercera y séptima. La cadena menor del final reaparece en el Bloque 4.
arpegios-tetradas | sevenths:step:3 | conservar | terceras | arpegios | 
progresiones-tetradas | sevenths:step:4 | conservar | terceras | quintas | 
arpegios-desde-tercera | sevenths:2 | ampliar | terceras | arpegios,semitonos | Empezar el arpegio por la tercera es la entrada natural a las notas guía: 7 baja a 3 en cada cambio.
arpegio-entero-posicion | sevenths:7 | conservar | mastil | arpegios | 
arpegios-conduccion | voice:2 | reordenar | terceras,tecnica | semitonos,arpegios | Dm7–G7–Cmaj7 unido por terceras y séptimas: las notas guía del ii–V–I.
dos-voces-explican | voice:4 | reordenar | terceras,tecnica | semitonos | Tercera y séptima bastan para decir el acorde: son las notas guía.
omitir-quinta | voice:9 | conservar | tecnica | terceras | 
retrasar-resolucion | timing:4 | conservar | frase | semitonos,motivos | 
tocar-acorde-viene | timing:7 | conservar | frase | semitonos,motivos | 
tensiones-ii-v-i | spiral:6 | crear | color,oido | escalas,oido | 
escala-cada-acorde | harmony:11 | ampliar | color | escalas | Una o dos escalas por acorde. Abre el panel de recursos melódicos para ver cuáles son diatónicas y cuáles tensión deliberada.
solo-notas-guia | solos:5 | ampliar | estilos,frase | semitonos,arpegios | La línea de notas guía atraviesa iii–VI–ii–V–I: verás el VI7 como dominante secundaria en el Bloque 5.
dorico-menor-natural | modes:0 | contextualizar | color | escalas | El dórico es la escala del ii en el ii–V–I: la sexta mayor lo distingue del menor natural.
frigio-segunda | modes:4 | contextualizar | nofuncional | escalas | El frigio es el color del iii, y su segunda menor también da vamps oscuros que no resuelven.
siete-modos-tonica | modes:9 | reordenar | color | escalas | Siete modos desde la misma tónica: la base para comparar colores y, en el Bloque 5, para pedir acordes prestados.
claro-oscuro | modes:10 | ampliar | color | escalas,quintas | De claro a oscuro cada modo baja una nota más, y lo hace en el orden de quintas: por quintas navego, también en el color.
dorico-vamp | modes:6 | reordenar | nofuncional | escalas | El vamp dórico i–IV no prepara ninguna vuelta: es armonía modal, el centro se sostiene por repetición.
cadena-quintas | spiral:5 | crear | mastil,oido | quintas | 
circulo-grados | cadences:11 | reordenar | oido | quintas | El círculo en grados cuenta los pasos que faltan para casa; la cadena diatónica es su tramo dentro de la tonalidad.
ciclo-quintas-posiciones | voice:8 | reordenar | mastil | quintas,semitonos | El ciclo de quintas con dos posiciones: la cadena de grados llevada a la mano.
secuencias-terceras-cuartas | development:0 | ampliar | frase | quintas,motivos | Las secuencias por cuartas son la versión melódica de por quintas navego.
secuencias-atraviesan | development:6 | ampliar | frase | quintas,motivos | La secuencia que atraviesa ii–V–I–vi sigue la cadena de quintas: el motivo se mueve con la armonía.
drop2-escala | sevenths:4 | reordenar | mastil,tecnica | terceras | Drop 2 llega ahora, con las tétradas de la escala ya oídas: ya no es un salto de dificultad al principio.
drop3-escala | navigation:11 | conservar | terceras | intervalos,arpegios | 
fraseo-aplicacion-tetradas | sevenths:step:5 | conservar | frase | arpegios | 
saltos-pentatonica | pent:8 | conservar | frase | escalas | 
tres-notas-cuerda | pent:9 | conservar | mastil,tecnica | escalas | 
funk-mano-derecha | styles:4 | conservar | tecnica | motivos | 
bossa-bajo-acorde | styles:5 | conservar | estilos | motivos | 
swing-negras | styles:6 | conservar | estilos | motivos | 
balada-melodia-arpegio | styles:7 | conservar | estilos | arpegios | 
blues-funk-silencio | solos:1 | conservar | nofuncional | motivos | 
minueto | repertoire:10 | contextualizar | estilos | oido | I–IV–ii–V7: el ii ocupa el sitio del IV. Busca dónde.
when-the-saints | repertoire:1 | contextualizar | estilos | oido | Una melodía de cinco notas armonizada con ii–V: canta las notas guía debajo.
cancion-cuna | repertoire:16 | contextualizar | estilos | oido | ii–V en una canción de cuna: la preparación más suave posible.
canon | repertoire:15 | contextualizar | estilos | quintas | I–V–vi–iii–IV–I–IV–V: el bajo baja por cuartas y segundas. Síguelo en el mapa de grados.
menores-paralelas | colors:0 | reordenar | color | escalas | Natural, dórica, armónica y melódica: dos grados móviles que cambian el ánimo del menor.
menor-armonica-sensible | modes:1 | reordenar | color | semitonos | La menor armónica existe para tener sensible: sube la séptima y el V se vuelve mayor.
menor-armonica-dominante | original:0 | integrar | color | semitonos | Estudio original de FretLab: repasa la menor armónica con el dominante menor en una pieza larga.
menor-melodica | modes:8 | conservar | color | escalas | 
menor-melodica-colores | original:1 | integrar | color | escalas | Estudio original: los usos de la menor melódica en una mano. Amplía la lección anterior.
transformar-posicion | pent:1 | reordenar | mastil | escalas | De la pentatónica a cada menor sin cambiar de posición: dos dedos se mueven y cambia el color.
elegir-menor | pent:2 | conservar | color,frase | escalas | 
i-v7-i | cadences:1 | reordenar | oido | semitonos | El núcleo en menor: el V7 lleva la sensible que la escala natural no tiene.
pentatonica-tension | pent:0 | reordenar | color,frase | semitonos | Estudio original: la pentatónica menor sirve en el i y en el V7, pero solo la sensible distingue los dos.
economia-im-v7 | voice:0 | reordenar | terceras | semitonos | Estudio original: la conducción mínima sobre i–V7–i.
tetradas-menor-armonico | sevenths:5 | reordenar | terceras | terceras,arpegios | Las tétradas de la menor armónica: aquí aparecen el V7 y el vii°7 que la tonalidad menor necesita.
drop2-menor-armonica | navigation:12 | reordenar | mastil,tecnica | intervalos,arpegios | Drop 2 en la menor armónica: los mismos acordes de la lección anterior en el mástil.
frigio-dominante | modes:7 | contextualizar | color | escalas | El frigio dominante es el modo del V en menor. Es la escala que muchos llaman mixolidio ♭9 ♭13: son las mismas notas.
mixolidio-b6 | modes:16 | contextualizar | color | escalas | El mixolidio ♭6 tiene la ♭13 pero conserva la novena natural: un dominante hacia menor más suave que el frigio dominante.
ultralocrio | modes:15 | contextualizar | color | escalas | El ultralocrio vive sobre el vii°7 del menor: otro dominante sin fundamental.
ii-semi-v7-i | cadences:3 | reordenar | oido | semitonos | El ii–V–I en menor: el ii se vuelve semidisminuido y el V lleva ♭9.
resolver-en-menor | timing:1 | reordenar | frase | semitonos,motivos | Cuándo llegar al i: la misma decisión rítmica del ii–V–I mayor, ahora en menor.
locrio-m7b5 | modes:5 | contextualizar | color | escalas | El locrio es el color del iiø en menor.
locrio-6 | modes:11 | contextualizar | color | escalas | Locrio ♮6 sobre el iiø: la sexta natural suaviza el semidisminuido.
lidio-2 | modes:13 | contextualizar | color | escalas | Lidio ♯2 sobre el ♭VI de la menor armónica: un color propio de la tonalidad menor.
pentatonica-cuatro-llegadas | pent:4 | contextualizar | nofuncional | escalas | i–♭VI–♭III–♭VII es un bucle eólico: no busca un V, gira sobre sí mismo. Compara las llegadas sin pedir resolución.
cadencia-andaluza | cadences:8 | contextualizar | nofuncional | semitonos | La cadencia andaluza no sale del V–I: es un bajo que desciende por grados hasta el V frigio.
blues-menor | styles:10 | reordenar | nofuncional | motivos | El blues menor mezcla el centro por insistencia del blues con el i menor.
greensleeves | repertoire:0 | contextualizar | estilos | oido | Menor con sensible, ♭VII y V: escucha cuándo aparece la sensible y cuándo no.
romance | repertoire:17 | contextualizar | estilos | oido | i–iv–V7: la tonalidad menor completa en un arpegio.
drunken-sailor | repertoire:8 | contextualizar | nofuncional | oido | i–♭VII dórico: un centro menor que no necesita V.
dominantes-secundarios | original:2 | reordenar | color | semitonos,quintas | Estudio original: sube una tercera y un acorde de la tonalidad se vuelve dominante de su vecino.
tonicalizar | spiral:7 | crear | oido | quintas,transformo | 
dominantes-cadena | cadences:5 | reordenar | oido | quintas | Dominantes en cadena: la cadena de quintas con cada acorde convertido en dominante del siguiente.
la-vuelta | cadences:6 | reordenar | oido | quintas | La vuelta I–VI7–ii–V: el VI7 tonicaliza el ii.
disminuido-paso | chromatic:5 | contextualizar | frase,color | semitonos | El disminuido entre el I y el ii es un V7♭9 sin fundamental: una dominante secundaria disfrazada.
ii-mayor-lidio | interchange:8 | contextualizar | color | transformo,escalas | Distingue el II mayor prestado del lidio y el II7 que es dominante del V: misma fundamental, dos funciones.
blues-giro | styles:2 | ampliar | nofuncional | quintas | El giro de los dos últimos compases usa VI7–ii–V: tonicalización dentro del blues.
blues-jazz | styles:12 | ampliar | estilos | quintas | El blues de jazz llena los huecos con ii–V hacia cada acorde: secundarias dentro del blues.
sustituto-tritonal | cadences:9 | reordenar | oido | transformo,semitonos | El sustituto tritonal comparte el tritono con el V: el bajo llega a casa por semitono.
disminuido-tritonal | harmony:1 | integrar | terceras,tecnica | transformo | Repasa el sustituto tritonal desde el disminuido simétrico.
disminuido-cuatro-dominantes | chromatic:7 | reordenar | frase,color | transformo | Un disminuido, cuatro dominantes: la simetría que explica el sustituto tritonal.
pentatonica-tres-dominantes | colors:1 | contextualizar | color | escalas,transformo | El color del V depende de adónde va: hacia mayor o hacia menor.
tres-dominantes-sitio | colors:9 | ampliar | color | escalas,transformo | Mixolidio, frigio dominante y alterada: elige según la resolución, mayor o menor.
lidio-dominante-alterada | colors:2 | reordenar | color | escalas,transformo | Dos colores del V que no salen de la tonalidad mayor: la ♯11 que flota y la escala alterada que tensa al máximo.
lidio-dominante-sin-resolver | colors:7 | conservar | nofuncional | escalas,transformo | 
escala-alterada | colors:8 | reordenar | color | escalas,transformo | La escala alterada sobre el V: todas las tensiones a la vez, con la resolución clara al llegar.
pentatonicas-superpuestas | pent:3 | reordenar | color,frase | transformo | Las pentatónicas superpuestas sobre el V alterado: tensiones con una digitación que ya conoces.
disminuida-dominante | colors:3 | reordenar | color | escalas,transformo | La disminuida semitono–tono sobre el V7♭9: la simetría al servicio de la tensión.
tonos-enteros | colors:4 | reordenar | color | escalas,transformo | Tonos enteros sobre el V7♯5: sin semitonos, el dominante flota antes de caer.
dominante-suspendido | harmony:5 | conservar | terceras,tecnica | transformo | 
elegir-aterrizaje-resolver | timing:6 | ampliar | frase | semitonos | Resolver por arriba, por abajo o por salto: con el dominante alterado, cada tensión tiene su nota de llegada.
de-donde-nace | interchange:0 | conservar | color | transformo,escalas | 
intercambio-v1 | original:3 | integrar | color | escalas | Estudio original: el préstamo en una sola nota que baja. Repaso del capítulo.
iv-menor | interchange:1 | conservar | color | transformo,escalas | 
iv-iv-i | cadences:4 | reordenar | oido | transformo | IV–iv–I: el cuarto menor prestado del menor paralelo.
bvii-mixolidio | interchange:2 | contextualizar | nofuncional | transformo,escalas | El ♭VII es préstamo y, en el rock, el centro de un sistema modal propio.
bvi-maj7 | interchange:3 | conservar | color | transformo,escalas | 
biii | interchange:4 | conservar | color | transformo,escalas | 
ii-semi-v-mayor | interchange:5 | conservar | color | transformo,escalas | 
puerta-atras | cadences:7 | reordenar | oido | transformo | ♭VII7–I: la puerta de atrás, un dominante prestado.
bvii7-puerta | interchange:6 | integrar | color | transformo,escalas | Repaso de la puerta de atrás desde el capítulo de préstamos.
bvi-bvii | harmony:6 | integrar | terceras,tecnica | transformo | Repaso del ♭VI y el ♭VII con voicings.
bii-frigio | interchange:7 | conservar | color | transformo,escalas | 
prestamos-menor | interchange:9 | conservar | color | transformo,escalas | 
que-escala-prestamo | interchange:10 | conservar | color | escalas | 
siete-modos-familias | interchange:14 | conservar | color | transformo,escalas | 
lado-oscuro | interchange:15 | ampliar | color | quintas | Los préstamos del menor viven al otro lado del círculo: por quintas navego también para salir de la tonalidad.
solo-cuatro-prestamos | interchange:13 | conservar | frase | transformo,escalas | 
caminos-casa | cadences:10 | ampliar | oido | transformo | Síntesis: SubV, vii°, ♭VII7 y iv6, todas las llegadas al I comparadas.
jingle-bells | repertoire:7 | contextualizar | estilos | oido | I–IV–II7–V7: el II7 es la dominante del V.
amazing-grace | repertoire:3 | contextualizar | estilos | oido | El II7 tonicaliza el V antes de volver a casa.
auld-lang-syne | repertoire:2 | contextualizar | estilos | oido | VI7 y un disminuido de paso: dos maneras de visitar el ii.
oh-susanna | repertoire:18 | contextualizar | estilos | oido | El estribillo tonicaliza el IV: un primer paso hacia la modulación.
deck-halls | repertoire:12 | contextualizar | estilos | oido | I–V7 con un II7 en el giro.
o-tannenbaum | repertoire:14 | contextualizar | estilos | oido | ii–V con un iv6 prestado.
arpegios-extensiones | sevenths:1 | dividir | terceras | arpegios,transformo | Aquí importan las extensiones: la novena y la trecena colorean un arpegio que ya conoces.
estructuras-superiores | harmony:0 | conservar | terceras,tecnica | transformo | 
acordes-dentro | harmony:10 | conservar | terceras,tecnica | transformo | 
triada-cuatro-acordes | harmony:4 | conservar | terceras,tecnica | transformo | 
pares-triadas | colors:5 | reordenar | terceras | escalas,transformo | Dos tríadas vecinas forman una estructura superior: el color de las extensiones con formas que ya tienes.
pentatonica-superpuesta | colors:10 | integrar | color | escalas,transformo | Segunda vuelta a la pentatónica superpuesta: ahora como estructura superior.
pentatonicas-otro-grado | colors:6 | integrar | color | escalas,transformo | Tercera vuelta: la pentatónica desde otro grado del acorde.
lidio-aumentado | modes:18 | contextualizar | color | escalas | El lidio aumentado vive sobre maj7♯5: una extensión que flota.
voicings-drop | harmony:2 | integrar | mastil | transformo | Síntesis de los voicings cerrados, drop 2 y drop 3 que ya tocaste en la tonalidad.
acordes-cuartas | harmony:3 | conservar | terceras,tecnica | transformo | 
cromatismo-paso | chromatic:0 | conservar | frase,color | semitonos | 
aproximar-notas | chromatic:1 | conservar | frase,color | semitonos | 
doble-cromatismo | chromatic:2 | conservar | frase,color | semitonos | 
aproximaciones-enclosures | phrasing:0 | integrar | frase | motivos | Primer enclosure: aproximaciones sencillas a una nota del acorde.
enclosure-tercera | development:1 | integrar | frase | motivos | Segundo enclosure: rodear la tercera.
enclosure-llegada | chromatic:3 | integrar | frase,color | semitonos | Tercer enclosure: rodear la llegada con cromatismo.
ocho-notas | chromatic:4 | conservar | frase,color | escalas | 
disminuidos-adornan | chromatic:6 | contextualizar | frase,color | semitonos | Estos disminuidos no son dominantes: adornan el acorde con cromatismo armónico.
linea-cromatica-quieta | chromatic:8 | conservar | frase,color | semitonos | 
cromatismo-bajo | chromatic:10 | conservar | frase,color | semitonos | 
paralelismo | spiral:10 | crear | nofuncional,oido | transformo | 
deslizar-acordes | chromatic:9 | contextualizar | nofuncional | transformo | Deslizar acordes enteros por semitono es paralelismo: la forma se mueve y la función queda en suspenso.
cadena-septimas-mayores | interchange:11 | contextualizar | nofuncional | transformo,escalas | La cadena de maj7 es préstamo y también paralelismo.
ii-v-escapa | harmony:12 | conservar | terceras,tecnica | transformo | 
side-stepping | chromatic:12 | conservar | frase,color | semitonos | 
dentro-fuera-regreso | chromatic:11 | conservar | frase,color | semitonos | 
motivo-sale-vuelve | chromatic:13 | conservar | frase,color | motivos | 
simetria-salir-volver | colors:11 | conservar | color | escalas,transformo | 
nota-fija-acordes | harmony:8 | contextualizar | nofuncional | transformo | Una nota fija y muchos acordes: el pedal visto desde la armonía.
dorico-4 | modes:12 | conservar | color | escalas | 
jonico-aumentado | modes:14 | conservar | color | escalas | 
dorico-b2 | modes:17 | conservar | color | escalas | 
invertir-retrogradar | development:4 | conservar | frase | motivos | 
grupos-tres | pent:5 | integrar | color,frase | escalas | Segunda lección de grupos de tres: ahora sobre la pentatónica.
polirritmia | development:8 | integrar | frase | motivos | Tercera: tres contra cuatro, el grupo de tres convertido en polirritmia.
hemiola | timing:8 | conservar | frase | semitonos,motivos | 
neo-soul | styles:1 | conservar | estilos | motivos | 
soul-sextas | styles:8 | conservar | estilos | motivos | 
fusion | styles:9 | conservar | estilos | motivos | 
modulacion-pivote | spiral:8 | crear | oido | modulaciones | 
modulacion-directa | spiral:9 | crear | oido | modulaciones | 
cadencias-cambian | timing:9 | reordenar | frase | modulaciones | Cadencias que cambian de tonalidad: un ii–V corto basta para mudarse.
ciclo-terceras | harmony:7 | conservar | terceras,tecnica | modulaciones | 
misma-armonia | spiral:12 | crear | frase | motivos,transformo | 
misma-melodia | spiral:13 | crear | terceras | transformo | 
tres-armonizaciones | harmony:9 | conservar | terceras,tecnica | transformo | 
rearmonizar-melodia | solos:2 | conservar | estilos,frase | transformo | 
prestamos-nota | interchange:12 | conservar | color | transformo,escalas | 
empezar-solo | solos:8 | conservar | estilos,frase | motivos | 
solo-tres-notas | solos:7 | conservar | estilos,frase | motivos | 
solo-cuatro-frases | solos:0 | conservar | estilos,frase | motivos | 
plan-ocho-compases | solos:3 | conservar | estilos,frase | motivos | 
improvisacion-capas | original:4 | conservar | color | escalas | 
retratos | solos:10 | conservar | color | escalas | 
componer | spiral:14 | crear | frase,estilos | motivos,transformo | 
tema-progresion | development:9 | reordenar | frase | motivos | Llevar un tema a lo largo de una progresión es desarrollo temático: decides qué conservar y qué cambiar en cada acorde.
solo-acordes-arreglo | solos:6 | reordenar | tecnica | arpegios | Un solo en acordes es un arreglo chord melody: melodía arriba y armonía debajo, en una sola guitarra.
`;

function source(at: string): Source {
  const [chapter, a, b] = at.split(":");
  return a === "step" ? { chapter, step: Number(b) } : { chapter, unit: Number(a) };
}
const list = <T extends string>(s: string) => (s ? (s.split(",") as T[]) : []);

export const lessonList: Lesson[] = text
  .trim()
  .split("\n")
  .map((line) => {
    const [id, at, decision, routes, principles, context] = line.split(" | ").map((s) => s.trim());
    return {
      id,
      at: source(at),
      decision: decision as Decision,
      routes: list<RouteId>(routes),
      principles: list<PrincipleId>(principles),
      ...(context && { context }),
    };
  });
export const lessons: Record<string, Lesson> = Object.fromEntries(lessonList.map((l) => [l.id, l]));

const keyOf = (s: Source) => s.chapter + ":" + ("step" in s ? "step:" + s.step : s.unit);
const byPlace = new Map(lessonList.map((l) => [keyOf(l.at), l]));
/** The lesson written at a place of the content repository. */
export const lessonAt = (chapter: string, unit: number, step?: number): Lesson | undefined =>
  byPlace.get(keyOf(step === undefined ? { chapter, unit } : { chapter, step }));
export const placeKey = keyOf;
