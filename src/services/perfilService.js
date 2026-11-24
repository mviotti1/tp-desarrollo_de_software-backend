import { Perfil, motivoCierre } from "../domain/perfil.js"
import { PerfilRepository } from "../repositories/perfilRepository.js";
import { ForbiddenError, NotFoundError } from "../errors/AppError.js";
import { ProyectoRepository } from "../repositories/proyectoRepository.js";

//los ids llegan como ObjectId desde mongo y como string desde el token
const mismoId = (id, otroId) => id != null && otroId != null && String(id) === String(otroId)
import { HabilidadService } from "../services/habilidadService.js"

export class PerfilService {
    constructor({
        perfilRepository = new PerfilRepository(),
        habilidadService = new HabilidadService(),
        /*
        el repositorio y no el service de proyectos: proyectoService ya construye este
        service, y al reves serian dos constructores llamandose sin parar
        */
        proyectoRepository = new ProyectoRepository()
    } = {}) {
        this.perfilRepository = perfilRepository;
        this.habilidadService = habilidadService;
        this.proyectoRepository = proyectoRepository;
    }

    /*
    los perfiles se crean sueltos y despues se asocian a un proyecto. el dueño sale del token:
    es el unico que despues puede editarlo, borrarlo o asociarlo
    */
    crear(datosPerfil, idColectivo) {
        return this.resolverHabilidades(datosPerfil)
            .then(([habilidadesRequeridas, habilidadesOpcionales]) => {
                const perfil = new Perfil(
                    datosPerfil.descripcion,
                    habilidadesRequeridas,
                    habilidadesOpcionales,
                    datosPerfil.tipoCompromiso,
                    datosPerfil.modalidadColaboracion,
                    datosPerfil.estadoPostulaciones,
                    datosPerfil.fechaFinPostulaciones,
                    datosPerfil.cantidadColaboradoras,
                )
                perfil.id_colectivo = idColectivo

                return this.perfilRepository.guardar(perfil)
                    .then(perfil => this.toDTO(perfil))
            })
    }

    modificar(idColectivo, idPerfil, datosPerfil) {
        return this.validarDuenio(idColectivo, idPerfil)
            .then(() => this.resolverHabilidades(datosPerfil))
            .then(([habilidadesRequeridas, habilidadesOpcionales]) =>
                this.perfilRepository.actualizarPerfil(idPerfil, {
                    descripcion: datosPerfil.descripcion,
                    habilidadesRequeridas: habilidadesRequeridas,
                    habilidadesOpcionales: habilidadesOpcionales,
                    tipoCompromiso: datosPerfil.tipoCompromiso,
                    modalidadColaboracion: datosPerfil.modalidadColaboracion,
                    estadoPostulaciones: datosPerfil.estadoPostulaciones,
                    fechaFinPostulaciones: datosPerfil.fechaFinPostulaciones,
                    cantidadColaboradoras: datosPerfil.cantidadColaboradoras,
                })
            )
            .then(perfil => this.toDTO(perfil))
    }

    //del front llegan codigos de habilidad, el schema guarda ObjectId
    resolverHabilidades(datosPerfil) {
        return Promise.all([
            this.habilidadService.resolverCodigos(datosPerfil.habilidadesRequeridas),
            this.habilidadService.resolverCodigos(datosPerfil.habilidadesOpcionales)
        ])
    }

    obtenerTodos(){
        return this.perfilRepository.obtenerTodos()
            .then(perfiles => perfiles.map(perfil => this.toDTO(perfil)))
    }

    obtenerPorId(idPerfil){
        return this.perfilRepository.obtenerPorId(idPerfil)
            .then((perfil) => {
                if(!perfil || perfil.eliminado){
                    throw new NotFoundError(`no existe el perfil con el id ${idPerfil}`)
                }
                return perfil
            })
    }

