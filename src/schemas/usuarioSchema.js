import mongoose from 'mongoose';
import { Usuario, ROLES } from "../domain/usuario.js"

const usuarioSchema = new mongoose.Schema({
    usuario: { type: String, required: true, trim: true, unique: true },
    //select false: el hash no sale de ninguna consulta que no lo pida explicito
    password: { type: String, required: true, select: false },
    rol: { type: String, required: true, enum: ROLES },
    /*
    el dueño es un colectivo o una colaboradora segun el rol, asi que no lleva ref: una
    referencia no puede apuntar a dos colecciones, y no hace falta populate porque el token
    ya viaja con los datos que los services piden
    */
    id_duenio: { type: mongoose.Schema.Types.ObjectId, required: true },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'usuarios'
});

usuarioSchema.loadClass(Usuario);

export const UsuarioModel = mongoose.model('Usuario', usuarioSchema);
