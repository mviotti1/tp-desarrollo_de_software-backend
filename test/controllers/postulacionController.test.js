import { jest } from "@jest/globals"
import { PostulacionController } from "../../src/controllers/postulacionController.js"
import { BadRequestError, ForbiddenError } from "../../src/errors/AppError.js"

//GET /colectivos/:id/postulaciones: privadas, el :id tiene que ser el del token
describe("PostulacionController.obtenerDeColectivo", () => {
    const pagina = { data: [], page: 1, limit: 5, total: 0, totalPages: 0 }
    let postulacionService
    let controller
    let res

    beforeEach(() => {
        postulacionService = { obtenerDeColectivo: jest.fn().mockResolvedValue(pagina) }
        controller = new PostulacionController({ postulacionService })
        res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    })

    test("pagina las del colectivo del token, filtradas por estado", async () => {
        await controller.obtenerDeColectivo({ params: { id: "o1" }, query: { estado: "pendiente", page: "2", limit: "10" }, usuario: { id: "o1" } }, res)

        expect(postulacionService.obtenerDeColectivo).toHaveBeenCalledWith("o1", "pendiente", 2, 10)
        expect(res.json).toHaveBeenCalledWith({ status: "success", ...pagina })
    })

    test("otro colectivo recibe ForbiddenError sin consultar nada", async () => {
        await expect(controller.obtenerDeColectivo({ params: { id: "o2" }, query: {}, usuario: { id: "o1" } }, res))
            .rejects.toThrow(ForbiddenError)
        expect(postulacionService.obtenerDeColectivo).not.toHaveBeenCalled()
    })

    test("un estado que no existe es BadRequestError", async () => {
        await expect(controller.obtenerDeColectivo({ params: { id: "o1" }, query: { estado: "rara" }, usuario: { id: "o1" } }, res))
            .rejects.toThrow(BadRequestError)
    })
})
