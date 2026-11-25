import mongoose from "mongoose"
import { MongoDBClient } from "./src/config/database.js"
import { HabilidadModel } from "./src/schemas/habilidadSchema.js"
import { ColaboradoraModel } from "./src/schemas/colaboradoraSchema.js"
import { ColectivoModel } from "./src/schemas/colectivoSchema.js"
import { PerfilModel } from "./src/schemas/perfilSchema.js"
import { ProyectoModel } from "./src/schemas/proyectoSchema.js"
import { ColaboracionModel } from "./src/schemas/colaboracionSchema.js"
import { PostulacionModel } from "./src/schemas/postulacionSchema.js"
import { NotificacionModel } from "./src/schemas/notificacionSchema.js"
import { MensajeModel } from "./src/schemas/mensajeSchema.js"
import { LogroModel } from "./src/schemas/logroSchema.js"
import { UsuarioModel } from "./src/schemas/usuarioSchema.js"
import { hash } from "bcryptjs"

/*
Carga datos iniciales en MongoDB. BORRA todas las colecciones antes de cargar.
Se corre a mano con npm run seed.*/


//todos los usuarios del seed arrancan con la misma contraseña: es dato de prueba y se
//imprime al final para poder loguearse a mano
const CONTRASENA_DE_PRUEBA = "codigo123"

//el codigo de una habilidad lo transformo a es este con los "_"
const codigoDe = titulo => titulo.trim().replaceAll(" ", "_")

const porClave = (documentos, clave) => new Map(documentos.map(documento => [documento[clave], documento._id]))

const habilidades = [
    { titulo: "Desarrollo Web React", descripcion: "Interfaces web con React" },
    { titulo: "Desarrollo Backend Node", descripcion: "APIs REST con Node.js y Express" },
    { titulo: "Bases de Datos MongoDB", descripcion: "Modelado y consultas en MongoDB" },
    { titulo: "Testing E2E con Cypress", descripcion: "Pruebas end to end automatizadas con Cypress" },
    { titulo: "Uso de Soap UI", descripcion: "Pruebas de servicios web con SoapUI" },
    { titulo: "Diseño UX UI", descripcion: "Diseño de experiencia e interfaz de usuario" },
    { titulo: "Analisis de Datos con Pandas", descripcion: "Procesamiento y análisis de datos con Python y Pandas" },
    { titulo: "DevOps con Docker", descripcion: "Contenedores y despliegue con Docker" },
    { titulo: "Documentacion Tecnica", descripcion: "Redacción de documentación técnica y de usuario" },
]
//usuario no es campo del colectivo: es con lo que se loguea, y vive en la coleccion usuarios
const colectivos = [
    //idLocalidad son ids reales de la API de ubicaciones (GET /ubicaciones/localidades)
    { usuario: "manos-abiertas", nombre: "Fundación Manos Abiertas", descripcion: "Acompaña a familias en situación de vulnerabilidad", ubicacion: { idLocalidad: "0209801001", direccion: "Av. Santa Fe 3200, Palermo" }, tipo: "fundacion" },
    { usuario: "villa-esperanza", nombre: "Asociación Barrial Villa Esperanza", descripcion: "Organiza comedores y talleres del barrio", ubicacion: { idLocalidad: "82063170", direccion: "Bv. Gálvez 1500, Santa Fe" }, tipo: "asociacion barrial" },
    { usuario: "agua-para-todos", nombre: "ONG Agua para Todos", descripcion: "Garantiza el acceso al agua potable en comunidades rurales", ubicacion: { idLocalidad: "38021060", direccion: "Belgrano 450, San Salvador de Jujuy" }, tipo: "ONG" },
    { usuario: "asamblea-sur", nombre: "Asamblea Vecinal del Sur", descripcion: "Espacio de decisión colectiva de los vecinos de la zona sur", ubicacion: { idLocalidad: "0665801006", direccion: "Rivadavia 300, Quilmes" }, tipo: "asamblea" },
]

