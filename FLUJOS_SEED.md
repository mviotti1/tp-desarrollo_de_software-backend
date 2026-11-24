# Datos y flujos disponibles en la seed

Guía de `seed.js` en la rama `feature/seed-demo-entrega`. Describe el estado que
queda inmediatamente después de ejecutar esa seed, antes de realizar acciones
durante una demo. No describe necesariamente el estado actual de una base ya usada.

## Qué se cambió en esta rama

El commit `66f52cd` modifica solamente dos datos funcionales de la seed anterior:

1. Agrega una postulación **pendiente de Pixel** a Diseño de experiencia de usuario
   de **Sitio institucional**, propiedad de Fundación Manos Abiertas.
2. Cambia `aceptaNotificaciones` a **false para Data Mate**, para demostrar el caso
   de una persona que no acepta mensajes.

La inserción de postulaciones ahora combina las aceptadas que ya existían con esa
pendiente nueva. El resumen de ejecución informa ambos conteos. No se agregaron
cuentas, proyectos, habilidades ni colaboraciones nuevas en ese commit.

Docker Dani no queda postulada a Documentación técnica de Sitio institucional:
esa combinación se reserva para **postularse y aceptar en vivo**. No hay un bloqueo
especial ni una reserva persistida; sencillamente esa postulación no se precarga.

Los demás escenarios de esta guía ya estaban en la seed y se conservaron.

## Ejecución y estado inicial

La seed se ejecuta manualmente con `npm run seed`, utilizando la configuración de
base de datos del backend. **Primero borra las colecciones y después carga los datos**.
Para preparar la demo debe usarse una base local o una base de pruebas acordada,
no ejecutarla sobre la base compartida con datos que se quieran conservar.

Publicar esta rama o leer esta guía **no ejecuta la seed ni cambia ninguna base**.
Las verificaciones de los recorridos registradas al preparar el commit se hicieron
contra MongoDB local, no contra la base compartida. Para esta publicación no se
volvió a ejecutar la seed.

| Entidad | Cantidad inicial |
| --- | ---: |
| Habilidades | 9 |
| Colectivos / organizaciones | 4 |
| Colaboradoras | 6 |
| Usuarios de acceso | 10 |
| Proyectos | 5: cuatro sin finalizar y uno finalizado |
| Perfiles asociados a proyectos | 12, derivados de siete modelos |
| Colaboraciones aceptadas | 8 |
| Postulaciones aceptadas | 8: una por cada colaboración |
| Postulaciones pendientes | 1: Pixel en Sitio institucional |
| Logros / avances | 8 |
| Mensajes | 4 |
| Notificaciones | 9: cuatro leídas y cinco sin leer |

Los IDs se generan al insertar. No hay que copiar IDs de una ejecución anterior:
para usar la API hay que obtener los de la base donde se está haciendo la demo.

## Cuentas para recorrer los dos roles

Todos los usuarios creados por **esta seed** tienen la contraseña **`codigo123`**.
Eso no cambia las contraseñas de una base donde esta versión no se haya ejecutado.

| Usuario | Nombre visible / entidad | Rol y utilidad |
| --- | --- | --- |
| `manos-abiertas` | Fundación Manos Abiertas | Colectivo dueño de Portal de donaciones y Sitio institucional; revisar Pixel y aceptar a Dani. |
| `villa-esperanza` | Asociación Barrial Villa Esperanza | Colectivo dueño de Mapa de comedores; comparar propiedad y acceso a contactos. |
| `agua-para-todos` | ONG Agua para Todos | Colectivo dueño de Monitoreo de calidad del agua; equipo anónimo y perfiles con cupo completo. |
| `asamblea-sur` | Asamblea Vecinal del Sur | Colectivo dueño de Registro de asambleas, que ya está finalizado. |
| `lucia-dev` | Lu Codea, Lucía Fernández | Colaboradora con React y UX; participa en dos proyectos y acepta mensajes. |
| `nodo-norte` | Nodo Norte | Colaboradora con Node, MongoDB y Docker; participación anónima en Portal de donaciones. |
| `tester-anon` | Tester Anónimo | Colaboradora con Cypress y Soap UI; tiene un mensaje y un aviso sin leer. Su alias no implica que su colaboración sea anónima. |
| `datamate` | Data Mate, Mateo Ríos | Colaboradora con Pandas y MongoDB; mensajes desactivados. |
| `pixel-ux` | Pixel | Colaboradora ficticia con UX; participa en Mapa y tiene pendiente en Sitio. |
| `docker-dani` | Docker Dani, Daniela Gómez | Colaboradora con Docker y documentación; candidata a postularse en vivo a Sitio institucional. |

