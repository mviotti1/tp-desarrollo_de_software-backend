import { jest } from "@jest/globals"
import { ColectivoService } from "../../src/services/colectivoService.js"
import { NotFoundError } from "../../src/errors/AppError.js"

describe("ColectivoService", () => {
    let colectivoRepository
    let proyectoService
    let ubicacionService
    let colectivoService

    const datosColectivo = {
        nombre: "Mujeres Tech",
        descripcion: "Comunidad",
        ubicacion: { idLocalidad: "1401401002", direccion: "Calle 123" },
        tipo: "ONG",
    }

    beforeEach(() => {
        colectivoRepository = { guardar: jest.fn(), obtenerTodosPaginado: jest.fn(), obtenerPorId: jest.fn() }
        proyectoService = { crear: jest.fn(), cambiarEstado: jest.fn(), toDTO: jest.fn(proyecto => proyecto) }
        ubicacionService = { obtenerTodasLocalidades: jest.fn() }
        colectivoService = new ColectivoService({ colectivoRepository, proyectoService, ubicacionService })
    })

    describe("crear", () => {
        test("guarda el colectivo si la localidad existe", async () => {
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "1401401002" }])
            const guardado = {
                _id: "c1",
                nombre: "Mujeres Tech",
                descripcion: "Comunidad",
                ubicacion: datosColectivo.ubicacion,
                tipo: "ONG",
            }
            colectivoRepository.guardar.mockResolvedValue(guardado)

            const resultado = await colectivoService.crear(datosColectivo)

            expect(colectivoRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ nombre: "Mujeres Tech", ubicacion: datosColectivo.ubicacion })
            )
            expect(resultado).toEqual(guardado)
        })

        test("rechaza con NotFoundError si la localidad no existe", async () => {
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "9999999999" }])

            await expect(colectivoService.crear(datosColectivo)).rejects.toThrow(NotFoundError)
            expect(colectivoRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("obtenerTodos", () => {
        const paginaVacia = { documentos: [], page: 1, limit: 5, total: 0, totalPages: 0 }

        test("devuelve los colectivos como DTO junto con los datos de la pagina", async () => {
            const colectivo = {
                _id: "c1",
                nombre: "Mujeres Tech",
                descripcion: "Comunidad",
                ubicacion: datosColectivo.ubicacion,
                tipo: "ONG",
            }
            colectivoRepository.obtenerTodosPaginado.mockResolvedValue({
                ...paginaVacia,
                documentos: [colectivo],
                total: 1,
                totalPages: 1,
            })

            const resultado = await colectivoService.obtenerTodos(1, 5)

            expect(resultado).toEqual({
                data: [colectivo],
                page: 1,
                limit: 5,
                total: 1,
                totalPages: 1,
            })
        })

        test("le pasa la pagina y el limite pedidos al repositorio", async () => {
            colectivoRepository.obtenerTodosPaginado.mockResolvedValue({ ...paginaVacia, page: 3, limit: 2 })

            await colectivoService.obtenerTodos(3, 2)

            expect(colectivoRepository.obtenerTodosPaginado).toHaveBeenCalledWith(3, 2)
        })
    })

    describe("obtenerPorId", () => {
        test("rechaza con NotFoundError si el colectivo está eliminado", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: "c1", eliminado: true })

            await expect(colectivoService.obtenerPorId("c1")).rejects.toThrow(NotFoundError)
        })

        test("devuelve la entidad del colectivo para uso interno", async () => {
            const colectivo = { _id: "c1", nombre: "Mujeres Tech", eliminado: false }
            colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)

            await expect(colectivoService.obtenerPorId("c1")).resolves.toBe(colectivo)
        })
    })

    describe("crearProyecto", () => {
        test("crea el proyecto asociado al _id del colectivo", async () => {
            const colectivo = { _id: "c1", eliminado: false }
            const datosProyecto = { titulo: "Portal", descripcion: "Sitio", perfilesRequeridos: [] }
            colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)
            proyectoService.crear.mockResolvedValue({ _id: "p1" })
            proyectoService.toDTO.mockReturnValue({ _id: "p1", titulo: "Portal" })

            const resultado = await colectivoService.crearProyecto("c1", datosProyecto)

            expect(proyectoService.crear).toHaveBeenCalledWith(datosProyecto, "c1")
            expect(proyectoService.toDTO).toHaveBeenCalledWith({ _id: "p1" })
            expect(resultado).toEqual({ _id: "p1", titulo: "Portal" })
        })
    })

    describe("cambiarEstadoProyecto", () => {
        test("cambia el estado y devuelve el proyecto como DTO", async () => {
            const colectivo = { _id: "c1", nombre: "Mujeres Tech", eliminado: false }
            colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)
            proyectoService.cambiarEstado.mockResolvedValue({ _id: "p1", finalizado: true })
            proyectoService.toDTO.mockReturnValue({ _id: "p1", finalizado: true })

            const resultado = await colectivoService.cambiarEstadoProyecto("c1", "p1", { finalizado: true })

            expect(proyectoService.cambiarEstado).toHaveBeenCalledWith(colectivo, "p1", true)
            expect(resultado).toEqual({ _id: "p1", finalizado: true })
        })
    })
})
