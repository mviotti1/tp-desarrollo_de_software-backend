import { jest } from "@jest/globals"
import request from "supertest"
import { buildTestServer } from "./utils/buildTestServer.js"
import router from "../../src/routes/router.js"
import { ColectivoController } from "../../src/controllers/colectivoController.js"
import { ColectivoService } from "../../src/services/colectivoService.js"
import { Colectivo } from "../../src/domain/colectivo.js"

/*
test de integracion: router, controller y service son los de verdad y el request entra por
HTTP. lo unico falso es el repositorio, que es donde termina la cadena y empieza mongo.
obtenerTodos solo toca obtenerTodosPaginado, asi que los otros services que el constructor
arma por defecto no llegan a usarse.
se monta el router raiz y no solo el de colectivos porque el prefijo /colectivos lo pone el
raiz: asi la URL que se prueba es la misma que en produccion. importar los otros routers no
abre nada (construyen sus repos, pero recien una query iria a mongo)
*/
const colectivoRepository = { obtenerTodosPaginado: jest.fn() }
const colectivoService = new ColectivoService({ colectivoRepository })
const colectivoController = new ColectivoController({ colectivoService })

const server = buildTestServer()
server.addRoute(router)
server.setController(ColectivoController, colectivoController)
server.configureRoutes()

function unColectivo(nombre) {
    const colectivo = new Colectivo(nombre, `Descripcion de ${nombre}`,
        { idLocalidad: 1, direccion: "Medrano 951" }, "cooperativa")
    colectivo._id = `id-de-${nombre}`
    return colectivo
}

describe("GET /colectivos", () => {
    test("caso exitoso", async () => {
        const documentos = [unColectivo("Uno"), unColectivo("Dos"), unColectivo("Tres")]

        colectivoRepository.obtenerTodosPaginado.mockResolvedValue({
            documentos,
            page: 1,
            limit: 3,
            total: 50,
            totalPages: 17,
        })

        const res = await request(server.app).get("/colectivos?page=1&limit=3")

        expect(res.status).toBe(200)
        expect(res.body.status).toBe("success")
        expect(res.body.page).toBe(1)
        expect(res.body.limit).toBe(3)
        expect(res.body.total).toBe(50)
        expect(res.body.totalPages).toBe(17)
        expect(res.body.data).toHaveLength(3)
        //el service devuelve DTOs, no los documentos crudos
        expect(res.body.data[0]).toEqual({
            _id: "id-de-Uno",
            nombre: "Uno",
            descripcion: "Descripcion de Uno",
            ubicacion: { idLocalidad: 1, direccion: "Medrano 951" },
            tipo: "cooperativa",
        })
        //el page y el limit del query string llegan al repositorio ya convertidos a numero
        expect(colectivoRepository.obtenerTodosPaginado).toHaveBeenCalledWith(1, 3)
    })
})