/*
estos perfiles son modelos: cada proyecto que los pide recibe su propia copia, porque un perfil
pertenece a un solo proyecto (la busqueda, el cupo y la fecha de cierre son de ese proyecto).
el backend rechaza crear o asociar un perfil que ya usa otro proyecto
*/
const perfiles = [
    { clave: "frontend", descripcion: "Desarrollo frontend con React", requeridas: ["Desarrollo Web React"], opcionales: ["Diseño UX UI"], tipoCompromiso: { tipo: "horas_semanales", horas: 10 }, modalidadColaboracion: "gratuita", estadoPostulaciones: "abiertas", cantidadColaboradoras: 3 },
    { clave: "backend", descripcion: "Desarrollo backend con Node", requeridas: ["Desarrollo Backend Node", "Bases de Datos MongoDB"], opcionales: ["DevOps con Docker"], tipoCompromiso: { tipo: "horas_mensuales", horas: 15 }, modalidadColaboracion: "incentivada", estadoPostulaciones: "abiertas", cantidadColaboradoras: 2 },
    { clave: "tester", descripcion: "Tester", requeridas: ["Testing E2E con Cypress"], opcionales: ["Uso de Soap UI"], tipoCompromiso: { tipo: "horas_mensuales", horas: 5 }, modalidadColaboracion: "gratuita", estadoPostulaciones: "abiertas", cantidadColaboradoras: 2 },
    { clave: "datos", descripcion: "Analista de datos", requeridas: ["Analisis de Datos con Pandas"], opcionales: ["Bases de Datos MongoDB"], tipoCompromiso: { tipo: "horas_mensuales", horas: 15 }, modalidadColaboracion: "incentivada", estadoPostulaciones: "abiertas", cantidadColaboradoras: 1 },
    { clave: "ux", descripcion: "Diseño de experiencia de usuario", requeridas: ["Diseño UX UI"], opcionales: ["Desarrollo Web React"], tipoCompromiso: { tipo: "horas_totales", horas: 20 }, modalidadColaboracion: "gratuita", estadoPostulaciones: "abiertas", cantidadColaboradoras: 2 },
    { clave: "devops", descripcion: "DevOps", requeridas: ["DevOps con Docker"], opcionales: ["Documentacion Tecnica"], tipoCompromiso: { tipo: "horas_semanales", horas: 8 }, modalidadColaboracion: "contratacion", estadoPostulaciones: "abiertas", cantidadColaboradoras: 1 },
    //docs queda sin cantidadColaboradoras a proposito: es el caso del perfil sin tope
    { clave: "docs", descripcion: "Documentación técnica", requeridas: ["Documentacion Tecnica"], opcionales: ["Desarrollo Backend Node"], tipoCompromiso: { tipo: "horas_totales", horas: 30 }, modalidadColaboracion: "gratuita", estadoPostulaciones: "abiertas" },
]


const proyectos = [
    { titulo: "Portal de donaciones", descripcion: "Sitio para recibir y rendir donaciones", colectivo: "Fundación Manos Abiertas", perfiles: ["frontend", "backend", "tester"] },
    { titulo: "Sitio institucional", descripcion: "Nueva web de la fundación", colectivo: "Fundación Manos Abiertas", perfiles: ["ux", "docs"] },
    { titulo: "Mapa de comedores", descripcion: "Mapa colaborativo de comedores comunitarios", colectivo: "Asociación Barrial Villa Esperanza", perfiles: ["frontend", "ux"] },
    { titulo: "Monitoreo de calidad del agua", descripcion: "Panel de mediciones de calidad del agua", colectivo: "ONG Agua para Todos", perfiles: ["backend", "datos", "devops"] },
    { titulo: "Registro de asambleas", descripcion: "Actas y votaciones de la asamblea", colectivo: "Asamblea Vecinal del Sur", perfiles: ["docs", "backend"], finalizado: true },
]