Las credenciales se guardan en la colección `usuarios`, con rol e ID del dueño.
La contraseña se almacena como hash bcrypt, con salt independiente por usuario.
La cuenta de colaboradora utiliza su `cuentaGit` como usuario de acceso.

## Habilidades y modelos de perfil

Los títulos siguientes son los de la seed. Sus códigos se generan reemplazando
espacios por `_`, conservando las demás letras. Las peticiones que reciben códigos
deben usar los del catálogo real; los documentos guardan referencias por ID.

| Habilidad | Código generado |
| --- | --- |
| Desarrollo Web React | `Desarrollo_Web_React` |
| Desarrollo Backend Node | `Desarrollo_Backend_Node` |
| Bases de Datos MongoDB | `Bases_de_Datos_MongoDB` |
| Testing E2E con Cypress | `Testing_E2E_con_Cypress` |
| Uso de Soap UI | `Uso_de_Soap_UI` |
| Diseño UX UI | `Diseño_UX_UI` |
| Analisis de Datos con Pandas | `Analisis_de_Datos_con_Pandas` |
| DevOps con Docker | `DevOps_con_Docker` |
| Documentacion Tecnica | `Documentacion_Tecnica` |

| Perfil modelo | Requeridas | Opcionales | Compromiso | Modalidad | Cupo |
| --- | --- | --- | --- | --- | --- |
| Desarrollo frontend con React | React | UX | 10 horas semanales | Gratuita | 3 |
| Desarrollo backend con Node | Node y MongoDB | Docker | 15 horas mensuales | Incentivada | 2 |
| Tester | Cypress | Soap UI | 5 horas mensuales | Gratuita | 2 |
| Analista de datos | Pandas | MongoDB | 15 horas mensuales | Incentivada | 1 |
| Diseño de experiencia de usuario | UX | React | 20 horas totales | Gratuita | 2 |
| DevOps | Docker | Documentación | 8 horas semanales | Posibilidad de contratación | 1 |
| Documentación técnica | Documentación | Node | 30 horas totales | Gratuita | Sin límite |

Todos los perfiles se cargan con `estadoPostulaciones: "abiertas"` y sin fecha de
cierre. **Un proyecto finalizado igualmente impide postularse**, aunque su perfil
conserve ese estado.

Cada proyecto recibe su propia copia de los perfiles. Los dos perfiles frontend
de Portal y Mapa tienen IDs y cupos independientes; no son el mismo documento.
La seed asocia cada perfil a su colectivo dueño.

## Proyectos, equipos y cupos que ya están cargados

“Ocupados / límite” se calcula con las postulaciones aceptadas. Una pendiente
todavía no crea una colaboración ni ocupa un cupo aceptado.

