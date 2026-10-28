import { jest } from "@jest/globals"
import { ColaboradoraService } from "../../src/services/colaboradoraService.js"
import { NotFoundError } from "../../src/errors/AppError.js"

describe("ColaboradoraService", () => {
    let colaboradoraRepository
    let habilidadService
    let colaboradoraService

    beforeEach(() => {
        colaboradoraRepository = { guardar: jest.fn(), obtenerPorCuentaGit: jest.fn() }
        habilidadService = { resolverCodigos: jest.fn() }
        colaboradoraService = new ColaboradoraService({ colaboradoraRepository, habilidadService })
    })

    describe("crear", () => {
        test("convierte los códigos de habilidad en ids antes de guardar", async () => {
            habilidadService.resolverCodigos.mockResolvedValue(["h1", "h2"])
            colaboradoraRepository.guardar.mockResolvedValue({ _id: "col1" })

            await colaboradoraService.crear({
                nombreFantasia: "Lu Codea",
                cuentaGit: "lucia-dev",
                nombre: "Lucía",
                apellido: "Fernández",
                habilidades: ["React", "Node"],
                pronombres: ["ella"],
                presentacion: "Dev",
            })

            expect(habilidadService.resolverCodigos).toHaveBeenCalledWith(["React", "Node"])
            expect(colaboradoraRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ cuentaGit: "lucia-dev", habilidades: ["h1", "h2"] })
            )
        })
    })

    describe("obtenerPorCuentaGit", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            colaboradoraRepository.obtenerPorCuentaGit.mockResolvedValue(null)

            await expect(colaboradoraService.obtenerPorCuentaGit("nadie")).rejects.toThrow(NotFoundError)
        })
    })
})
