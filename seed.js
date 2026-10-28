import mongoose from "mongoose"
import { MongoDBClient } from "./src/config/database.js"
import { HabilidadModel } from "./src/schemas/habilidadSchema.js"
import { ColaboradoraModel } from "./src/schemas/colaboradoraSchema.js"
import { ColectivoModel } from "./src/schemas/colectivoSchema.js"
import { PerfilModel } from "./src/schemas/perfilSchema.js"
import { ProyectoModel } from "./src/schemas/proyectoSchema.js"
import { ColaboracionModel } from "./src/schemas/colaboracionSchema.js"
import { NotificacionModel } from "./src/schemas/notificacionSchema.js"

/*
Carga datos iniciales en MongoDB. BORRA todas las colecciones antes de cargar.
Se corre a mano con npm run seed.*/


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
const colectivos = [
    //idLocalidad son ids reales de la API de ubicaciones (GET /ubicaciones/localidades)
    { nombre: "Fundación Manos Abiertas", descripcion: "Acompaña a familias en situación de vulnerabilidad", ubicacion: { idLocalidad: "0209801001", direccion: "Av. Santa Fe 3200, Palermo" }, tipo: "fundacion" },
    { nombre: "Asociación Barrial Villa Esperanza", descripcion: "Organiza comedores y talleres del barrio", ubicacion: { idLocalidad: "82063170", direccion: "Bv. Gálvez 1500, Santa Fe" }, tipo: "asociacion barrial" },
    { nombre: "ONG Agua para Todos", descripcion: "Garantiza el acceso al agua potable en comunidades rurales", ubicacion: { idLocalidad: "38021060", direccion: "Belgrano 450, San Salvador de Jujuy" }, tipo: "ONG" },
    { nombre: "Asamblea Vecinal del Sur", descripcion: "Espacio de decisión colectiva de los vecinos de la zona sur", ubicacion: { idLocalidad: "0665801006", direccion: "Rivadavia 300, Quilmes" }, tipo: "asamblea" },
]

const perfiles = [
    { clave: "frontend", descripcion: "Desarrollo frontend con React", requeridas: ["Desarrollo Web React"], opcionales: ["Diseño UX UI"], tipoCompromiso: { tipo: "horas_semanales", horas: 10 }, modalidadColaboracion: "gratuita" },
    { clave: "backend", descripcion: "Desarrollo backend con Node", requeridas: ["Desarrollo Backend Node", "Bases de Datos MongoDB"], opcionales: ["DevOps con Docker"], tipoCompromiso: { tipo: "horas_mensuales", horas: 15 }, modalidadColaboracion: "incentivada" },
    { clave: "tester", descripcion: "Tester", requeridas: ["Testing E2E con Cypress"], opcionales: ["Uso de Soap UI"], tipoCompromiso: { tipo: "horas_mensuales", horas: 5 }, modalidadColaboracion: "gratuita" },
    { clave: "datos", descripcion: "Analista de datos", requeridas: ["Analisis de Datos con Pandas"], opcionales: ["Bases de Datos MongoDB"], tipoCompromiso: { tipo: "horas_mensuales", horas: 15 }, modalidadColaboracion: "incentivada" },
    { clave: "ux", descripcion: "Diseño de experiencia de usuario", requeridas: ["Diseño UX UI"], opcionales: ["Desarrollo Web React"], tipoCompromiso: { tipo: "horas_totales", horas: 20 }, modalidadColaboracion: "gratuita" },
    { clave: "devops", descripcion: "DevOps", requeridas: ["DevOps con Docker"], opcionales: ["Documentacion Tecnica"], tipoCompromiso: { tipo: "horas_semanales", horas: 8 }, modalidadColaboracion: "contratacion" },
    { clave: "docs", descripcion: "Documentación técnica", requeridas: ["Documentacion Tecnica"], opcionales: ["Desarrollo Backend Node"], tipoCompromiso: { tipo: "horas_totales", horas: 30 }, modalidadColaboracion: "gratuita" },
]


const proyectos = [
    { titulo: "Portal de donaciones", descripcion: "Sitio para recibir y rendir donaciones", colectivo: "Fundación Manos Abiertas", perfiles: ["frontend", "backend", "tester"] },
    { titulo: "Sitio institucional", descripcion: "Nueva web de la fundación", colectivo: "Fundación Manos Abiertas", perfiles: ["ux", "docs"] },
    { titulo: "Mapa de comedores", descripcion: "Mapa colaborativo de comedores comunitarios", colectivo: "Asociación Barrial Villa Esperanza", perfiles: ["frontend", "ux"] },
    { titulo: "Monitoreo de calidad del agua", descripcion: "Panel de mediciones de calidad del agua", colectivo: "ONG Agua para Todos", perfiles: ["backend", "datos", "devops"] },
    { titulo: "Registro de asambleas", descripcion: "Actas y votaciones de la asamblea", colectivo: "Asamblea Vecinal del Sur", perfiles: ["docs", "backend"], finalizado: true },
]

