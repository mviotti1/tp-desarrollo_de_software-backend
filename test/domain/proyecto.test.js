import mongoose from "mongoose"
import { Proyecto } from "../../src/domain/proyecto.js"

describe("Proyecto", () => {
    const idColectivo = new mongoose.Types.ObjectId()
    const perfiles = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()]

    test("guarda su título, descripción, colectivo y perfiles", () => {
        const proyecto = new Proyecto("Portal de donaciones", "Sitio para donar", idColectivo, false, perfiles)

        expect(proyecto.titulo).toBe("Portal de donaciones")
        expect(proyecto.descripcion).toBe("Sitio para donar")
        expect(proyecto.id_colectivo).toBe(idColectivo)
        expect(proyecto.perfilesRequeridos).toBe(perfiles)
    })

    test("guarda si está finalizado", () => {
        const abierto = new Proyecto("A", "a", idColectivo, false, [])
        const cerrado = new Proyecto("B", "b", idColectivo, true, [])

        expect(abierto.finalizado).toBe(false)
        expect(cerrado.finalizado).toBe(true)
    })
})
