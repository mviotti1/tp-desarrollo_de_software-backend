import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { NotificacionService } from "../../src/services/notificacionService.js"
import { Colaboradora } from "../../src/domain/colaboradora.js"
import { ConflictError, NotFoundError, UnprocessableEntityError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("NotificacionService", () => {
    const react = nuevoId()
    const node = nuevoId()
    const docker = nuevoId()

    let notificacionRepository
    let colectivoService
    let colaboradoraService
    let proyectoService
    let notificacionService

    const crearColaboradora = (habilidades, aceptaNotificaciones = true) =>
        Object.assign(new Colaboradora("Lu Codea", "lucia-dev", "Lucía", "Fernández", habilidades, ["ella"], "Dev", aceptaNotificaciones), { _id: nuevoId() })

    const colectivo = { _id: nuevoId(), nombre: "Fundación Manos Abiertas" }

    beforeEach(() => {
        notificacionRepository = {
            guardar: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerPorReceptor: jest.fn(),
            actualizarEstado: jest.fn(),
        }
        colectivoService = { obtenerPorId: jest.fn() }
        colaboradoraService = { obtenerPorId: jest.fn(), obtenerPorCuentaGit: jest.fn() }
        proyectoService = { obtenerPorColectivo: jest.fn() }
        notificacionService = new NotificacionService({ notificacionRepository, colectivoService, colaboradoraService, proyectoService })
    })

    describe("validarNotificacion", () => {
        test("alcanza con cumplir un perfil de cualquiera de los proyectos del colectivo", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([
                { perfilesRequeridos: [{ habilidadesRequeridas: [docker] }] },
                { perfilesRequeridos: [{ habilidadesRequeridas: [react, node] }] },
            ])
            const colaboradora = crearColaboradora([react, node])

            await expect(notificacionService.validarNotificacion(colectivo, colaboradora)).resolves.toBeUndefined()
        })

        test("rechaza con UnprocessableEntityError si cumple solo una parte de las habilidades de un perfil", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([
                { perfilesRequeridos: [{ habilidadesRequeridas: [react, node] }] },
            ])
            const colaboradora = crearColaboradora([node])

            await expect(notificacionService.validarNotificacion(colectivo, colaboradora))
                .rejects.toThrow(UnprocessableEntityError)
        })

        test("rechaza con UnprocessableEntityError si el colectivo no tiene proyectos", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([])
            const colaboradora = crearColaboradora([react])

            await expect(notificacionService.validarNotificacion(colectivo, colaboradora))
                .rejects.toThrow(UnprocessableEntityError)
        })
    })

    describe("crear", () => {
        const datosNotificacion = colaboradora => ({
            emisor: { id: colectivo._id, tipo: "Colectivo" },
            receptor: { id: colaboradora._id, tipo: "Colaboradora" },
            mensaje: "Hola, nos interesa que te sumes",
        })

        test("guarda la notificación con el emisor, el receptor y el mensaje", async () => {
            const colaboradora = crearColaboradora([react])
            colectivoService.obtenerPorId.mockResolvedValue(colectivo)
            colaboradoraService.obtenerPorId.mockResolvedValue(colaboradora)
            proyectoService.obtenerPorColectivo.mockResolvedValue([{ perfilesRequeridos: [{ habilidadesRequeridas: [react] }] }])
            const datos = datosNotificacion(colaboradora)
            const guardada = {
                _id: "n1",
                emisor: datos.emisor,
                receptor: datos.receptor,
                mensaje: datos.mensaje,
                estado: "pendiente",
            }
            notificacionRepository.guardar.mockResolvedValue(guardada)

            const resultado = await notificacionService.crear(datos)

            expect(notificacionRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({
                    emisor: { id: colectivo._id, tipo: "Colectivo" },
                    receptor: { id: colaboradora._id, tipo: "Colaboradora" },
                    mensaje: "Hola, nos interesa que te sumes",
                })
            )
            expect(resultado).toEqual(guardada)
        })

        test("no guarda nada si la colaboradora no acepta notificaciones", async () => {
            const colaboradora = crearColaboradora([react], false)
            colectivoService.obtenerPorId.mockResolvedValue(colectivo)
            colaboradoraService.obtenerPorId.mockResolvedValue(colaboradora)

            await expect(notificacionService.crear(datosNotificacion(colaboradora))).rejects.toThrow(UnprocessableEntityError)
            expect(notificacionRepository.guardar).not.toHaveBeenCalled()
        })

        test("no guarda nada si el colectivo no existe", async () => {
            const colaboradora = crearColaboradora([react])
            colectivoService.obtenerPorId.mockRejectedValue(new NotFoundError("No existe el colectivo"))
            colaboradoraService.obtenerPorId.mockResolvedValue(colaboradora)

            await expect(notificacionService.crear(datosNotificacion(colaboradora))).rejects.toThrow(NotFoundError)
            expect(notificacionRepository.guardar).not.toHaveBeenCalled()
        })

        test("no guarda nada si la colaboradora no cumple ningún perfil", async () => {
            const colaboradora = crearColaboradora([docker])
            colectivoService.obtenerPorId.mockResolvedValue(colectivo)
            colaboradoraService.obtenerPorId.mockResolvedValue(colaboradora)
            proyectoService.obtenerPorColectivo.mockResolvedValue([{ perfilesRequeridos: [{ habilidadesRequeridas: [react] }] }])

            await expect(notificacionService.crear(datosNotificacion(colaboradora))).rejects.toThrow(UnprocessableEntityError)
            expect(notificacionRepository.guardar).not.toHaveBeenCalled()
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

    describe("cambiarEstado", () => {
        const idNotificacion = nuevoId()

        test("marca como leída una notificación pendiente", async () => {
            const actualizada = {
                _id: idNotificacion,
                emisor: { id: colectivo._id, tipo: "Colectivo" },
                receptor: { id: nuevoId(), tipo: "Colaboradora" },
                mensaje: "Hola",
                estado: "leida",
            }
            notificacionRepository.obtenerPorId.mockResolvedValue({ _id: idNotificacion, estado: "pendiente" })
            notificacionRepository.actualizarEstado.mockResolvedValue(actualizada)

            const resultado = await notificacionService.cambiarEstado(idNotificacion, { estado: "leida" })

            expect(notificacionRepository.actualizarEstado).toHaveBeenCalledWith(idNotificacion, "leida")
            expect(resultado).toEqual(actualizada)
        })

        test("rechaza con ConflictError si ya fue leída", async () => {
            notificacionRepository.obtenerPorId.mockResolvedValue({ _id: idNotificacion, estado: "leida" })

            await expect(notificacionService.cambiarEstado(idNotificacion, { estado: "leida" }))
                .rejects.toThrow(ConflictError)
            expect(notificacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorColaboradora", () => {
        test("busca las notificaciones por el _id de la colaboradora de esa cuenta git", async () => {
            const colaboradora = crearColaboradora([react])
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
            notificacionRepository.obtenerPorReceptor.mockResolvedValue([])

            await notificacionService.obtenerPorColaboradora("lucia-dev")

            expect(notificacionRepository.obtenerPorReceptor).toHaveBeenCalledWith(colaboradora._id)
        })
    })
})
