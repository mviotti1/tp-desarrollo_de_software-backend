import { isValidObjectId } from "mongoose"
import { Proyecto } from "../domain/proyecto.js"
import { motivoCierre } from "../domain/perfil.js"
import { Notificacion } from "../domain/notificacion.js"
import { ProyectoRepository } from "../repositories/proyectoRepository.js";
import { ColectivoRepository } from "../repositories/colectivoRepository.js";
import { HabilidadRepository } from "../repositories/habilidadRepository.js";
import { regexDeBusqueda } from "../repositories/busqueda.js";
import { ConflictError, NotFoundError, ForbiddenError } from "../errors/AppError.js";
import { PerfilService } from "../services/perfilService.js"
import { ColaboradoraService } from "../services/colaboradoraService.js"
import { NotificacionService } from "../services/notificacionService.js"

//los ids llegan como ObjectId desde mongo y como string desde la URL o el body
const mismoId = (id, otroId) => otroId !== undefined && String(id) === String(otroId)

export class ProyectoService {
    constructor({
        proyectoRepository = new ProyectoRepository(),
        perfilService = new PerfilService(),
        colaboradoraService = new ColaboradoraService(),
        //para la busqueda por texto: nombre del colectivo y titulo de las habilidades
        colectivoRepository = new ColectivoRepository(),
        habilidadRepository = new HabilidadRepository(),
        /*
        sin default a proposito: notificacionService llega a este service por sus propios
        defaults (pasa por colaboradoraService), y construirlo aca serian constructores
        llamandose sin parar. se construye al usarse, en la funcion de abajo
        */
        notificacionService
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.perfilService = perfilService;
        this.colaboradoraService = colaboradoraService;
        this.colectivoRepository = colectivoRepository;
        this.habilidadRepository = habilidadRepository;
        this.notificacionService = notificacionService;
    }

    /*
    el "get" hecho a mano: si nadie lo inyecto, lo construye la primera vez que hace falta y lo
    guarda. para entonces los constructores ya terminaron, asi que no hay recursion.
    el campo arranca en undefined, asi que el service se pide por aca y no se usa directo
    */
    obtenerNotificacionService(){
        if(!this.notificacionService){
            this.notificacionService = new NotificacionService()
        }
        return this.notificacionService
    }

    crear(datosProyecto, id_colectivo) {
        return this.validarProyecto(datosProyecto, id_colectivo)
            .then(() => {
                const proyecto = new Proyecto(
                    datosProyecto.titulo,
                    datosProyecto.descripcion,
                    id_colectivo,
                    false,
                    datosProyecto.perfilesRequeridos
                )
                return this.proyectoRepository.guardar(proyecto)
                    .then(guardado =>
                        /*
                        avisar a las colaboradoras compatibles es consecuencia del alta, pero
                        que falle un aviso no tiene por que hacerla fallar: se loguea y sigue
                        */
                        this.notificarProyectoNuevo(guardado)
                            .catch(error => console.error("Fallaron las notificaciones del proyecto nuevo", error))
                            .then(() => guardado)
                    )
            })
    }

    /*
    proyecto nuevo: por cada perfil que pide se buscan las colaboradoras que lo cumplen.
    una misma colaboradora puede cumplir varios perfiles del proyecto, y el texto del aviso
    no nombra el perfil, asi que recibe uno solo
    */
    notificarProyectoNuevo(proyecto){
        return this.obtenerPerfiles(proyecto._id)
            .then(perfiles => Promise.all(
                perfiles.map(perfil => this.colaboradoraService.obtenerCompatiblesConPerfil(perfil))
            ))
            .then(porPerfil => Promise.all(
                porPerfil.flat()
                    //cumplir dos perfiles del proyecto no son dos avisos: queda la primera aparicion
                    .filter((colaboradora, indice, todas) =>
                        todas.findIndex(otra => otra._id.equals(colaboradora._id)) === indice)
                    .filter(colaboradora => colaboradora.aceptaNotificaciones !== false)
                    .map(colaboradora => this.obtenerNotificacionService().crearParaColaboradora(
                        colaboradora._id,
                        Notificacion.deProyectoCompatible(proyecto.titulo)
                    ))
            ))
    }

    //los perfiles se crean sueltos (POST /perfiles) antes que el proyecto, asi que ya se pueden validar
    validarProyecto(datosProyecto, idColectivo) {
        return this.perfilService.validarExistencia(datosProyecto.perfilesRequeridos)
            .then(perfiles => this.perfilService.validarQueSonPropios(perfiles, idColectivo))
            .then(() => this.validarPerfilesLibres(datosProyecto.perfilesRequeridos))
    }

    /*
    un perfil pertenece a un solo proyecto. el estado de la busqueda, el cupo y la fecha de
    cierre viven en el perfil, asi que compartirlo haria que cerrar o editar la busqueda de un
    proyecto cambie tambien la de otro, que puede ser de otro colectivo. para reutilizar un
    perfil se crea una copia con POST /perfiles.
    los proyectos finalizados cuentan: siguen mostrando su equipo y sus postulaciones.
    idProyectoPropio es para asociar: que el perfil ya este en ESTE proyecto no es conflicto,
    asi el PUT sigue siendo idempotente
    */
    validarPerfilesLibres(perfiles_ids = [], idProyectoPropio){
        if(perfiles_ids.length === 0){
            return Promise.resolve()
        }
        return this.obtenerProyectosPorPerfiles(perfiles_ids)
            .then(proyectos => {
                const ajeno = proyectos.find(proyecto => !mismoId(proyecto._id, idProyectoPropio))
                if(ajeno){
                    const idPerfil = perfiles_ids.find(id =>
                        (ajeno.perfilesRequeridos || []).some(otro => mismoId(otro, id)))
                    throw new ConflictError(
                        `El perfil ${idPerfil} ya pertenece al proyecto "${ajeno.titulo}". Para reutilizarlo, creá una copia`
                    )
                }
            })
    }

    /*
    GET /proyectos, paginado como el resto de los listados: data mas page, limit, total y
    totalPages. los filtros se combinan y el conteo usa el mismo filtro que la pagina:
    - cuentaGit (?compatibles=true): proyectos sin finalizar que piden algun perfil que la
      colaboradora cubre y que tiene la busqueda abierta (misma regla que la postulacion)
    - abiertos (?abiertos=true): proyectos sin finalizar con alguna busqueda abierta
    - q (?q=texto): titulo, descripcion, nombre del colectivo o habilidades que piden sus
      perfiles, sin distinguir mayusculas ni tildes
    */
    obtenerTodos({ cuentaGit, abiertos = false, q } = {}, page, limit){
        return Promise.all([
            cuentaGit ? this.condicionCompatibles(cuentaGit) : null,
            abiertos ? this.condicionAbiertos() : null,
            q ? this.condicionTexto(q) : null,
        ])
            .then(condiciones => this.proyectoRepository.buscarPaginado(condiciones.filter(Boolean), page, limit))
            .then(({ documentos, ...paginacion }) => ({
                data: documentos.map(proyecto => this.toDTO(proyecto)),
                ...paginacion
            }))
    }

    condicionCompatibles(cuentaGit){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGit)
            .then(colaboradora => this.perfilService.perfilesCubiertosPorHabilidades(colaboradora.habilidades))
            .then(perfiles => ({
                finalizado: false,
                perfilesRequeridos: {$in: perfiles.filter(perfil => !motivoCierre(perfil)).map(perfil => perfil._id)},
            }))
    }

