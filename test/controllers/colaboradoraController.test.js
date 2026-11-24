import { jest } from "@jest/globals"
import { ColaboradoraController } from "../../src/controllers/colaboradoraController.js"
import { ROL_COLECTIVO, ROL_COLABORADORA } from "../../src/domain/usuario.js"
import { soloColectivosSiPideCompatibles } from "../../src/routes/colaboradoraRouter.js"
import { ForbiddenError } from "../../src/errors/AppError.js"

describe("GET /colaboradoras?compatibles=true", () => {
    const pagina = { data: [], page: 2, limit: 10, total: 0, totalPages: 0 }
    let colaboradoraService
    let postulacionService
    let controller
    let res

    beforeEach(() => {
        colaboradoraService = {
            obtenerCompatiblesDeColectivo: jest.fn().mockResolvedValue(pagina),
            obtenerTodos: jest.fn().mockResolvedValue([]),
        }
        postulacionService = { cuentasGitAceptadasDe: jest.fn().mockResolvedValue(["lucia-dev"]) }
        controller = new ColaboradoraController({ colaboradoraService, postulacionService })
        res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    })

    test("pagina las compatibles del colectivo del token, con su regla de contacto", async () => {
        const req = { query: { compatibles: "true", page: "2", limit: "10" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerTodos(req, res)

        expect(colaboradoraService.obtenerCompatiblesDeColectivo)
            .toHaveBeenCalledWith("o1", undefined, ["lucia-dev"], 2, 10, undefined)
        expect(colaboradoraService.obtenerTodos).not.toHaveBeenCalled()
        expect(res.json).toHaveBeenCalledWith({ status: "success", ...pagina })
    })

    test("id_perfil llega al service para achicar la búsqueda", async () => {
        const req = { query: { compatibles: "true", id_perfil: "f1" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerTodos(req, res)

        expect(colaboradoraService.obtenerCompatiblesDeColectivo).toHaveBeenCalledWith("o1", "f1", ["lucia-dev"], 1, 10, undefined)
    })

    test("q llega al service", async () => {
        const req = { query: { compatibles: "true", q: "lu" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerTodos(req, res)

        expect(colaboradoraService.obtenerCompatiblesDeColectivo).toHaveBeenCalledWith("o1", undefined, ["lucia-dev"], 1, 10, "lu")
    })

    test("sin compatibles el listado sigue igual que antes", async () => {
        const req = { query: {}, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerTodos(req, res)

        expect(colaboradoraService.obtenerTodos).toHaveBeenCalled()
        expect(colaboradoraService.obtenerCompatiblesDeColectivo).not.toHaveBeenCalled()
    })

    describe("soloColectivosSiPideCompatibles", () => {
        test("una colaboradora que pide compatibles recibe 403", () => {
            const next = jest.fn()
            soloColectivosSiPideCompatibles({ query: { compatibles: "true" }, usuario: { rol: ROL_COLABORADORA } }, {}, next)

            expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError))
        })

        test("un colectivo que pide compatibles pasa", () => {
            const next = jest.fn()
            soloColectivosSiPideCompatibles({ query: { compatibles: "true" }, usuario: { rol: ROL_COLECTIVO } }, {}, next)

            expect(next).toHaveBeenCalledWith()
        })

        test("sin compatibles pasan los dos roles", () => {
            const next = jest.fn()
            soloColectivosSiPideCompatibles({ query: {}, usuario: { rol: ROL_COLABORADORA } }, {}, next)

            expect(next).toHaveBeenCalledWith()
        })
    })
})

/*
el detalle GET /colaboradoras/:id decide los datos de contacto igual que el listado. lo que
se prueba aca es que el controller le pase al service las cuentas habilitadas segun quien
pregunta: la colaboradora solo la suya, el colectivo las que acepto
*/
describe("ColaboradoraController.obtenerPorId", () => {
    let colaboradoraService
    let postulacionService
    let controller
    let res

    beforeEach(() => {
        colaboradoraService = { obtenerPorId: jest.fn().mockResolvedValue({ _id: "c1" }) }
        postulacionService = { cuentasGitAceptadasDe: jest.fn().mockResolvedValue(["lucia-dev"]) }
        controller = new ColaboradoraController({ colaboradoraService, postulacionService })
        res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    })

    test("una colaboradora solo tiene habilitada su propia cuenta", async () => {
        const req = { params: { id: "c1" }, usuario: { id: "c9", rol: ROL_COLABORADORA, cuentaGit: "pixel-ux" } }

        await controller.obtenerPorId(req, res)

        expect(postulacionService.cuentasGitAceptadasDe).not.toHaveBeenCalled()
        expect(colaboradoraService.obtenerPorId).toHaveBeenCalledWith("c1", ["pixel-ux"])
    })

    test("un colectivo tiene habilitadas las cuentas que aceptó", async () => {
        const req = { params: { id: "c1" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerPorId(req, res)

        expect(postulacionService.cuentasGitAceptadasDe).toHaveBeenCalledWith("o1")
        expect(colaboradoraService.obtenerPorId).toHaveBeenCalledWith("c1", ["lucia-dev"])
    })

    test("responde 200 con el DTO que arma el service", async () => {
        const req = { params: { id: "c1" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerPorId(req, res)

        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith({ status: "success", data: { _id: "c1" } })
    })
})
