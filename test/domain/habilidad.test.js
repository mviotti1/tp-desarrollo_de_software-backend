import { Habilidad } from "../../src/domain/habilidad.js"

describe("Habilidad", () => {
    test("guarda título, código y descripción", () => {
        const habilidad = new Habilidad("Desarrollo Web React", "Desarrollo_Web_React", "Interfaces con React")

        expect(habilidad.titulo).toBe("Desarrollo Web React")
        expect(habilidad.codigo).toBe("Desarrollo_Web_React")
        expect(habilidad.descripcion).toBe("Interfaces con React")
    })
})