    condicionAbiertos(){
        return this.perfilService.idsAbiertos()
            .then(ids => ({ finalizado: false, perfilesRequeridos: {$in: ids} }))
    }

    condicionTexto(q){
        const regex = regexDeBusqueda(q)
        if(!regex){
            return Promise.resolve(null)
        }
        return Promise.all([
            this.colectivoRepository.idsPorNombre(regex),
            this.habilidadRepository.idsPorTitulo(regex)
                .then(idsHabilidad => this.perfilService.idsConAlgunaHabilidad(idsHabilidad)),
        ])
            .then(([idsColectivo, idsPerfil]) => ({$or: [
                {titulo: regex},
                {descripcion: regex},
                {id_colectivo: {$in: idsColectivo}},
                {perfilesRequeridos: {$in: idsPerfil}},
            ]}))
    }

    obtenerPorColectivo(idColectivo){
        return this.proyectoRepository.obtenerPorColectivoConPerfiles(idColectivo)
    }

    //una pagina de proyectos del colectivo, ya como DTO, con los datos de paginacion
    obtenerPorColectivoPaginado(idColectivo, page, limit){
        return this.proyectoRepository.obtenerPorColectivoPaginado(idColectivo, page, limit)
            .then(({ documentos, ...paginacion }) => ({
                data: documentos.map(proyecto => this.toDTO(proyecto)),
                ...paginacion
            }))
    }

    /*
    el detalle de un proyecto es publico y el mismo DTO del listado: los perfiles completos y el
    nombre del colectivo se piden aparte (GET /proyectos/:id/perfiles y GET /colectivos/:id).
    un :id que no es un ObjectId valido es un 404 y no llega a mongo (seria un CastError, o
    sea un 500)
    */
    obtenerPorId(proyectoId){
        if(!isValidObjectId(proyectoId)){
            return Promise.reject(new NotFoundError(`No existe el proyecto con id ${proyectoId}`))
        }
        return this.buscarPorId(proyectoId)
            .then(proyecto => this.toDTO(proyecto))
    }

