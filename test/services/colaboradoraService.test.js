import { jest } from "@jest/globals"
import { ColaboradoraService } from "../../src/services/colaboradoraService.js"
import { NotFoundError } from "../../src/errors/AppError.js"

describe("ColaboradoraService", () => {
    let colaboradoraRepository
    let habilidadService
    let colaboradoraService

    beforeEach(() => {
        colaboradoraRepository = { guardar: jest.fn(), obtenerPorCuentaGit: jest.fn(), obtenerPorId: jest.fn() }
        habilidadService = { resolverCodigos: jest.fn() }
        colaboradoraService = new ColaboradoraService({ colaboradoraRepository, habilidadService })
    })

    describe("crear", () => {
        test("convierte los códigos de habilidad en ids antes de guardar", async () => {
            habilidadService.resolverCodigos.mockResolvedValue(["h1", "h2"])
            const guardada = {
                _id: "col1",
                nombreFantasia: "Lu Codea",
                cuentaGit: "lucia-dev",
                nombre: "Lucía",
                apellido: "Fernández",
                habilidades: ["h1", "h2"],
                pronombres: ["ella"],
                presentacion: "Dev",
                aceptaNotificaciones: true,
            }
            colaboradoraRepository.guardar.mockResolvedValue(guardada)

            const resultado = await colaboradoraService.crear({
                nombreFantasia: "Lu Codea",
                cuentaGit: "lucia-dev",
                nombre: "Lucía",
                apellido: "Fernández",
                habilidades: ["React", "Node"],
                pronombres: ["ella"],
                presentacion: "Dev",
                aceptaNotificaciones: true,
            })

            expect(habilidadService.resolverCodigos).toHaveBeenCalledWith(["React", "Node"])
            expect(colaboradoraRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ cuentaGit: "lucia-dev", habilidades: ["h1", "h2"] })
            )
            expect(resultado).toEqual(guardada)
        })
    })

    describe("obtenerPorCuentaGit", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            colaboradoraRepository.obtenerPorCuentaGit.mockResolvedValue(null)

            await expect(colaboradoraService.obtenerPorCuentaGit("nadie")).rejects.toThrow(NotFoundError)
        })
    })

    describe("obtenerPorId", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue(null)

            await expect(colaboradoraService.obtenerPorId("c1")).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminada", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue({ _id: "c1", eliminado: true })

            await expect(colaboradoraService.obtenerPorId("c1")).rejects.toThrow(NotFoundError)
        })

        test("devuelve la colaboradora si existe", async () => {
            const colaboradora = { _id: "c1", cuentaGit: "lucia-dev", eliminado: false }
            colaboradoraRepository.obtenerPorId.mockResolvedValue(colaboradora)

            await expect(colaboradoraService.obtenerPorId("c1")).resolves.toBe(colaboradora)
        })
    })
})
