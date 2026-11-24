import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { PerfilService } from "../../src/services/perfilService.js"
import { NotFoundError, ForbiddenError } from "../../src/errors/AppError.js"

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
            actualizarPerfil: jest.fn(),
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
            //el DTO suma si la busqueda esta abierta, calculado con la regla del dominio
            expect(resultado).toEqual({ ...guardado, busquedaAbierta: true })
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

            await expect(perfilService.obtenerTodos()).resolves.toEqual([{ ...perfil, busquedaAbierta: true }])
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

    describe("busquedaAbierta en el DTO", () => {
        test("es false si la búsqueda está cerrada o vencida", () => {
            expect(perfilService.toDTO({ _id: "a", estadoPostulaciones: "cerradas" }).busquedaAbierta).toBe(false)
            expect(perfilService.toDTO({ _id: "b", estadoPostulaciones: "abiertas", fechaFinPostulaciones: new Date(2020, 0, 1) }).busquedaAbierta).toBe(false)
            expect(perfilService.toDTO({ _id: "c", estadoPostulaciones: "abiertas" }).busquedaAbierta).toBe(true)
        })
    })

    describe("eliminar", () => {
        test("no elimina si el perfil no existe", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue(null)

            await expect(perfilService.eliminar("o1", "pf1")).rejects.toThrow(NotFoundError)
            expect(perfilRepository.eliminar).not.toHaveBeenCalled()
        })
    })

    /*
    editar o borrar es del dueño: el colectivo que lo creo o, en los perfiles viejos que no lo
    guardan, el del proyecto que los usa
    */
    describe("dueño del perfil", () => {
        const idColectivo = nuevoId()
        let proyectoRepository

        beforeEach(() => {
            perfilRepository.eliminar.mockResolvedValue({ _id: "pf1" })
            proyectoRepository = { obtenerProyectosPorPerfiles: jest.fn().mockResolvedValue([]) }
            perfilService = new PerfilService({ perfilRepository, habilidadService, proyectoRepository })
        })

        test("el colectivo que lo creó puede borrarlo", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue({ _id: "pf1", id_colectivo: idColectivo })

            await perfilService.eliminar(String(idColectivo), "pf1")

            expect(perfilRepository.eliminar).toHaveBeenCalledWith("pf1")
            expect(proyectoRepository.obtenerProyectosPorPerfiles).not.toHaveBeenCalled()
        })

        test("otro colectivo recibe ForbiddenError y no se borra nada", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue({ _id: "pf1", id_colectivo: idColectivo })

            await expect(perfilService.eliminar(String(nuevoId()), "pf1")).rejects.toThrow(ForbiddenError)
            expect(perfilRepository.eliminar).not.toHaveBeenCalled()
        })

        test("otro colectivo tampoco puede editarlo", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue({ _id: "pf1", id_colectivo: idColectivo })

            await expect(perfilService.modificar(String(nuevoId()), "pf1", {})).rejects.toThrow(ForbiddenError)
            expect(perfilRepository.actualizarPerfil).not.toHaveBeenCalled()
        })

        test("un perfil viejo sin dueño guardado es del colectivo de su proyecto", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue({ _id: "pf1" })
            proyectoRepository.obtenerProyectosPorPerfiles.mockResolvedValue([{ id_colectivo: idColectivo }])

            await perfilService.eliminar(String(idColectivo), "pf1")
            await expect(perfilService.eliminar(String(nuevoId()), "pf1")).rejects.toThrow(ForbiddenError)
        })

        test("un perfil viejo y suelto no lo puede tocar nadie", async () => {
            perfilRepository.obtenerPorId.mockResolvedValue({ _id: "pf1" })

            await expect(perfilService.eliminar(String(idColectivo), "pf1")).rejects.toThrow(ForbiddenError)
        })

        test("crear guarda como dueño al colectivo del token", async () => {
            habilidadService.resolverCodigos.mockResolvedValue([])
            perfilRepository.guardar.mockImplementation(perfil => Promise.resolve({ ...perfil, _id: "pf2" }))

            await perfilService.crear({ descripcion: "Frontend", habilidadesRequeridas: [], habilidadesOpcionales: [] }, idColectivo)

            expect(perfilRepository.guardar).toHaveBeenCalledWith(expect.objectContaining({ id_colectivo: idColectivo }))
        })

        test("validarQueSonPropios rechaza un perfil de otro colectivo y acepta los propios y los viejos", () => {
            expect(() => perfilService.validarQueSonPropios([{ _id: "a", id_colectivo: nuevoId() }], String(idColectivo)))
                .toThrow(ForbiddenError)
            expect(() => perfilService.validarQueSonPropios([{ _id: "b", id_colectivo: idColectivo }, { _id: "c" }], String(idColectivo)))
                .not.toThrow()
        })
    })
})
