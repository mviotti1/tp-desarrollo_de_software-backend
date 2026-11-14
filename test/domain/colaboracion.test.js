import mongoose from "mongoose"
import { Colaboracion } from "../../src/domain/colaboracion.js"

describe("Colaboracion", () => {
    const idProyecto = new mongoose.Types.ObjectId()
    const idPerfil = new mongoose.Types.ObjectId()
    const idColaboradora = new mongoose.Types.ObjectId()

    test("guarda el proyecto, el perfil por el que entró y la colaboradora", () => {
        const colaboracion = new Colaboracion(idProyecto, idPerfil, idColaboradora, true)

        expect(colaboracion.id_proyecto).toBe(idProyecto)
        expect(colaboracion.id_perfil).toBe(idPerfil)
        expect(colaboracion.id_colaboradora).toBe(idColaboradora)
    })

    test("es pública si no se indica nada", () => {
        const colaboracion = new Colaboracion(idProyecto, idPerfil, idColaboradora)

        expect(colaboracion.anonima).toBe(false)
    })

    test("es anónima si se indica", () => {
        const colaboracion = new Colaboracion(idProyecto, idPerfil, idColaboradora, true)

        expect(colaboracion.anonima).toBe(true)
    })
})
