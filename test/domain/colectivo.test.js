import { Colectivo } from "../../src/domain/colectivo.js"

describe("Colectivo", () => {
    const ubicacion = { idLocalidad: "1401401002", direccion: "Calle 123" }

    test("guarda sus datos", () => {
        const colectivo = new Colectivo("Manos Abiertas", "Acompaña familias", ubicacion, "fundacion")

        expect(colectivo.nombre).toBe("Manos Abiertas")
        expect(colectivo.descripcion).toBe("Acompaña familias")
        expect(colectivo.ubicacion).toBe(ubicacion)
        expect(colectivo.tipo).toBe("fundacion")
    })

    test("le saca los espacios sobrantes al nombre", () => {
        const colectivo = new Colectivo("  Manos Abiertas  ", "Acompaña familias", ubicacion, "fundacion")

        expect(colectivo.nombre).toBe("Manos Abiertas")
    })

    test("no puede crearse sin nombre", () => {
        expect(() => new Colectivo(undefined, "Acompaña familias", ubicacion, "fundacion")).toThrow()
    })
})
