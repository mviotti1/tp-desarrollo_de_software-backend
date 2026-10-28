import fs from "node:fs"
import { z } from "zod"
import swaggerAutogen from "swagger-autogen"
import { HabilidadSchema } from "./src/dtos/habilidadDto.js"
import { colaboradoraSchema } from "./src/dtos/colaboradoraDto.js"
import { ColectivoSchema } from "./src/dtos/colectivoDto.js"
import { ProyectoSchema } from "./src/dtos/proyectoDto.js"
import { finalizarProyectoSchema } from "./src/dtos/finalizarProyectoDto.js"
import { PerfilSchema } from "./src/dtos/perfilDto.js"
import { ColaboracionSchema } from "./src/dtos/colaboracionDto.js"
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

//swagger-autogen lee las rutas pero no sabe qué body valida cada una: el body sale del DTO de zod
const bodies = [
    { metodo: "post", ruta: "/habilidades/", dto: HabilidadSchema },
    { metodo: "post", ruta: "/colaboradoras/", dto: colaboradoraSchema },
    { metodo: "post", ruta: "/colectivos/", dto: ColectivoSchema },
    { metodo: "post", ruta: "/colectivos/{id}/proyectos", dto: ProyectoSchema },
    { metodo: "patch", ruta: "/colectivos/{id}/proyectos/{id_proyecto}", dto: finalizarProyectoSchema },
    { metodo: "post", ruta: "/perfiles/", dto: PerfilSchema },
    { metodo: "patch", ruta: "/perfiles/{id_perfil}", dto: PerfilSchema },
    { metodo: "post", ruta: "/colaboraciones/", dto: ColaboracionSchema },
    { metodo: "post", ruta: "/notificaciones/", dto: notificacionSchema },
    { metodo: "patch", ruta: "/notificaciones/{id}", dto: cambiarEstadoNotificacionSchema },
    { metodo: "post", ruta: "/proyectos/{id_proyecto}/logros", dto: LogroSchema },
    { metodo: "patch", ruta: "/proyectos/{id_proyecto}/logros/{id_logro}", dto: LogroUpdateSchema },
]

await swaggerAutogen({ openapi: "3.0.0" })(salida, ["./src/routes/router.js"], doc)

const especificacion = JSON.parse(fs.readFileSync(salida, "utf8"))

bodies.forEach(({ metodo, ruta, dto }) => {
    const operacion = especificacion.paths[ruta]?.[metodo]
    if (!operacion) {
        throw new Error(`No se encontró ${metodo.toUpperCase()} ${ruta} en lo que generó swagger-autogen`)
    }
    const { $schema, ...schema } = z.toJSONSchema(dto, { io: "input", target: "openapi-3.0" })
    operacion.requestBody = {
        required: true,
        content: { "application/json": { schema } },
    }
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

fs.writeFileSync(salida, JSON.stringify(especificacion, null, 2))
