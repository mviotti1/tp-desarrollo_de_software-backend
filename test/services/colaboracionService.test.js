import { jest } from "@jest/globals"
import mongoose from "mongoose"
import { ColaboracionService } from "../../src/services/colaboracionService.js"
import { Colaboradora } from "../../src/domain/colaboradora.js"
import { ConflictError, UnprocessableEntityError } from "../../src/errors/AppError.js"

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
            obtenerTodos: jest.fn(),
            obtenerPorColaboradora: jest.fn(),
        }
        proyectoService = { obtenerPorId: jest.fn(), obtenerPerfiles: jest.fn() }
        colaboradoraService = { obtenerPorCuentaGit: jest.fn() }
        colaboracionService = new ColaboracionService({ colaboracionRepository, proyectoService, colaboradoraService })
    })

    describe("validarColaboracion", () => {
        const proyecto = { _id: nuevoId(), finalizado: false }

        test("rechaza con ConflictError si el proyecto está finalizado", async () => {
            const colaboradora = crearColaboradora([react])

            await expect(colaboracionService.validarColaboracion({ ...proyecto, finalizado: true }, colaboradora))
                .rejects.toThrow(ConflictError)
        })

        test("alcanza con cumplir un solo perfil de los del proyecto", async () => {
            proyectoService.obtenerPerfiles.mockResolvedValue([
                { habilidadesRequeridas: [docker] },
                { habilidadesRequeridas: [react, node] },
            ])
            colaboracionRepository.obtener.mockResolvedValue(null)
            const colaboradora = crearColaboradora([react, node])

            await expect(colaboracionService.validarColaboracion(proyecto, colaboradora)).resolves.toBeUndefined()
        })

        test("rechaza con ConflictError si ya está anotada en el proyecto", async () => {
            proyectoService.obtenerPerfiles.mockResolvedValue([{ habilidadesRequeridas: [react] }])
            colaboracionRepository.obtener.mockResolvedValue({ _id: nuevoId() })
            const colaboradora = crearColaboradora([react])

            await expect(colaboracionService.validarColaboracion(proyecto, colaboradora))
                .rejects.toThrow(ConflictError)
        })
    })

    describe("crear", () => {
        test("guarda la colaboración con el proyecto, la colaboradora y si es anónima", async () => {
            const proyecto = { _id: nuevoId(), finalizado: false }
            const colaboradora = crearColaboradora([react])
            proyectoService.obtenerPorId.mockResolvedValue(proyecto)
            proyectoService.obtenerPerfiles.mockResolvedValue([{ habilidadesRequeridas: [react] }])
            colaboradoraService.obtenerPorCuentaGit.mockResolvedValue(colaboradora)
            colaboracionRepository.obtener.mockResolvedValue(null)
            const guardada = {
                _id: "c1",
                id_proyecto: proyecto._id,
                id_colaboradora: colaboradora._id,
                anonima: true,
            }
            colaboracionRepository.guardar.mockResolvedValue(guardada)

            const resultado = await colaboracionService.crear({ proyectoId: proyecto._id, cuentaGit: "lucia-dev", anonima: true })

            expect(colaboracionRepository.guardar).toHaveBeenCalledWith(
                expect.objectContaining({ id_proyecto: proyecto._id, id_colaboradora: colaboradora._id, anonima: true })
            )
            expect(resultado).toEqual({ ...guardada, id_colaboradora: null })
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
