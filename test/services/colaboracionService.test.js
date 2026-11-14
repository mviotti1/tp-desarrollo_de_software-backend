import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { ColaboracionService } from "../../src/services/colaboracionService.js"
import { Colaboradora } from "../../src/domain/colaboradora.js"
import { ConflictError, NotFoundError, UnprocessableEntityError } from "../../src/errors/AppError.js"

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
            obtenerTodos: jest.fn(),
            obtenerPorColaboradora: jest.fn(),
            eliminar: jest.fn(),
        }
        proyectoService = { obtenerPorId: jest.fn(), obtenerPerfiles: jest.fn() }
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
            proyectoService.obtenerPorId.mockResolvedValue(proyecto)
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
            expect(resultado).toEqual({ ...guardada, id_colaboradora: null })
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

        test("da de baja la colaboración y devuelve la entidad, no el DTO", async () => {
            const colaboracion = { _id: idColaboracion, id_colaboradora: nuevoId(), anonima: true, eliminado: false }
            colaboracionRepository.obtenerPorId.mockResolvedValue(colaboracion)
            colaboracionRepository.eliminar.mockResolvedValue({ ...colaboracion, eliminado: true })

            const resultado = await colaboracionService.eliminar(idColaboracion)

            expect(colaboracionRepository.eliminar).toHaveBeenCalledWith(idColaboracion)
            //el id_colaboradora tiene que sobrevivir aunque sea anonima: lo necesita el cupo
            expect(resultado.id_colaboradora).toBe(colaboracion.id_colaboradora)
        })

        test("rechaza con NotFoundError si no existe", async () => {
            colaboracionRepository.obtenerPorId.mockResolvedValue(null)

            await expect(colaboracionService.eliminar(idColaboracion)).rejects.toThrow(NotFoundError)
            expect(colaboracionRepository.eliminar).not.toHaveBeenCalled()
        })

        test("rechaza con NotFoundError si ya estaba dada de baja", async () => {
            colaboracionRepository.obtenerPorId.mockResolvedValue({ _id: idColaboracion, eliminado: true })

            await expect(colaboracionService.eliminar(idColaboracion)).rejects.toThrow(NotFoundError)
            expect(colaboracionRepository.eliminar).not.toHaveBeenCalled()
        })
    })

    describe("anonimato en los listados", () => {
        const idColaboradora = nuevoId()

        test("una colaboración anónima sale sin id_colaboradora y una pública la conserva", async () => {
            colaboracionRepository.obtenerTodos.mockResolvedValue([
                colaboracionFalsa({ anonima: true, id_colaboradora: idColaboradora }),
                colaboracionFalsa({ anonima: false, id_colaboradora: idColaboradora }),
            ])

            const [anonima, publica] = await colaboracionService.obtenerTodos()

            expect(anonima.id_colaboradora).toBeNull()
            expect(publica.id_colaboradora).toBe(idColaboradora)
        })

        test("obtenerPorColaboradora excluye las colaboraciones anónimas", async () => {
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue({ _id: idColaboradora })
            colaboracionRepository.obtenerPorColaboradora.mockResolvedValue([
                colaboracionFalsa({ anonima: true, id_colaboradora: idColaboradora }),
                colaboracionFalsa({ anonima: false, id_colaboradora: idColaboradora }),
            ])

            const colaboraciones = await colaboracionService.obtenerPorColaboradora("lucia-dev")

            expect(colaboraciones).toHaveLength(1)
            expect(colaboraciones[0].anonima).toBe(false)
        })
    })
})