const colaboradoras = [
    { nombreFantasia: "Lu Codea", cuentaGit: "lucia-dev", nombre: "Lucía", apellido: "Fernández", pronombres: ["ella"], presentacion: "Desarrolladora frontend, me gusta el diseño accesible", habilidades: ["Desarrollo Web React", "Diseño UX UI"], aceptaNotificaciones: true },
    { nombreFantasia: "Nodo Norte", cuentaGit: "nodo-norte", habilidades: ["Desarrollo Backend Node", "Bases de Datos MongoDB", "DevOps con Docker"], aceptaNotificaciones: true },
    { nombreFantasia: "Tester Anónimo", cuentaGit: "tester-anon", habilidades: ["Testing E2E con Cypress", "Uso de Soap UI"], aceptaNotificaciones: true },
    { nombreFantasia: "Data Mate", cuentaGit: "datamate", nombre: "Mateo", apellido: "Ríos", pronombres: ["él"], presentacion: "Analista de datos", habilidades: ["Analisis de Datos con Pandas", "Bases de Datos MongoDB"], aceptaNotificaciones: false },
    { nombreFantasia: "Pixel", cuentaGit: "pixel-ux", pronombres: ["elle"], habilidades: ["Diseño UX UI"], aceptaNotificaciones: true },
    { nombreFantasia: "Docker Dani", cuentaGit: "docker-dani", nombre: "Daniela", apellido: "Gómez", pronombres: ["ella"], presentacion: "DevOps y documentación", habilidades: ["DevOps con Docker", "Documentacion Tecnica"], aceptaNotificaciones: true },
]

//cada una cumple todas las habilidades requeridas de algun perfil del proyecto
const colaboraciones = [
    { proyecto: "Portal de donaciones", perfil: "frontend", cuentaGit: "lucia-dev" },
    { proyecto: "Portal de donaciones", perfil: "backend", cuentaGit: "nodo-norte", anonima: true },
    { proyecto: "Portal de donaciones", perfil: "tester", cuentaGit: "tester-anon" },
    { proyecto: "Mapa de comedores", perfil: "frontend", cuentaGit: "lucia-dev" },
    { proyecto: "Mapa de comedores", perfil: "ux", cuentaGit: "pixel-ux" },
    { proyecto: "Monitoreo de calidad del agua", perfil: "datos", cuentaGit: "datamate" },
    { proyecto: "Monitoreo de calidad del agua", perfil: "devops", cuentaGit: "docker-dani", anonima: true },
    { proyecto: "Registro de asambleas", perfil: "backend", cuentaGit: "nodo-norte" },
]

// Manos Abiertas puede rechazar a Pixel desde la bandeja en la demo.
// Docker Dani se postula en vivo a Documentación técnica del mismo proyecto.
const postulacionesPendientes = [
    { proyecto: "Sitio institucional", perfil: "ux", cuentaGit: "pixel-ux" },
]

//varios logros por proyecto para que se vea el avance en el tiempo. "Sitio institucional" queda sin ninguno a proposito
const logros = [
    { proyecto: "Portal de donaciones", porcentajeConcrecion: 25, hitos: "Diseño de pantallas y modelo de datos", fecha: "2026-03-10" },
    { proyecto: "Portal de donaciones", porcentajeConcrecion: 60, hitos: "Alta de donaciones y panel de rendicion", enlaceCodigoFuente: "https://github.com/manos-abiertas/portal-donaciones", fecha: "2026-05-22" },
    { proyecto: "Portal de donaciones", porcentajeConcrecion: 85, hitos: "Integracion con medios de pago", enlaceSistema: "https://donaciones.manosabiertas.org", enlaceCodigoFuente: "https://github.com/manos-abiertas/portal-donaciones", fecha: "2026-08-14" },
    { proyecto: "Mapa de comedores", porcentajeConcrecion: 40, hitos: "Carga de los primeros 20 comedores", fecha: "2026-06-05" },
    { proyecto: "Mapa de comedores", porcentajeConcrecion: 70, hitos: "Filtros por barrio y horario de atencion", enlaceSistema: "https://comedores.villaesperanza.ar", fecha: "2026-09-18" },
    { proyecto: "Monitoreo de calidad del agua", porcentajeConcrecion: 15, hitos: "Relevamiento de puntos de medicion", fecha: "2026-07-01" },
    { proyecto: "Monitoreo de calidad del agua", porcentajeConcrecion: 50, hitos: "Panel con las mediciones historicas", enlaceCodigoFuente: "https://github.com/agua-para-todos/monitoreo", fecha: "2026-10-09" },
    { proyecto: "Registro de asambleas", porcentajeConcrecion: 100, hitos: "Actas y votaciones entregadas", enlaceSistema: "https://asambleadelsur.org/actas", fecha: "2026-09-30" },
]

