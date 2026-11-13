import { Perfil } from "../domain/perfil.js"
import { PerfilRepository } from "../repositories/perfilRepository.js";
import { NotFoundError } from "../errors/AppError.js";
import { HabilidadService } from "../services/habilidadService.js"

export class PerfilService {
    constructor({
        perfilRepository = new PerfilRepository(),
        habilidadService = new HabilidadService()
    } = {}) {
        this.perfilRepository = perfilRepository;
        this.habilidadService = habilidadService;
    }

    //los perfiles se crean sueltos y despues se asocian a un proyecto
    crear(datosPerfil) {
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

                return this.perfilRepository.guardar(perfil)
                    .then(perfil => this.toDTO(perfil))
            })
    }

    modificar(idPerfil, datosPerfil) {
        return this.obtenerPorId(idPerfil)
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

    eliminar(idPerfil){
        return this.obtenerPorId(idPerfil)
            .then(() => this.perfilRepository.eliminar(idPerfil))
            .then(perfil => this.toDTO(perfil))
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
        }
    }
}
