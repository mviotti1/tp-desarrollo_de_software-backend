import fs from "node:fs"
import { z } from "zod"
import swaggerAutogen from "swagger-autogen"
import { HabilidadSchema } from "./src/dtos/habilidadDto.js"
import { colaboradoraSchema } from "./src/dtos/colaboradoraDto.js"
import { ColectivoSchema } from "./src/dtos/colectivoDto.js"
import { ProyectoSchema } from "./src/dtos/proyectoDto.js"
import { finalizarProyectoSchema } from "./src/dtos/finalizarProyectoDto.js"
import { PerfilSchema } from "./src/dtos/perfilDto.js"
import { PostulacionSchema, CambiarEstadoPostulacion } from "./src/dtos/postulacionDto.js"
import { notificacionSchema } from "./src/dtos/notificacionDto.js"
import { cambiarEstadoNotificacionSchema } from "./src/dtos/cambiarEstadoNotificacionDto.js"
import { LogroSchema, LogroUpdateSchema } from "./src/dtos/logroDto.js"

const salida = "./swagger-output.json"

const doc = {
    info: {
        title: "Código a Voluntad - API",
        description: "API REST de la plataforma Código a Voluntad",
        version: "1.0.0",
    },
    servers: [
        { url: "http://localhost:3000", description: "Local" },
        { url: "https://two026-2c-mxn-tp-backend-group-8.onrender.com", description: "Producción (Render)" },
    ],
}

const bodies = [
    { metodo: "post", ruta: "/habilidades/", dto: HabilidadSchema },
    { metodo: "post", ruta: "/colaboradoras/", dto: colaboradoraSchema },
    { metodo: "post", ruta: "/colectivos/", dto: ColectivoSchema },
    { metodo: "post", ruta: "/colectivos/{id}/proyectos", dto: ProyectoSchema },
    { metodo: "patch", ruta: "/colectivos/{id}/proyectos/{id_proyecto}", dto: finalizarProyectoSchema },
    { metodo: "post", ruta: "/perfiles/", dto: PerfilSchema },
    { metodo: "patch", ruta: "/perfiles/{id_perfil}", dto: PerfilSchema },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones", dto: PostulacionSchema },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones/{id_postulacion}", dto: CambiarEstadoPostulacion },
    { metodo: "post", ruta: "/notificaciones/", dto: notificacionSchema },
    { metodo: "patch", ruta: "/notificaciones/{id}", dto: cambiarEstadoNotificacionSchema },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/logros", dto: LogroSchema },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/logros/{id_logro}", dto: LogroUpdateSchema },
]

//los filtros de las busquedas se leen de req.query en el controller, y swagger-autogen solo mira los routers
const filtros = [
    { metodo: "get", ruta: "/proyectos/", nombre: "cuentaGit", descripcion: "Cuenta git de una colaboradora: devuelve los proyectos con algún perfil cuyas habilidades requeridas tenga" },
    { metodo: "get", ruta: "/colaboradoras/", nombre: "id_perfil", descripcion: "_id de un perfil: devuelve las colaboradoras que tienen todas sus habilidades requeridas" },
]

//zod no sabe convertir z.date() a json schema: se documenta como fecha ISO en vez de cortar la generacion
const opcionesJsonSchema = {
    io: "input",
    target: "openapi-3.0",
    unrepresentable: "any",
    override: ({ zodSchema, jsonSchema }) => {
        if (zodSchema._zod.def.type === "date") {
            jsonSchema.type = "string"
            jsonSchema.format = "date-time"
        }
    },
}

await swaggerAutogen({ openapi: "3.0.0" })(salida, ["./src/routes/router.js"], doc)

const especificacion = JSON.parse(fs.readFileSync(salida, "utf8"))

bodies.forEach(({ metodo, ruta, dto }) => {
    const operacion = especificacion.paths[ruta]?.[metodo]
    if (!operacion) {
        throw new Error(`No se encontró ${metodo.toUpperCase()} ${ruta} en lo que generó swagger-autogen`)
    }
    const { $schema, ...schema } = z.toJSONSchema(dto, opcionesJsonSchema)
    operacion.requestBody = {
        required: true,
        content: { "application/json": { schema } },
    }
})

filtros.forEach(({ metodo, ruta, nombre, descripcion }) => {
    const operacion = especificacion.paths[ruta]?.[metodo]
    if (!operacion) {
        throw new Error(`No se encontró ${metodo.toUpperCase()} ${ruta} en lo que generó swagger-autogen`)
    }
    operacion.parameters = operacion.parameters ?? []
    operacion.parameters.push({ name: nombre, in: "query", required: false, description: descripcion, schema: { type: "string" } })
})

//swagger-autogen no declara algunos parametros de ruta ({id}, {id_perfil}): se completan desde la propia ruta
Object.entries(especificacion.paths).forEach(([ruta, operaciones]) => {
    const nombres = [...ruta.matchAll(/\{(\w+)\}/g)].map(coincidencia => coincidencia[1])
    Object.values(operaciones).forEach(operacion => {
        operacion.parameters = operacion.parameters ?? []
        nombres
            .filter(nombre => !operacion.parameters.some(parametro => parametro.name === nombre))
            .forEach(nombre => operacion.parameters.push({ name: nombre, in: "path", required: true, schema: { type: "string" } }))
    })
})

const recursos = []

Object.entries(especificacion.paths).forEach(([ruta, operaciones]) => {
    const recurso = ruta.split("/")[1]
    if (!recursos.includes(recurso)) {
        recursos.push(recurso)
    }
    Object.values(operaciones).forEach(operacion => {
        operacion.tags = [recurso]
    })
})

especificacion.tags = recursos.map(recurso => ({ name: recurso }))

fs.writeFileSync(salida, JSON.stringify(especificacion, null, 2))
