import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { MensajeService } from "../../src/services/mensajeService.js"
import { NotFoundError, UnprocessableEntityError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("MensajeService", () => {
    let mensajeRepository
    let colectivoService
    let colaboradoraService
    let notificacionService
    let mensajeService

    const colectivo = { _id: nuevoId(), nombre: "Fundación Manos Abiertas" }

    const crearColaboradora = (aceptaNotificaciones = true) =>
        ({ _id: nuevoId(), cuentaGit: "lucia-dev", aceptaNotificaciones })

    const datosMensaje = {
        colectivoId: colectivo._id,
        cuentaGit: "lucia-dev",
        contenido: "¿Te sumás?",
    }

    const prepararBusquedas = colaboradora => {
        colectivoService.obtenerPorId.mockResolvedValue(colectivo)
        colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
    }

    beforeEach(() => {
        mensajeRepository = { guardar: jest.fn(), obtenerTodosPaginado: jest.fn() }
        colectivoService = { obtenerPorId: jest.fn() }
        colaboradoraService = { obtenerPorCuentaGit: jest.fn() }
        notificacionService = { crearParaColaboradora: jest.fn().mockResolvedValue({ _id: nuevoId() }) }
        mensajeService = new MensajeService({
            mensajeRepository, colectivoService, colaboradoraService, notificacionService,
        })
    })

    describe("crear", () => {
        test("guarda el mensaje y le genera la notificación con el nombre del colectivo", async () => {
            const colaboradora = crearColaboradora()
            prepararBusquedas(colaboradora)
            const guardado = { _id: nuevoId(), id_colectivo: colectivo._id, id_colaboradora: colaboradora._id, contenido: "¿Te sumás?" }
            mensajeRepository.guardar.mockResolvedValue(guardado)

            const resultado = await mensajeService.crear(datosMensaje)

            expect(mensajeRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id_colectivo: colectivo._id,
                    id_colaboradora: colaboradora._id,
                    contenido: "¿Te sumás?",
                })
            )
            expect(notificacionService.crearParaColaboradora).toHaveBeenCalledWith(
                colaboradora._id,
                expect.objectContaining({ contenido: "Nuevo mensaje de Fundación Manos Abiertas", leido: false })
            )
            expect(resultado).toEqual(guardado)
        })

        test("no guarda nada si la colaboradora no acepta ser contactada", async () => {
            prepararBusquedas(crearColaboradora(false))

            await expect(mensajeService.crear(datosMensaje)).rejects.toThrow(UnprocessableEntityError)
            expect(mensajeRepository.guardar).not.toHaveBeenCalled()
            expect(notificacionService.crearParaColaboradora).not.toHaveBeenCalled()
        })

        test("no guarda nada si la colaboradora no existe", async () => {
            colectivoService.obtenerPorId.mockResolvedValue(colectivo)
            colaboradoraService.obtenerPorCuentaGit.mockRejectedValue(new NotFoundError("No existe la colaboradora"))

            await expect(mensajeService.crear(datosMensaje)).rejects.toThrow(NotFoundError)
            expect(mensajeRepository.guardar).not.toHaveBeenCalled()
        })

        test("no guarda nada si el colectivo no existe", async () => {
            colectivoService.obtenerPorId.mockRejectedValue(new NotFoundError("No existe el colectivo"))
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(crearColaboradora())

            await expect(mensajeService.crear(datosMensaje)).rejects.toThrow(NotFoundError)
            expect(mensajeRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("obtenerTodos", () => {
        test("devuelve los mensajes como DTO con los datos de la página", async () => {
            const mensaje = { _id: nuevoId(), id_colectivo: colectivo._id, id_colaboradora: nuevoId(), contenido: "¿Te sumás?" }
            mensajeRepository.obtenerTodosPaginado.mockResolvedValue({
                documentos: [mensaje], page: 1, limit: 5, total: 1, totalPages: 1,
            })

            const resultado = await mensajeService.obtenerTodos(1, 5)

            expect(mensajeRepository.obtenerTodosPaginado).toHaveBeenCalledWith(1, 5)
            expect(resultado.page).toBe(1)
            expect(resultado.total).toBe(1)
            expect(resultado.data).toEqual([mensaje])
        })
    })
})
