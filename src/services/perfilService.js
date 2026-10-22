/* acordarme de poner el metodo de validar existencia que lo lllamo en proyectoService */

import { Perfil } from "../domain/perfil.js"
import { perfilRepositoryCompartido } from "../repositories/perfilRepository.js";
import { BadRequestError } from "../errors/AppError.js";
import {ProyectoService} from "../services/proyectoService.js"

export class PerfilService {
    constructor({
        perfilRepository = perfilRepositoryCompartido,//Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
        proyectoService = new proyectoService()
    } = {}) {
        this.perfilRepository = perfilRepository;
        this.proyectoService = proyectoService;
    }

    crear(datosPerfil, idProyecto) {
        return this.validarPerfil(datosPerfil)
            .then(() => {
                const perfil = new Perfil(
                    datosPerfil.descripcion,
                    datosPerfil.habilidadesRequeridas,
                    datosPerfil.habilidadesOpcionales,
                    datosPerfil.tipoCompromiso,
                    datosPerfil.modalidadColaboracion,
                    idProyecto,
                    false
                )
                return this.perfilRepository.guardar(perfil)
            })
    }

    obtenerTodos(){
        return this.perfilRepository.obtenerTodos()
    }

    eliminar(idProyecto, idPerfil){
        return this.perfilRepository.obternerPorId(idPerfil)
            .ther((perfil) => {
                if(!perfil){
                    throw new BadRequestError(`no existe el perfil con el id ${idPerfil}`)
                }
                if(perfil.eliminado==true){
                    throw new BadRequestError(`no existe el perfil con el id ${idPerfil}`)
                }
                this.perfilRepository.eliminar(idPerfil)
                this.proyectoService.eliminarPerfil(idProyecto, idPerfil)

            })
    }

    validarPerfil(datosPerfil) {
        /* existemcoa de habilidades y proyecto*/
    }

}