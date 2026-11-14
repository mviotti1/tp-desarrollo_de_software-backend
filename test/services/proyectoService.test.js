import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { ProyectoService } from "../../src/services/proyectoService.js"
import { ConflictError, NotFoundError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("ProyectoService", () => {
    let proyectoRepository
    let perfilService
    let colaboradoraService
    let notificacionService
    let proyectoService

    beforeEach(() => {
        proyectoRepository = {
            guardar: jest.fn(),
            obtenerTodos: jest.fn(),
            obtenerPorId: jest.fn(),
            actualizarEstado: jest.fn(),
            obtenerPerfiles: jest.fn(),
            obtenerPorColectivoConPerfiles: jest.fn(),
        }
        perfilService = { validarExistencia: jest.fn(), toDTO: jest.fn(perfil => perfil) }
        //por defecto nadie es compatible, asi que el alta no dispara avisos
        colaboradoraService = { obtenerCompatiblesConPerfil: jest.fn().mockResolvedValue([]) }
        notificacionService = { crearParaColaboradora: jest.fn().mockResolvedValue({ _id: nuevoId() }) }
        proyectoService = new ProyectoService({
            proyectoRepository, perfilService, colaboradoraService, notificacionService,
        })
    })

    describe("crear", () => {
        const datosProyecto = { titulo: "Portal", descripcion: "Sitio", perfilesRequeridos: [nuevoId()] }

        test("guarda el proyecto del colectivo, sin finalizar, si los perfiles existen", async () => {
            const idColectivo = nuevoId()
            perfilService.validarExistencia.mockResolvedValue([])
            proyectoRepository.guardar.mockResolvedValue({ _id: "p1" })
            //guardar dispara las notificaciones automaticas: sin perfiles no hay a quien avisar
            proyectoRepository.obtenerPorId.mockResolvedValue({ _id: "p1", eliminado: false })
            proyectoRepository.obtenerPerfiles.mockResolvedValue({ perfilesRequeridos: [] })

            await proyectoService.crear(datosProyecto, idColectivo)

            expect(proyectoRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ titulo: "Portal", id_colectivo: idColectivo, finalizado: false })
            )
        })

        test("no guarda nada si algún perfil no existe", async () => {
            perfilService.validarExistencia.mockRejectedValue(new NotFoundError("No existen los perfiles"))

            await expect(proyectoService.crear(datosProyecto, nuevoId())).rejects.toThrow(NotFoundError)
            expect(proyectoRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorId", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue(null)

            await expect(proyectoService.obtenerPorId("p1")).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminado", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue({ _id: "p1", eliminado: true })

            await expect(proyectoService.obtenerPorId("p1")).rejects.toThrow(NotFoundError)
        })
    })

    describe("cambiarEstado", () => {
        const colectivo = { _id: nuevoId(), nombre: "Mujeres Tech" }

        test("actualiza el estado de un proyecto abierto del colectivo", async () => {
            const proyecto = { _id: nuevoId(), titulo: "Portal", id_colectivo: colectivo._id, finalizado: false }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)
            proyectoRepository.actualizarEstado.mockResolvedValue({ ...proyecto, finalizado: true })

            await proyectoService.cambiarEstado(colectivo, proyecto._id, true)

            expect(proyectoRepository.actualizarEstado).toHaveBeenCalledWith(proyecto._id, true)
        })

        test("rechaza con NotFoundError si el proyecto es de otro colectivo", async () => {
            const proyecto = { _id: nuevoId(), titulo: "Portal", id_colectivo: nuevoId(), finalizado: false }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.cambiarEstado(colectivo, proyecto._id, true)).rejects.toThrow(NotFoundError)
            expect(proyectoRepository.actualizarEstado).not.toHaveBeenCalled()
        })

        test("rechaza con ConflictError si el proyecto ya está finalizado", async () => {
            const proyecto = { _id: nuevoId(), titulo: "Portal", id_colectivo: colectivo._id, finalizado: true }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.cambiarEstado(colectivo, proyecto._id, false)).rejects.toThrow(ConflictError)
            expect(proyectoRepository.actualizarEstado).not.toHaveBeenCalled()
        })
    })

    describe("obtenerTodos", () => {
        test("devuelve los proyectos como DTO", async () => {
            const proyecto = {
                _id: "p1",
                titulo: "Portal",
                descripcion: "Sitio",
                id_colectivo: "c1",
                finalizado: false,
                perfilesRequeridos: [],
                porcentajeConcrecion: 0,
                logros: [],
                enlaceSistema: "https://sistema.com",
                enlaceCodigoFuente: "https://github.com/repo",
            }
            proyectoRepository.obtenerTodos.mockResolvedValue([proyecto])

            await expect(proyectoService.obtenerTodos()).resolves.toEqual([proyecto])
        })
    })

    describe("obtenerPerfilesDTO", () => {
        test("devuelve los perfiles poblados como DTO", async () => {
            const perfil = { _id: "pf1", descripcion: "Tester" }
            proyectoRepository.obtenerPorId.mockResolvedValue({ _id: "p1", eliminado: false })
            proyectoRepository.obtenerPerfiles.mockResolvedValue({ perfilesRequeridos: [perfil] })
            perfilService.toDTO.mockReturnValue({ _id: "pf1", descripcion: "Tester" })

            const resultado = await proyectoService.obtenerPerfilesDTO("p1")

            expect(perfilService.toDTO).toHaveBeenCalledWith(perfil)
            expect(resultado).toEqual([{ _id: "pf1", descripcion: "Tester" }])
        })
    })

    describe("notificarProyectoNuevo", () => {
        const frontend = { _id: "pf1", descripcion: "Desarrollo frontend con React", habilidadesRequeridas: ["h1"] }
        const ux = { _id: "pf2", descripcion: "Diseño de experiencia de usuario", habilidadesRequeridas: ["h2"] }
        const proyecto = { _id: "p1", titulo: "Portal de donaciones" }

        //ids de verdad: el filtro de repetidas compara con .equals()
        const colaboradora = (cuentaGit, aceptaNotificaciones = true) =>
            ({ _id: nuevoId(), cuentaGit, aceptaNotificaciones })

        const prepararPerfiles = perfiles => {
            proyectoRepository.obtenerPorId.mockResolvedValue({ _id: "p1", eliminado: false })
            proyectoRepository.obtenerPerfiles.mockResolvedValue({ perfilesRequeridos: perfiles })
        }

        test("avisa a cada colaboradora compatible con algún perfil del proyecto", async () => {
            prepararPerfiles([frontend, ux])
            const lucia = colaboradora("lucia-dev")
            colaboradoraService.obtenerCompatiblesConPerfil
                .mockResolvedValueOnce([lucia])
                .mockResolvedValueOnce([colaboradora("pixel-ux")])

            await proyectoService.notificarProyectoNuevo(proyecto)

            expect(notificacionService.crearParaColaboradora).toHaveBeenCalledTimes(2)
            expect(notificacionService.crearParaColaboradora).toHaveBeenCalledWith(
                lucia._id,
                expect.objectContaining({ contenido: "Nuevo proyecto Portal de donaciones compatible con tus habilidades" })
            )
        })

        test("avisa una sola vez a quien cumple más de un perfil del mismo proyecto", async () => {
            prepararPerfiles([frontend, ux])
            colaboradoraService.obtenerCompatiblesConPerfil.mockResolvedValue([colaboradora("lucia-dev")])

            await proyectoService.notificarProyectoNuevo(proyecto)

            expect(notificacionService.crearParaColaboradora).toHaveBeenCalledTimes(1)
        })

        test("saltea a las que no aceptan ser contactadas", async () => {
            prepararPerfiles([frontend])
            colaboradoraService.obtenerCompatiblesConPerfil.mockResolvedValue([colaboradora("tester-anon", false)])

            await proyectoService.notificarProyectoNuevo(proyecto)

            expect(notificacionService.crearParaColaboradora).not.toHaveBeenCalled()
        })
    })

    describe("obtenerPorColectivo", () => {
        test("trae los proyectos del colectivo con sus perfiles", async () => {
            const idColectivo = nuevoId()
            const proyectos = [{ _id: nuevoId(), perfilesRequeridos: [] }]
            proyectoRepository.obtenerPorColectivoConPerfiles.mockResolvedValue(proyectos)

            await expect(proyectoService.obtenerPorColectivo(idColectivo)).resolves.toBe(proyectos)
            expect(proyectoRepository.obtenerPorColectivoConPerfiles).toHaveBeenCalledWith(idColectivo)
        })
    })
})