/*
las notificaciones son avisos sueltos: el dueño guarda la referencia, asi que primero se
insertan y despues se empuja cada id al array de su colaboradora o de su colectivo.
los textos son los que redacta el dominio (ver domain/notificacion.js), con la descripcion
del perfil, que es lo que usa compatibilidadService
*/
const notificaciones = [
    { cuentaGit: "lucia-dev", contenido: "Nuevo mensaje de Fundación Manos Abiertas", leido: true },
    { cuentaGit: "nodo-norte", contenido: "Nuevo mensaje de Fundación Manos Abiertas", leido: true },
    { cuentaGit: "tester-anon", contenido: "Nuevo mensaje de Fundación Manos Abiertas", leido: false },
    { cuentaGit: "docker-dani", contenido: "Nuevo mensaje de ONG Agua para Todos", leido: true },
    { cuentaGit: "pixel-ux", contenido: "Nuevo proyecto Mapa de comedores compatible con tus habilidades", leido: false },
    { cuentaGit: "datamate", contenido: "Nuevo proyecto Monitoreo de calidad del agua compatible con tus habilidades", leido: false },
    { colectivo: "Fundación Manos Abiertas", contenido: "Nueva colaboradora lucia-dev compatible con el perfil Desarrollo frontend con React del proyecto Portal de donaciones", leido: false },
    { colectivo: "ONG Agua para Todos", contenido: "Nueva colaboradora datamate compatible con el perfil Analista de datos del proyecto Monitoreo de calidad del agua", leido: true },
    { colectivo: "Asociación Barrial Villa Esperanza", contenido: "Nueva colaboradora pixel-ux compatible con el perfil Diseño de experiencia de usuario del proyecto Mapa de comedores", leido: false },
]

/*
el mensaje relaciona un colectivo con una colaboradora y nada mas: no esta atado a un
proyecto ni a un perfil. las notificaciones de "Nuevo mensaje de ..." son las de estos
*/
const mensajes = [
    { colectivo: "Fundación Manos Abiertas", cuentaGit: "lucia-dev", contenido: "Hola Lucía, buscamos quien haga el frontend del Portal de donaciones. ¿Te sumás?" },
    { colectivo: "Fundación Manos Abiertas", cuentaGit: "nodo-norte", contenido: "Necesitamos backend para el Portal de donaciones, son 15 horas mensuales." },
    { colectivo: "Fundación Manos Abiertas", cuentaGit: "tester-anon", contenido: "¿Nos darías una mano con las pruebas end to end del portal?" },
    { colectivo: "ONG Agua para Todos", cuentaGit: "docker-dani", contenido: "Buscamos quien nos ayude a desplegar el panel de monitoreo." },
]

await MongoDBClient.connect()


//delete

await Promise.all([
    HabilidadModel, ColaboradoraModel, ColectivoModel, PerfilModel, ProyectoModel, ColaboracionModel, NotificacionModel, LogroModel, PostulacionModel, MensajeModel, UsuarioModel
].map(modelo => modelo.deleteMany({})))//borro toda la base de datos


