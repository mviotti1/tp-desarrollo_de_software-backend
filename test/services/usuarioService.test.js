import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { compare } from "bcryptjs"
import { UsuarioService } from "../../src/services/usuarioService.js"
import { ConflictError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("UsuarioService", () => {
    let usuarioRepository
    let usuarioService

    const datosUsuario = {
        usuario: "lucia-dev",
        password: "codigo123",
        rol: "colaboradora",
        id_duenio: nuevoId(),
    }

    beforeEach(() => {
        usuarioRepository = {
            guardar: jest.fn(),
            obtenerPorUsuario: jest.fn(),
            obtenerPorUsuarioConPassword: jest.fn(),
            eliminar: jest.fn(),
        }
        usuarioService = new UsuarioService({ usuarioRepository })
    })

    describe("crear", () => {
        test("guarda el hash y no la contraseña en claro", async () => {
            usuarioRepository.guardar.mockImplementation(usuario => Promise.resolve({ _id: nuevoId(), ...usuario }))

            await usuarioService.crear(datosUsuario)

            const guardado = usuarioRepository.guardar.mock.calls[0][0]
            expect(guardado.password).not.toBe("codigo123")
            //el hash no se puede comparar por igualdad: bcrypt rehashea lo que llega
            expect(await compare("codigo123", guardado.password)).toBe(true)
        })

        test("el DTO no devuelve la contraseña", async () => {
            usuarioRepository.guardar.mockImplementation(usuario => Promise.resolve({ _id: nuevoId(), ...usuario }))

            const dto = await usuarioService.crear(datosUsuario)

            expect(dto).not.toHaveProperty("password")
            expect(dto).toMatchObject({ usuario: "lucia-dev", rol: "colaboradora" })
        })

        test("traduce el duplicate key de Mongo a 409", async () => {
            //11000 es lo que tira el indice unico cuando dos registros van a la vez
            usuarioRepository.guardar.mockRejectedValue(Object.assign(new Error("E11000"), { code: 11000 }))

            await expect(usuarioService.crear(datosUsuario)).rejects.toThrow(ConflictError)
        })
    })

    describe("validarDisponible", () => {
        test("falla con 409 si el nombre está tomado", async () => {
            usuarioRepository.obtenerPorUsuario.mockResolvedValue({ _id: nuevoId(), usuario: "lucia-dev" })

            await expect(usuarioService.validarDisponible("lucia-dev")).rejects.toThrow(ConflictError)
        })

        test("no falla si el nombre está libre", async () => {
            usuarioRepository.obtenerPorUsuario.mockResolvedValue(null)

            await expect(usuarioService.validarDisponible("lucia-dev")).resolves.toBeUndefined()
        })
    })

    describe("contrasenaCoincide", () => {
        test("acepta la contraseña correcta y rechaza cualquier otra", async () => {
            usuarioRepository.guardar.mockImplementation(usuario => Promise.resolve({ _id: nuevoId(), ...usuario }))
            await usuarioService.crear(datosUsuario)
            const hashGuardado = usuarioRepository.guardar.mock.calls[0][0].password

            expect(await usuarioService.contrasenaCoincide("codigo123", hashGuardado)).toBe(true)
            expect(await usuarioService.contrasenaCoincide("otra", hashGuardado)).toBe(false)
        })
    })
})
