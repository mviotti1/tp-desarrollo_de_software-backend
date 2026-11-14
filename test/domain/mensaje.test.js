import mongoose from "mongoose"
import { Mensaje } from "../../src/domain/mensaje.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("Mensaje", () => {
    test("guarda quién lo envía, quién lo recibe y el contenido", () => {
        const idColectivo = nuevoId()
        const idColaboradora = nuevoId()

        const mensaje = new Mensaje(idColectivo, idColaboradora, "¿Te sumás?")

        expect(mensaje.id_colectivo).toBe(idColectivo)
        expect(mensaje.id_colaboradora).toBe(idColaboradora)
        expect(mensaje.contenido).toBe("¿Te sumás?")
    })
})
