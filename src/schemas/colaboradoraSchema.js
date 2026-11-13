import mongoose from 'mongoose';
import { Colaboradora } from "../domain/colaboradora.js"
    
const colaboradoraSchema = new mongoose.Schema({
    nombreFantasia: { type: String, required: true, trim: true },
    cuentaGit: { type: String, required: true, trim: true },
    nombre: { type: String, required: false, trim: false },
    apellido: { type: String, required: false, trim: false },
    habilidades: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Habilidad'}],
    pronombres: [{ type: String, trim: false }],
    presentacion: { type: String, required: false, trim: false },
    eliminado: { type: Boolean, default: false },
    aceptaNotificaciones: { type: Boolean, required: true, default: true },
    //los avisos que recibio: el aviso vive en su propia coleccion, aca van las referencias
    notificaciones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Notificacion'}]
},{
    timestamps: true,
    collection: 'colaboradoras'
});

colaboradoraSchema.loadClass(Colaboradora);
/*
loadClass copia métodos, getters y estáticos del prototipo.
Como Perfil solo tiene constructor y class fieldas esta linea se ignora.
Tiene sentido si la clase tiene métodos
*/

export const ColaboradoraModel = mongoose.model('Colaboradora', colaboradoraSchema);