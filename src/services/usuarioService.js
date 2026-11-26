import { hash, compare } from "bcryptjs"
import { Usuario } from "../domain/usuario.js"
import { UsuarioRepository } from "../repositories/usuarioRepository.js";
import { ConflictError } from "../errors/AppError.js"

//el costo del hash: 10 es el default de bcrypt y lo que usa el ejemplo de la catedra
const VUELTAS = 10

export class UsuarioService {
    constructor({
        usuarioRepository = new UsuarioRepository()
    } = {}) {
        this.usuarioRepository = usuarioRepository;
    }

    /*
    el registro valida el nombre ANTES de escribir la entidad, asi el caso frecuente (nombre
    tomado) no deja un colectivo sin credenciales. igual dos registros simultaneos pueden
    chocar contra el indice unico, y ese caso lo traduce crear()
    */
    validarDisponible(nombreUsuario){
        return this.usuarioRepository.obtenerPorUsuario(nombreUsuario)
            .then(existente => {
                if(existente){
                    throw new ConflictError(`Ya existe el usuario ${nombreUsuario}`)
                }
            })
    }

    crear(datosUsuario){
        return hash(datosUsuario.password, VUELTAS)
            .then(hasheada => {
                const usuario = new Usuario(
                    datosUsuario.usuario,
                    hasheada,
                    datosUsuario.rol,
                    datosUsuario.id_duenio
                )
                return this.usuarioRepository.guardar(usuario)
            })
            .then(guardado => this.toDTO(guardado))
            .catch(error => {
                //11000 es el duplicate key de Mongo, o sea el indice unico de usuario
                if(error.code === 11000){
                    throw new ConflictError(`Ya existe el usuario ${datosUsuario.usuario}`)
                }
                throw error
            })
    }

    obtenerPorUsuarioConPassword(nombreUsuario){
        return this.usuarioRepository.obtenerPorUsuarioConPassword(nombreUsuario)
    }

    //un hash no se puede deshacer: bcrypt vuelve a hashear lo que llego y compara
    contrasenaCoincide(contrasena, hashGuardado){
        return compare(contrasena, hashGuardado)
    }

    eliminar(idUsuario){
        return this.usuarioRepository.eliminar(idUsuario)
    }

    //sin password: el hash no sale del service ni por descuido
    toDTO(usuario){
        return {
            _id: usuario._id,
            usuario: usuario.usuario,
            rol: usuario.rol,
            id_duenio: usuario.id_duenio,
        }
    }
}