    buscarPorId(proyectoId){
        return this.proyectoRepository.obtenerPorId(proyectoId)
            .then(proyecto => {
                if(!proyecto || proyecto.eliminado){
                    throw new NotFoundError(`No existe el proyecto con id ${proyectoId}`)
                }
                return proyecto
            })
    }

    /*
    el unico que puede tocar un proyecto es el colectivo que lo cargo. 403 y no 404: el
    proyecto existe, lo que falta es el permiso. devuelve el proyecto para no buscarlo de nuevo.
    lo usan los perfiles del proyecto, los logros, las postulaciones y el desanotar
    */
    validarDuenio(idProyecto, idColectivo){
        return this.buscarPorId(idProyecto)
            .then(proyecto => {
                if(!proyecto.id_colectivo.equals(idColectivo)){
                    throw new ForbiddenError(`El proyecto ${idProyecto} no es del colectivo ${idColectivo}`)
                }
                return proyecto
            })
    }

    cambiarEstado(colectivo, idProyecto, nuevoEstado){
        return this.buscarPorId(idProyecto)
            .then(proyecto => this.efectuarCambioEstado(colectivo, proyecto, nuevoEstado))
    }

    efectuarCambioEstado(colectivo, proyecto, nuevoEstado){
        if (!proyecto.id_colectivo.equals(colectivo._id)) {
            throw new ForbiddenError(`El proyecto ${proyecto.titulo} no es del colectivo ${colectivo.nombre}`);
        }
        if (proyecto.finalizado) {
            throw new ConflictError(`${proyecto.titulo} está finalizado. No se puede modificar`);
        }
        return this.proyectoRepository.actualizarEstado(proyecto._id, nuevoEstado)
    }

    estaFinalizado(idProyecto){
        return this.buscarPorId(idProyecto)
            .then(proyecto => proyecto.finalizado)
    }

    obtenerPerfiles(idProyecto){
        return this.buscarPorId(idProyecto)
            .then(() => this.proyectoRepository.obtenerPerfiles(idProyecto))
            .then(proyecto => proyecto.perfilesRequeridos)
    }

    obtenerPerfilesDTO(idProyecto){
        return this.obtenerPerfiles(idProyecto)
            .then(perfiles => perfiles.map(perfil => this.perfilService.toDTO(perfil)))
    }

    /*
    asociar y desasociar no crean ni borran perfiles, solo tocan el array de referencias del
    proyecto. que los perfiles que pide un proyecto los decida su colectivo y nadie mas es lo
    que valida validarDuenio, que ademas cubre el 404 del proyecto
    */
    asociarPerfil(idColectivo, idProyecto, idPerfil){
        return this.validarDuenio(idProyecto, idColectivo)
            .then(() => this.perfilService.obtenerPorId(idPerfil))
            .then(perfil => this.perfilService.validarQueSonPropios([perfil], idColectivo))
            .then(() => this.validarPerfilesLibres([idPerfil], idProyecto))
            .then(() => this.proyectoRepository.asociarPerfil(idProyecto, idPerfil))
            .then(proyecto => this.toDTO(proyecto))
    }

    desasociarPerfil(idColectivo, idProyecto, idPerfil){
        return this.validarDuenio(idProyecto, idColectivo)
            .then(() => this.proyectoRepository.desasociarPerfil(idProyecto, idPerfil))
            .then(proyecto => this.toDTO(proyecto))
    }

    obtenerProyectosPorPerfiles(perfiles_ids){
        return this.proyectoRepository.obtenerProyectosPorPerfiles(perfiles_ids)
    }

    toDTO(proyecto){
        return {
            _id: proyecto._id,
            titulo: proyecto.titulo,
            descripcion: proyecto.descripcion,
            //en el listado viene poblado: id_colectivo sigue siendo el id y se suma colectivo con el nombre
            id_colectivo: proyecto.id_colectivo?.nombre !== undefined ? proyecto.id_colectivo._id : proyecto.id_colectivo,
            ...(proyecto.id_colectivo?.nombre !== undefined
                ? { colectivo: { _id: proyecto.id_colectivo._id, nombre: proyecto.id_colectivo.nombre } }
                : {}),
            finalizado: proyecto.finalizado,
            perfilesRequeridos: (proyecto.perfilesRequeridos || []).map(perfil =>
                perfil && perfil.descripcion ? this.perfilService.toDTO(perfil) : perfil
            ),
            porcentajeConcrecion: proyecto.porcentajeConcrecion,
            logros: proyecto.logros,
            enlaceSistema: proyecto.enlaceSistema,
            enlaceCodigoFuente: proyecto.enlaceCodigoFuente,
        }
    }
}
