import { jest } from "@jest/globals"
import { ProyectoController } from "../../src/controllers/proyectoController.js"

describe("ProyectoController.obtenerTodos", () => {
    const pagina = { data: [], page: 2, limit: 10, total: 12, totalPages: 2 }
    let proyectoService
    let controller
    let res

    beforeEach(() => {
        proyectoService = { obtenerTodos: jest.fn().mockResolvedValue(pagina) }
        controller = new ProyectoController({ proyectoService })
        res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    })

    test("pasa page y limit del query string ya convertidos a número y responde la página", async () => {
        await controller.obtenerTodos({ query: { page: "2", limit: "10" } }, res)

        expect(proyectoService.obtenerTodos).toHaveBeenCalledWith({ cuentaGit: undefined, abiertos: false, q: undefined }, 2, 10)
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith({ status: "success", ...pagina })
    })

    test("sin page ni limit pide la primera página de a 10, como el resto de los listados", async () => {
        await controller.obtenerTodos({ query: {} }, res)

        expect(proyectoService.obtenerTodos).toHaveBeenCalledWith({ cuentaGit: undefined, abiertos: false, q: undefined }, 1, 10)
    })

    test("con compatibles=true la cuenta sale del token", async () => {
        await controller.obtenerTodos({ query: { compatibles: "true" }, usuario: { cuentaGit: "lucia-dev" } }, res)

        expect(proyectoService.obtenerTodos).toHaveBeenCalledWith({ cuentaGit: "lucia-dev", abiertos: false, q: undefined }, 1, 10)
    })

    test("q y abiertos llegan al service", async () => {
        await controller.obtenerTodos({ query: { q: "portal", abiertos: "true" } }, res)

        expect(proyectoService.obtenerTodos).toHaveBeenCalledWith({ cuentaGit: undefined, abiertos: true, q: "portal" }, 1, 10)
    })
})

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