| Proyecto y dueño | Perfil | Colaboración inicial | Ocupados / límite |
| --- | --- | --- | --- |
| Portal de donaciones — Manos Abiertas | Frontend React | Lu Codea (`lucia-dev`), pública | 1 / 3 |
| Portal de donaciones — Manos Abiertas | Backend Node | Nodo Norte, **anónima** | 1 / 2 |
| Portal de donaciones — Manos Abiertas | Tester | Tester Anónimo, **pública** | 1 / 2 |
| Sitio institucional — Manos Abiertas | UX | Ninguna; Pixel tiene una **postulación pendiente** | 0 / 2 |
| Sitio institucional — Manos Abiertas | Documentación técnica | Ninguna; oportunidad para Docker Dani en vivo | 0 / sin límite |
| Mapa de comedores — Villa Esperanza | Frontend React | Lu Codea, pública | 1 / 3 |
| Mapa de comedores — Villa Esperanza | UX | Pixel, pública | 1 / 2 |
| Monitoreo de calidad del agua — Agua para Todos | Backend Node | Ninguna | 0 / 2 |
| Monitoreo de calidad del agua — Agua para Todos | Analista de datos | Data Mate, pública | **1 / 1** |
| Monitoreo de calidad del agua — Agua para Todos | DevOps | Docker Dani, **anónima** | **1 / 1** |
| Registro de asambleas — Asamblea Sur, **finalizado** | Documentación técnica | Ninguna | 0 / sin límite; proyecto cerrado |
| Registro de asambleas — Asamblea Sur, **finalizado** | Backend Node | Nodo Norte, pública | 1 / 2; proyecto cerrado |

Las ocho colaboraciones tienen también su postulación aceptada. Eso permite que
el conteo de cupos y los permisos de contacto reflejen las participaciones cargadas.

### Flujo 1: revisar y rechazar la pendiente de Pixel

1. Ingresar como `manos-abiertas`.
2. Abrir la bandeja de postulaciones o Sitio institucional y su perfil UX.
3. Encontrar a Pixel como pendiente. No debería figurar como integrante de ese
   proyecto: participar en Mapa no equivale a participar en Sitio.
4. Rechazar la solicitud y comprobar que deja de aparecer entre las pendientes.
5. Comprobar que no se creó una colaboración en Sitio ni se ocupó un cupo.

Este recorrido muestra revisión por el colectivo dueño, cambio de estado y
diferencia entre postularse y formar parte de un equipo. Antes del rechazo,
otra postulación de `pixel-ux` al mismo perfil/proyecto debe ser rechazada como
duplicada (409). Una solicitud rechazada permite volver a postularse: no es un
bloqueo permanente de la persona.

### Flujo 2: postularse y aceptar en vivo, con cambio de acceso al contacto

1. Ingresar como `manos-abiertas` y consultar el perfil de Docker Dani. Antes de
   aceptarla en uno de sus proyectos, Manos Abiertas no tiene acceso a su cuenta
   Git ni a sus datos de contacto protegidos. Usar alias/ID para identificarla.
2. Ingresar como `docker-dani`, buscar Sitio institucional y abrir Documentación
   técnica. Dani tiene la habilidad requerida y aún no pertenece a ese proyecto.
3. Enviar una postulación. Para este recorrido se puede elegir participación
   pública; si se elige anónima, comparar luego también la vista pública.
4. Volver a `manos-abiertas`, abrir la nueva pendiente y aceptarla.
5. Comprobar la colaboración en el equipo de Sitio y la salida de la solicitud de
   la lista de pendientes.
6. Consultar otra vez a Dani como Manos Abiertas: ahora debe poder ver los datos
   de contacto autorizados, incluida `docker-dani` como cuenta Git.

El perfil de documentación no tiene límite de cupo, para que esta demostración
no dependa de liberar una plaza. La colaboración previa de Dani en Monitoreo es
de **otra organización** y no le concedía a Manos Abiertas acceso a su contacto.
Agua para Todos ya lo tiene por la aceptación precargada en su propio proyecto.

Las consultas de la bandeja son datos de postulaciones: no confundirlas con
notificaciones de mensajes ni prometer un aviso de aceptación/rechazo que la API
no genere. El recorrido se comprueba consultando estado, equipo y contacto.

