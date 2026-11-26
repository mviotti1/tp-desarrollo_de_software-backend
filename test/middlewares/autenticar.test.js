import { jest } from "@jest/globals"
import { autenticar } from "../../src/middlewares/autenticar.js"
import { firmar } from "../../src/config/jwt.js"

process.env.JWT_SECRET = "secreto-de-test"

const pedido = authorization => ({ headers: authorization ? { authorization } : {} })

describe("autenticar", () => {
    let next

    beforeEach(() => {
        next = jest.fn()
    })

    const errorDe = () => next.mock.calls[0][0]

    test("deja pasar un token válido y arma req.usuario con lo que viene en el payload", () => {
        const token = firmar({ sub: "123", rol: "colaboradora", usuario: "lucia-dev", cuentaGit: "lucia-dev" })
        const req = pedido(`Bearer ${token}`)

        autenticar(req, {}, next)

        expect(next).toHaveBeenCalledWith()
        expect(req.usuario).toMatchObject({
            id: "123",
            rol: "colaboradora",
            usuario: "lucia-dev",
            cuentaGit: "lucia-dev",
        })
    })

    test("falla con 401 si no viene el header", () => {
        autenticar(pedido(), {}, next)

        expect(errorDe().statusCode).toBe(401)
    })

    test("falla con 401 si el esquema no es Bearer", () => {
        //Basic manda usuario y contraseña en cada request: no es lo que esperamos
        autenticar(pedido("Basic dXN1YXJpbzpwYXNzd29yZA=="), {}, next)

        expect(errorDe().statusCode).toBe(401)
    })

    test("falla con 401 si la firma no cierra", () => {
        const token = firmar({ sub: "123", rol: "colaboradora" })

        autenticar(pedido(`Bearer ${token}desp`), {}, next)

        expect(errorDe().statusCode).toBe(401)
    })

    test("falla con 401 si el token venció", () => {
        process.env.JWT_EXPIRES_IN = "-1s"
        const vencido = firmar({ sub: "123", rol: "colaboradora" })
        delete process.env.JWT_EXPIRES_IN

        autenticar(pedido(`Bearer ${vencido}`), {}, next)

        expect(errorDe().statusCode).toBe(401)
    })

    /*
    el secreto sin configurar es un error nuestro, no del cliente: tiene que salir como 500 y
    no como "token invalido", que mandaria a buscar el problema al lado equivocado
    */
    test("un secreto mal configurado no se disfraza de 401", () => {
        const token = firmar({ sub: "123", rol: "colaboradora" })
        delete process.env.JWT_SECRET

        autenticar(pedido(`Bearer ${token}`), {}, next)
        process.env.JWT_SECRET = "secreto-de-test"

        expect(errorDe().statusCode).toBeUndefined()
        expect(errorDe().message).toContain("JWT_SECRET")
    })
})
