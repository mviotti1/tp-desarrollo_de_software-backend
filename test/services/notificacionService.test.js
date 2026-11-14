import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { NotificacionService } from "../../src/services/notificacionService.js"
import { Notificacion } from "../../src/domain/notificacion.js"
import { ConflictError, NotFoundError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("NotificacionService", () => {
    const idNotificacion = nuevoId()
    const ajena = nuevoId()

    let notificacionRepository
    let colaboradoraService
    let colectivoService
    let notificacionService

    const colaboradora = { _id: nuevoId(), cuentaGit: "lucia-dev", notificaciones: [idNotificacion] }
    const colectivo = { _id: nuevoId(), nombre: "Fundación Manos Abiertas", eliminado: false, notificaciones: [idNotificacion] }

    beforeEach(() => {
        notificacionRepository = {
            guardar: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerPorIdsPaginado: jest.fn(),
            marcarLeida: jest.fn(),
        }
        colaboradoraService = { obtenerPorCuentaGit: jest.fn(), agregarNotificacion: jest.fn() }
        colectivoService = { obtenerPorId: jest.fn(), agregarNotificacion: jest.fn() }
        notificacionService = new NotificacionService({ notificacionRepository, colaboradoraService, colectivoService })
    })

    describe("crearParaColaboradora", () => {
        test("guarda el aviso y después lo referencia en la colaboradora", async () => {
            const guardada = { _id: idNotificacion, contenido: "Nuevo mensaje de Fundación Manos Abiertas", leido: false }
            notificacionRepository.guardar.mockResolvedValue(guardada)
            colaboradoraService.agregarNotificacion.mockResolvedValue(colaboradora)

            const resultado = await notificacionService.crearParaColaboradora(
                colaboradora._id, Notificacion.deMensaje("Fundación Manos Abiertas")
            )

            expect(notificacionRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ contenido: "Nuevo mensaje de Fundación Manos Abiertas", leido: false })
            )
            expect(colaboradoraService.agregarNotificacion).toHaveBeenCalledWith(colaboradora._id, idNotificacion)
            expect(resultado).toEqual(guardada)
        })

        test("no referencia nada si falla el guardado", async () => {
            notificacionRepository.guardar.mockRejectedValue(new Error("la base no responde"))

            await expect(notificacionService.crearParaColaboradora(colaboradora._id, Notificacion.deMensaje("X")))
                .rejects.toThrow()
            expect(colaboradoraService.agregarNotificacion).not.toHaveBeenCalled()
        })
    })

    describe("crearParaColectivo", () => {
        test("referencia el aviso en el colectivo", async () => {
            notificacionRepository.guardar.mockResolvedValue({ _id: idNotificacion, contenido: "Hola", leido: false })
            colectivoService.agregarNotificacion.mockResolvedValue(colectivo)

            await notificacionService.crearParaColectivo(
                colectivo._id, Notificacion.deColaboradoraCompatible("lucia-dev", "Frontend", "Portal de donaciones")
            )

            expect(colectivoService.agregarNotificacion).toHaveBeenCalledWith(colectivo._id, idNotificacion)
        })
    })

    describe("obtenerPorColaboradora", () => {
        test("pagina sobre los ids que tiene la colaboradora", async () => {
            const notificacion = { _id: idNotificacion, contenido: "Hola", leido: false }
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
            notificacionRepository.obtenerPorIdsPaginado.mockResolvedValue({
                documentos: [notificacion], page: 1, limit: 5, total: 1, totalPages: 1,
            })

            const resultado = await notificacionService.obtenerPorColaboradora("lucia-dev", 1, 5)

            expect(notificacionRepository.obtenerPorIdsPaginado).toHaveBeenCalledWith([idNotificacion], 1, 5)
            expect(resultado).toEqual({ data: [notificacion], page: 1, limit: 5, total: 1, totalPages: 1 })
        })

        test("rechaza con NotFoundError si la colaboradora no existe", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockRejectedValue(new NotFoundError("No existe la colaboradora"))

            await expect(notificacionService.obtenerPorColaboradora("nadie", 1, 5)).rejects.toThrow(NotFoundError)
        })
    })

    describe("obtenerPorColectivo", () => {
        test("pagina sobre los ids que tiene el colectivo", async () => {
            colectivoService.obtenerPorId.mockResolvedValue(colectivo)
            notificacionRepository.obtenerPorIdsPaginado.mockResolvedValue({
                documentos: [], page: 2, limit: 3, total: 1, totalPages: 1,
            })

            await notificacionService.obtenerPorColectivo(colectivo._id, 2, 3)

            expect(notificacionRepository.obtenerPorIdsPaginado).toHaveBeenCalledWith([idNotificacion], 2, 3)
        })

        test("rechaza con NotFoundError si el colectivo no existe", async () => {
            colectivoService.obtenerPorId.mockRejectedValue(new NotFoundError("No existe el colectivo"))

            await expect(notificacionService.obtenerPorColectivo(colectivo._id, 1, 5)).rejects.toThrow(NotFoundError)
        })
    })

    describe("marcarLeida", () => {
        test("marca como leída una notificación de la colaboradora", async () => {
            const actualizada = { _id: idNotificacion, contenido: "Hola", leido: true }
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
            notificacionRepository.obtenerPorId.mockResolvedValue({ _id: idNotificacion, contenido: "Hola", leido: false })
            notificacionRepository.marcarLeida.mockResolvedValue(actualizada)

            const resultado = await notificacionService.marcarLeidaDeColaboradora("lucia-dev", idNotificacion)

            expect(notificacionRepository.marcarLeida).toHaveBeenCalledWith(idNotificacion)
            expect(resultado).toEqual(actualizada)
        })

        test("rechaza con NotFoundError si la notificación no es de ese destinatario", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)

            await expect(notificacionService.marcarLeidaDeColaboradora("lucia-dev", ajena))
                .rejects.toThrow(NotFoundError)
            expect(notificacionRepository.marcarLeida).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si la notificación no es de ese colectivo", async () => {
            colectivoService.obtenerPorId.mockResolvedValue(colectivo)

            await expect(notificacionService.marcarLeidaDeColectivo(colectivo._id, ajena))
                .rejects.toThrow(NotFoundError)
            expect(notificacionRepository.marcarLeida).not.toHaveBeenCalled()
        })

        test("rechaza con ConflictError si ya estaba leída", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
            notificacionRepository.obtenerPorId.mockResolvedValue({ _id: idNotificacion, leido: true })

            await expect(notificacionService.marcarLeidaDeColaboradora("lucia-dev", idNotificacion))
                .rejects.toThrow(ConflictError)
            expect(notificacionRepository.marcarLeida).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorId", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            notificacionRepository.obtenerPorId.mockResolvedValue(null)

            await expect(notificacionService.obtenerPorId(nuevoId())).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminada", async () => {
            notificacionRepository.obtenerPorId.mockResolvedValue({ _id: nuevoId(), eliminado: true })

            await expect(notificacionService.obtenerPorId(nuevoId())).rejects.toThrow(NotFoundError)
        })
    })
})
