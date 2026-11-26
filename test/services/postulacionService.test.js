import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { PostulacionService } from "../../src/services/postulacionService.js"
import { ConflictError, NotFoundError, ForbiddenError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("PostulacionService", () => {
    let postulacionRepository
    let perfilService
    let proyectoService
    let habilidadService
    let colaboracionService
    let colaboradoraService
    let postulacionService

    beforeEach(() => {
        postulacionRepository = {
            guardar: jest.fn(),
            obtenerTodos: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerTodosPaginado: jest.fn(),
            actualizarEstado: jest.fn(),
            contarAceptadas: jest.fn(),
        }
        perfilService = { obtenerPorId: jest.fn() }
        proyectoService = { buscarPorId: jest.fn(), validarDuenio: jest.fn(), obtenerPorColectivo: jest.fn() }
        habilidadService = { resolverCodigos: jest.fn() }
        colaboracionService = { crear: jest.fn() }
        colaboradoraService = { buscarPorId: jest.fn(), obtenerPorCuentaGit: jest.fn() }
        postulacionService = new PostulacionService({
            postulacionRepository,
            perfilService,
            proyectoService,
            habilidadService,
            colaboracionService,
            colaboradoraService,
        })
    })

    describe("validarPostulacion", () => {
        let idProyecto
        let idPerfil
        let proyecto
        let perfil

        beforeEach(() => {
            idProyecto = nuevoId()
            idPerfil = nuevoId()
            proyecto = { _id: idProyecto, finalizado: false, perfilesRequeridos: [idPerfil] }
            perfil = { _id: idPerfil, estadoPostulaciones: "abiertas" }
            proyectoService.buscarPorId.mockResolvedValue(proyecto)
            perfilService.obtenerPorId.mockResolvedValue(perfil)
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: nuevoId(), cuentaGit: "lucia-dev" })
            postulacionRepository.obtenerTodos.mockResolvedValue([])
        })

        test("acepta cuando el perfil pertenece al proyecto y las postulaciones están abiertas", async () => {
            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev")).resolves.toBeUndefined()
        })

        test("rechaza con NotFoundError si la colaboradora no existe", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockRejectedValue(new NotFoundError("No existe la colaboradora"))

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "no-existe"))
                .rejects.toThrow(NotFoundError)
        })

        test("rechaza con ConflictError si ya tiene una postulación pendiente para ese perfil", async () => {
            postulacionRepository.obtenerTodos.mockResolvedValue([{ _id: "p1", estado: "pendiente" }])

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .rejects.toThrow(ConflictError)
        })

        test("rechaza con ConflictError si ya tiene una aceptada para ese perfil", async () => {
            postulacionRepository.obtenerTodos.mockResolvedValue([{ _id: "p1", estado: "aceptada" }])

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .rejects.toThrow(ConflictError)
        })

        test("deja postularse de nuevo si la anterior fue rechazada o cancelada", async () => {
            postulacionRepository.obtenerTodos.mockResolvedValue([
                { _id: "p1", estado: "rechazada" },
                { _id: "p2", estado: "cancelada" },
            ])

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .resolves.toBeUndefined()
        })

        test("rechaza con ConflictError si el proyecto está finalizado", async () => {
            proyecto.finalizado = true

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .rejects.toThrow(ConflictError)
        })

        test("rechaza con NotFoundError si el perfil no está asociado al proyecto", async () => {
            proyecto.perfilesRequeridos = [nuevoId()]

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .rejects.toThrow(NotFoundError)
        })

        test("rechaza con ConflictError si las postulaciones están cerradas", async () => {
            perfil.estadoPostulaciones = "cerradas"

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .rejects.toThrow(ConflictError)
        })

        test("rechaza con ConflictError si pasó la fecha fin de postulaciones", async () => {
            perfil.fechaFinPostulaciones = new Date(Date.now() - 24 * 60 * 60 * 1000)

            await expect(postulacionService.validarPostulacion(idProyecto, idPerfil, "lucia-dev"))
                .rejects.toThrow(ConflictError)
        })
    })

    describe("crear", () => {
        test("resuelve habilidades y guarda la postulación pendiente sin exponer la cuenta git", async () => {
            const idProyecto = nuevoId()
            const idPerfil = nuevoId()
            const idHabilidad = nuevoId()
            proyectoService.buscarPorId.mockResolvedValue({
                _id: idProyecto,
                finalizado: false,
                perfilesRequeridos: [idPerfil],
            })
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil, estadoPostulaciones: "abiertas" })
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: nuevoId(), cuentaGit: "lucia-dev" })
            postulacionRepository.obtenerTodos.mockResolvedValue([])
            habilidadService.resolverCodigos.mockResolvedValue([idHabilidad])
            postulacionRepository.guardar.mockImplementation(postulacion =>
                Promise.resolve({ ...postulacion, _id: "p1" })
            )

            const resultado = await postulacionService.crear("lucia-dev", idProyecto, idPerfil, {
                habilidades: ["React"],
            })

            expect(habilidadService.resolverCodigos).toHaveBeenCalledWith(["React"])
            expect(postulacionRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id_perfil: idPerfil,
                    id_proyecto: idProyecto,
                    habilidades: [idHabilidad],
                    cuentaGit: "lucia-dev",
                    estado: "pendiente",
                })
            )
            expect(resultado).toEqual({
                _id: "p1",
                id_perfil: idPerfil,
                id_proyecto: idProyecto,
                habilidades: [idHabilidad],
                estado: "pendiente",
                anonima: false,
            })
            expect(resultado).not.toHaveProperty("cuentaGit")
        })
    })

    describe("cancelarAceptada", () => {
        const idProyecto = nuevoId()
        const idPerfil = nuevoId()
        const colaboracion = { _id: nuevoId(), id_proyecto: idProyecto, id_perfil: idPerfil, id_colaboradora: nuevoId() }

        beforeEach(() => {
            colaboradoraService.buscarPorId.mockResolvedValue({ _id: colaboracion.id_colaboradora, cuentaGit: "lucia-dev" })
        })

        test("pasa a cancelada la postulación aceptada de ese perfil y esa colaboradora", async () => {
            postulacionRepository.obtenerTodos.mockResolvedValue([{ _id: "p1" }])
            postulacionRepository.actualizarEstado.mockResolvedValue({ _id: "p1", estado: "cancelada" })

            await postulacionService.cancelarAceptada(colaboracion)

            expect(postulacionRepository.obtenerTodos).toHaveBeenCalledWith({
                id_proyecto: idProyecto,
                id_perfil: idPerfil,
                cuentaGit: "lucia-dev",
                estado: "aceptada",
            })
            expect(postulacionRepository.actualizarEstado).toHaveBeenCalledWith("p1", "cancelada")
        })

        test("no cancela nada si la colaboración no nació de una postulación", async () => {
            postulacionRepository.obtenerTodos.mockResolvedValue([])

            await postulacionService.cancelarAceptada(colaboracion)

            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })
    })

    describe("obtenerTodos", () => {
        test("filtra por proyecto y perfil, pagina, y oculta la cuenta git de las pendientes", async () => {
            const idProyecto = nuevoId()
            const idPerfil = nuevoId()
            postulacionRepository.obtenerTodosPaginado.mockResolvedValue({
                documentos: [
                    { _id: "p1", id_perfil: idPerfil, id_proyecto: idProyecto, habilidades: ["h1"], estado: "pendiente", cuentaGit: "lucia-dev" },
                    { _id: "p2", id_perfil: idPerfil, id_proyecto: idProyecto, habilidades: ["h2"], estado: "aceptada", cuentaGit: "lucia-dev" },
                ],
                page: 1, limit: 5, total: 2, totalPages: 1,
            })

            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil, cantidadColaboradoras: 2 })
            postulacionRepository.contarAceptadas.mockResolvedValue(1)

            const resultado = await postulacionService.obtenerTodos(nuevoId(), idProyecto, idPerfil, 1, 5)

            expect(postulacionRepository.obtenerTodosPaginado).toHaveBeenCalledWith(
                { id_proyecto: idProyecto, id_perfil: idPerfil }, 1, 5
            )
            expect(resultado.total).toBe(2)
            expect(resultado.data[0]).not.toHaveProperty("cuentaGit")
            expect(resultado.data[1].cuentaGit).toBe("lucia-dev")
            //el cupo del perfil, contado igual que al aceptar
            expect(resultado.cupo).toEqual({ limite: 2, ocupados: 1 })
            expect(postulacionRepository.contarAceptadas).toHaveBeenCalledWith(idProyecto, idPerfil)
        })

        test("un perfil sin tope informa limite null", async () => {
            postulacionRepository.obtenerTodosPaginado.mockResolvedValue({ documentos: [], page: 1, limit: 5, total: 0, totalPages: 0 })
            proyectoService.validarDuenio.mockResolvedValue({})
            perfilService.obtenerPorId.mockResolvedValue({ _id: "f1" })
            postulacionRepository.contarAceptadas.mockResolvedValue(4)

            const resultado = await postulacionService.obtenerTodos(nuevoId(), nuevoId(), "f1", 1, 5)

            expect(resultado.cupo).toEqual({ limite: null, ocupados: 4 })
        })
    })

    describe("solo el colectivo dueño del proyecto", () => {
        test("no lista las postulaciones de un proyecto ajeno", async () => {
            proyectoService.validarDuenio.mockRejectedValue(new ForbiddenError("No es del colectivo"))

            await expect(postulacionService.obtenerTodos(nuevoId(), nuevoId(), nuevoId(), 1, 5))
                .rejects.toThrow(ForbiddenError)
            expect(postulacionRepository.obtenerTodosPaginado).not.toHaveBeenCalled()
        })

        test("no acepta ni rechaza una postulación de un proyecto ajeno", async () => {
            proyectoService.validarDuenio.mockRejectedValue(new ForbiddenError("No es del colectivo"))

            await expect(postulacionService.cambiarEstado(nuevoId(), nuevoId(), nuevoId(), "p1", { estado: "aceptada" }))
                .rejects.toThrow(ForbiddenError)
            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })
    })

    describe("cuentasGitAceptadasDe", () => {
        /*
        las cuentas de las que el colectivo puede ver los datos de contacto: las que acepto
        en alguno de sus proyectos. la postulacion ya guarda la cuentaGit, asi que no hay que
        pasar por colaboradora
        */
        test("junta las cuentas aceptadas de todos los proyectos del colectivo", async () => {
            const idProyecto = nuevoId()
            const otroProyecto = nuevoId()
            proyectoService.obtenerPorColectivo.mockResolvedValue([{ _id: idProyecto }, { _id: otroProyecto }])
            postulacionRepository.obtenerTodos.mockResolvedValue([
                { cuentaGit: "lucia-dev" },
                { cuentaGit: "nodo-norte" },
            ])

            const cuentas = await postulacionService.cuentasGitAceptadasDe(nuevoId())

            expect(postulacionRepository.obtenerTodos).toHaveBeenCalledWith({
                id_proyecto: { $in: [idProyecto, otroProyecto] },
                estado: "aceptada",
            })
            expect(cuentas).toEqual(["lucia-dev", "nodo-norte"])
        })

        test("sin proyectos no habilita ninguna cuenta", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([])
            postulacionRepository.obtenerTodos.mockResolvedValue([])

            await expect(postulacionService.cuentasGitAceptadasDe(nuevoId())).resolves.toEqual([])
        })
    })

    describe("validarCupoDisponible", () => {
        let idProyecto
        let idPerfil

        beforeEach(() => {
            idProyecto = nuevoId()
            idPerfil = nuevoId()
        })

        test("permite aceptar cuando todavía hay cupo", async () => {
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil, cantidadColaboradoras: 3 })
            postulacionRepository.contarAceptadas.mockResolvedValue(2)

            await expect(postulacionService.validarCupoDisponible(idProyecto, idPerfil))
                .resolves.toBeUndefined()
            expect(postulacionRepository.contarAceptadas).toHaveBeenCalledWith(idProyecto, idPerfil)
        })

        test("no rechaza nunca si el perfil no tiene límite", async () => {
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil })
            postulacionRepository.contarAceptadas.mockResolvedValue(47)

            await expect(postulacionService.validarCupoDisponible(idProyecto, idPerfil))
                .resolves.toBeUndefined()
        })

        test("rechaza con ConflictError cuando el cupo está lleno", async () => {
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil, cantidadColaboradoras: 2 })
            postulacionRepository.contarAceptadas.mockResolvedValue(2)

            await expect(postulacionService.validarCupoDisponible(idProyecto, idPerfil))
                .rejects.toThrow(ConflictError)
        })

        test("rechaza con ConflictError cuando se superó el cupo", async () => {
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil, cantidadColaboradoras: 2 })
            postulacionRepository.contarAceptadas.mockResolvedValue(3)

            await expect(postulacionService.validarCupoDisponible(idProyecto, idPerfil))
                .rejects.toThrow(ConflictError)
        })
    })

    describe("cambiarEstado", () => {
        let idProyecto
        let idPerfil
        let idColectivo
        let postulacion

        beforeEach(() => {
            idProyecto = nuevoId()
            idPerfil = nuevoId()
            idColectivo = nuevoId()
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto, id_colectivo: idColectivo })
            postulacion = {
                _id: "p1",
                id_proyecto: idProyecto,
                id_perfil: idPerfil,
                habilidades: ["h1"],
                estado: "pendiente",
                cuentaGit: "lucia-dev",
                anonima: false,
            }
            postulacionRepository.obtenerPorId.mockResolvedValue(postulacion)
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil, cantidadColaboradoras: 2 })
            postulacionRepository.contarAceptadas.mockResolvedValue(0)
            postulacionRepository.actualizarEstado.mockImplementation((id, estado) =>
                Promise.resolve({ ...postulacion, estado })
            )
            colaboracionService.crear.mockResolvedValue({
                _id: "c1",
                id_proyecto: idProyecto,
                id_colaboradora: "col1",
                anonima: false,
            })
        })

        test("rechaza la postulación sin crear colaboración", async () => {
            const resultado = await postulacionService.cambiarEstado(idColectivo, idProyecto, idPerfil, "p1", { estado: "rechazada" })

            expect(postulacionRepository.actualizarEstado).toHaveBeenCalledWith("p1", "rechazada")
            expect(colaboracionService.crear).not.toHaveBeenCalled()
            expect(postulacionRepository.contarAceptadas).not.toHaveBeenCalled()
            expect(resultado).toEqual({
                _id: "p1",
                id_perfil: idPerfil,
                id_proyecto: idProyecto,
                habilidades: ["h1"],
                estado: "rechazada",
                anonima: false,
            })
        })

        test("acepta la postulación creando la colaboración", async () => {
            const resultado = await postulacionService.cambiarEstado(idColectivo, idProyecto, idPerfil, "p1", { estado: "aceptada" })

            expect(postulacionRepository.contarAceptadas).toHaveBeenCalledWith(idProyecto, idPerfil)
            expect(colaboracionService.crear).toHaveBeenCalledWith({
                proyectoId: idProyecto,
                perfilId: idPerfil,
                cuentaGit: "lucia-dev",
                anonima: false,
            })
            expect(postulacionRepository.actualizarEstado).toHaveBeenCalledWith("p1", "aceptada")
            expect(resultado).toEqual({
                _id: "c1",
                id_proyecto: idProyecto,
                id_colaboradora: "col1",
                anonima: false,
            })
        })

        test("le pasa a la colaboración si la postulación era anónima", async () => {
            postulacion.anonima = true

            await postulacionService.cambiarEstado(idColectivo, idProyecto, idPerfil, "p1", { estado: "aceptada" })

            expect(colaboracionService.crear).toHaveBeenCalledWith(
                expect.objectContaining({ anonima: true })
            )
        })

        test("no acepta si el cupo está lleno", async () => {
            postulacionRepository.contarAceptadas.mockResolvedValue(2)

            await expect(postulacionService.cambiarEstado(idColectivo, idProyecto, idPerfil, "p1", { estado: "aceptada" }))
                .rejects.toThrow(ConflictError)
            expect(colaboracionService.crear).not.toHaveBeenCalled()
            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })

        test("no acepta si la colaboración no se pudo crear", async () => {
            colaboracionService.crear.mockRejectedValue(new ConflictError("La colaboradora ya está anotada"))

            await expect(postulacionService.cambiarEstado(idColectivo, idProyecto, idPerfil, "p1", { estado: "aceptada" }))
                .rejects.toThrow(ConflictError)
            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si la postulación no es de ese proyecto", async () => {
            await expect(postulacionService.cambiarEstado(idColectivo, nuevoId(), idPerfil, "p1", { estado: "aceptada" }))
                .rejects.toThrow(NotFoundError)
            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si la postulación no es de ese perfil", async () => {
            await expect(postulacionService.cambiarEstado(idColectivo, idProyecto, nuevoId(), "p1", { estado: "aceptada" }))
                .rejects.toThrow(NotFoundError)
            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })

        test("rechaza con ConflictError si la postulación ya fue procesada", async () => {
            postulacion.estado = "aceptada"

            await expect(postulacionService.cambiarEstado(idColectivo, idProyecto, idPerfil, "p1", { estado: "rechazada" }))
                .rejects.toThrow(ConflictError)
            expect(postulacionRepository.actualizarEstado).not.toHaveBeenCalled()
        })
    })

    describe("obtenerDeColectivo", () => {
        const p1 = nuevoId()
        const frontend = { _id: nuevoId(), descripcion: "Frontend" }

        test("pagina las postulaciones de sus proyectos, filtra por estado y suma proyecto y perfil", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([
                { _id: p1, titulo: "Portal", perfilesRequeridos: [frontend] },
            ])
            postulacionRepository.obtenerTodosPaginado.mockResolvedValue({
                documentos: [
                    { _id: "a1", id_proyecto: p1, id_perfil: frontend._id, habilidades: [], estado: "pendiente", cuentaGit: "lucia-dev" },
                ],
                page: 1, limit: 5, total: 1, totalPages: 1,
            })

            const resultado = await postulacionService.obtenerDeColectivo("o1", "pendiente", 1, 5)

            expect(proyectoService.obtenerPorColectivo).toHaveBeenCalledWith("o1")
            expect(postulacionRepository.obtenerTodosPaginado).toHaveBeenCalledWith(
                { id_proyecto: { $in: [p1] }, estado: "pendiente" }, 1, 5
            )
            const [postulacion] = resultado.data
            expect(postulacion.proyecto).toEqual({ _id: p1, titulo: "Portal" })
            expect(postulacion.perfil).toEqual({ _id: frontend._id, descripcion: "Frontend" })
            //el DTO de siempre: la cuentaGit de una pendiente sigue oculta
            expect(postulacion).not.toHaveProperty("cuentaGit")
            expect(resultado.total).toBe(1)
        })

        test("sin estado no filtra por estado", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([{ _id: p1, titulo: "Portal", perfilesRequeridos: [] }])
            postulacionRepository.obtenerTodosPaginado.mockResolvedValue({ documentos: [], page: 1, limit: 5, total: 0, totalPages: 0 })

            await postulacionService.obtenerDeColectivo("o1", undefined, 1, 5)

            expect(postulacionRepository.obtenerTodosPaginado).toHaveBeenCalledWith({ id_proyecto: { $in: [p1] } }, 1, 5)
        })

        test("sin proyectos devuelve una página vacía sin consultar postulaciones", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([])

            await expect(postulacionService.obtenerDeColectivo("o1", "pendiente", 1, 5))
                .resolves.toEqual({ data: [], page: 1, limit: 5, total: 0, totalPages: 0 })
            expect(postulacionRepository.obtenerTodosPaginado).not.toHaveBeenCalled()
        })
    })
})
