import fs from "node:fs"
import { z } from "zod"
import swaggerAutogen from "swagger-autogen"
import { HabilidadSchema } from "./src/dtos/habilidadDto.js"
import { colaboradoraSchema, colaboradoraUpdateSchema } from "./src/dtos/colaboradoraDto.js"
import { ColectivoSchema, ColectivoUpdateSchema } from "./src/dtos/colectivoDto.js"
import { ProyectoSchema } from "./src/dtos/proyectoDto.js"
import { finalizarProyectoSchema } from "./src/dtos/finalizarProyectoDto.js"
import { PerfilSchema } from "./src/dtos/perfilDto.js"
import { PostulacionSchema, CambiarEstadoPostulacion } from "./src/dtos/postulacionDto.js"
import { marcarLeidaSchema } from "./src/dtos/marcarLeidaDto.js"
import { MensajeSchema } from "./src/dtos/mensajeDto.js"
import { LoginSchema } from "./src/dtos/loginDto.js"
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
    //el token que devuelve POST /login va en el header Authorization, y con esto el boton
    //"Authorize" de /api-docs lo agrega solo en cada request
    components: {
        securitySchemes: {
            bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        },
    },
}

const bodies = [
    { metodo: "post", ruta: "/login/", dto: LoginSchema },
    { metodo: "post", ruta: "/habilidades/", dto: HabilidadSchema },
    { metodo: "post", ruta: "/colaboradoras/", dto: colaboradoraSchema },
    { metodo: "put", ruta: "/colaboradoras/{id}", dto: colaboradoraUpdateSchema },
    { metodo: "post", ruta: "/colectivos/", dto: ColectivoSchema },
    { metodo: "put", ruta: "/colectivos/{id}", dto: ColectivoUpdateSchema },
    { metodo: "post", ruta: "/proyectos/", dto: ProyectoSchema },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}", dto: finalizarProyectoSchema },
    { metodo: "post", ruta: "/perfiles/", dto: PerfilSchema },
    { metodo: "patch", ruta: "/perfiles/{id_perfil}", dto: PerfilSchema },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones", dto: PostulacionSchema },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones/{id_postulacion}", dto: CambiarEstadoPostulacion },
    { metodo: "post", ruta: "/mensajes/", dto: MensajeSchema },
    { metodo: "patch", ruta: "/notificaciones/{id_notificacion}", dto: marcarLeidaSchema },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/logros", dto: LogroSchema },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/logros/{id_logro}", dto: LogroUpdateSchema },
]

/*
las rutas privadas: el login reparte el token y estas lo exigen. 401 si falta o no verifica,
403 si el rol no alcanza o si el recurso es de otro colectivo.
GET /proyectos/ no esta en la lista porque es publica; el token ahi es opcional y solo hace
falta para ?compatibles=true
*/
const privadas = [
    { metodo: "post", ruta: "/proyectos/" },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}" },
    { metodo: "put", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}" },
    { metodo: "delete", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}" },
    { metodo: "get", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones" },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones" },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/perfiles/{id_perfil}/postulaciones/{id_postulacion}" },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/logros" },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/logros/{id_logro}" },
    { metodo: "delete", ruta: "/proyectos/{id_proyecto}/logros/{id_logro}" },
    { metodo: "post", ruta: "/perfiles/" },
    { metodo: "patch", ruta: "/perfiles/{id_perfil}" },
    { metodo: "delete", ruta: "/perfiles/{id_perfil}" },
    { metodo: "get", ruta: "/colaboradoras/" },
    { metodo: "put", ruta: "/colaboradoras/{id}" },
    { metodo: "put", ruta: "/colectivos/{id}" },
    { metodo: "get", ruta: "/colaboraciones/" },
    { metodo: "delete", ruta: "/colaboraciones/{id}" },
    { metodo: "get", ruta: "/mensajes/" },
    { metodo: "post", ruta: "/mensajes/" },
    { metodo: "get", ruta: "/notificaciones/" },
    { metodo: "patch", ruta: "/notificaciones/{id_notificacion}" },
]

//los filtros de las busquedas se leen de req.query en el controller, y swagger-autogen solo mira los routers
const filtros = [
    { metodo: "get", ruta: "/proyectos/", nombre: "compatibles", descripcion: "true: devuelve los proyectos con algún perfil cuyas habilidades requeridas tenga quien pregunta. Requiere token de colaboradora" },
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

privadas.forEach(({ metodo, ruta }) => {
    const operacion = especificacion.paths[ruta]?.[metodo]
    if (!operacion) {
        throw new Error(`No se encontró ${metodo.toUpperCase()} ${ruta} en lo que generó swagger-autogen`)
    }
    operacion.security = [{ bearerAuth: [] }]
})

//publica, pero acepta token: el objeto vacio es "sin autenticacion" y vale como alternativa
especificacion.paths["/proyectos/"].get.security = [{}, { bearerAuth: [] }]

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
