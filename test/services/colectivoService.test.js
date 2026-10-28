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
        colectivoRepository = { guardar: jest.fn(), obtenerPorId: jest.fn() }
        proyectoService = { crear: jest.fn() }
        ubicacionService = { obtenerTodasLocalidades: jest.fn() }
        colectivoService = new ColectivoService({ colectivoRepository, proyectoService, ubicacionService })
    })

    describe("crear", () => {
        test("guarda el colectivo si la localidad existe", async () => {
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "1401401002" }])
            const guardado = { _id: "c1", nombre: "Mujeres Tech" }
            colectivoRepository.guardar.mockResolvedValue(guardado)

            const resultado = await colectivoService.crear(datosColectivo)

            expect(colectivoRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ nombre: "Mujeres Tech", ubicacion: datosColectivo.ubicacion })
            )
            expect(resultado).toBe(guardado)
        })

        test("rechaza con NotFoundError si la localidad no existe", async () => {
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "9999999999" }])

            await expect(colectivoService.crear(datosColectivo)).rejects.toThrow(NotFoundError)
            expect(colectivoRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorId", () => {
        test("rechaza con NotFoundError si el colectivo está eliminado", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: "c1", eliminado: true })

            await expect(colectivoService.obtenerPorId("c1")).rejects.toThrow(NotFoundError)
        })
    })

    describe("crearProyecto", () => {
        test("crea el proyecto asociado al _id del colectivo", async () => {
            const colectivo = { _id: "c1", eliminado: false }
            const datosProyecto = { titulo: "Portal", descripcion: "Sitio", perfilesRequeridos: [] }
            colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)
            proyectoService.crear.mockResolvedValue({ _id: "p1" })

            await colectivoService.crearProyecto("c1", datosProyecto)

            expect(proyectoService.crear).toHaveBeenCalledWith(datosProyecto, "c1")
        })
    })
})
