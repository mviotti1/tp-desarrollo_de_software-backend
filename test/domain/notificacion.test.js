import { Notificacion } from "../../src/domain/notificacion.js"

describe("Notificacion", () => {
    test("arranca sin leer", () => {
        const notificacion = new Notificacion("Hola")

        expect(notificacion.contenido).toBe("Hola")
        expect(notificacion.leido).toBe(false)
    })

    test("redacta el aviso de un mensaje con el nombre de quien lo envía", () => {
        expect(Notificacion.deMensaje("Portal de donaciones").contenido)
            .toBe("Nuevo mensaje de Portal de donaciones")
    })

    test("redacta el aviso de un proyecto compatible", () => {
        expect(Notificacion.deProyectoCompatible("Portal de donaciones").contenido)
            .toBe("Nuevo proyecto Portal de donaciones compatible con tus habilidades")
    })

    test("redacta el aviso de una colaboradora compatible con el nombre del perfil", () => {
        expect(Notificacion.deColaboradoraCompatible("lucia-dev", "Frontend", "Portal de donaciones").contenido)
            .toBe("Nueva colaboradora lucia-dev compatible con el perfil Frontend del proyecto Portal de donaciones")
    })
})