//INSERTS
//despues de cada insert se va a armar un diccionario por nombre: id  (con la funcion porClave) para que despues 
// cuando otro elemento del dominio necesite del id de uno insertado anteriormente lo tenga por nombre
const habilidadesCreadas = await HabilidadModel.insertMany(
    habilidades.map(habilidad => ({ ...habilidad, codigo: codigoDe(habilidad.titulo) }))
)
const idHabilidad = porClave(habilidadesCreadas, "titulo")
const idsDe = titulos => titulos.map(titulo => idHabilidad.get(titulo))//ademas de ahcer el dicc tuve q hacer directamente la funcion que traiga solo los ids para po rejemplo poner solo los ids en habilidades de un 

const colectivosCreados = await ColectivoModel.insertMany(
    colectivos.map(({ usuario, ...colectivo }) => colectivo)
)
const idColectivo = porClave(colectivosCreados, "nombre")

/*
un perfil por cada par (proyecto, clave): dos proyectos que piden "frontend" reciben dos perfiles
distintos, copiados del mismo modelo
*/
const modeloDePerfil = new Map(perfiles.map(perfil => [perfil.clave, perfil]))
const perfilesPorProyecto = proyectos.flatMap(proyecto =>
    proyecto.perfiles.map(clave => ({ proyecto: proyecto.titulo, colectivo: proyecto.colectivo, clave }))
)

const perfilesCreados = await PerfilModel.insertMany(
    perfilesPorProyecto.map(({ clave, colectivo }) => {
        const { clave: _clave, requeridas, opcionales, ...perfil } = modeloDePerfil.get(clave)
        return {
            ...perfil,
            habilidadesRequeridas: idsDe(requeridas),
            habilidadesOpcionales: idsDe(opcionales),
            id_colectivo: idColectivo.get(colectivo),//el dueño: el colectivo del proyecto
        }
    })
)
/*
proyecto y clave no existen en el schema de perfil, asi que no quedan guardados: se toman del
dato original (insertMany devuelve los documentos en el mismo orden en que se insertaron).
idPerfil falla en voz alta si una colaboracion pide un perfil que su proyecto no tiene, en vez
de guardar una referencia vacia
*/
const idsPerfil = new Map(perfilesPorProyecto.map(({ proyecto, clave }, indice) =>
    [`${proyecto}|${clave}`, perfilesCreados[indice]._id]))
const idPerfil = (proyecto, clave) => {
    const id = idsPerfil.get(`${proyecto}|${clave}`)
    if(!id){
        throw new Error(`El proyecto "${proyecto}" no tiene el perfil "${clave}"`)
    }
    return id
}

const proyectosCreados = await ProyectoModel.insertMany(
    proyectos.map(({ colectivo, perfiles: clavesPerfiles, ...proyecto }) => ({
        ...proyecto,
        id_colectivo: idColectivo.get(colectivo),
        perfilesRequeridos: clavesPerfiles.map(clave => idPerfil(proyecto.titulo, clave)),
    }))
)
const idProyecto = porClave(proyectosCreados, "titulo")

const colaboradorasCreadas = await ColaboradoraModel.insertMany(
    colaboradoras.map(({ habilidades: titulos, ...colaboradora }) => ({
        ...colaboradora,
        habilidades: idsDe(titulos),
    }))
)
const idColaboradora = porClave(colaboradorasCreadas, "cuentaGit")

/*
las credenciales van aparte de la entidad que identifican: un usuario por cada colectivo y
por cada colaboradora, con el rol y el id de su dueño. la colaboradora se loguea con su
cuentaGit, que ya la identifica en todo el sistema.
el hash se calcula uno por usuario y no uno solo para todos: dos hashes de la misma
contraseña salen distintos, porque bcrypt le mete un salt aleatorio a cada uno
*/
const usuarios = [
    ...colectivos.map(colectivo => ({ usuario: colectivo.usuario, rol: "colectivo", id_duenio: idColectivo.get(colectivo.nombre) })),
    ...colaboradoras.map(colaboradora => ({ usuario: colaboradora.cuentaGit, rol: "colaboradora", id_duenio: idColaboradora.get(colaboradora.cuentaGit) })),
]