### Flujo 3: búsqueda por habilidades y diferencia entre compatible y disponible

- `lucia-dev` aporta React y UX: Sitio institucional / UX sirve como candidato
  compatible; en Portal y Mapa ya tiene colaboraciones. Ser compatible no habilita
  una segunda incorporación al mismo proyecto.
- `nodo-norte` aporta Node, MongoDB y Docker: Backend de Monitoreo ofrece un caso
  compatible sin colaboración previa en ese proyecto y con cupo.
- `pixel-ux` aporta UX: sirve para mostrar búsquedas compatibles y el caso pendiente
  ya cargado en Sitio.
- `docker-dani` aporta documentación: sirve para la postulación nueva del flujo 2.
- `datamate` aporta Pandas: Analista de datos de Monitoreo es compatible, pero
  ya ocupa su única plaza y ya forma parte del proyecto.

Las búsquedas usan los parámetros de consulta de la API y los IDs de perfil de
esta ejecución. No se debe interpretar que cada resultado compatible equivale a
un cupo libre, a una persona no incorporada o a una postulación aceptada.

### Flujo 4: anonimato y permisos de contacto

1. Abrir Portal de donaciones como visitante: Nodo Norte tiene participación
   anónima. En Monitoreo ocurre lo mismo con Docker Dani.
2. Comparar con Lu Codea o Pixel, cuyas participaciones están marcadas públicas.
3. Ingresar como la persona participante o el colectivo dueño para ver la
   información privada que les corresponde según la API.
4. Comparar el acceso de Manos Abiertas al contacto de Lucía (ya aceptada en Portal)
   con su acceso a Dani **antes** de aceptarla en Sitio (todavía sin permiso).

**“Tester Anónimo” es solamente el alias de una cuenta:** su colaboración inicial
en Portal tiene `anonima: false`. El anonimato real lo determina el campo de la
participación, no el nombre elegido por la persona.

El acceso al contacto se concede por aceptación en algún proyecto del colectivo,
no por ser una organización cualquiera ni por aparecer en una búsqueda compatible.

### Flujo 5: salir de un proyecto o desvincular a una persona

Se puede utilizar una colaboración ya existente, por ejemplo Lucía en Portal, o
la nueva de Dani en Sitio después del flujo 2.

1. Como persona, usar su acción de baja; o como colectivo dueño, desvincular desde
   el equipo del proyecto.
2. Confirmar la baja y comprobar que deja de figurar como integrante activo.
3. La postulación aceptada pasa a cancelada y deja de contar como plaza ocupada.
4. Si el proyecto y el perfil siguen abiertos, una nueva postulación puede iniciar
   otro proceso de aceptación. No es un “deshacer” de la colaboración anterior.

Hacer este flujo hacia el final: cambia el equipo y los permisos sobre los que
se apoyan las demostraciones anteriores. En particular, Manos Abiertas solo debe
conservar acceso al contacto de una persona si queda otra aceptación que lo autorice.

### Flujo 6: cupos completos y proyecto finalizado

- Analista de datos y DevOps de Monitoreo empiezan con **una aceptación y límite 1**.
  Sirven para inspeccionar el cupo completo. El backend comprueba el cupo al aceptar.
  Para demostrar un rechazo de aceptación por falta de plazas con otra persona,
  primero hay que crear en vivo otra cuenta compatible o ajustar datos de prueba:
  no hay una segunda candidata pendiente precargada en esos perfiles.
- Documentación técnica permite comparar el caso **sin tope** con los anteriores.
- Registro de asambleas comienza finalizado. Permite mostrar su historial y equipo,
  y comprobar que no admite nuevas postulaciones aunque sus perfiles mantengan
  `estadoPostulaciones: "abiertas"`. No elegirlo para la aceptación principal.

## Mensajes y avisos ya cargados

### Mensajes privados

