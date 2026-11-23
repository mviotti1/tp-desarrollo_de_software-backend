import { jest } from "@jest/globals"
import { ColaboradoraController } from "../../src/controllers/colaboradoraController.js"
import { ROL_COLECTIVO, ROL_COLABORADORA } from "../../src/domain/usuario.js"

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
        colaboradoraService = { obtenerDTOPorId: jest.fn().mockResolvedValue({ _id: "c1" }) }
        postulacionService = { cuentasGitAceptadasDe: jest.fn().mockResolvedValue(["lucia-dev"]) }
        controller = new ColaboradoraController({ colaboradoraService, postulacionService })
        res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    })

    test("una colaboradora solo tiene habilitada su propia cuenta", async () => {
        const req = { params: { id: "c1" }, usuario: { id: "c9", rol: ROL_COLABORADORA, cuentaGit: "pixel-ux" } }

        await controller.obtenerPorId(req, res)

        expect(postulacionService.cuentasGitAceptadasDe).not.toHaveBeenCalled()
        expect(colaboradoraService.obtenerDTOPorId).toHaveBeenCalledWith("c1", ["pixel-ux"])
    })

    test("un colectivo tiene habilitadas las cuentas que aceptó", async () => {
        const req = { params: { id: "c1" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerPorId(req, res)

        expect(postulacionService.cuentasGitAceptadasDe).toHaveBeenCalledWith("o1")
        expect(colaboradoraService.obtenerDTOPorId).toHaveBeenCalledWith("c1", ["lucia-dev"])
    })

    test("responde 200 con el DTO que arma el service", async () => {
        const req = { params: { id: "c1" }, usuario: { id: "o1", rol: ROL_COLECTIVO } }

        await controller.obtenerPorId(req, res)

        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith({ status: "success", data: { _id: "c1" } })
    })
})
