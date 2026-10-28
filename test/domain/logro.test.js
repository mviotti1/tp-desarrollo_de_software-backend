import mongoose from "mongoose"
import { Logro } from "../../src/domain/logro.js"

describe("Logro", () => {
    const idProyecto = new mongoose.Types.ObjectId()

    test("guarda el proyecto, porcentaje, hitos, enlaces y fecha", () => {
        const fecha = new Date()
        const logro = new Logro(idProyecto, 75, ["hito1", "hito2"], "http://sistema.com", "http://github.com/repo", fecha)

        expect(logro.id_proyecto).toBe(idProyecto)
        expect(logro.porcentajeConcrecion).toBe(75)
        expect(logro.hitos).toEqual(["hito1", "hito2"])
        expect(logro.enlaceSistema).toBe("http://sistema.com")
        expect(logro.enlaceCodigoFuente).toBe("http://github.com/repo")
        expect(logro.fecha).toBe(fecha)
    })

    test("usa la fecha actual si no se indica", () => {
        const logro = new Logro(idProyecto, 50, [], "http://sistema.com", "http://github.com/repo")

        expect(logro.fecha).toBeInstanceOf(Date)
    })
})
