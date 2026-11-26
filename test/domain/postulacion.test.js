import mongoose from "mongoose"
import { Postulacion } from "../../src/domain/postulacion.js"

describe("Postulacion", () => {
    const idPerfil = new mongoose.Types.ObjectId()
    const idProyecto = new mongoose.Types.ObjectId()
    const habilidades = [new mongoose.Types.ObjectId()]

    test("guarda el perfil, el proyecto, las habilidades y la cuenta git", () => {
        const postulacion = new Postulacion(idPerfil, habilidades, "lucia-dev", idProyecto)

        expect(postulacion.id_perfil).toBe(idPerfil)
        expect(postulacion.habilidades).toBe(habilidades)
        expect(postulacion.cuentaGit).toBe("lucia-dev")
        expect(postulacion.id_proyecto).toBe(idProyecto)
    })

    test("queda pendiente por defecto", () => {
        const postulacion = new Postulacion(idPerfil, habilidades, "lucia-dev", idProyecto)

        expect(postulacion.estado).toBe("pendiente")
    })

    test("no es anónima si no se indica", () => {
        const postulacion = new Postulacion(idPerfil, habilidades, "lucia-dev", idProyecto)

        expect(postulacion.anonima).toBe(false)
    })

    test("permite indicar que es anónima y el estado", () => {
        const postulacion = new Postulacion(idPerfil, habilidades, "lucia-dev", idProyecto, true, "aceptada")

        expect(postulacion.anonima).toBe(true)
        expect(postulacion.estado).toBe("aceptada")
    })
})
