import { jest } from "@jest/globals"
import { ColectivoService } from "../../src/services/colectivoService.js"
import { NotFoundError, ConflictError, ForbiddenError } from "../../src/errors/AppError.js"

describe("ColectivoService", () => {
    let colectivoRepository
    let proyectoService
    let ubicacionService
    let colaboracionService
    let usuarioService
    let colectivoService

    const datosColectivo = {
        nombre: "Mujeres Tech",
        descripcion: "Comunidad",
        ubicacion: { idLocalidad: "1401401002", direccion: "Calle 123" },
        tipo: "ONG",
    }

    beforeEach(() => {
        colectivoRepository = { guardar: jest.fn(), obtenerTodosPaginado: jest.fn(), obtenerPorId: jest.fn(), eliminar: jest.fn(), actualizar: jest.fn() }
        proyectoService = { crear: jest.fn(), cambiarEstado: jest.fn(), toDTO: jest.fn(proyecto => proyecto) }
        ubicacionService = { obtenerTodasLocalidades: jest.fn() }
        //colectivoService no lo usa, pero sin el mock el constructor instancia el de verdad
        colaboracionService = {}
        usuarioService = {
            validarDisponible: jest.fn().mockResolvedValue(undefined),
            crear: jest.fn().mockResolvedValue({ _id: "u1" }),
        }
        colectivoService = new ColectivoService({
            colectivoRepository, proyectoService, ubicacionService, colaboracionService, usuarioService,
        })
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

    describe("crear: credenciales", () => {
        const datosRegistro = { ...datosColectivo, usuario: "mujeres-tech", password: "codigo123" }
        const guardado = { _id: "c1", nombre: "Mujeres Tech", descripcion: "Comunidad", ubicacion: datosColectivo.ubicacion, tipo: "ONG" }

        beforeEach(() => {
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "1401401002" }])
            colectivoRepository.guardar.mockResolvedValue(guardado)
            colectivoRepository.eliminar.mockResolvedValue({ ...guardado, eliminado: true })
        })

        test("le crea el usuario con el rol colectivo y el id del colectivo guardado", async () => {
            await colectivoService.crear(datosRegistro)

            expect(usuarioService.validarDisponible).toHaveBeenCalledWith("mujeres-tech")
            expect(usuarioService.crear).toHaveBeenCalledWith({
                usuario: "mujeres-tech",
                password: "codigo123",
                rol: "colectivo",
                id_duenio: "c1",
            })
        })

        //validar antes de escribir: el caso frecuente no deja un colectivo sin credenciales
        test("no guarda nada si el nombre de usuario está tomado", async () => {
            usuarioService.validarDisponible.mockRejectedValue(new ConflictError("Ya existe el usuario mujeres-tech"))

            await expect(colectivoService.crear(datosRegistro)).rejects.toThrow(ConflictError)
            expect(colectivoRepository.guardar).not.toHaveBeenCalled()
        })

        /*
        el alta son dos escrituras y no hay transaccion: si la segunda falla, la primera se
        compensa con la baja logica, porque un colectivo al que nadie puede entrar no sirve
        */
        test("si falla el alta del usuario, da de baja el colectivo", async () => {
            usuarioService.crear.mockRejectedValue(new ConflictError("Ya existe el usuario mujeres-tech"))

            await expect(colectivoService.crear(datosRegistro)).rejects.toThrow(ConflictError)
            expect(colectivoRepository.eliminar).toHaveBeenCalledWith("c1")
        })

        test("el DTO no devuelve las credenciales", async () => {
            const dto = await colectivoService.crear(datosRegistro)

            expect(dto).not.toHaveProperty("password")
            expect(dto).not.toHaveProperty("usuario")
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

    describe("buscarPorId", () => {
        test("rechaza con NotFoundError si el colectivo está eliminado", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: "c1", eliminado: true })

            await expect(colectivoService.buscarPorId("c1")).rejects.toThrow(NotFoundError)
        })

        test("devuelve la entidad del colectivo para uso interno", async () => {
            const colectivo = { _id: "c1", nombre: "Mujeres Tech", eliminado: false }
            colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)

            await expect(colectivoService.buscarPorId("c1")).resolves.toBe(colectivo)
        })
    })

    describe("obtenerPorId", () => {
        const id = "64b7f0000000000000000001"

        //el detalle es el mismo DTO del listado: sin campos internos como eliminado
        test("devuelve el DTO del colectivo", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({
                _id: id, nombre: "Mujeres Tech", descripcion: "Comunidad",
                ubicacion: { idLocalidad: "1401401002", direccion: "Calle 123" },
                tipo: "ONG", eliminado: false,
            })

            await expect(colectivoService.obtenerPorId(id)).resolves.toEqual({
                _id: id, nombre: "Mujeres Tech", descripcion: "Comunidad",
                ubicacion: { idLocalidad: "1401401002", direccion: "Calle 123" },
                tipo: "ONG",
            })
        })

        test("rechaza con NotFoundError si no existe", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue(null)

            await expect(colectivoService.obtenerPorId(id)).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminado", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: id, eliminado: true })

            await expect(colectivoService.obtenerPorId(id)).rejects.toThrow(NotFoundError)
        })

        //un id mal formado no llega a mongo: seria un CastError y saldria como 500
        test("un id que no es ObjectId es NotFoundError sin consultar el repositorio", async () => {
            await expect(colectivoService.obtenerPorId("no-es-un-id")).rejects.toThrow(NotFoundError)
            expect(colectivoRepository.obtenerPorId).not.toHaveBeenCalled()
        })
    })

    describe("obtenerProyectos", () => {
        const id = "64b7f0000000000000000001"

        beforeEach(() => {
            proyectoService.obtenerPorColectivoPaginado = jest.fn()
        })

        test("devuelve la página pedida con sus datos de paginación", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: id, eliminado: false })
            const pagina = {
                data: [{ _id: "p1", titulo: "Portal" }, { _id: "p2", titulo: "Mapa", finalizado: true }],
                page: 2, limit: 2, total: 5, totalPages: 3,
            }
            proyectoService.obtenerPorColectivoPaginado.mockResolvedValue(pagina)

            const resultado = await colectivoService.obtenerProyectos(id, 2, 2)

            expect(proyectoService.obtenerPorColectivoPaginado).toHaveBeenCalledWith(id, 2, 2)
            expect(resultado).toEqual(pagina)
        })

        test("un colectivo sin proyectos devuelve una página vacía", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: id, eliminado: false })
            const vacia = { data: [], page: 1, limit: 5, total: 0, totalPages: 0 }
            proyectoService.obtenerPorColectivoPaginado.mockResolvedValue(vacia)

            await expect(colectivoService.obtenerProyectos(id, 1, 5)).resolves.toEqual(vacia)
        })

        //404 antes de buscar proyectos: si el colectivo no existe, no hay de quien listar
        test("rechaza con NotFoundError si el colectivo no existe, sin buscar proyectos", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue(null)

            await expect(colectivoService.obtenerProyectos(id, 1, 5)).rejects.toThrow(NotFoundError)
            expect(proyectoService.obtenerPorColectivoPaginado).not.toHaveBeenCalled()
        })

        test("un id que no es ObjectId es NotFoundError sin consultar nada", async () => {
            await expect(colectivoService.obtenerProyectos("no-es-un-id", 1, 5)).rejects.toThrow(NotFoundError)
            expect(colectivoRepository.obtenerPorId).not.toHaveBeenCalled()
            expect(proyectoService.obtenerPorColectivoPaginado).not.toHaveBeenCalled()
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

    describe("modificar", () => {
        const datosEdicion = {
            descripcion: "Comunidad renovada",
            ubicacion: { idLocalidad: "1401401002", direccion: "Calle 456" },
            tipo: "fundacion",
        }

        test("actualiza solo los campos editables y devuelve el DTO", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: "c1", nombre: "Mujeres Tech", eliminado: false })
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "1401401002" }])
            const actualizado = { _id: "c1", nombre: "Mujeres Tech", ...datosEdicion }
            colectivoRepository.actualizar.mockResolvedValue(actualizado)

            const resultado = await colectivoService.modificar("c1", "c1", datosEdicion)

            //el nombre no viaja al update: es el campo que el PUT deja afuera
            expect(colectivoRepository.actualizar).toHaveBeenCalledWith("c1", {
                descripcion: "Comunidad renovada",
                ubicacion: datosEdicion.ubicacion,
                tipo: "fundacion",
            })
            expect(resultado).toEqual(actualizado)
        })

        test("rechaza con ForbiddenError si el id de la URL no es el del token", async () => {
            await expect(colectivoService.modificar("c1", "c2", datosEdicion)).rejects.toThrow(ForbiddenError)
            //corta antes de ir a la base: un :id que no sea un ObjectId valido no llega a Mongo
            expect(colectivoRepository.obtenerPorId).not.toHaveBeenCalled()
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si el colectivo esta dado de baja", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: "c1", eliminado: true })

            await expect(colectivoService.modificar("c1", "c1", datosEdicion)).rejects.toThrow(NotFoundError)
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si la localidad no existe", async () => {
            colectivoRepository.obtenerPorId.mockResolvedValue({ _id: "c1", eliminado: false })
            ubicacionService.obtenerTodasLocalidades.mockResolvedValue([{ id: "9999999999" }])

            await expect(colectivoService.modificar("c1", "c1", datosEdicion)).rejects.toThrow(NotFoundError)
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled()
        })
    })
})
