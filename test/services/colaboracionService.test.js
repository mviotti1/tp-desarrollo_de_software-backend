import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { ColaboracionService } from "../../src/services/colaboracionService.js"
import { Colaboradora } from "../../src/domain/colaboradora.js"
import { ConflictError, NotFoundError, UnprocessableEntityError, ForbiddenError } from "../../src/errors/AppError.js"

const nuevoId = () => new mongoose.Types.ObjectId()

//una colaboracion de mongoose se convierte en objeto plano con toObject()
const colaboracionFalsa = datos => ({ ...datos, toObject: () => ({ ...datos }) })

describe("ColaboracionService", () => {
    const react = nuevoId()
    const node = nuevoId()
    const docker = nuevoId()

    let colaboracionRepository
    let proyectoService
    let colaboradoraService
    let colaboracionService

    //crea colaboradora con las variables solo como variacion
    const crearColaboradora = habilidades =>
        Object.assign(new Colaboradora("Lu Codea", "lucia-dev", "Lucía", "Fernández", habilidades, ["ella"], "Dev"), { _id: nuevoId() })

    beforeEach(() => {
        colaboracionRepository = {
            guardar: jest.fn(),
            obtener: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerPorProyecto: jest.fn(),
            obtenerPorProyectos: jest.fn(),
            obtenerPorColaboradora: jest.fn(),
            eliminar: jest.fn(),
        }
        proyectoService = {
            buscarPorId: jest.fn(),
            obtenerPerfiles: jest.fn(),
            obtenerPorColectivo: jest.fn(),
            validarDuenio: jest.fn(),
        }
        colaboradoraService = { obtenerPorCuentaGit: jest.fn() }
        colaboracionService = new ColaboracionService({ colaboracionRepository, proyectoService, colaboradoraService })
    })

    describe("validarColaboracion", () => {
        const proyecto = { _id: nuevoId(), finalizado: false }
        const backend = { _id: nuevoId(), habilidadesRequeridas: [react, node] }
        const devops = { _id: nuevoId(), habilidadesRequeridas: [docker] }

        beforeEach(() => {
            proyectoService.obtenerPerfiles.mockResolvedValue([backend, devops])
            colaboracionRepository.obtener.mockResolvedValue(null)
        })

        test("rechaza con ConflictError si el proyecto está finalizado", async () => {
            const colaboradora = crearColaboradora([react])

            await expect(colaboracionService.validarColaboracion({ ...proyecto, finalizado: true }, backend._id, colaboradora))
                .rejects.toThrow(ConflictError)
        })

        test("acepta si tiene todas las habilidades requeridas de ese perfil", async () => {
            const colaboradora = crearColaboradora([react, node])

            await expect(colaboracionService.validarColaboracion(proyecto, backend._id, colaboradora))
                .resolves.toBeUndefined()
        })

        test("rechaza con UnprocessableEntityError si cumple otro perfil del proyecto pero no ese", async () => {
            const colaboradora = crearColaboradora([docker])

            await expect(colaboracionService.validarColaboracion(proyecto, backend._id, colaboradora))
                .rejects.toThrow(UnprocessableEntityError)
        })

        test("rechaza con UnprocessableEntityError si cumple sólo una parte de las habilidades del perfil", async () => {
            const colaboradora = crearColaboradora([react])

            await expect(colaboracionService.validarColaboracion(proyecto, backend._id, colaboradora))
                .rejects.toThrow(UnprocessableEntityError)
        })

        test("rechaza con NotFoundError si el perfil no es de los que pide el proyecto", async () => {
            const colaboradora = crearColaboradora([react, node])

            await expect(colaboracionService.validarColaboracion(proyecto, nuevoId(), colaboradora))
                .rejects.toThrow(NotFoundError)
        })

        test("rechaza con ConflictError si ya está anotada en el proyecto", async () => {
            colaboracionRepository.obtener.mockResolvedValue({ _id: nuevoId() })
            const colaboradora = crearColaboradora([react, node])

            await expect(colaboracionService.validarColaboracion(proyecto, backend._id, colaboradora))
                .rejects.toThrow(ConflictError)
        })
    })

    describe("crear", () => {
        const idPerfil = nuevoId()

        //el proyecto pide ese perfil: es la precondicion de la colaboracion
        const prepararAlta = () => {
            const proyecto = { _id: nuevoId(), finalizado: false, perfilesRequeridos: [idPerfil] }
            const colaboradora = crearColaboradora([react])
            proyectoService.buscarPorId.mockResolvedValue(proyecto)
            proyectoService.obtenerPerfiles.mockResolvedValue([{ _id: idPerfil, habilidadesRequeridas: [react] }])
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
            colaboracionRepository.obtener.mockResolvedValue(null)
            return { proyecto, colaboradora }
        }

        test("guarda la colaboración con el proyecto, el perfil, la colaboradora y si es anónima", async () => {
            const { proyecto, colaboradora } = prepararAlta()
            const guardada = {
                _id: "c1",
                id_proyecto: proyecto._id,
                id_perfil: idPerfil,
                id_colaboradora: colaboradora._id,
                anonima: true,
            }
            colaboracionRepository.guardar.mockResolvedValue(guardada)

            const resultado = await colaboracionService.crear({
                proyectoId: proyecto._id, perfilId: idPerfil, cuentaGit: "lucia-dev", anonima: true,
            })

            expect(colaboracionRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id_proyecto: proyecto._id,
                    id_perfil: idPerfil,
                    id_colaboradora: colaboradora._id,
                    anonima: true,
                })
            )
            //la respuesta la recibe el colectivo que acepto: ve quien es aunque sea anonima
            expect(resultado).toEqual(guardada)
        })

        test("rechaza con NotFoundError si el perfil no es de ese proyecto", async () => {
            const { proyecto } = prepararAlta()

            await expect(colaboracionService.crear({
                proyectoId: proyecto._id, perfilId: nuevoId(), cuentaGit: "lucia-dev", anonima: false,
            })).rejects.toThrow(NotFoundError)
            expect(colaboracionRepository.guardar).not.toHaveBeenCalled()
        })
    })

    describe("eliminar", () => {
        const idColaboracion = nuevoId()
        const idColaboradora = nuevoId()
        const idProyecto = nuevoId()
        //quien pide la baja, tal como lo deja el middleware a partir del token
        const laColaboradora = { rol: "colaboradora", cuentaGit: "lucia-dev" }
        const elColectivo = { rol: "colectivo", id: String(nuevoId()) }

        const colaboracionDe = (anonima = true) =>
            ({ _id: idColaboracion, id_proyecto: idProyecto, id_colaboradora: idColaboradora, anonima, eliminado: false })

        test("da de baja la colaboracion y devuelve la entidad, no el DTO", async () => {
            const colaboracion = colaboracionDe()
            colaboracionRepository.obtenerPorId.mockResolvedValue(colaboracion)
            colaboracionRepository.eliminar.mockResolvedValue({ ...colaboracion, eliminado: true })
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: idColaboradora })

            const resultado = await colaboracionService.eliminar(laColaboradora, idColaboracion)

            expect(colaboracionRepository.eliminar).toHaveBeenCalledWith(idColaboracion)
            //el id_colaboradora tiene que sobrevivir aunque sea anonima: lo necesita el cupo
            expect(resultado.id_colaboradora).toBe(colaboracion.id_colaboradora)
        })

        test("rechaza con NotFoundError si no existe", async () => {
            colaboracionRepository.obtenerPorId.mockResolvedValue(null)

            await expect(colaboracionService.eliminar(laColaboradora, idColaboracion)).rejects.toThrow(NotFoundError)
            expect(colaboracionRepository.eliminar).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si ya estaba dada de baja", async () => {
            colaboracionRepository.obtenerPorId.mockResolvedValue({ _id: idColaboracion, eliminado: true })

            await expect(colaboracionService.eliminar(laColaboradora, idColaboracion)).rejects.toThrow(NotFoundError)
            expect(colaboracionRepository.eliminar).not.toHaveBeenCalled()
        })

        /*
        la baja es permanente, asi que solo la pueden pedir los dos que son parte: ella misma
        y el colectivo del proyecto
        */
        test("rechaza con ForbiddenError si la colaboracion es de otra colaboradora", async () => {
            colaboracionRepository.obtenerPorId.mockResolvedValue(colaboracionDe())
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: nuevoId() })

            await expect(colaboracionService.eliminar(laColaboradora, idColaboracion)).rejects.toThrow(ForbiddenError)
            expect(colaboracionRepository.eliminar).not.toHaveBeenCalled()
        })

        test("el colectivo dueno del proyecto puede darla de baja", async () => {
            const colaboracion = colaboracionDe()
            colaboracionRepository.obtenerPorId.mockResolvedValue(colaboracion)
            proyectoService.validarDuenio.mockResolvedValue({ _id: idProyecto })
            colaboracionRepository.eliminar.mockResolvedValue({ ...colaboracion, eliminado: true })

            await colaboracionService.eliminar(elColectivo, idColaboracion)

            expect(proyectoService.validarDuenio).toHaveBeenCalledWith(idProyecto, elColectivo.id)
            expect(colaboracionRepository.eliminar).toHaveBeenCalledWith(idColaboracion)
        })

        test("rechaza si el colectivo no es el dueno del proyecto", async () => {
            colaboracionRepository.obtenerPorId.mockResolvedValue(colaboracionDe())
            proyectoService.validarDuenio.mockRejectedValue(new ForbiddenError("No es del colectivo"))

            await expect(colaboracionService.eliminar(elColectivo, idColaboracion)).rejects.toThrow(ForbiddenError)
            expect(colaboracionRepository.eliminar).not.toHaveBeenCalled()
        })
    })

    describe("anonimato en los listados", () => {
        const idColaboradora = nuevoId()

        //la vista publica del proyecto: la anonima figura, pero sin decir quien la hizo
        test("en el listado publico una colaboracion anonima sale sin id_colaboradora", async () => {
            proyectoService.buscarPorId.mockResolvedValue({ _id: nuevoId() })
            colaboracionRepository.obtenerPorProyecto.mockResolvedValue([
                colaboracionFalsa({ anonima: true, id_colaboradora: idColaboradora }),
                colaboracionFalsa({ anonima: false, id_colaboradora: idColaboradora }),
            ])

            const [anonima, publica] = await colaboracionService.obtenerPorProyecto(nuevoId())

            expect(anonima.id_colaboradora).toBeNull()
            expect(publica.id_colaboradora).toBe(idColaboradora)
        })

        /*
        las propias estan todas y con su id: lo anonimo la esconde de los demas, no de ella
        misma. antes este listado era publico (/colaboradoras/:cuentaGit/colaboraciones) y por
        eso filtraba las anonimas
        */
        test("en sus propias colaboraciones se ven tambien las anonimas", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: idColaboradora })
            colaboracionRepository.obtenerPorColaboradora.mockResolvedValue([
                colaboracionFalsa({ anonima: true, id_colaboradora: idColaboradora }),
                colaboracionFalsa({ anonima: false, id_colaboradora: idColaboradora }),
            ])

            const colaboraciones = await colaboracionService.obtenerPorColaboradora("lucia-dev")

            expect(colaboraciones).toHaveLength(2)
            expect(colaboraciones.map(colaboracion => colaboracion.id_colaboradora))
                .toEqual([idColaboradora, idColaboradora])
        })

        /*
        el colectivo ve quien es cada una, incluso las anonimas: tuvo sus datos al aceptar la
        postulacion
        */
        test("el colectivo ve la identidad en las colaboraciones de sus proyectos", async () => {
            const idProyecto = nuevoId()
            proyectoService.obtenerPorColectivo.mockResolvedValue([{ _id: idProyecto }])
            colaboracionRepository.obtenerPorProyectos.mockResolvedValue([
                colaboracionFalsa({ anonima: true, id_colaboradora: idColaboradora }),
            ])

            const [colaboracion] = await colaboracionService.obtenerPorColectivo(nuevoId())

            expect(colaboracionRepository.obtenerPorProyectos).toHaveBeenCalledWith([idProyecto])
            expect(colaboracion.id_colaboradora).toBe(idColaboradora)
            expect(colaboracion.anonima).toBe(true)
        })
    })

    /*
    los listados vienen poblados (ver colaboracionRepository): el DTO conserva los id_* y suma
    los nombres, asi el cliente no baja listados enteros solo para traducir ids
    */
    describe("nombres en los listados", () => {
        const idProyecto = nuevoId()
        const idPerfil = nuevoId()
        const idColaboradora = nuevoId()
        const poblada = (anonima) => colaboracionFalsa({
            _id: nuevoId(),
            id_proyecto: { _id: idProyecto, titulo: "Portal", finalizado: false },
            id_perfil: { _id: idPerfil, descripcion: "Frontend" },
            id_colaboradora: { _id: idColaboradora, nombreFantasia: "Lu Codea" },
            anonima,
        })

        test("con la consulta poblada, el DTO trae ids y nombres", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: idColaboradora })
            colaboracionRepository.obtenerPorColaboradora.mockResolvedValue([poblada(false)])

            const [colaboracion] = await colaboracionService.obtenerPorColaboradora("lucia-dev")

            expect(colaboracion.id_proyecto).toBe(idProyecto)
            expect(colaboracion.id_perfil).toBe(idPerfil)
            expect(colaboracion.id_colaboradora).toBe(idColaboradora)
            expect(colaboracion.proyecto).toEqual({ _id: idProyecto, titulo: "Portal", finalizado: false })
            expect(colaboracion.perfil).toEqual({ _id: idPerfil, descripcion: "Frontend" })
            expect(colaboracion.colaboradora).toEqual({ _id: idColaboradora, nombreFantasia: "Lu Codea" })
        })

        //el anonimato tapa el nombre igual que el id, no solo el id
        test("en el listado público una anónima no muestra ni el id ni el nombre", async () => {
            proyectoService.buscarPorId.mockResolvedValue({ _id: idProyecto })
            colaboracionRepository.obtenerPorProyecto.mockResolvedValue([poblada(true), poblada(false)])

            const [anonima, publica] = await colaboracionService.obtenerPorProyecto(idProyecto)

            expect(anonima.id_colaboradora).toBeNull()
            expect(anonima.colaboradora).toBeNull()
            expect(anonima.perfil).toEqual({ _id: idPerfil, descripcion: "Frontend" })
            expect(publica.colaboradora).toEqual({ _id: idColaboradora, nombreFantasia: "Lu Codea" })
        })

        test("el colectivo ve el nombre también en las anónimas de sus proyectos", async () => {
            proyectoService.obtenerPorColectivo.mockResolvedValue([{ _id: idProyecto }])
            colaboracionRepository.obtenerPorProyectos.mockResolvedValue([poblada(true)])

            const [colaboracion] = await colaboracionService.obtenerPorColectivo(nuevoId())

            expect(colaboracion.colaboradora).toEqual({ _id: idColaboradora, nombreFantasia: "Lu Codea" })
        })

        //el alta y la baja no pueblan: el DTO sigue saliendo igual que antes, sin campos de mas
        test("sin poblar, el DTO solo tiene los ids", () => {
            const dto = colaboracionService.toDTO({
                _id: "co1", id_proyecto: idProyecto, id_perfil: idPerfil, id_colaboradora: idColaboradora, anonima: false,
            })

            expect(dto).toEqual({
                _id: "co1", id_proyecto: idProyecto, id_perfil: idPerfil, id_colaboradora: idColaboradora, anonima: false,
            })
        })
    })
})
