import { isValidObjectId } from "mongoose"
import { Colaboradora } from "../domain/colaboradora.js"
import { Notificacion } from "../domain/notificacion.js"
import { ColaboradoraRepository } from "../repositories/colaboradoraRepository.js";
import { PerfilService } from "../services/perfilService.js";
import { HabilidadService } from "../services/habilidadService.js"
import { ProyectoService } from "../services/proyectoService.js";
import { NotificacionService } from "../services/notificacionService.js";
import { UsuarioService } from "../services/usuarioService.js";
import { ForbiddenError, NotFoundError } from "../errors/AppError.js"
import { ROL_COLABORADORA } from "../domain/usuario.js"
import { motivoCierre } from "../domain/perfil.js"
import { regexDeBusqueda } from "../repositories/busqueda.js"

//los ids llegan como ObjectId desde mongo y como string desde la URL
const mismoId = (id, otroId) => String(id?._id ?? id) === String(otroId?._id ?? otroId)
const cubre = (colaboradora, perfil) =>
    (perfil.habilidadesRequeridas || []).every(requerida =>
        (colaboradora.habilidades || []).some(habilidad => mismoId(habilidad, requerida)))

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = new ColaboradoraRepository(),
        habilidadService = new HabilidadService(),
        perfilService = new PerfilService(),
        /*
        estos dos van sin default a proposito: notificacionService y proyectoService tienen a
        ESTE service entre sus propios defaults, asi que construirlos aca serian dos
        constructores llamandose sin parar hasta llenar el stack (RangeError).
        se construyen al usarse, en las dos funciones de abajo
        */
        notificacionService,
        proyectoService,
        usuarioService = new UsuarioService()
    } = {}) {
        this.colaboradoraRepository = colaboradoraRepository;
        this.habilidadService = habilidadService;
        this.perfilService = perfilService;
        this.notificacionService = notificacionService;
        this.proyectoService = proyectoService;
        this.usuarioService = usuarioService;
    }

    /*
    el "get" hecho a mano: si nadie lo inyecto, construye el service la primera vez que hace
    falta y lo guarda para las siguientes. en ese momento los constructores ya terminaron, asi
    que no hay recursion posible.
    el campo arranca en undefined, asi que el service se pide por aca y no se usa directo
    */
    obtenerNotificacionService(){
        if(!this.notificacionService){
            this.notificacionService = new NotificacionService()
        }
        return this.notificacionService
    }

    obtenerProyectoService(){
        if(!this.proyectoService){
            this.proyectoService = new ProyectoService()
        }
        return this.proyectoService
    }

    /*
    el registro es el alta de la colaboradora y la de sus credenciales. el nombre de usuario
    se valida antes de escribir nada, asi el caso frecuente (nombre tomado) no deja una
    colaboradora colgada
    */
    crear(datosColaboradora) {
        return this.usuarioService.validarDisponible(this.nombreDeUsuarioDe(datosColaboradora))
            //del front llegan codigos de habilidad, el schema guarda ObjectId
            .then(() => this.habilidadService.resolverCodigos(datosColaboradora.habilidades))
            .then(habilidades => {
                const colaboradora = new Colaboradora(
                    datosColaboradora.nombreFantasia,
                    datosColaboradora.cuentaGit,
                    datosColaboradora.nombre,
                    datosColaboradora.apellido,
                    habilidades,
                    datosColaboradora.pronombres,
                    datosColaboradora.presentacion,
                    datosColaboradora.aceptaNotificaciones
                )
                return this.colaboradoraRepository.guardar(colaboradora)
                    .then(guardada => this.registrarCredenciales(guardada, datosColaboradora))
                    .then(guardada =>
                        /*
                        avisar a los colectivos compatibles es consecuencia del alta, pero
                        que falle un aviso no tiene por que hacerla fallar: se loguea y sigue
                        */
                        this.notificarColaboradoraNueva(guardada)
                            .catch(error => console.error("Fallaron las notificaciones de la colaboradora nueva", error))
                            .then(() => this.toDTO(guardada))
                    )
            })
    }

    //la cuenta git ya la identifica en todo el sistema, asi que es el usuario por defecto
    nombreDeUsuarioDe(datosColaboradora) {
        return datosColaboradora.usuario || datosColaboradora.cuentaGit
    }

    /*
    el usuario se crea despues de la colaboradora porque necesita su _id. si eso falla (dos
    registros simultaneos chocando contra el indice unico), se le da de baja: una
    colaboradora a la que nadie puede entrar no le sirve a nadie.
    va antes de las notificaciones a proposito: si el alta no se completa, no se avisa nada
    */
    registrarCredenciales(colaboradora, datosColaboradora) {
        return this.usuarioService.crear({
            usuario: this.nombreDeUsuarioDe(datosColaboradora),
            password: datosColaboradora.password,
            rol: ROL_COLABORADORA,
            id_duenio: colaboradora._id,
        })
            .then(() => colaboradora)
            .catch(error =>
                this.colaboradoraRepository.eliminar(colaboradora._id)
                    .then(() => {
                        throw error
                    })
            )
    }

    /*
    devuelve todas, pero los datos de contacto fila por fila: solo salen en las cuentas que
    recibe en cuentasConContacto, que arma el controller. es el punto del enunciado que pide
    que consultar los datos de contacto falle cuando quien pregunta no tiene acceso
    */
    obtenerTodos(filtro_id_perfil, cuentasConContacto = []){
        const colaboradoras = filtro_id_perfil
            ? this.perfilService.obtenerPorId(filtro_id_perfil)
                .then(perfil => this.obtenerCompatiblesConPerfil(perfil))
            : this.colaboradoraRepository.obtenerTodos()

        return colaboradoras.then(colaboradoras => colaboradoras.map(colaboradora =>
            cuentasConContacto.includes(colaboradora.cuentaGit)
                ? this.toDTO(colaboradora)
                : this.toDTOSinContacto(colaboradora)
        ))
    }

    /*
    GET /colaboradoras?compatibles=true: las que cumplen alguno de los perfiles que el
    colectivo esta buscando, paginadas, y cada una con perfilesCompatibles (con que proyecto y
    perfil encaja). los perfiles salen de sus proyectos sin finalizar, y de esos solo los que
    tienen la busqueda abierta (motivoCierre, la misma regla que la postulacion).
    idPerfil achica a uno solo de esos perfiles: si no es uno de ellos es 404, asi no se puede
    usar para mirar los perfiles de otro colectivo.
    q busca en el nombre de fantasia, la presentacion, las habilidades y en el proyecto o
    perfil con el que encaja, sin distinguir mayusculas ni tildes.
    los datos de contacto siguen la regla de siempre (cuentasConContacto)
    */
    obtenerCompatiblesDeColectivo(idColectivo, idPerfil, cuentasConContacto = [], page, limit, q){
        return this.obtenerProyectoService().obtenerPorColectivo(idColectivo)
            .then(proyectos => {
                let busquedas = proyectos
                    .filter(proyecto => !proyecto.finalizado)
                    .flatMap(proyecto => (proyecto.perfilesRequeridos || [])
                        .filter(perfil => perfil && !motivoCierre(perfil))
                        .map(perfil => ({ proyecto, perfil })))
                if(idPerfil !== undefined){
                    busquedas = busquedas.filter(({ perfil }) => mismoId(perfil._id, idPerfil))
                    if(busquedas.length === 0){
                        throw new NotFoundError(`El perfil ${idPerfil} no es una búsqueda abierta de tus proyectos`)
                    }
                }
                //sin busquedas abiertas no hay a quien buscar: ni se consulta
                if(busquedas.length === 0){
                    return { data: [], page, limit, total: 0, totalPages: 0 }
                }
                return this.condicionDeTexto(q, busquedas)
                    .then(condicionTexto => this.colaboradoraRepository.obtenerCompatiblesPaginado(
                        busquedas.map(({ perfil }) => perfil.habilidadesRequeridas || []), page, limit, condicionTexto
                    ))
                    .then(({ documentos, ...paginacion }) => ({
                        data: documentos.map(colaboradora => ({
                            ...(cuentasConContacto.includes(colaboradora.cuentaGit)
                                ? this.toDTO(colaboradora)
                                : this.toDTOSinContacto(colaboradora)),
                            perfilesCompatibles: busquedas
                                .filter(({ perfil }) => cubre(colaboradora, perfil))
                                .map(({ proyecto, perfil }) => ({
                                    proyecto: { _id: proyecto._id, titulo: proyecto.titulo },
                                    perfil: { _id: perfil._id, descripcion: perfil.descripcion },
                                })),
                        })),
                        ...paginacion
                    }))
            })
    }

    //para la busqueda por texto de otros listados (mensajes)
    idsPorNombre(regex){
        return this.colaboradoraRepository.idsPorNombre(regex)
    }

    //la parte de ?q= de las compatibles: null si no hay texto
    condicionDeTexto(q, busquedas){
        const regex = regexDeBusqueda(q)
        if(!regex){
            return Promise.resolve(null)
        }
        //las que encajan con una busqueda cuyo proyecto o perfil coincide con el texto
        const porBusqueda = busquedas
            .filter(({ proyecto, perfil }) => regex.test(proyecto.titulo ?? "") || regex.test(perfil.descripcion ?? ""))
            .map(({ perfil }) => (perfil.habilidadesRequeridas || []).length > 0
                ? {habilidades: {$all: perfil.habilidadesRequeridas}}
                : {})
        return this.habilidadService.idsPorTitulo(regex)
            .then(idsHabilidad => ({$or: [
                {nombreFantasia: regex},
                {presentacion: regex},
                {habilidades: {$in: idsHabilidad}},
                ...porBusqueda,
            ]}))
    }

    /*
    el detalle de una sola, con la misma regla de contacto que el listado: el DTO completo
    solo si su cuentaGit esta entre las habilitadas para quien pregunta.
    un :id que no es un ObjectId valido es un 404 y no llega a mongo (seria un CastError, o
    sea un 500): para quien pregunta, un id mal formado tampoco es una colaboradora que exista
    */
    obtenerPorId(idColaboradora, cuentasConContacto = []){
        if(!isValidObjectId(idColaboradora)){
            return Promise.reject(new NotFoundError(`No existe la colaboradora con id ${idColaboradora}`))
        }
        return this.buscarPorId(idColaboradora)
            .then(colaboradora => cuentasConContacto.includes(colaboradora.cuentaGit)
                ? this.toDTO(colaboradora)
                : this.toDTOSinContacto(colaboradora))
    }

    /*
    las que tienen todas las habilidades requeridas del perfil. devuelve las entidades y no
    DTOs porque proyectoService necesita el _id y el aceptaNotificaciones de cada una para
    avisarles. la regla de compatibilidad queda en un solo lugar: la usan el
    GET /colaboradoras?id_perfil y las notificaciones automaticas de un proyecto nuevo
    */
    obtenerCompatiblesConPerfil(perfil){
        return this.colaboradoraRepository.obtenerPorHabilidades(perfil.habilidadesRequeridas)
    }

    obtenerPorCuentaGit(cuentaGitColaboradora){
        return this.colaboradoraRepository.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(colaboradora => {
                if(!colaboradora){
                    throw new NotFoundError(`No existe la colaboradora con cuenta git ${cuentaGitColaboradora}`)
                }
                return colaboradora
            })
    }

    buscarPorId(idColaboradora){
        return this.colaboradoraRepository.obtenerPorId(idColaboradora)
            .then(colaboradora => {
                if(!colaboradora || colaboradora.eliminado){
                    throw new NotFoundError(`No existe la colaboradora con id ${idColaboradora}`)
                }
                return colaboradora
            })
    }

    /*
    mismo criterio que en colectivoService: el token dice quien pide, el :id que recurso se
    edita, y si no coinciden es 403 sin ir a la base
    */
    validarEsLaDuenia(idDelToken, idColaboradora){
        return String(idDelToken) === String(idColaboradora)
            ? this.buscarPorId(idColaboradora)
            : Promise.reject(new ForbiddenError(`La colaboradora ${idDelToken} no puede modificar a la colaboradora ${idColaboradora}`))
    }

    /*
    el PUT reemplaza los campos editables. la cuentaGit no esta entre ellos: la identifica en
    todo el sistema (el claim del token, su usuario de login y las postulaciones la guardan por
    valor), asi que cambiarla dejaria todo eso apuntando a nada.
    al ser un reemplazo total, omitir un campo opcional lo borra. hay que normalizarlo a mano
    porque findByIdAndUpdate descarta las claves undefined, asi que un campo omitido se
    quedaria con el valor viejo en vez de limpiarse
    */
    modificar(idDelToken, idColaboradora, datosColaboradora){
        return this.validarEsLaDuenia(idDelToken, idColaboradora)
            //del front llegan codigos de habilidad, el schema guarda ObjectId
            .then(() => this.habilidadService.resolverCodigos(datosColaboradora.habilidades))
            .then(habilidades => this.colaboradoraRepository.actualizar(idColaboradora, {
                nombreFantasia: datosColaboradora.nombreFantasia,
                nombre: datosColaboradora.nombre ?? null,
                apellido: datosColaboradora.apellido ?? null,
                habilidades: habilidades,
                pronombres: datosColaboradora.pronombres ?? [],
                presentacion: datosColaboradora.presentacion ?? null,
                aceptaNotificaciones: datosColaboradora.aceptaNotificaciones,
            }))
            //el DTO completo: es ella misma editando lo suyo, sus datos de contacto le corresponden
            .then(colaboradora => this.toDTO(colaboradora))
    }

    /*
    colaboradora nueva: se buscan los perfiles que cubre con sus habilidades y despues los
    proyectos que piden alguno de esos perfiles. el aviso lo recibe el colectivo del
    proyecto y nombra el perfil, asi que va uno por cada par (proyecto, perfil)
    */
    notificarColaboradoraNueva(colaboradora){
        return this.perfilService.perfilesCubiertosPorHabilidades(colaboradora.habilidades)
            .then(perfiles => {
                if(perfiles.length === 0){
                    return []//sin perfiles compatibles no hace falta buscar proyectos
                }
                return this.obtenerProyectoService().obtenerProyectosPorPerfiles(perfiles.map(perfil => perfil._id))
                    .then(proyectos => Promise.all(
                        proyectos
                            .filter(proyecto => !proyecto.finalizado)//avisar de un proyecto cerrado es ruido
                            .flatMap(proyecto => this.perfilesCubiertosDe(proyecto, perfiles)
                                .map(perfil => this.obtenerNotificacionService().crearParaColectivo(
                                    proyecto.id_colectivo,
                                    Notificacion.deColaboradoraCompatible(
                                        colaboradora.cuentaGit, perfil.descripcion, proyecto.titulo
                                    )
                                ))
                            )
                    ))
            })
    }

    //de los perfiles que la colaboradora cubre, los que este proyecto pide
    perfilesCubiertosDe(proyecto, perfiles){
        return perfiles.filter(perfil =>
            proyecto.perfilesRequeridos.some(idPerfil => idPerfil.equals(perfil._id))
        )
    }

    //el array de notificaciones es de la colaboradora: la escritura pasa por su service
    agregarNotificacion(idColaboradora, idNotificacion){
        return this.colaboradoraRepository.agregarNotificacion(idColaboradora, idNotificacion)
    }

    /*
    el DTO completo. la cuentaGit, el nombre y el apellido son los datos de contacto que el
    enunciado libera recien cuando la postulacion es aceptada, asi que esto lo recibe quien
    tiene derecho: ella misma y el colectivo que la acepto
    */
    toDTO(colaboradora){
        return {
            _id: colaboradora._id,
            nombreFantasia: colaboradora.nombreFantasia,
            cuentaGit: colaboradora.cuentaGit,
            nombre: colaboradora.nombre,
            apellido: colaboradora.apellido,
            habilidades: colaboradora.habilidades,
            pronombres: colaboradora.pronombres,
            presentacion: colaboradora.presentacion,
            aceptaNotificaciones: colaboradora.aceptaNotificaciones,
        }
    }

    /*
    la misma colaboradora sin sus datos de contacto. alcanza para buscarla por perfil y para
    escribirle (el mensaje la identifica por _id), que es lo que el enunciado permite antes
    de aceptar la postulacion
    */
    toDTOSinContacto(colaboradora){
        return {
            _id: colaboradora._id,
            nombreFantasia: colaboradora.nombreFantasia,
            habilidades: colaboradora.habilidades,
            pronombres: colaboradora.pronombres,
            presentacion: colaboradora.presentacion,
            aceptaNotificaciones: colaboradora.aceptaNotificaciones,
        }
    }
}
