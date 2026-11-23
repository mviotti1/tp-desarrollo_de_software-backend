import { jest } from "@jest/globals"
import { ProyectoController } from "../../src/controllers/proyectoController.js"

//GET /proyectos/:id_proyecto es publico: el controller no mira req.usuario
describe("ProyectoController.obtenerPorId", () => {
    test("responde 200 con el DTO que arma el service, sin necesitar usuario", async () => {
        const proyectoService = { obtenerPorId: jest.fn().mockResolvedValue({ _id: "p1", titulo: "Portal" }) }
        const controller = new ProyectoController({ proyectoService })
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }

        await controller.obtenerPorId({ params: { id_proyecto: "p1" } }, res)

        expect(proyectoService.obtenerPorId).toHaveBeenCalledWith("p1")
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith({ status: "success", data: { _id: "p1", titulo: "Portal" } })
    })
})