await UsuarioModel.insertMany(
    await Promise.all(usuarios.map(usuario =>
        hash(CONTRASENA_DE_PRUEBA, 10).then(password => ({ ...usuario, password }))
    ))
)

/*
cada colaboracion nace de una postulacion aceptada, asi que se cargan las dos a partir de
la misma lista: sin las postulaciones, contarAceptadas daria 0 y los cupos de los perfiles
arrancarian vacios aunque haya gente anotada
*/
const habilidadesDe = new Map(colaboradoras.map(colaboradora => [colaboradora.cuentaGit, colaboradora.habilidades]))

await PostulacionModel.insertMany(
    [
        ...colaboraciones.map(colaboracion => ({ ...colaboracion, estado: "aceptada" })),
        ...postulacionesPendientes.map(postulacion => ({ ...postulacion, estado: "pendiente" })),
    ].map(({ proyecto, perfil, cuentaGit, estado, anonima = false }) => ({
        id_proyecto: idProyecto.get(proyecto),
        id_perfil: idPerfil(proyecto, perfil),
        cuentaGit,
        habilidades: idsDe(habilidadesDe.get(cuentaGit)),
        estado,
        anonima,//la misma que la colaboracion que origina
    }))
)

await ColaboracionModel.insertMany(
    colaboraciones.map(({ proyecto, perfil, cuentaGit, anonima = false }) => ({
        id_proyecto: idProyecto.get(proyecto),
        id_perfil: idPerfil(proyecto, perfil),
        id_colaboradora: idColaboradora.get(cuentaGit),
        anonima,
    }))
)

await LogroModel.insertMany(
    logros.map(({ proyecto, ...logro }) => ({
        ...logro,
        id_proyecto: idProyecto.get(proyecto),
    }))
)

const notificacionesCreadas = await NotificacionModel.insertMany(
    notificaciones.map(({ cuentaGit, colectivo, ...notificacion }) => notificacion)
)

/*
cuentaGit y colectivo no son campos de la notificacion: dicen de quien es, y sirven para
empujar el id al array del dueño (insertMany devuelve los documentos en el mismo orden)
*/
await Promise.all(notificaciones.map(({ cuentaGit, colectivo }, indice) => {
    const referencia = { $addToSet: { notificaciones: notificacionesCreadas[indice]._id } }
    return cuentaGit
        ? ColaboradoraModel.findByIdAndUpdate(idColaboradora.get(cuentaGit), referencia)
        : ColectivoModel.findByIdAndUpdate(idColectivo.get(colectivo), referencia)
}))

await MensajeModel.insertMany(
    mensajes.map(({ colectivo, cuentaGit, ...mensaje }) => ({
        ...mensaje,
        id_colectivo: idColectivo.get(colectivo),
        id_colaboradora: idColaboradora.get(cuentaGit),
    }))
)

console.log(`Seed listo: ${habilidades.length} habilidades, ${colectivos.length} colectivos, ${perfilesCreados.length} perfiles, ` +
    `${proyectos.length} proyectos, ${colaboradoras.length} colaboradoras, ${colaboraciones.length} colaboraciones, ` +
    `${logros.length} logros, ${notificaciones.length} notificaciones, ${mensajes.length} mensajes, ` +
    `${colaboraciones.length} postulaciones aceptadas, ${postulacionesPendientes.length} pendientes, ${usuarios.length} usuarios`)
console.log(`Todos los usuarios entran con la contraseña ${CONTRASENA_DE_PRUEBA}: ` +
    `los colectivos con ${colectivos.map(colectivo => colectivo.usuario).join(", ")}, ` +
    `y las colaboradoras con su cuenta git`)

await mongoose.disconnect()
