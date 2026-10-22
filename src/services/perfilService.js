/* acordarme de poner el metodo de validar existencia que lo lllamo en proyectoService */

import { Perfil } from "../domain/perfil.js"
import { perfilRepositoryCompartido } from "../repositories/perfilRepository.js";
import { BadRequestError } from "../errors/AppError.js";
import { PerfilService } from "../services/perfilService.js"

export class PerfilService {
    constructor({
        perfilRepository = perfilRepositoryCompartido,//Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
    } = {}) {
        this.perfilRepository = perfilRepository;;
    }

    crear(datosPerfil) {
        return this.validarPerfil(datosPerfil)
            .then(() => {
                const perfil = new Perfil(
                    datosPerfil.descripcion,
                    datosPerfil.habilidadesRequeridas,
                    datosPerfil.habilidadesOpcionales,
                    datosPerfil.tipoCompromiso,
                    datosPerfil.modalidadColaboracion
                )
                return this.perfilRepository.guardar(perfil)
            })
    }