| Colectivo emisor | Destinataria | Contenido preparado para mostrar |
| --- | --- | --- |
| Manos Abiertas | Lu Codea | Invitación al frontend de Portal de donaciones. |
| Manos Abiertas | Nodo Norte | Pedido de ayuda con backend y 15 horas mensuales. |
| Manos Abiertas | Tester Anónimo | Pedido de pruebas E2E del portal. |
| Agua para Todos | Docker Dani | Ayuda para desplegar el panel de monitoreo. |

Son mensajes independientes: no constituyen una conversación de chat, una
postulación ni una colaboración. Su texto puede mencionar un proyecto, pero el
documento del mensaje relaciona colectivo, colaboradora y contenido.

### Avisos / notificaciones

| Dueño | Aviso | Estado inicial |
| --- | --- | --- |
| Lu Codea | Mensaje de Manos Abiertas | Leído |
| Nodo Norte | Mensaje de Manos Abiertas | Leído |
| Tester Anónimo | Mensaje de Manos Abiertas | Sin leer |
| Docker Dani | Mensaje de Agua para Todos | Leído |
| Pixel | Mapa de comedores compatible | Sin leer |
| Data Mate | Monitoreo compatible | Sin leer |
| Manos Abiertas | Lucía compatible con frontend de Portal | Sin leer |
| Agua para Todos | Data Mate compatible con Analista de datos de Monitoreo | Leído |
| Villa Esperanza | Pixel compatible con UX de Mapa | Sin leer |

### Flujo 7: enviar un mensaje y mostrar su contenido

1. Entrar como `manos-abiertas` y buscar a Lucía / Lu Codea.
2. Enviar un mensaje **nuevo**, con un contenido reconocible durante la demo.
3. Entrar como `lucia-dev` y abrir mensajes recibidos dentro de Avisos en el frontend.
4. Verificar el contenido completo, diferenciándolo del texto breve de la notificación.
5. Consultar las novedades y marcar el aviso como leído, si está sin leer.

Lucía acepta contacto. Ya tiene un mensaje inicial, por lo que el envío nuevo
demuestra un cambio real y no solamente que se puede listar el dato de la seed.
El mensaje nuevo genera su aviso desde el sistema; el frontend no tiene que hacer
POST de notificaciones. Marcar un aviso leído no acredita lectura del mensaje
ante la organización: no hay confirmación de lectura de mensajes en este contrato.

### Flujo 8: respetar la preferencia de no recibir mensajes

1. Entrar como `agua-para-todos` y consultar a Data Mate, que ya participa en su proyecto.
2. Mostrar que no acepta mensajes: el frontend debe explicarlo o impedir el envío.
3. Si se prueba directamente el POST de mensajes a esa cuenta, el servidor devuelve
   **422**. No depender solamente de que la UI oculte un botón.

Data Mate conserva un aviso precargado de proyecto compatible. Cambiar su preferencia
a false no borra el historial que la seed inserta expresamente; ese aviso no es
prueba de que se haya enviado un nuevo mensaje ignorando su preferencia.

Para mostrar ambos comportamientos sin alterar preferencias durante la demo,
usar Lucía para el envío permitido y Data Mate para el impedido.

## Avances / logros y estados vacíos

| Proyecto | Secuencia de avances | Enlaces que se pueden mostrar |
| --- | --- | --- |
| Portal de donaciones | 25% → 60% → 85% | Código desde 60%; sistema y código en el último. |
| Mapa de comedores | 40% → 70% | Enlace al sistema en el último. |
| Monitoreo de calidad del agua | 15% → 50% | Código en el último. |
| Registro de asambleas | 100% | Sistema entregado; proyecto finalizado. |
| Sitio institucional | **Sin logros** | Estado vacío para registrar el primero en vivo. |

