import { jest } from "@jest/globals"
import { HabilidadService } from "../../src/services/habilidadService.js"
import { ConflictError, NotFoundError } from "../../src/errors/AppError.js"

//el repositorio es falso: cada método es un jest.fn() al que le decimos qué devolver, sin tocar Mongo
const crearRepositorioFalso = () => ({
    guardar: jest.fn(),
    obtener: jest.fn(),
    obtenerPorCodigos: jest.fn(),
    obtenerTodos: jest.fn(),
})

describe("HabilidadService", () => {
    let habilidadRepository
    let habilidadService

    beforeEach(() => {
        habilidadRepository = crearRepositorioFalso()
        habilidadService = new HabilidadService({ habilidadRepository })
    })

    describe("crear", () => {
        test("genera el código a partir del título y guarda la habilidad", async () => {
            habilidadRepository.obtener.mockResolvedValue(null)
            const guardada = {
                _id: "h1",
                titulo: " Testing E2E ",
                codigo: "Testing_E2E",
                descripcion: "Pruebas",
            }
            habilidadRepository.guardar.mockResolvedValue(guardada)

            const resultado = await habilidadService.crear({ titulo: " Testing E2E ", descripcion: "Pruebas" })

            expect(habilidadRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ titulo: " Testing E2E ", codigo: "Testing_E2E", descripcion: "Pruebas" })
            )
            expect(resultado).toEqual(guardada)
        })

        test("rechaza con ConflictError si ya existe una habilidad con ese código", async () => {
            habilidadRepository.obtener.mockResolvedValue({ codigo: "Testing_E2E" })

            await expect(habilidadService.crear({ titulo: "Testing E2E", descripcion: "Pruebas" }))
                .rejects.toThrow(ConflictError)
            expect(habilidadRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("existeHabilidad", () => {
        test("es verdadero si el repositorio encuentra la habilidad", async () => {
            habilidadRepository.obtener.mockResolvedValue({ codigo: "React" })

            await expect(habilidadService.existeHabilidad("React")).resolves.toBe(true)
        })

        test("es falso si el repositorio no la encuentra", async () => {
            habilidadRepository.obtener.mockResolvedValue(null)

            await expect(habilidadService.existeHabilidad("React")).resolves.toBe(false)
        })
    })

    describe("resolverCodigos", () => {
        test("devuelve los ids de las habilidades pedidas", async () => {
            habilidadRepository.obtenerPorCodigos.mockResolvedValue([
                { _id: "h1", codigo: "React" },
                { _id: "h2", codigo: "Node" },
            ])

            const ids = await habilidadService.resolverCodigos(["React", "Node"])

            expect(habilidadRepository.obtenerPorCodigos).toHaveBeenCalledWith(["React", "Node"])
            expect(ids).toEqual(["h1", "h2"])
        })

        test("rechaza con NotFoundError e indica los códigos que no existen", async () => {
            habilidadRepository.obtenerPorCodigos.mockResolvedValue([{ _id: "h1", codigo: "React" }])

            const promesa = habilidadService.resolverCodigos(["React", "Cobol", "Fortran"])

            await expect(promesa).rejects.toThrow(NotFoundError)
            await expect(promesa).rejects.toThrow("Cobol, Fortran")
        })

        test("devuelve una lista vacía si no se pide ninguna habilidad", async () => {
            habilidadRepository.obtenerPorCodigos.mockResolvedValue([])

            await expect(habilidadService.resolverCodigos([])).resolves.toEqual([])
        })
    })

    describe("obtenerTodos", () => {
        test("devuelve las habilidades como DTO", async () => {
            const habilidades = [
                { _id: "h1", titulo: "React", codigo: "React", descripcion: "Interfaces" },
                { _id: "h2", titulo: "Node", codigo: "Node", descripcion: "Backend" },
            ]
            habilidadRepository.obtenerTodos.mockResolvedValue(habilidades)

            await expect(habilidadService.obtenerTodos()).resolves.toEqual(habilidades)
        })
    })
})
