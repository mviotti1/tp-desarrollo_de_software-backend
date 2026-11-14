import { UsuarioModel } from "../schemas/usuarioSchema.js"

export class UsuarioRepository {
    constructor() {
        this.model = UsuarioModel
    }

    guardar(usuario) {
        return this.model.create({
            usuario: usuario.usuario,
            password: usuario.password,
            rol: usuario.rol,
            id_duenio: usuario.id_duenio,
        })
    }

    obtenerPorUsuario(nombreUsuario){
        return this.model.findOne({usuario: nombreUsuario, eliminado: false});
    }

    //el hash tiene select:false en el schema, asi que el login tiene que pedirlo aparte
    obtenerPorUsuarioConPassword(nombreUsuario){
        return this.model.findOne({usuario: nombreUsuario, eliminado: false}).select("+password");
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}
