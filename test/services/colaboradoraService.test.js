import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { ColaboradoraService } from "../../src/services/colaboradoraService.js"
import { NotFoundError, ConflictError, ForbiddenError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

describe("ColaboradoraService", () => {
    let colaboradoraRepository
    let proyectoService
    let habilidadService
    let perfilService
    let notificacionService
    let usuarioService
    let colaboradoraService

    beforeEach(() => {
        colaboradoraRepository = {
            guardar: jest.fn(),
            obtenerTodos: jest.fn(),
            obtenerPorCuentaGit: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerPorHabilidades: jest.fn(),
            eliminar: jest.fn(),
            actualizar: jest.fn(),
        }
        proyectoService = { obtenerProyectosPorPerfiles: jest.fn() }
        habilidadService = { resolverCodigos: jest.fn() }
        //por defecto no cubre ningun perfil, asi que el alta no dispara avisos
        perfilService = { perfilesCubiertosPorHabilidades: jest.fn().mockResolvedValue([]), obtenerPorId: jest.fn() }
        notificacionService = { crearParaColectivo: jest.fn().mockResolvedValue({ _id: "n1" }) }
        usuarioService = {
            validarDisponible: jest.fn().mockResolvedValue(undefined),
            crear: jest.fn().mockResolvedValue({ _id: "u1" }),
        }
        colaboradoraService = new ColaboradoraService({
            colaboradoraRepository, proyectoService, habilidadService, perfilService, notificacionService,
            usuarioService,
        })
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

    describe("crear: credenciales", () => {
        const datosColaboradora = {
            nombreFantasia: "Lu Codea",
            cuentaGit: "lucia-dev",
            habilidades: ["React"],
            aceptaNotificaciones: true,
            password: "codigo123",
        }

        beforeEach(() => {
            habilidadService.resolverCodigos.mockResolvedValue(["h1"])
            colaboradoraRepository.guardar.mockResolvedValue({ _id: "col1", cuentaGit: "lucia-dev", habilidades: ["h1"] })
            colaboradoraRepository.eliminar.mockResolvedValue({ _id: "col1", eliminado: true })
        })

        test("le crea el usuario con la cuenta git como nombre por defecto", async () => {
            await colaboradoraService.crear(datosColaboradora)

            expect(usuarioService.crear).toHaveBeenCalledWith({
                usuario: "lucia-dev",
                password: "codigo123",
                rol: "colaboradora",
                id_duenio: "col1",
            })
        })

        test("respeta el nombre de usuario si lo manda", async () => {
            await colaboradoraService.crear({ ...datosColaboradora, usuario: "lu" })

            expect(usuarioService.validarDisponible).toHaveBeenCalledWith("lu")
            expect(usuarioService.crear).toHaveBeenCalledWith(expect.objectContaining({ usuario: "lu" }))
        })

        //validar antes de escribir: el caso frecuente no deja una colaboradora sin credenciales
        test("no guarda nada si el nombre de usuario está tomado", async () => {
            usuarioService.validarDisponible.mockRejectedValue(new ConflictError("Ya existe el usuario lucia-dev"))

            await expect(colaboradoraService.crear(datosColaboradora)).rejects.toThrow(ConflictError)
            expect(colaboradoraRepository.guardar).not.toHaveBeenCalled()
        })

        /*
        el alta son dos escrituras y no hay transaccion: si la segunda falla, la primera se
        compensa con la baja logica. y no se avisa a nadie de un alta que no se completo
        */
        test("si falla el alta del usuario, da de baja a la colaboradora y no notifica", async () => {
            usuarioService.crear.mockRejectedValue(new ConflictError("Ya existe el usuario lucia-dev"))

            await expect(colaboradoraService.crear(datosColaboradora)).rejects.toThrow(ConflictError)
            expect(colaboradoraRepository.eliminar).toHaveBeenCalledWith("col1")
            expect(notificacionService.crearParaColectivo).not.toHaveBeenCalled()
        })

        test("el DTO no devuelve las credenciales", async () => {
            const dto = await colaboradoraService.crear(datosColaboradora)

            expect(dto).not.toHaveProperty("password")
            expect(dto).not.toHaveProperty("usuario")
        })
    })

    describe("obtenerTodos: datos de contacto", () => {
        const lucia = {
            _id: nuevoId(), nombreFantasia: "Lu Codea", cuentaGit: "lucia-dev",
            nombre: "Lucía", apellido: "Fernández", habilidades: ["h1"],
            pronombres: ["ella"], presentacion: "Dev", aceptaNotificaciones: true,
        }
        const pixel = {
            _id: nuevoId(), nombreFantasia: "Pixel", cuentaGit: "pixel-ux",
            habilidades: ["h2"], pronombres: ["elle"], aceptaNotificaciones: true,
        }

        beforeEach(() => {
            colaboradoraRepository.obtenerTodos.mockResolvedValue([lucia, pixel])
        })

        /*
        el enunciado libera los datos de contacto recien cuando la postulacion es aceptada,
        asi que la misma consulta devuelve filas distintas segun quien pregunte
        */
        test("muestra el contacto solo de las cuentas habilitadas", async () => {
            const [conContacto, sinContacto] = await colaboradoraService.obtenerTodos(undefined, ["lucia-dev"])

            expect(conContacto.cuentaGit).toBe("lucia-dev")
            expect(conContacto.nombre).toBe("Lucía")
            expect(conContacto.apellido).toBe("Fernández")

            expect(sinContacto).not.toHaveProperty("cuentaGit")
            expect(sinContacto).not.toHaveProperty("nombre")
            expect(sinContacto).not.toHaveProperty("apellido")
        })

        //lo que queda alcanza para buscarla por perfil y para escribirle: el mensaje usa el _id
        test("la fila sin contacto conserva lo que necesita la búsqueda", async () => {
            const [, sinContacto] = await colaboradoraService.obtenerTodos(undefined, ["lucia-dev"])

            expect(sinContacto._id).toBe(pixel._id)
            expect(sinContacto.nombreFantasia).toBe("Pixel")
            expect(sinContacto.habilidades).toEqual(["h2"])
            expect(sinContacto.pronombres).toEqual(["elle"])
        })

        test("sin cuentas habilitadas ninguna muestra contacto", async () => {
            const colaboradoras = await colaboradoraService.obtenerTodos()

            colaboradoras.forEach(colaboradora => expect(colaboradora).not.toHaveProperty("cuentaGit"))
        })

        test("la regla es la misma en la búsqueda por perfil", async () => {
            const perfil = { _id: nuevoId(), habilidadesRequeridas: ["h1"] }
            perfilService.obtenerPorId.mockResolvedValue(perfil)
            colaboradoraRepository.obtenerPorHabilidades.mockResolvedValue([lucia, pixel])

            const [conContacto, sinContacto] = await colaboradoraService.obtenerTodos(perfil._id, ["lucia-dev"])

            expect(colaboradoraRepository.obtenerPorHabilidades).toHaveBeenCalledWith(["h1"])
            expect(conContacto.cuentaGit).toBe("lucia-dev")
            expect(sinContacto).not.toHaveProperty("cuentaGit")
        })
    })

    describe("obtenerDTOPorId: datos de contacto", () => {
        const lucia = {
            _id: nuevoId(), nombreFantasia: "Lu Codea", cuentaGit: "lucia-dev",
            nombre: "Lucía", apellido: "Fernández", habilidades: ["h1"],
            pronombres: ["ella"], presentacion: "Dev", aceptaNotificaciones: true, eliminado: false,
        }

        beforeEach(() => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue(lucia)
        })

        //ella misma, o un colectivo que la acepto: su cuentaGit viene entre las habilitadas
        test("con la cuenta habilitada devuelve el DTO completo", async () => {
            const colaboradora = await colaboradoraService.obtenerDTOPorId(String(lucia._id), ["lucia-dev"])

            expect(colaboradoraRepository.obtenerPorId).toHaveBeenCalledWith(String(lucia._id))
            expect(colaboradora.cuentaGit).toBe("lucia-dev")
            expect(colaboradora.nombre).toBe("Lucía")
            expect(colaboradora.apellido).toBe("Fernández")
        })

        test("sin la cuenta habilitada devuelve el DTO sin contacto", async () => {
            const colaboradora = await colaboradoraService.obtenerDTOPorId(String(lucia._id), ["pixel-ux"])

            expect(colaboradora).not.toHaveProperty("cuentaGit")
            expect(colaboradora).not.toHaveProperty("nombre")
            expect(colaboradora).not.toHaveProperty("apellido")
            expect(colaboradora.nombreFantasia).toBe("Lu Codea")
            expect(colaboradora.habilidades).toEqual(["h1"])
        })

        test("sin cuentas habilitadas no muestra contacto", async () => {
            const colaboradora = await colaboradoraService.obtenerDTOPorId(String(lucia._id))

            expect(colaboradora).not.toHaveProperty("cuentaGit")
        })

        test("rechaza con NotFoundError si no existe", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue(null)

            await expect(colaboradoraService.obtenerDTOPorId(String(nuevoId()), [])).rejects.toThrow(NotFoundError)
        })

        test("rechaza con NotFoundError si está eliminada", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue({ ...lucia, eliminado: true })

            await expect(colaboradoraService.obtenerDTOPorId(String(lucia._id), ["lucia-dev"])).rejects.toThrow(NotFoundError)
        })

        //un id mal formado no llega a mongo: seria un CastError y saldria como 500
        test("un id que no es ObjectId es NotFoundError sin consultar el repositorio", async () => {
            await expect(colaboradoraService.obtenerDTOPorId("no-es-un-id", [])).rejects.toThrow(NotFoundError)
            expect(colaboradoraRepository.obtenerPorId).not.toHaveBeenCalled()
        })
    })

    describe("obtenerCompatiblesConPerfil", () => {
        test("busca por las habilidades requeridas del perfil y devuelve las entidades", async () => {
            const compatibles = [{ _id: "col1", cuentaGit: "lucia-dev" }]
            colaboradoraRepository.obtenerPorHabilidades.mockResolvedValue(compatibles)

            const resultado = await colaboradoraService.obtenerCompatiblesConPerfil({ habilidadesRequeridas: ["h1"] })

            expect(colaboradoraRepository.obtenerPorHabilidades).toHaveBeenCalledWith(["h1"])
            expect(resultado).toBe(compatibles)
        })
    })

    describe("notificarColaboradoraNueva", () => {
        const idColectivo = nuevoId()
        //ids de verdad: perfilesCubiertosDe compara con .equals()
        const frontend = { _id: nuevoId(), descripcion: "Desarrollo frontend con React" }
        const ux = { _id: nuevoId(), descripcion: "Diseño de experiencia de usuario" }
        const proyecto = {
            _id: nuevoId(),
            titulo: "Portal de donaciones",
            id_colectivo: idColectivo,
            finalizado: false,
            perfilesRequeridos: [frontend._id, ux._id],
        }
        const lucia = { _id: nuevoId(), cuentaGit: "lucia-dev", habilidades: [nuevoId()] }

        test("avisa al colectivo por cada perfil del proyecto que la colaboradora cubre", async () => {
            perfilService.perfilesCubiertosPorHabilidades.mockResolvedValue([frontend, ux])
            proyectoService.obtenerProyectosPorPerfiles.mockResolvedValue([proyecto])

            await colaboradoraService.notificarColaboradoraNueva(lucia)

            expect(proyectoService.obtenerProyectosPorPerfiles).toHaveBeenCalledWith([frontend._id, ux._id])
            expect(notificacionService.crearParaColectivo).toHaveBeenCalledTimes(2)
            expect(notificacionService.crearParaColectivo).toHaveBeenCalledWith(
                idColectivo,
                expect.objectContaining({
                    contenido: "Nueva colaboradora lucia-dev compatible con el perfil Desarrollo frontend con React del proyecto Portal de donaciones",
                })
            )
        })

        test("no avisa de un perfil del proyecto que la colaboradora no cubre", async () => {
            perfilService.perfilesCubiertosPorHabilidades.mockResolvedValue([frontend])
            proyectoService.obtenerProyectosPorPerfiles.mockResolvedValue([proyecto])

            await colaboradoraService.notificarColaboradoraNueva(lucia)

            expect(notificacionService.crearParaColectivo).toHaveBeenCalledTimes(1)
        })

        test("saltea los proyectos finalizados", async () => {
            perfilService.perfilesCubiertosPorHabilidades.mockResolvedValue([frontend])
            proyectoService.obtenerProyectosPorPerfiles.mockResolvedValue([{ ...proyecto, finalizado: true }])

            await colaboradoraService.notificarColaboradoraNueva(lucia)

            expect(notificacionService.crearParaColectivo).not.toHaveBeenCalled()
        })

        test("no busca proyectos si no cubre ningún perfil", async () => {
            perfilService.perfilesCubiertosPorHabilidades.mockResolvedValue([])

            await colaboradoraService.notificarColaboradoraNueva(lucia)

            expect(proyectoService.obtenerProyectosPorPerfiles).not.toHaveBeenCalled()
            expect(notificacionService.crearParaColectivo).not.toHaveBeenCalled()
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

    describe("modificar", () => {
        const datosEdicion = {
            nombreFantasia: "Lu Codea",
            nombre: "Lucia",
            apellido: "Fernandez",
            habilidades: ["JS", "MONGO"],
            pronombres: ["ella"],
            presentacion: "Dev backend",
            aceptaNotificaciones: false,
        }

        test("traduce los codigos de habilidad y actualiza los campos editables", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue({ _id: "col1", cuentaGit: "lucia-dev", eliminado: false })
            habilidadService.resolverCodigos.mockResolvedValue(["h1", "h2"])
            colaboradoraRepository.actualizar.mockResolvedValue({
                _id: "col1", cuentaGit: "lucia-dev", ...datosEdicion, habilidades: ["h1", "h2"],
            })

            const resultado = await colaboradoraService.modificar("col1", "col1", datosEdicion)

            expect(habilidadService.resolverCodigos).toHaveBeenCalledWith(["JS", "MONGO"])
            //la cuentaGit no viaja al update: es el campo que el PUT deja afuera
            expect(colaboradoraRepository.actualizar).toHaveBeenCalledWith("col1", {
                nombreFantasia: "Lu Codea",
                nombre: "Lucia",
                apellido: "Fernandez",
                habilidades: ["h1", "h2"],
                pronombres: ["ella"],
                presentacion: "Dev backend",
                aceptaNotificaciones: false,
            })
            //el DTO completo: es ella misma editando lo suyo, el contacto le corresponde
            expect(resultado.cuentaGit).toBe("lucia-dev")
        })

        test("borra los campos opcionales que no vienen en el body", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue({ _id: "col1", eliminado: false })
            habilidadService.resolverCodigos.mockResolvedValue(["h1"])
            colaboradoraRepository.actualizar.mockResolvedValue({ _id: "col1" })

            await colaboradoraService.modificar("col1", "col1", {
                nombreFantasia: "Lu Codea",
                habilidades: ["JS"],
                aceptaNotificaciones: true,
            })

            //null y [], no undefined: findByIdAndUpdate descarta las claves undefined y dejaria el valor viejo
            expect(colaboradoraRepository.actualizar).toHaveBeenCalledWith("col1", {
                nombreFantasia: "Lu Codea",
                nombre: null,
                apellido: null,
                habilidades: ["h1"],
                pronombres: [],
                presentacion: null,
                aceptaNotificaciones: true,
            })
        })

        test("rechaza con ForbiddenError si el id de la URL no es el del token", async () => {
            await expect(colaboradoraService.modificar("col1", "col2", datosEdicion)).rejects.toThrow(ForbiddenError)
            expect(colaboradoraRepository.obtenerPorId).not.toHaveBeenCalled()
            expect(colaboradoraRepository.actualizar).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si la colaboradora esta dada de baja", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue({ _id: "col1", eliminado: true })

            await expect(colaboradoraService.modificar("col1", "col1", datosEdicion)).rejects.toThrow(NotFoundError)
            expect(colaboradoraRepository.actualizar).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si algun codigo de habilidad no existe", async () => {
            colaboradoraRepository.obtenerPorId.mockResolvedValue({ _id: "col1", eliminado: false })
            habilidadService.resolverCodigos.mockRejectedValue(new NotFoundError("No existen las habilidades con codigo XX"))

            await expect(colaboradoraService.modificar("col1", "col1", datosEdicion)).rejects.toThrow(NotFoundError)
            expect(colaboradoraRepository.actualizar).not.toHaveBeenCalled()
        })
    })
})