Los porcentajes son avances acumulados del proyecto: **25 + 60 + 85 no se suman**.
Para el historial, el más reciente de Portal indica 85%. La seed inserta los logros
directamente; los campos de resumen del documento Proyecto no deben suponerse
sincronizados solo por esa inserción. Consultar los logros como fuente del recorrido.

Los enlaces son datos de ejemplo precargados. Que estén en el documento no asegura
que esos sitios o repositorios existan o estén disponibles públicamente.

### Flujo 9: registrar, editar y borrar un avance

1. Como Manos Abiertas, abrir Sitio institucional y mostrar que no tiene avances.
2. Registrar un primer logro con porcentaje, hito y enlaces que se quieran demostrar.
3. Comprobarlo en el historial y editarlo o eliminarlo con la confirmación correspondiente.
4. Comparar con Portal, que ya tiene varias entradas, y con Registro, que está finalizado.

El primer avance de Sitio se deja para el momento de la demo: no se agregó en esta rama.

## Registro, edición y creación para mostrar en vivo

La seed aporta cuentas con datos opcionales completos y otras con pocos datos.
Lucía y Docker Dani tienen nombre, apellido, presentación y pronombres; Nodo Norte
no los tiene todos. Sirven para comprobar formularios de edición y valores vacíos.

- **Registro de organización o colaboradora:** hacer un alta nueva en vivo si se
  necesita demostrarla. La seed crea sus diez usuarios directamente con los modelos;
  no prueba por sí sola el recorrido de registro HTTP ni la validación de localidades.
- **Edición:** usar una cuenta propia y comprobar que modificar un campo no vacía los
  demás. El acceso y los campos editables dependen de la API/UI vigente. No asumir que
  nombre de colectivo, cuentaGit o credenciales pueden cambiarse.
- **Crear proyecto y perfil:** Manos Abiertas puede crear uno nuevo, asociando perfiles
  propios; el dato de la seed solo sirve de punto de partida, no se precarga ese proyecto nuevo.
- **Finalizar un proyecto:** hacerlo al final, después de postulaciones y aceptación.
  No se prepara una reapertura ficticia para repetir el recorrido.

## Qué NO está preparado como caso independiente

- No hay rechazadas o canceladas precargadas: surgen al rechazar o dar de baja en vivo.
- No hay una segunda candidata pendiente para demostrar un cupo lleno al aceptar.
- No hay perfiles cerrados por fecha vencida ni por estado cerrado; el caso cerrado
  ya cargado es el proyecto Registro de asambleas finalizado.
- No hay una colaboradora sin ninguna participación inicial: las seis ya participan
  en al menos un proyecto, aunque algunas no pertenezcan al proyecto de la demo.
- No hay datos creados específicamente para forzar errores de validación o expiración
  de sesión. Esos casos requieren acciones o pruebas adicionales.
- Los textos de avisos de compatibilidad ya están insertados. Para demostrar que el
  sistema los genera, hay que crear en vivo el proyecto o la persona que dispare el evento.

## Orden sugerido para la defensa

1. Mostrar un proyecto como visitante: perfiles, avance, equipo y anonimato.
2. Entrar como Manos Abiertas y revisar la pendiente de Pixel; rechazarla.
3. Entrar como Docker Dani; buscar Sitio institucional y postularse a documentación.
4. Volver a Manos Abiertas; aceptar a Dani y mostrar equipo y contacto habilitado.
5. Enviar un mensaje a Lucía y mostrar contenido recibido y aviso; comparar Data Mate.
6. Registrar el primer avance de Sitio; comparar el historial de Portal.
7. Mostrar edición de cuenta o creación de proyecto, según lo que se vaya a evaluar.
8. Hacer una baja y/o finalizar un proyecto como cierre, para no bloquear los pasos anteriores.

Después de ejecutar estos pasos, el estado ya no coincide exactamente con las tablas
iniciales. Para repetir la demo, usar otra base de pruebas o restablecer una copia
acordada; no volver a ejecutar automáticamente la seed contra la base compartida.
