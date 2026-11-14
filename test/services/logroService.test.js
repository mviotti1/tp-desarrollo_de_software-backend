import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { LogroService } from "../../src/services/logroService.js"
import { Logro } from "../../src/domain/logro.js"
import { NotFoundError, ForbiddenError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("LogroService", () => {
    let logroRepository
    let proyectoService
    let logroService

    beforeEach(() => {
        logroRepository = {
            guardar: jest.fn(),
            obtenerPorProyecto: jest.fn(),
            obtenerPorId: jest.fn(),
            actualizar: jest.fn(),
            eliminar: jest.fn(),
        }
        proyectoService = {
            obtenerPorId: jest.fn(),
            validarDuenio: jest.fn(),
        }
        logroService = new LogroService({ logroRepository, proyectoService })
    })

    describe("crear", () => {
        test("guarda el logro si el proyecto existe", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const datosLogro = {
                porcentajeConcrecion: 80,
                hitos: ["hito1", "hito2"],
                enlaceSistema: "http://sistema.com",
                enlaceCodigoFuente: "http://github.com/repo",
                fecha: new Date(),
            }
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            const guardado = {
                _id: nuevoId(),
                id_proyecto: idProyecto,
                porcentajeConcrecion: 80,
                hitos: ["hito1", "hito2"],
                enlaceSistema: "http://sistema.com",
                enlaceCodigoFuente: "http://github.com/repo",
                fecha: datosLogro.fecha,
            }
            logroRepository.guardar.mockResolvedValue(guardado)

            const resultado = await logroService.crear(idColectivo, idProyecto, datosLogro)

            expect(proyectoService.validarDuenio).toHaveBeenCalledWith(idProyecto, idColectivo)
            expect(logroRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id_proyecto: idProyecto,
                    porcentajeConcrecion: 80,
                    hitos: ["hito1", "hito2"],
                    enlaceSistema: "http://sistema.com",
                    enlaceCodigoFuente: "http://github.com/repo",
                })
            )
            expect(resultado).toEqual(guardado)
        })

        test("propaga el error si el proyecto no existe", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const datosLogro = {
                porcentajeConcrecion: 80,
                hitos: [],
                enlaceSistema: "http://sistema.com",
                enlaceCodigoFuente: "http://github.com/repo",
            }
            proyectoService.validarDuenio.mockRejectedValue(new NotFoundError("No existe el proyecto"))

            await expect(logroService.crear(idColectivo, idProyecto, datosLogro)).rejects.toThrow(NotFoundError)
            expect(logroRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("crear: solo el colectivo dueño", () => {
        //el 403 lo decide proyectoService; logroService solo lo deja pasar y no escribe nada
        test("propaga el ForbiddenError si el proyecto es de otro colectivo", async () => {
            proyectoService.validarDuenio.mockRejectedValue(new ForbiddenError("No es del colectivo"))

            await expect(logroService.crear(nuevoId(), nuevoId(), { porcentajeConcrecion: 10, hitos: [] }))
                .rejects.toThrow(ForbiddenError)
            expect(logroRepository.guardar).not.toHaveBeenCalled()
        })

        test("propaga el ForbiddenError al actualizar y al eliminar", async () => {
            proyectoService.validarDuenio.mockRejectedValue(new ForbiddenError("No es del colectivo"))

            await expect(logroService.actualizar(nuevoId(), nuevoId(), nuevoId(), {})).rejects.toThrow(ForbiddenError)
            await expect(logroService.eliminar(nuevoId(), nuevoId(), nuevoId())).rejects.toThrow(ForbiddenError)
            expect(logroRepository.actualizar).not.toHaveBeenCalled()
            expect(logroRepository.eliminar).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorProyecto", () => {
        test("valida el proyecto y retorna los logros", async () => {
            const idProyecto = nuevoId()
            const logros = [{
                _id: nuevoId(),
                id_proyecto: idProyecto,
                porcentajeConcrecion: 80,
                hitos: ["hito1"],
                enlaceSistema: "http://sistema.com",
                enlaceCodigoFuente: "http://github.com/repo",
                fecha: new Date(),
            }]
            proyectoService.obtenerPorId.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorProyecto.mockResolvedValue(logros)

            const resultado = await logroService.obtenerPorProyecto(idProyecto)

            expect(proyectoService.obtenerPorId).toHaveBeenCalledWith(idProyecto)
            expect(logroRepository.obtenerPorProyecto).toHaveBeenCalledWith(idProyecto)
            expect(resultado).toEqual(logros)
        })

        test("propaga el error si el proyecto no existe", async () => {
            const idProyecto = nuevoId()
            proyectoService.obtenerPorId.mockRejectedValue(new NotFoundError("No existe el proyecto"))

            await expect(logroService.obtenerPorProyecto(idProyecto)).rejects.toThrow(NotFoundError)
            expect(logroRepository.obtenerPorProyecto).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorId", () => {
        test("retorna el logro si existe y no está eliminado", async () => {
            const idLogro = nuevoId()
            const logro = { _id: idLogro, id_proyecto: nuevoId(), eliminado: false }
            logroRepository.obtenerPorId.mockResolvedValue(logro)

            const resultado = await logroService.obtenerPorId(idLogro)

            expect(logroRepository.obtenerPorId).toHaveBeenCalledWith(idLogro)
            expect(resultado).toEqual(logro)
        })

        test("lanza NotFoundError si el logro no existe", async () => {
            const idLogro = nuevoId()
            logroRepository.obtenerPorId.mockResolvedValue(null)

            await expect(logroService.obtenerPorId(idLogro)).rejects.toThrow(NotFoundError)
        })

        test("lanza NotFoundError si el logro está eliminado", async () => {
            const idLogro = nuevoId()
            logroRepository.obtenerPorId.mockResolvedValue({ _id: idLogro, eliminado: true })

            await expect(logroService.obtenerPorId(idLogro)).rejects.toThrow(NotFoundError)
        })
    })

    describe("actualizar", () => {
        test("actualiza el logro si pertenece al proyecto", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const idLogro = nuevoId()
            const datosLogro = { porcentajeConcrecion: 100 }
            const logro = { _id: idLogro, id_proyecto: idProyecto, eliminado: false }
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorId.mockResolvedValue(logro)
            logroRepository.actualizar.mockResolvedValue({ ...logro, ...datosLogro })

            await logroService.actualizar(idColectivo, idProyecto, idLogro, datosLogro)

            expect(proyectoService.validarDuenio).toHaveBeenCalledWith(idProyecto, idColectivo)
            expect(logroRepository.obtenerPorId).toHaveBeenCalledWith(idLogro)
            expect(logroRepository.actualizar).toHaveBeenCalledWith(idLogro, datosLogro)
        })

        test("lanza NotFoundError si el logro no pertenece al proyecto", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const idLogro = nuevoId()
            const otroProyecto = nuevoId()
            const logro = { _id: idLogro, id_proyecto: otroProyecto, eliminado: false }
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorId.mockResolvedValue(logro)

            await expect(logroService.actualizar(idColectivo, idProyecto, idLogro, { porcentajeConcrecion: 100 }))
                .rejects.toThrow(NotFoundError)
            expect(logroRepository.actualizar).not.toHaveBeenCalled()
        })

        test("propaga NotFoundError si el logro no existe", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const idLogro = nuevoId()
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorId.mockResolvedValue(null)

            await expect(logroService.actualizar(idColectivo, idProyecto, idLogro, {})).rejects.toThrow(NotFoundError)
            expect(logroRepository.actualizar).not.toHaveBeenCalled()
        })
    })

    describe("eliminar", () => {
        test("elimina el logro si pertenece al proyecto", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const idLogro = nuevoId()
            const logro = { _id: idLogro, id_proyecto: idProyecto, eliminado: false }
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorId.mockResolvedValue(logro)
            logroRepository.eliminar.mockResolvedValue({ ...logro, eliminado: true })

            await logroService.eliminar(idColectivo, idProyecto, idLogro)

            expect(proyectoService.validarDuenio).toHaveBeenCalledWith(idProyecto, idColectivo)
            expect(logroRepository.obtenerPorId).toHaveBeenCalledWith(idLogro)
            expect(logroRepository.eliminar).toHaveBeenCalledWith(idLogro)
        })

        test("lanza NotFoundError si el logro no pertenece al proyecto", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const idLogro = nuevoId()
            const otroProyecto = nuevoId()
            const logro = { _id: idLogro, id_proyecto: otroProyecto, eliminado: false }
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorId.mockResolvedValue(logro)

            await expect(logroService.eliminar(idColectivo, idProyecto, idLogro)).rejects.toThrow(NotFoundError)
            expect(logroRepository.eliminar).not.toHaveBeenCalled()
        })

        test("propaga NotFoundError si el logro no existe", async () => {
            const idProyecto = nuevoId()
            const idColectivo = nuevoId()
            const idLogro = nuevoId()
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            logroRepository.obtenerPorId.mockResolvedValue(null)

            await expect(logroService.eliminar(idColectivo, idProyecto, idLogro)).rejects.toThrow(NotFoundError)
            expect(logroRepository.eliminar).not.toHaveBeenCalled()
        })
    })
})