const colaboradoras = [
    { nombreFantasia: "Lu Codea", cuentaGit: "lucia-dev", nombre: "Lucía", apellido: "Fernández", pronombres: ["ella"], presentacion: "Desarrolladora frontend, me gusta el diseño accesible", habilidades: ["Desarrollo Web React", "Diseño UX UI"] },
    { nombreFantasia: "Nodo Norte", cuentaGit: "nodo-norte", habilidades: ["Desarrollo Backend Node", "Bases de Datos MongoDB", "DevOps con Docker"] },
    { nombreFantasia: "Tester Anónimo", cuentaGit: "tester-anon", habilidades: ["Testing E2E con Cypress", "Uso de Soap UI"] },
    { nombreFantasia: "Data Mate", cuentaGit: "datamate", nombre: "Mateo", apellido: "Ríos", pronombres: ["él"], presentacion: "Analista de datos", habilidades: ["Analisis de Datos con Pandas", "Bases de Datos MongoDB"] },
    { nombreFantasia: "Pixel", cuentaGit: "pixel-ux", pronombres: ["elle"], habilidades: ["Diseño UX UI"] },
    { nombreFantasia: "Docker Dani", cuentaGit: "docker-dani", nombre: "Daniela", apellido: "Gómez", pronombres: ["ella"], presentacion: "DevOps y documentación", habilidades: ["DevOps con Docker", "Documentacion Tecnica"] },
]

//cada una cumple todas las habilidades requeridas de algun perfil del proyecto
const colaboraciones = [
    { proyecto: "Portal de donaciones", cuentaGit: "lucia-dev" },
    { proyecto: "Portal de donaciones", cuentaGit: "nodo-norte", anonima: true },
    { proyecto: "Portal de donaciones", cuentaGit: "tester-anon" },
    { proyecto: "Mapa de comedores", cuentaGit: "lucia-dev" },
    { proyecto: "Mapa de comedores", cuentaGit: "pixel-ux" },
    { proyecto: "Monitoreo de calidad del agua", cuentaGit: "datamate" },
    { proyecto: "Monitoreo de calidad del agua", cuentaGit: "docker-dani", anonima: true },
    { proyecto: "Registro de asambleas", cuentaGit: "nodo-norte" },
]

await MongoDBClient.connect()


//delete

await Promise.all([
    HabilidadModel, ColaboradoraModel, ColectivoModel, PerfilModel, ProyectoModel, ColaboracionModel, NotificacionModel
].map(modelo => modelo.deleteMany({})))//borro toda la base de datos


//INSERTS
//despues de cada insert se va a armar un diccionario por nombre: id  (con la funcion porClave) para que despues 
// cuando otro elemento del dominio necesite del id de uno insertado anteriormente lo tenga por nombre
const habilidadesCreadas = await HabilidadModel.insertMany(
    habilidades.map(habilidad => ({ ...habilidad, codigo: codigoDe(habilidad.titulo) }))
)
const idHabilidad = porClave(habilidadesCreadas, "titulo")
const idsDe = titulos => titulos.map(titulo => idHabilidad.get(titulo))//ademas de ahcer el dicc tuve q hacer directamente la funcion que traiga solo los ids para po rejemplo poner solo los ids en habilidades de un 

const colectivosCreados = await ColectivoModel.insertMany(colectivos)
const idColectivo = porClave(colectivosCreados, "nombre")

const perfilesCreados = await PerfilModel.insertMany(
    perfiles.map(({ clave, requeridas, opcionales, ...perfil }) => ({
        ...perfil,
        habilidadesRequeridas: idsDe(requeridas),
        habilidadesOpcionales: idsDe(opcionales),
    }))
)
//clave no existe en el schema de perfil, asi que no queda guardada: se toma del dato original
//(insertMany devuelve los documentos en el mismo orden en que se insertaron)
const idPerfil = new Map(perfiles.map((perfil, indice) => [perfil.clave, perfilesCreados[indice]._id]))

const proyectosCreados = await ProyectoModel.insertMany(
    proyectos.map(({ colectivo, perfiles: clavesPerfiles, ...proyecto }) => ({
        ...proyecto,
        id_colectivo: idColectivo.get(colectivo),
        perfilesRequeridos: clavesPerfiles.map(clave => idPerfil.get(clave)),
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

await ColaboracionModel.insertMany(
    colaboraciones.map(({ proyecto, cuentaGit, anonima = false }) => ({
        id_proyecto: idProyecto.get(proyecto),
        id_colaboradora: idColaboradora.get(cuentaGit),
        anonima,
    }))
)

console.log(`Seed listo: ${habilidades.length} habilidades, ${colectivos.length} colectivos, ${perfiles.length} perfiles, ` +
    `${proyectos.length} proyectos, ${colaboradoras.length} colaboradoras, ${colaboraciones.length} colaboraciones`)

await mongoose.disconnect()
