import mongoose from "mongoose"
import { Colaboradora } from "../../src/domain/colaboradora.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("Colaboradora", () => {
    const react = nuevoId()
    const node = nuevoId()
    const docker = nuevoId()

    //las habilidades de una colaboradora son ObjectId, por eso se comparan con equals y no con ===
    const colaboradora = new Colaboradora("Lu Codea", "lucia-dev", "Lucía", "Fernández", [react, node], ["ella"], "Dev")

    describe("tieneLaHabilidad", () => {
        test("es verdadero si la habilidad está en su lista", () => {
            expect(colaboradora.tieneLaHabilidad(react)).toBe(true)
        })

        test("es verdadero aunque el id sea otro objeto con el mismo valor", () => {
            const mismoIdOtroObjeto = new mongoose.Types.ObjectId(react.toString())

            expect(colaboradora.tieneLaHabilidad(mismoIdOtroObjeto)).toBe(true)
        })

        test("es falso si la habilidad no está en su lista", () => {
            expect(colaboradora.tieneLaHabilidad(docker)).toBe(false)
        })
    })

    describe("tieneTodasLasHabilidades", () => {
        test("es verdadero si tiene todas las que se piden", () => {
            expect(colaboradora.tieneTodasLasHabilidades([react, node])).toBe(true)
        })

        test("es falso si le falta alguna", () => {
            expect(colaboradora.tieneTodasLasHabilidades([react, docker])).toBe(false)
        })

        test("es verdadero si no se pide ninguna habilidad", () => {
            expect(colaboradora.tieneTodasLasHabilidades([])).toBe(true)
        })
    })
})