    /*
    editar o borrar un perfil es de su dueño. el dueño es el colectivo que lo creo; los perfiles
    viejos no lo guardan, y para esos el dueño es el colectivo del proyecto que los usa (cada
    perfil pertenece a un solo proyecto). un perfil viejo y suelto no tiene dueño: nadie lo toca.
    403 y no 404: el perfil existe, lo que falta es el permiso. devuelve el perfil ya buscado
    */
    validarDuenio(idColectivo, idPerfil){
        return this.obtenerPorId(idPerfil)
            .then(perfil => {
                const duenio = perfil.id_colectivo
                    ? Promise.resolve(perfil.id_colectivo)
                    : this.proyectoRepository.obtenerProyectosPorPerfiles([perfil._id])
                        .then(proyectos => proyectos[0]?.id_colectivo)
                return duenio.then(idDuenio => {
                    if(!mismoId(idDuenio, idColectivo)){
                        throw new ForbiddenError(`El perfil ${idPerfil} no es del colectivo ${idColectivo}`)
                    }
                    return perfil
                })
            })
    }

    /*
    para crear un proyecto o asociarle un perfil: solo se pueden usar perfiles propios, asi
    nadie se lleva un perfil suelto que otro colectivo esta armando. los viejos sin dueño
    quedan cubiertos por la regla de que un perfil pertenece a un solo proyecto
    */
    validarQueSonPropios(perfiles, idColectivo){
        const ajeno = perfiles.find(perfil => perfil.id_colectivo && !mismoId(perfil.id_colectivo, idColectivo))
        if(ajeno){
            throw new ForbiddenError(`El perfil ${ajeno._id} no es del colectivo ${idColectivo}`)
        }
    }

    //usado por proyectoService para validar los perfilesRequeridos que llegan al crear un proyecto
    validarExistencia(idsPerfil){
        return this.perfilRepository.obtenerPorIds(idsPerfil)
            .then(perfiles => {
                const encontrados = perfiles.map(perfil => perfil._id.toString())
                const faltantes = idsPerfil.filter(id => !encontrados.includes(id.toString()))
                if(faltantes.length > 0){
                    throw new NotFoundError(`No existen los perfiles con id ${faltantes.join(", ")}`)
                }
                return perfiles
            })
    }

    eliminar(idColectivo, idPerfil){
        return this.validarDuenio(idColectivo, idPerfil)
            .then(() => this.perfilRepository.eliminar(idPerfil))
            .then(perfil => this.toDTO(perfil))
    }

    //los ids de los perfiles con la busqueda abierta hoy (misma regla que motivoCierre)
    idsAbiertos(ahora = new Date()){
        const inicioDeHoy = new Date(ahora)
        inicioDeHoy.setHours(0, 0, 0, 0)
        return this.perfilRepository.idsAbiertos(inicioDeHoy)
    }

    //para la busqueda por texto: los perfiles que piden alguna de esas habilidades
    idsConAlgunaHabilidad(idsHabilidad){
        return this.perfilRepository.idsConAlgunaHabilidad(idsHabilidad)
    }

    perfilesCubiertosPorHabilidades(habilidades) {
        return this.perfilRepository.obtenerCubiertosPorHabilidades(habilidades)
    }

    toDTO(perfil){
        return {
            _id: perfil._id,
            descripcion: perfil.descripcion,
            habilidadesRequeridas: perfil.habilidadesRequeridas,
            habilidadesOpcionales: perfil.habilidadesOpcionales,
            tipoCompromiso: perfil.tipoCompromiso ? {
                tipo: perfil.tipoCompromiso.tipo,
                horas: perfil.tipoCompromiso.horas,
            } : perfil.tipoCompromiso,
            modalidadColaboracion: perfil.modalidadColaboracion,
            estadoPostulaciones: perfil.estadoPostulaciones,
            fechaFinPostulaciones: perfil.fechaFinPostulaciones,
            cantidadColaboradoras: perfil.cantidadColaboradoras,
            /*
            si hoy recibe postulaciones, con la misma regla que valida la postulacion
            (motivoCierre). el cliente lo usa tal cual en vez de calcularlo por su cuenta, asi
            la pantalla y el servidor no pueden decir cosas distintas
            */
            busquedaAbierta: !motivoCierre(perfil),
        }
    }
}
