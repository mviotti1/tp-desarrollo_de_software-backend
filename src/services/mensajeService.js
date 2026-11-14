import { Mensaje } from "../domain/mensaje.js"
import { Notificacion } from "../domain/notificacion.js"
import { MensajeRepository } from "../repositories/mensajeRepository.js";
import { ColectivoService } from "../services/colectivoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { NotificacionService } from "../services/notificacionService.js";
import { UnprocessableEntityError } from "../errors/AppError.js"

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
            this.colectivoService.obtenerPorId(idColectivo),
            this.colaboradoraService.obtenerPorId(datosMensaje.id_colaboradora)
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
    obtenerPorColectivo(idColectivo, page, limit){
        return this.mensajeRepository.obtenerPorColectivoPaginado(idColectivo, page, limit)
            .then(pagina => this.aPagina(pagina))
    }

    //el mensaje guarda el _id de la colaboradora y el token trae su cuentaGit: de ahi la traduccion
    obtenerPorColaboradora(cuentaGit, page, limit){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGit)
            .then(colaboradora => this.mensajeRepository.obtenerPorColaboradoraPaginado(colaboradora._id, page, limit))
            .then(pagina => this.aPagina(pagina))
    }

    aPagina({ documentos, ...paginacion }){
        return {
            data: documentos.map(mensaje=>this.toDTO(mensaje)),
            ...paginacion
        }
    }

    toDTO(mensaje){
        return {
            _id: mensaje._id,
            id_colectivo: mensaje.id_colectivo,
            id_colaboradora: mensaje.id_colaboradora,
            contenido: mensaje.contenido,
        }
    }
}
