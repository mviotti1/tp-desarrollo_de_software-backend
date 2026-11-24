import { jest } from "@jest/globals"
import request from "supertest"
import { buildTestServer } from "./utils/buildTestServer.js"
import router from "../../src/routes/router.js"
import { ColectivoController } from "../../src/controllers/colectivoController.js"
import { ColectivoService } from "../../src/services/colectivoService.js"
import { ProyectoService } from "../../src/services/proyectoService.js"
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
const colectivoRepository = { obtenerTodosPaginado: jest.fn(), obtenerPorId: jest.fn() }
//el service de proyectos tambien es el de verdad: solo su repositorio es falso
const proyectoRepository = { obtenerPorColectivoPaginado: jest.fn() }
const proyectoService = new ProyectoService({ proyectoRepository })
const colectivoService = new ColectivoService({ colectivoRepository, proyectoService })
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

/*
el detalle es publico: el request va sin header Authorization. los ids tienen que tener
formato de ObjectId porque el service corta antes de ir al repositorio si no lo tienen
*/
describe("GET /colectivos/:id", () => {
    const id = "64b7f0000000000000000001"

    beforeEach(() => {
        colectivoRepository.obtenerPorId.mockReset()
    })

    test("caso exitoso, sin token", async () => {
        const colectivo = unColectivo("Uno")
        colectivo._id = id
        colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)

        const res = await request(server.app).get(`/colectivos/${id}`)

        expect(res.status).toBe(200)
        expect(res.body).toEqual({
            status: "success",
            data: {
                _id: id,
                nombre: "Uno",
                descripcion: "Descripcion de Uno",
                ubicacion: { idLocalidad: 1, direccion: "Medrano 951" },
                tipo: "cooperativa",
            },
        })
        expect(colectivoRepository.obtenerPorId).toHaveBeenCalledWith(id)
    })

    test("404 si no existe", async () => {
        colectivoRepository.obtenerPorId.mockResolvedValue(null)

        const res = await request(server.app).get(`/colectivos/${id}`)

        expect(res.status).toBe(404)
    })

    test("404 si está dado de baja", async () => {
        const colectivo = unColectivo("Uno")
        colectivo.eliminado = true
        colectivoRepository.obtenerPorId.mockResolvedValue(colectivo)

        const res = await request(server.app).get(`/colectivos/${id}`)

        expect(res.status).toBe(404)
    })

    test("404 y no 500 si el id no tiene formato de ObjectId", async () => {
        const res = await request(server.app).get("/colectivos/no-es-un-id")

        expect(res.status).toBe(404)
        expect(colectivoRepository.obtenerPorId).not.toHaveBeenCalled()
    })
})

/*
los proyectos de un colectivo son publicos: el request va sin token. el repositorio devuelve
los proyectos con sus perfiles populados, y el service de proyectos los pasa a DTO
*/
describe("GET /colectivos/:id/proyectos", () => {
    const id = "64b7f0000000000000000001"

    beforeEach(() => {
        colectivoRepository.obtenerPorId.mockReset()
        proyectoRepository.obtenerPorColectivoPaginado.mockReset()
    })

    test("caso exitoso, sin token, paginado, con perfiles completos y finalizados incluidos", async () => {
        colectivoRepository.obtenerPorId.mockResolvedValue({ ...unColectivo("Uno"), _id: id })
        proyectoRepository.obtenerPorColectivoPaginado.mockResolvedValue({
            documentos: [
                {
                    _id: "p1", titulo: "Portal", descripcion: "Sitio", id_colectivo: id, finalizado: false,
                    perfilesRequeridos: [{
                        _id: "f1", descripcion: "Frontend", habilidadesRequeridas: [], habilidadesOpcionales: [],
                        tipoCompromiso: { tipo: "horas_semanales", horas: 10 }, modalidadColaboracion: "gratuita",
                        estadoPostulaciones: "abiertas",
                    }],
                    eliminado: false,
                },
                { _id: "p2", titulo: "Registro", descripcion: "Actas", id_colectivo: id, finalizado: true, perfilesRequeridos: [], eliminado: false },
            ],
            page: 2, limit: 2, total: 5, totalPages: 3,
        })

        const res = await request(server.app).get(`/colectivos/${id}/proyectos?page=2&limit=2`)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe("success")
        expect(res.body.page).toBe(2)
        expect(res.body.limit).toBe(2)
        expect(res.body.total).toBe(5)
        expect(res.body.totalPages).toBe(3)
        expect(res.body.data.map(proyecto => proyecto.titulo)).toEqual(["Portal", "Registro"])
        expect(res.body.data[1].finalizado).toBe(true)
        expect(res.body.data[0].perfilesRequeridos[0]).toMatchObject({ _id: "f1", descripcion: "Frontend" })
        //el DTO no expone campos internos
        expect(res.body.data[0]).not.toHaveProperty("eliminado")
        //el page y el limit del query string llegan al repositorio ya convertidos a numero
        expect(proyectoRepository.obtenerPorColectivoPaginado).toHaveBeenCalledWith(id, 2, 2)
    })

    //sin query string se usan los mismos valores por defecto que el resto de los listados
    test("sin page ni limit pide la primera página de a 10", async () => {
        colectivoRepository.obtenerPorId.mockResolvedValue({ ...unColectivo("Uno"), _id: id })
        proyectoRepository.obtenerPorColectivoPaginado.mockResolvedValue({
            documentos: [], page: 1, limit: 10, total: 0, totalPages: 0,
        })

        const res = await request(server.app).get(`/colectivos/${id}/proyectos`)

        expect(res.status).toBe(200)
        expect(res.body.data).toEqual([])
        expect(res.body.total).toBe(0)
        expect(proyectoRepository.obtenerPorColectivoPaginado).toHaveBeenCalledWith(id, 1, 10)
    })

    test("404 si el colectivo no existe", async () => {
        colectivoRepository.obtenerPorId.mockResolvedValue(null)

        const res = await request(server.app).get(`/colectivos/${id}/proyectos`)

        expect(res.status).toBe(404)
        expect(proyectoRepository.obtenerPorColectivoPaginado).not.toHaveBeenCalled()
    })

    test("404 y no 500 si el id no tiene formato de ObjectId", async () => {
        const res = await request(server.app).get("/colectivos/no-es-un-id/proyectos")

        expect(res.status).toBe(404)
        expect(proyectoRepository.obtenerPorColectivoPaginado).not.toHaveBeenCalled()
    })
})
