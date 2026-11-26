import { ColaboradoraService } from "../../src/services/colaboradoraService.js"
import { NotificacionService } from "../../src/services/notificacionService.js"
import { ProyectoService } from "../../src/services/proyectoService.js"
import { ColectivoService } from "../../src/services/colectivoService.js"
import { ColaboracionService } from "../../src/services/colaboracionService.js"
import { PostulacionService } from "../../src/services/postulacionService.js"
import { MensajeService } from "../../src/services/mensajeService.js"
import { LogroService } from "../../src/services/logroService.js"
import { AuthService } from "../../src/services/authService.js"

/*
el unico test que no sirve mockeando: lo que prueba es que cada service se pueda construir SIN
inyectarle nada, que es justo lo que hacen los controllers cuando arranca el servidor.
un ciclo entre los defaults de dos constructores explota aca y en ningun otro test, porque
todos los demas inyectan mocks y un parametro que recibe valor no evalua su default
*/
const services = [
    ["ColaboradoraService", () => new ColaboradoraService()],
    ["NotificacionService", () => new NotificacionService()],
    ["ProyectoService", () => new ProyectoService()],
    ["ColectivoService", () => new ColectivoService()],
    ["ColaboracionService", () => new ColaboracionService()],
    ["PostulacionService", () => new PostulacionService()],
    ["MensajeService", () => new MensajeService()],
    ["LogroService", () => new LogroService()],
    ["AuthService", () => new AuthService()],
]

describe("construcción sin inyectar dependencias", () => {
    test.each(services)("%s se construye sin argumentos", (nombre, construir) => {
        expect(construir).not.toThrow()
    })

    /*
    importar el router instancia todos los controllers, y cada controller construye sus
    services: es "npm start arranca" en una linea. No abre conexión a Mongo ni sale a la red,
    porque los schemas de mongoose se registran sin conectarse y el cron de ubicaciones vive en
    otro modulo, que solo importa index.js
    */
    test("el router se puede importar, que es lo que hace arrancar el servidor", async () => {
        await expect(import("../../src/routes/router.js")).resolves.toBeDefined()
    })
})
