import { jest } from "@jest/globals"
import { autorizar } from "../../src/middlewares/autorizar.js"

describe("autorizar", () => {
    let next

    beforeEach(() => {
        next = jest.fn()
    })

    test("deja pasar al rol habilitado", () => {
        autorizar("colectivo")({ usuario: { rol: "colectivo" } }, {}, next)

        expect(next).toHaveBeenCalledWith()
    })

    //403 y no 401: el token es valido, lo que falta es el permiso
    test("corta con 403 al rol que no corresponde", () => {
        autorizar("colectivo")({ usuario: { rol: "colaboradora" } }, {}, next)

        expect(next.mock.calls[0][0].statusCode).toBe(403)
    })

    test("acepta varios roles", () => {
        autorizar("colectivo", "colaboradora")({ usuario: { rol: "colaboradora" } }, {}, next)

        expect(next).toHaveBeenCalledWith()
    })
})
