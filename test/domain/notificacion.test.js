import mongoose from "mongoose"
import { Notificacion } from "../../src/domain/notificacion.js"

describe("Notificacion", () => {
    const emisor = { id: new mongoose.Types.ObjectId(), tipo: "Colectivo" }
    const receptor = { id: new mongoose.Types.ObjectId(), tipo: "Colaboradora" }

    test("guarda el emisor, el receptor y el mensaje", () => {
        const notificacion = new Notificacion(emisor, receptor, "Hola")

        expect(notificacion.emisor).toBe(emisor)
        expect(notificacion.receptor).toBe(receptor)
        expect(notificacion.mensaje).toBe("Hola")
    })
})
