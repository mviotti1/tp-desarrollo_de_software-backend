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
    const idColaboradora = nuevoId()

    const crearColaboradora = (aceptaNotificaciones = true) =>
        ({ _id: idColaboradora, cuentaGit: "lucia-dev", aceptaNotificaciones })

    //el emisor ya no viaja en el body: entra como parametro, desde el token
    const datosMensaje = {
        id_colaboradora: idColaboradora,
        contenido: "¿Te sumás?",
    }

    const prepararBusquedas = colaboradora => {
        colectivoService.buscarPorId.mockResolvedValue(colectivo)
        colaboradoraService.buscarPorId.mockResolvedValue(colaboradora)
    }

    beforeEach(() => {
        mensajeRepository = {
            guardar: jest.fn(),
            obtenerPorColectivoPaginado: jest.fn(),
            obtenerPorColaboradoraPaginado: jest.fn(),
        }
        colectivoService = { buscarPorId: jest.fn(), idsPorNombre: jest.fn().mockResolvedValue([]) }
        colaboradoraService = { buscarPorId: jest.fn(), obtenerPorCuentaGit: jest.fn(), idsPorNombre: jest.fn().mockResolvedValue([]) }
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

            const resultado = await mensajeService.crear(colectivo._id, datosMensaje)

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

            await expect(mensajeService.crear(colectivo._id, datosMensaje)).rejects.toThrow(UnprocessableEntityError)
            expect(mensajeRepository.guardar).not.toHaveBeenCalled()
            expect(notificacionService.crearParaColaboradora).not.toHaveBeenCalled()
        })

        test("no guarda nada si la colaboradora no existe", async () => {
            colectivoService.buscarPorId.mockResolvedValue(colectivo)
            colaboradoraService.buscarPorId.mockRejectedValue(new NotFoundError("No existe la colaboradora"))

            await expect(mensajeService.crear(colectivo._id, datosMensaje)).rejects.toThrow(NotFoundError)
            expect(mensajeRepository.guardar).not.toHaveBeenCalled()
        })

        test("no guarda nada si el colectivo no existe", async () => {
            colectivoService.buscarPorId.mockRejectedValue(new NotFoundError("No existe el colectivo"))
            colaboradoraService.buscarPorId.mockResolvedValue(crearColaboradora())

            await expect(mensajeService.crear(colectivo._id, datosMensaje)).rejects.toThrow(NotFoundError)
            expect(mensajeRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorColectivo", () => {
        test("devuelve los que mandó ese colectivo, como DTO y con los datos de la página", async () => {
            const mensaje = { _id: nuevoId(), id_colectivo: colectivo._id, id_colaboradora: idColaboradora, contenido: "¿Te sumás?" }
            mensajeRepository.obtenerPorColectivoPaginado.mockResolvedValue({
                documentos: [mensaje], page: 1, limit: 5, total: 1, totalPages: 1,
            })

            const resultado = await mensajeService.obtenerPorColectivo(colectivo._id, 1, 5)

            expect(mensajeRepository.obtenerPorColectivoPaginado).toHaveBeenCalledWith(colectivo._id, 1, 5, undefined)
            expect(resultado.page).toBe(1)
            expect(resultado.total).toBe(1)
            expect(resultado.data).toEqual([mensaje])
        })
    })

    describe("obtenerPorColaboradora", () => {
        //el token trae la cuentaGit y el mensaje guarda el _id: hay que traducir
        test("traduce la cuenta git a id y devuelve los que recibió", async () => {
            const mensaje = { _id: nuevoId(), id_colectivo: colectivo._id, id_colaboradora: idColaboradora, contenido: "¿Te sumás?" }
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(crearColaboradora())
            mensajeRepository.obtenerPorColaboradoraPaginado.mockResolvedValue({
                documentos: [mensaje], page: 1, limit: 5, total: 1, totalPages: 1,
            })

            const resultado = await mensajeService.obtenerPorColaboradora("lucia-dev", 1, 5)

            expect(colaboradoraService.obtenerPorCuentaGit).toHaveBeenCalledWith("lucia-dev")
            expect(mensajeRepository.obtenerPorColaboradoraPaginado).toHaveBeenCalledWith(idColaboradora, 1, 5, undefined)
            expect(resultado.data).toEqual([mensaje])
        })

        test("propaga el error si la colaboradora no existe", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockRejectedValue(new NotFoundError("No existe la colaboradora"))

            await expect(mensajeService.obtenerPorColaboradora("fantasma", 1, 5)).rejects.toThrow(NotFoundError)
            expect(mensajeRepository.obtenerPorColaboradoraPaginado).not.toHaveBeenCalled()
        })
    })

    //?q= busca en el contenido y en el nombre de la otra parte, sin distinguir tildes
    describe("busqueda por texto", () => {
        const paginaVacia = { documentos: [], page: 1, limit: 5, total: 0, totalPages: 0 }

        test("el colectivo busca en el contenido y en el nombre de la colaboradora", async () => {
            const idColaboradora = nuevoId()
            colaboradoraService.idsPorNombre.mockResolvedValue([idColaboradora])
            mensajeRepository.obtenerPorColectivoPaginado.mockResolvedValue(paginaVacia)

            await mensajeService.obtenerPorColectivo(nuevoId(), 1, 5, "Lucía")

            const [[, , , { $or: alternativas }]] = mensajeRepository.obtenerPorColectivoPaginado.mock.calls
            expect(alternativas[0].contenido.test("hola LUCIA")).toBe(true)
            expect(alternativas[1]).toEqual({ id_colaboradora: { $in: [idColaboradora] } })
        })

        test("la colaboradora busca en el contenido y en el nombre del colectivo", async () => {
            const idColectivo = nuevoId()
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: nuevoId() })
            colectivoService.idsPorNombre.mockResolvedValue([idColectivo])
            mensajeRepository.obtenerPorColaboradoraPaginado.mockResolvedValue(paginaVacia)

            await mensajeService.obtenerPorColaboradora("lucia-dev", 1, 5, "fundacion")

            const [[, , , { $or: alternativas }]] = mensajeRepository.obtenerPorColaboradoraPaginado.mock.calls
            expect(alternativas[1]).toEqual({ id_colectivo: { $in: [idColectivo] } })
        })

        test("el DTO trae los nombres cuando el listado viene poblado", () => {
            const dto = mensajeService.toDTO({
                _id: "m1", contenido: "Hola",
                id_colectivo: { _id: "o1", nombre: "Fundación" },
                id_colaboradora: { _id: "c1", nombreFantasia: "Lu Codea" },
            })

            expect(dto).toEqual({
                _id: "m1", contenido: "Hola", id_colectivo: "o1", id_colaboradora: "c1",
                colectivo: { _id: "o1", nombre: "Fundación" },
                colaboradora: { _id: "c1", nombreFantasia: "Lu Codea" },
            })
        })
    })
})
