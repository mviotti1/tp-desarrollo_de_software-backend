1. Hay casos que manejan los errores de "no encontrado" con 400 y en otros casos con 404, presten atención a la consistencia.

2. Para la próxima integren el servicio de ubicaciones al servicio que lo va a usar para el checkeo.

3. Perfiles:
    - id_perfil
    - Nombre.
    - Habilidades requeridas.
    - Habilidades opcionales.
    - Compromiso esperado.
    - Modalidad de colaboración.
    **Cambia**:
        - El body del POST de `/colectivos/:id/proyectos`.
        - El body del PATCH de `/colectivos/:id/proyectos/:id_proyecto`.
        - La validación para establecer una colaboración.
    **Nuevo**:
        - POST `/proyectos/:id_proyecto/perfiles`
        - GET `/proyectos/:id_proyecto/perfiles`
        - PATCH `/proyectos/:id_proyecto/perfiles/id_perfil`
        - DELETE `/proyectos/:id_proyecto/perfiles/id_perfil`

4. Colaboración **Cambia**:
    - *La colaboradora debe tener las habilidades requeridas del perfil del proyecto*.
    - El body del POST de `/colaboraciones/`. Habrá un nuevo atributo en el body del post que indique si la contribción es anónima.
    - El GET de `/colaboraciones/`, `/proyectos/:id/colaboraciones`, `/colaboradoras/:cuentaGit/colaboraciones` deben filtrar las anónimas. Se deben mostrar, pero como anónimas.

5. Mensajes:
    - GET `colectivos/:id_colectivo/mensajes`
    - POST `colectivos/:id_colectivo/mensajes`. El body sería:
        {
            "colaboradora": "<id_colaboradora>",
            "proyecto": "<id_proyecto>",
            "mensaje": "<mensaje>",
            "recibido": "false"
        }
        - Se debe validar que la colaboradora a la que se le envía el mensaje contenga todas las habilidades requeridas de al menos 1 perfil de al menos 1 proyecto del colectivo.
            -> **`cuando haya proyectos relacionados con sus      habilidades`**
            - Si no lo está: No se puede enviar el mensaje.
            - Si lo está: Se le crea la notificación a la colaboradora.
    - GET `colaboradoras/:id_colaboradora/mensajes`.

6. Notificaciones:
    - GET `colaboradoras/:id_colaboradora/notificaciones`
    - POST `colaboradoras/:id_colaboradora/notificaciones`
    - PATCH `colaboradoras/:id_colaboradora/notificaciones/:id_notificación` con un body tipo:
        {
            "aceptado": <true | false>
        }
        - Si manda false, se descarta.
        - Si manda true, se convierte en un mensaje de la colaboradora (se le asocia su objectID) y se modifica el mensaje del colectivo a "recibido": "true".

-> LOS MENSAJES SE GUARDAN A PARTE, COLECTIVO Y COLABORADORA TIENEN UN CAMPO MENSAJES DONDE ESTARÍA EL OBJECT_ID DE LOS MENSAJES
    
7. Búsqedas:
    - GET `/colaboradoras?id_perfil=<id>`. Para buscar colaboradoras acordes a un perfil específico.
    - GET `/proyectos?habilidades=[id_h1, id_h2, ...]`. Para buscar proyectos, con perfiles que tengan como habilidades requeridas, las de la colaboradora.

8. Logros:
    - id_logro
    - Porcentaje de concreción
    - hitos
    - enlace_sistema
    - enlace_código_fuente
    - fecha
    **Nuevo**:
        - POST `/proyectos/:id_proyecto/logros`
        - GET `/proyectos/:id_proyecto/logros`
        - PATCH `/proyectos/:id_proyecto/logros/id_logro`
        - DELETE `/proyectos/:id_proyecto/logros/id_logro`

9. Persistir completamente en la base de datos MongoDB todas las viejas y nuevas entidades.

10. Script semilla para cargar datos en MongoDB.

11. Implementación de los test unitarios de la capa de servicios.

12. Implementación de los test unitarios de la capa de de dominio.

-> Para los test unitarios usar https://jestjs.io/.

13. Crear la documentación de la API REST:
    - Que la IA haga un api-docs.yaml.
    - Editarlo con https://www.apicur.io/apicurito/pwa/.
    - Disponibilizarlo en la api del servidor con https://editor.swagger.io/.

14. Reestructurar. 1 carpeta por elemento del dominio, dentro de cada carpeta el controller, service, repositori, la carpeta test, la carpeta unit dentro de test.