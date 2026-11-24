import { Mensaje } from "../domain/mensaje.js"
import { Notificacion } from "../domain/notificacion.js"
import { MensajeRepository } from "../repositories/mensajeRepository.js";
import { ColectivoService } from "../services/colectivoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { NotificacionService } from "../services/notificacionService.js";
import { UnprocessableEntityError } from "../errors/AppError.js"
import { regexDeBusqueda } from "../repositories/busqueda.js"

//los listados vienen poblados (ver mensajeRepository); el alta no: el DTO anda con las dos formas
const idDe = referencia => referencia?._id ?? referencia
const poblado = (referencia, campo) =>
    referencia !== null && typeof referencia === "object" && campo in referencia

/*
el mensaje es el endpoint y la notificacion es su consecuencia: crear un mensaje le genera
el aviso a la colaboradora, con el nombre del colectivo como nombre del emisor
*/
export class MensajeService {
    constructor({
        mensajeRepository = new MensajeRepository(),
        colectivoService = new ColectivoService(),
        colaboradoraService = new ColaboradoraService(),
        notificacionService = new NotificacionService()
    } = {}) {
        this.mensajeRepository = mensajeRepository;
        this.colectivoService = colectivoService;
        this.colaboradoraService = colaboradoraService;
        this.notificacionService = notificacionService;
    }

    /*
    el emisor sale del token y no del body, asi que nadie puede escribir en nombre de otro
    colectivo. a la destinataria se la busca por su _id, que es lo que devuelve la busqueda
    de colaboradoras: su cuentaGit es dato de contacto y no siempre se ve.
    si alguno de los dos no existe, obtenerPorId ya rechaza con NotFoundError
    */
    crear(idColectivo, datosMensaje) {
        return Promise.all([
            this.colectivoService.buscarPorId(idColectivo),
            this.colaboradoraService.buscarPorId(datosMensaje.id_colaboradora)
        ])
            .then(([colectivo, colaboradora]) => {
                this.validarMensaje(colaboradora)

                const mensaje = new Mensaje(colectivo._id, colaboradora._id, datosMensaje.contenido)
                return this.mensajeRepository.guardar(mensaje)
                    .then(guardado =>
                        this.notificacionService.crearParaColaboradora(
                            colaboradora._id,
                            Notificacion.deMensaje(colectivo.nombre)
                        )
                            .then(() => this.toDTO(guardado))
                    )
            })
    }

    /*
    la unica regla es que haya aceptado ser contactada. el mensaje no esta atado a un
    perfil, asi que no hay habilidades requeridas contra las que validar
    */
    validarMensaje(colaboradora) {
        if(colaboradora.aceptaNotificaciones === false){
            throw new UnprocessableEntityError(
                `La colaboradora ${colaboradora.cuentaGit} no acepta recibir notificaciones`
            )
        }
    }

    /*
    el colectivo ve los que mando y la colaboradora los que recibio: la mensajeria es privada,
    asi que no existe un listado de los mensajes de todos
    */
    /*
    ?q= busca en el contenido y en el nombre de la otra parte (la colaboradora para el
    colectivo, el colectivo para la colaboradora), sin distinguir mayusculas ni tildes
    */
    obtenerPorColectivo(idColectivo, page, limit, q){
        return this.condicionDeTexto(q, regex => this.colaboradoraService.idsPorNombre(regex), "id_colaboradora")
            .then(condicion => this.mensajeRepository.obtenerPorColectivoPaginado(idColectivo, page, limit, condicion))
            .then(pagina => this.aPagina(pagina))
    }

    //el mensaje guarda el _id de la colaboradora y el token trae su cuentaGit: de ahi la traduccion
    obtenerPorColaboradora(cuentaGit, page, limit, q){
        return Promise.all([
            this.colaboradoraService.obtenerPorCuentaGit(cuentaGit),
            this.condicionDeTexto(q, regex => this.colectivoService.idsPorNombre(regex), "id_colectivo"),
        ])
            .then(([colaboradora, condicion]) =>
                this.mensajeRepository.obtenerPorColaboradoraPaginado(colaboradora._id, page, limit, condicion))
            .then(pagina => this.aPagina(pagina))
    }

    condicionDeTexto(q, idsPorNombre, campoOtraParte){
        const regex = regexDeBusqueda(q)
        if(!regex){
            return Promise.resolve(undefined)
        }
        return idsPorNombre(regex)
            .then(ids => ({$or: [{contenido: regex}, {[campoOtraParte]: {$in: ids}}]}))
    }

    aPagina({ documentos, ...paginacion }){
        return {
            data: documentos.map(mensaje=>this.toDTO(mensaje)),
            ...paginacion
        }
    }

    /*
    los id_* siguen siendo ids. cuando el listado vino poblado se agregan colectivo y
    colaboradora con sus nombres, para que el cliente no baje listados enteros para mostrarlos
    */
    toDTO(mensaje){
        const { id_colectivo: colectivo, id_colaboradora: colaboradora } = mensaje
        return {
            _id: mensaje._id,
            id_colectivo: idDe(colectivo),
            id_colaboradora: idDe(colaboradora),
            contenido: mensaje.contenido,
            ...(poblado(colectivo, "nombre") ? { colectivo: { _id: colectivo._id, nombre: colectivo.nombre } } : {}),
            ...(poblado(colaboradora, "nombreFantasia")
                ? { colaboradora: { _id: colaboradora._id, nombreFantasia: colaboradora.nombreFantasia } }
                : {}),
        }
    }
}
