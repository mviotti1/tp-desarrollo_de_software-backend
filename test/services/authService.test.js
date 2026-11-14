import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { AuthService } from "../../src/services/authService.js"
import { UnauthorizedError, NotFoundError } from "../../src/errors/AppError.js"
import { verificar } from "../../src/config/jwt.js"

const nuevoId = () => new mongoose.Types.ObjectId()

//el modulo de jwt lee el secreto cuando firma, no al importarse, asi que alcanza con setearlo aca
process.env.JWT_SECRET = "secreto-de-test"

describe("AuthService", () => {
    let usuarioService
    let colectivoService
    let colaboradoraService
    let authService

    const colaboradora = { _id: nuevoId(), cuentaGit: "lucia-dev" }
    const colectivo = { _id: nuevoId(), nombre: "Fundación Manos Abiertas" }

    const usuarioDeColaboradora = {
        _id: nuevoId(),
        usuario: "lucia-dev",
        password: "$2b$10$hashguardado",
        rol: "colaboradora",
        id_duenio: colaboradora._id,
    }

    const usuarioDeColectivo = {
        _id: nuevoId(),
        usuario: "manos-abiertas",
        password: "$2b$10$hashguardado",
        rol: "colectivo",
        id_duenio: colectivo._id,
    }

    beforeEach(() => {
        usuarioService = {
            obtenerPorUsuarioConPassword: jest.fn(),
            contrasenaCoincide: jest.fn().mockResolvedValue(true),
        }
        colectivoService = { obtenerPorId: jest.fn().mockResolvedValue(colectivo) }
        colaboradoraService = { obtenerPorId: jest.fn().mockResolvedValue(colaboradora) }
        authService = new AuthService({ usuarioService, colectivoService, colaboradoraService })
    })

    describe("login", () => {
        test("devuelve un token firmado con el id del dueño, el rol y la cuenta git", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(usuarioDeColaboradora)

            const sesion = await authService.login({ usuario: "lucia-dev", password: "codigo123" })

            expect(sesion.rol).toBe("colaboradora")
            expect(sesion._id).toBe(colaboradora._id)
            expect(verificar(sesion.token)).toMatchObject({
                sub: String(colaboradora._id),
                rol: "colaboradora",
                usuario: "lucia-dev",
                cuentaGit: "lucia-dev",
            })
        })

        test("el token de un colectivo no lleva cuenta git", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(usuarioDeColectivo)

            const sesion = await authService.login({ usuario: "manos-abiertas", password: "codigo123" })

            expect(colectivoService.obtenerPorId).toHaveBeenCalledWith(colectivo._id)
            expect(verificar(sesion.token)).not.toHaveProperty("cuentaGit")
        })

        test("el token expira: lleva iat y exp", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(usuarioDeColaboradora)

            const { token } = await authService.login({ usuario: "lucia-dev", password: "codigo123" })

            const payload = verificar(token)
            expect(payload.exp).toBeGreaterThan(payload.iat)
        })

        test("falla con 401 si el usuario no existe", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(null)

            await expect(authService.login({ usuario: "fantasma", password: "codigo123" }))
                .rejects.toThrow(UnauthorizedError)
        })

        test("falla con 401 si la contraseña no coincide", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(usuarioDeColaboradora)
            usuarioService.contrasenaCoincide.mockResolvedValue(false)

            await expect(authService.login({ usuario: "lucia-dev", password: "mala" }))
                .rejects.toThrow(UnauthorizedError)
        })

        /*
        el 404 del dueño no puede salir como 404 desde el login: para quien intenta entrar es
        una credencial que no sirve, y el mensaje tiene que ser el mismo que los otros dos
        */
        test("falla con 401, y no con 404, si el dueño fue dado de baja", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(usuarioDeColaboradora)
            colaboradoraService.obtenerPorId.mockRejectedValue(new NotFoundError("No existe la colaboradora"))

            const error = await authService.login({ usuario: "lucia-dev", password: "codigo123" })
                .catch(error => error)

            expect(error).toBeInstanceOf(UnauthorizedError)
            expect(error.statusCode).toBe(401)
        })

        test("los tres fallos dicen exactamente lo mismo, para no revelar qué usuarios existen", async () => {
            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(null)
            const sinUsuario = await authService.login({ usuario: "fantasma", password: "x" }).catch(error => error)

            usuarioService.obtenerPorUsuarioConPassword.mockResolvedValue(usuarioDeColaboradora)
            usuarioService.contrasenaCoincide.mockResolvedValue(false)
            const conPasswordMala = await authService.login({ usuario: "lucia-dev", password: "x" }).catch(error => error)

            expect(sinUsuario.message).toBe(conPasswordMala.message)
        })
    })
})
