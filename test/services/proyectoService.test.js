import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { ProyectoService } from "../../src/services/proyectoService.js"
import { ConflictError, NotFoundError, ForbiddenError } from "../../src/errors/AppError.js"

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
            asociarPerfil: jest.fn(),
            desasociarPerfil: jest.fn(),
            //por defecto ningun perfil esta en otro proyecto
            obtenerProyectosPorPerfiles: jest.fn().mockResolvedValue([]),
        }
        perfilService = { validarExistencia: jest.fn(), toDTO: jest.fn(perfil => perfil), obtenerPorId: jest.fn(), validarQueSonPropios: jest.fn() }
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

        //un perfil es de un solo proyecto: compartirlo mezclaria busqueda, cupo y fecha
        test("no guarda nada si algún perfil ya pertenece a otro proyecto", async () => {
            const [idPerfil] = datosProyecto.perfilesRequeridos
            perfilService.validarExistencia.mockResolvedValue([])
            proyectoRepository.obtenerProyectosPorPerfiles.mockResolvedValue([
                { _id: nuevoId(), titulo: "Otro proyecto", perfilesRequeridos: [idPerfil] },
            ])

            await expect(proyectoService.crear(datosProyecto, nuevoId())).rejects.toThrow(ConflictError)
            expect(proyectoRepository.obtenerProyectosPorPerfiles).toHaveBeenCalledWith(datosProyecto.perfilesRequeridos)
            expect(proyectoRepository.guardar).not.toHaveBeenCalled()
        })

        test("el conflicto nombra el perfil y el proyecto que ya lo usa", async () => {
            const [idPerfil] = datosProyecto.perfilesRequeridos
            perfilService.validarExistencia.mockResolvedValue([])
            proyectoRepository.obtenerProyectosPorPerfiles.mockResolvedValue([
                { _id: nuevoId(), titulo: "Mapa de comedores", perfilesRequeridos: [nuevoId(), idPerfil] },
            ])

            await expect(proyectoService.crear(datosProyecto, nuevoId()))
                .rejects.toThrow(`El perfil ${idPerfil} ya pertenece al proyecto "Mapa de comedores"`)
        })
    })

    describe("buscarPorId", () => {
        test("rechaza con NotFoundError si no existe", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue(null)

            await expect(proyectoService.buscarPorId("p1")).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminado", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue({ _id: "p1", eliminado: true })

            await expect(proyectoService.buscarPorId("p1")).rejects.toThrow(NotFoundError)
        })
    })

    describe("obtenerPorId", () => {
        const id = "64b7f0000000000000000002"

        //el detalle es el DTO del listado: sin campos internos como eliminado
        test("devuelve el DTO del proyecto", async () => {
            const idColectivo = nuevoId()
            const idPerfil = nuevoId()
            proyectoRepository.obtenerPorId.mockResolvedValue({
                _id: id, titulo: "Portal", descripcion: "Sitio", id_colectivo: idColectivo,
                finalizado: false, perfilesRequeridos: [idPerfil], porcentajeConcrecion: 25,
                logros: [], enlaceSistema: "https://portal.org", enlaceCodigoFuente: undefined,
                eliminado: false,
            })

            const proyecto = await proyectoService.obtenerPorId(id)

            expect(proyectoRepository.obtenerPorId).toHaveBeenCalledWith(id)
            expect(proyecto).toEqual({
                _id: id, titulo: "Portal", descripcion: "Sitio", id_colectivo: idColectivo,
                finalizado: false, perfilesRequeridos: [idPerfil], porcentajeConcrecion: 25,
                logros: [], enlaceSistema: "https://portal.org", enlaceCodigoFuente: undefined,
            })
            expect(proyecto).not.toHaveProperty("eliminado")
        })

        test("rechaza con NotFoundError si no existe", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue(null)

            await expect(proyectoService.obtenerPorId(id)).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminado", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue({ _id: id, eliminado: true })

            await expect(proyectoService.obtenerPorId(id)).rejects.toThrow(NotFoundError)
        })

        //un id mal formado no llega a mongo: seria un CastError y saldria como 500
        test("un id que no es ObjectId es NotFoundError sin consultar el repositorio", async () => {
            await expect(proyectoService.obtenerPorId("no-es-un-id")).rejects.toThrow(NotFoundError)
            expect(proyectoRepository.obtenerPorId).not.toHaveBeenCalled()
        })
    })

    //solo se pueden usar perfiles propios: nadie se lleva un perfil suelto de otro colectivo
    describe("perfiles ajenos", () => {
        test("no crea un proyecto con un perfil de otro colectivo", async () => {
            const idColectivo = nuevoId()
            const perfiles = [{ _id: nuevoId(), id_colectivo: nuevoId() }]
            perfilService.validarExistencia.mockResolvedValue(perfiles)
            perfilService.validarQueSonPropios.mockImplementation(() => { throw new ForbiddenError("ajeno") })

            await expect(proyectoService.crear({ titulo: "P", descripcion: "D", perfilesRequeridos: [perfiles[0]._id] }, idColectivo))
                .rejects.toThrow(ForbiddenError)
            expect(perfilService.validarQueSonPropios).toHaveBeenCalledWith(perfiles, idColectivo)
            expect(proyectoRepository.guardar).not.toHaveBeenCalled()
        })

        test("no asocia un perfil de otro colectivo", async () => {
            const idColectivo = nuevoId()
            const proyecto = { _id: nuevoId(), id_colectivo: idColectivo, perfilesRequeridos: [] }
            const perfil = { _id: nuevoId(), id_colectivo: nuevoId() }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)
            perfilService.obtenerPorId.mockResolvedValue(perfil)
            perfilService.validarQueSonPropios.mockImplementation(() => { throw new ForbiddenError("ajeno") })

            await expect(proyectoService.asociarPerfil(idColectivo, proyecto._id, perfil._id)).rejects.toThrow(ForbiddenError)
            expect(perfilService.validarQueSonPropios).toHaveBeenCalledWith([perfil], idColectivo)
            expect(proyectoRepository.asociarPerfil).not.toHaveBeenCalled()
        })
    })

    describe("validarDuenio", () => {
        test("devuelve el proyecto si es del colectivo, para no buscarlo de nuevo", async () => {
            const idColectivo = nuevoId()
            const proyecto = { _id: nuevoId(), id_colectivo: idColectivo }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.validarDuenio(proyecto._id, idColectivo)).resolves.toBe(proyecto)
        })

        //el id llega del token, o sea como string: equals compara contra el ObjectId igual
        test("tambien lo acepta si el id del colectivo viene como string", async () => {
            const idColectivo = nuevoId()
            const proyecto = { _id: nuevoId(), id_colectivo: idColectivo }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.validarDuenio(proyecto._id, String(idColectivo))).resolves.toBe(proyecto)
        })

        test("rechaza con ForbiddenError si el proyecto es de otro colectivo", async () => {
            const proyecto = { _id: nuevoId(), id_colectivo: nuevoId() }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.validarDuenio(proyecto._id, nuevoId())).rejects.toThrow(ForbiddenError)
        })

        //404 antes que 403: si el proyecto no existe, no hay dueño que comparar
        test("rechaza con NotFoundError si el proyecto no existe", async () => {
            proyectoRepository.obtenerPorId.mockResolvedValue(null)

            await expect(proyectoService.validarDuenio(nuevoId(), nuevoId())).rejects.toThrow(NotFoundError)
        })
    })

    describe("asociarPerfil y desasociarPerfil", () => {
        test("asocia el perfil si el proyecto es del colectivo", async () => {
            const idColectivo = nuevoId()
            const idPerfil = nuevoId()
            const proyecto = { _id: nuevoId(), id_colectivo: idColectivo, perfilesRequeridos: [] }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil })
            proyectoRepository.asociarPerfil.mockResolvedValue(proyecto)

            await proyectoService.asociarPerfil(idColectivo, proyecto._id, idPerfil)

            expect(proyectoRepository.asociarPerfil).toHaveBeenCalledWith(proyecto._id, idPerfil)
        })

        test("no asocia nada en un proyecto de otro colectivo", async () => {
            const proyecto = { _id: nuevoId(), id_colectivo: nuevoId(), perfilesRequeridos: [] }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.asociarPerfil(nuevoId(), proyecto._id, nuevoId()))
                .rejects.toThrow(ForbiddenError)
            expect(proyectoRepository.asociarPerfil).not.toHaveBeenCalled()
        })

        test("no asocia un perfil que ya pertenece a otro proyecto", async () => {
            const idColectivo = nuevoId()
            const idPerfil = nuevoId()
            const proyecto = { _id: nuevoId(), id_colectivo: idColectivo, perfilesRequeridos: [] }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil })
            proyectoRepository.obtenerProyectosPorPerfiles.mockResolvedValue([
                { _id: nuevoId(), titulo: "Otro proyecto", perfilesRequeridos: [idPerfil] },
            ])

            await expect(proyectoService.asociarPerfil(idColectivo, proyecto._id, idPerfil))
                .rejects.toThrow(ConflictError)
            expect(proyectoRepository.asociarPerfil).not.toHaveBeenCalled()
        })

        /*
        asociar es idempotente (PUT): si el perfil ya esta en este mismo proyecto no es conflicto.
        el id del proyecto llega de la URL como string y el de mongo es ObjectId
        */
        test("vuelve a asociar sin error un perfil que ya está en el mismo proyecto", async () => {
            const idColectivo = nuevoId()
            const idPerfil = nuevoId()
            const proyecto = { _id: nuevoId(), id_colectivo: idColectivo, titulo: "Portal", perfilesRequeridos: [idPerfil] }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)
            perfilService.obtenerPorId.mockResolvedValue({ _id: idPerfil })
            proyectoRepository.obtenerProyectosPorPerfiles.mockResolvedValue([proyecto])
            proyectoRepository.asociarPerfil.mockResolvedValue(proyecto)

            await proyectoService.asociarPerfil(idColectivo, String(proyecto._id), String(idPerfil))

            expect(proyectoRepository.asociarPerfil).toHaveBeenCalledWith(String(proyecto._id), String(idPerfil))
        })

        test("no desasocia nada en un proyecto de otro colectivo", async () => {
            const proyecto = { _id: nuevoId(), id_colectivo: nuevoId(), perfilesRequeridos: [] }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.desasociarPerfil(nuevoId(), proyecto._id, nuevoId()))
                .rejects.toThrow(ForbiddenError)
            expect(proyectoRepository.desasociarPerfil).not.toHaveBeenCalled()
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

        /*
        el proyecto existe, lo que falta es el permiso: eso es 403 y no 404. antes era un 404
        porque sin login no habia a quien negarle nada
        */
        test("rechaza con ForbiddenError si el proyecto es de otro colectivo", async () => {
            const proyecto = { _id: nuevoId(), titulo: "Portal", id_colectivo: nuevoId(), finalizado: false }
            proyectoRepository.obtenerPorId.mockResolvedValue(proyecto)

            await expect(proyectoService.cambiarEstado(colectivo, proyecto._id, true)).rejects.toThrow(ForbiddenError)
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
        const paginaVacia = { documentos: [], page: 1, limit: 5, total: 0, totalPages: 0 }
        let colectivoRepository
        let habilidadRepository

        beforeEach(() => {
            proyectoRepository.buscarPaginado = jest.fn().mockResolvedValue(paginaVacia)
            colectivoRepository = { idsPorNombre: jest.fn().mockResolvedValue([]) }
            habilidadRepository = { idsPorTitulo: jest.fn().mockResolvedValue([]) }
            perfilService.idsAbiertos = jest.fn().mockResolvedValue([])
            perfilService.idsConAlgunaHabilidad = jest.fn().mockResolvedValue([])
            proyectoService = new ProyectoService({
                proyectoRepository, perfilService, colaboradoraService, notificacionService,
                colectivoRepository, habilidadRepository,
            })
        })

        test("sin filtros devuelve la página pedida como DTO, con sus datos de paginación", async () => {
            proyectoRepository.buscarPaginado.mockResolvedValue({
                documentos: [{ ...proyecto, eliminado: false }], page: 2, limit: 1, total: 3, totalPages: 3,
            })

            await expect(proyectoService.obtenerTodos({}, 2, 1)).resolves.toEqual({
                data: [proyecto], page: 2, limit: 1, total: 3, totalPages: 3,
            })
            expect(proyectoRepository.buscarPaginado).toHaveBeenCalledWith([], 2, 1)
        })

        //compatibles: solo proyectos en curso con un perfil que cubre y que esta abierto
        test("con cuentaGit filtra por perfiles cubiertos con la búsqueda abierta y proyectos en curso", async () => {
            const abierto = { _id: nuevoId(), estadoPostulaciones: "abiertas" }
            const cerrado = { _id: nuevoId(), estadoPostulaciones: "cerradas" }
            const vencido = { _id: nuevoId(), estadoPostulaciones: "abiertas", fechaFinPostulaciones: new Date(2020, 0, 1) }
            colaboradoraService.obtenerPorCuentaGit = jest.fn().mockResolvedValue({ habilidades: [] })
            perfilService.perfilesCubiertosPorHabilidades = jest.fn().mockResolvedValue([abierto, cerrado, vencido])

            await proyectoService.obtenerTodos({ cuentaGit: "lucia-dev" }, 1, 5)

            expect(proyectoRepository.buscarPaginado).toHaveBeenCalledWith(
                [{ finalizado: false, perfilesRequeridos: { $in: [abierto._id] } }], 1, 5
            )
        })

        test("abiertos filtra por proyectos en curso con algún perfil abierto", async () => {
            const ids = [nuevoId()]
            perfilService.idsAbiertos.mockResolvedValue(ids)

            await proyectoService.obtenerTodos({ abiertos: true }, 1, 5)

            expect(proyectoRepository.buscarPaginado).toHaveBeenCalledWith(
                [{ finalizado: false, perfilesRequeridos: { $in: ids } }], 1, 5
            )
        })

        //busca en el titulo, la descripcion, el nombre del colectivo y las habilidades
        test("q busca en título, descripción, colectivo y habilidades, sin distinguir tildes", async () => {
            const idColectivo = nuevoId()
            const idHabilidad = nuevoId()
            const idPerfil = nuevoId()
            colectivoRepository.idsPorNombre.mockResolvedValue([idColectivo])
            habilidadRepository.idsPorTitulo.mockResolvedValue([idHabilidad])
            perfilService.idsConAlgunaHabilidad.mockResolvedValue([idPerfil])

            await proyectoService.obtenerTodos({ q: "  Mamá " }, 1, 5)

            const [[condiciones]] = proyectoRepository.buscarPaginado.mock.calls
            const [{ $or: alternativas }] = condiciones
            const regex = alternativas[0].titulo
            expect(regex.test("Comedor de mama")).toBe(true)
            expect(regex.test("MAMÁ")).toBe(true)
            expect(regex.test("mapa")).toBe(false)
            expect(alternativas).toEqual([
                { titulo: regex },
                { descripcion: regex },
                { id_colectivo: { $in: [idColectivo] } },
                { perfilesRequeridos: { $in: [idPerfil] } },
            ])
            expect(perfilService.idsConAlgunaHabilidad).toHaveBeenCalledWith([idHabilidad])
        })

        test("un q vacío o con espacios no filtra", async () => {
            await proyectoService.obtenerTodos({ q: "   " }, 1, 5)

            expect(proyectoRepository.buscarPaginado).toHaveBeenCalledWith([], 1, 5)
            expect(colectivoRepository.idsPorNombre).not.toHaveBeenCalled()
        })

        //el texto se escapa: no se puede inyectar una expresion regular
        test("q trata los caracteres especiales como texto", async () => {
            await proyectoService.obtenerTodos({ q: "c++ (beta)" }, 1, 5)

            const [[[{ $or: [{ titulo: regex }] }]]] = proyectoRepository.buscarPaginado.mock.calls
            expect(regex.test("curso de c++ (beta)")).toBe(true)
            expect(regex.test("cc beta")).toBe(false)
        })

        //el listado viene con el colectivo poblado: el id sigue siendo el id y se suma el nombre
        test("el DTO del listado trae el nombre del colectivo sin cambiar id_colectivo", async () => {
            const idColectivo = nuevoId()
            proyectoRepository.buscarPaginado.mockResolvedValue({
                documentos: [{ ...proyecto, id_colectivo: { _id: idColectivo, nombre: "Fundación" } }],
                page: 1, limit: 5, total: 1, totalPages: 1,
            })

            const { data: [dto] } = await proyectoService.obtenerTodos({}, 1, 5)

            expect(dto.id_colectivo).toBe(idColectivo)
            expect(dto.colectivo).toEqual({ _id: idColectivo, nombre: "Fundación" })
        })

        test("los filtros se combinan", async () => {
            perfilService.idsAbiertos.mockResolvedValue([])

            await proyectoService.obtenerTodos({ abiertos: true, q: "portal" }, 1, 5)

            const [[condiciones]] = proyectoRepository.buscarPaginado.mock.calls
            expect(condiciones).toHaveLength(2)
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
