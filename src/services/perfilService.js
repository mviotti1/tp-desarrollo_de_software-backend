/* acordarme de poner el metodo de validar existencia que lo lllamo en proyectoService */

import { Perfil } from "../domain/perfil.js"
import { perfilRepositoryCompartido } from "../repositories/perfilRepository.js";
import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { proyectoRepositoryCompartido } from "../repositories/proyectoRepository.js";
import { HabilidadService } from "../services/habilidadService.js"

export class PerfilService {
    constructor({
        perfilRepository = perfilRepositoryCompartido,//Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
        proyectoRepository = proyectoRepositoryCompartido,
        habilidadService = new HabilidadService()
    } = {}) {
        this.perfilRepository = perfilRepository;
        this.proyectoRepository = proyectoRepository;
        this.habilidadService = habilidadService;
    }

    crear(datosPerfil) {
        const perfil = new Perfil(
            datosPerfil.descripcion,
            datosPerfil.habilidadesRequeridas,
            datosPerfil.habilidadesOpcionales,
            datosPerfil.tipoCompromiso,
            datosPerfil.modalidadColaboracion,
            false,
        )
        
        return this.perfilRepository.guardar(perfil)
        /*
        return this.validarPerfil(datosPerfil)
            .then(() => {
                const perfil = new Perfil(
                    datosPerfil.descripcion,
                    datosPerfil.habilidadesRequeridas,
                    datosPerfil.habilidadesOpcionales,
                    datosPerfil.tipoCompromiso,
                    datosPerfil.modalidadColaboracion,
                    false,
                )
                
                return this.perfilRepository.guardar(perfil)
            })
        */
    }

    obtenerTodos(){
        return this.perfilRepository.obtenerTodos()
    }

    eliminar(idProyecto, idPerfil){
        return this.perfilRepository.obtenerPorId(idPerfil)
            .then((perfil) => {
                if(!perfil){
                    throw new BadRequestError(`no existe el perfil con el id ${idPerfil}`)
                }
                if(perfil.eliminado==true){
                    throw new BadRequestError(`no existe el perfil con el id ${idPerfil}`)
                }
                return this.perfilRepository.eliminar(idPerfil)
            })
    }

    validarPerfil(datosPerfil,idProyecto) {
        /*
        return this.proyectoRepository.obtenerPorId(idProyecto)
            .then(proyecto => {
                if(!proyecto){
                    throw new NotFoundError(`No existe el proyecto con id ${idProyecto}`)
                }
                return this.habilidadService.validarExistencia([ ...datosPerfil.habilidadesRequeridas, ...datosPerfil.habilidadesOpcionales])
            })
        */
    }

}