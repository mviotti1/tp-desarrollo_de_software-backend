import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { PerfilService } from "../../src/services/perfilService.js"
import { NotFoundError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("PerfilService", () => {
    let perfilRepository
    let habilidadService
    let perfilService

    beforeEach(() => {
        perfilRepository = {
            guardar: jest.fn(),
            obtenerTodos: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerPorIds: jest.fn(),
            eliminar: jest.fn(),
        }
        habilidadService = { resolverCodigos: jest.fn() }
        perfilService = new PerfilService({ perfilRepository, habilidadService })
    })

    describe("crear", () => {
        test("convierte los códigos de habilidad en ids antes de guardar", async () => {
            habilidadService.resolverCodigos.mockImplementation(codigos =>
                Promise.resolve(codigos.map(codigo => `id-${codigo}`))
            )
            const guardado = {
                _id: "pf1",
                descripcion: "Tester",
                habilidadesRequeridas: ["id-React"],
                habilidadesOpcionales: ["id-Node"],
                tipoCompromiso: { tipo: "horas_mensuales", horas: 5 },
                modalidadColaboracion: "gratuita",
                estadoPostulaciones: "abiertas",
                fechaFinPostulaciones: undefined,
                cantidadColaboradoras: 2,
            }
            perfilRepository.guardar.mockResolvedValue(guardado)

            const resultado = await perfilService.crear({
                descripcion: "Tester",
                habilidadesRequeridas: ["React"],
                habilidadesOpcionales: ["Node"],
                tipoCompromiso: { tipo: "horas_mensuales", horas: 5 },
                modalidadColaboracion: "gratuita",
                estadoPostulaciones: "abiertas",
                cantidadColaboradoras: 2,
            })

            expect(perfilRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({
                    habilidadesRequeridas: ["id-React"],
                    habilidadesOpcionales: ["id-Node"],
                })
            )
            expect(resultado).toEqual(guardado)
        })
    })

    describe("obtenerTodos", () => {
        test("devuelve los perfiles como DTO", async () => {
            const perfil = {
                _id: "pf1",
                descripcion: "Tester",
                habilidadesRequeridas: ["h1"],
                habilidadesOpcionales: ["h2"],
                tipoCompromiso: { tipo: "horas_totales", horas: 10 },
                modalidadColaboracion: "gratuita",
                estadoPostulaciones: "abiertas",
                fechaFinPostulaciones: undefined,
                cantidadColaboradoras: 2,
            }
            perfilRepository.obtenerTodos.mockResolvedValue([perfil])

            await expect(perfilService.obtenerTodos()).resolves.toEqual([perfil])
        })
    })

    describe("obtenerPorId", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue(null)

            await expect(perfilService.obtenerPorId("pf1")).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminado", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue({ _id: "pf1", eliminado: true })

            await expect(perfilService.obtenerPorId("pf1")).rejects.toThrow(NotFoundError)
        })
    })

    describe("validarExistencia", () => {
        test("devuelve los perfiles si todos los ids existen", async () => {
            const id1 = nuevoId()
            const id2 = nuevoId()
            const perfiles = [{ _id: id1 }, { _id: id2 }]
            perfilRepository.obtenerPorIds.mockResolvedValue(perfiles)

            await expect(perfilService.validarExistencia([id1, id2])).resolves.toBe(perfiles)
        })

        test("rechaza con NotFoundError e indica los ids que faltan", async () => {
            const existente = nuevoId()
            const faltante = nuevoId()
            perfilRepository.obtenerPorIds.mockResolvedValue([{ _id: existente }])

            const promesa = perfilService.validarExistencia([existente, faltante])

            await expect(promesa).rejects.toThrow(NotFoundError)
            await expect(promesa).rejects.toThrow(faltante.toString())
        })
    })

    describe("eliminar", () => {
        test("no elimina si el perfil no existe", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue(null)

            await expect(perfilService.eliminar("pf1")).rejects.toThrow(NotFoundError)
            expect(perfilRepository.eliminar).not.toHaveBeenCalled()
        })
    })
})
