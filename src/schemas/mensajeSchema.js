import mongoose from 'mongoose';
import { Mensaje } from "../domain/mensaje.js"

const mensajeSchema = new mongoose.Schema({
    id_colectivo: { type: mongoose.Schema.Types.ObjectId, ref: 'Colectivo', required: true},
    id_colaboradora: { type: mongoose.Schema.Types.ObjectId, ref: 'Colaboradora', required: true},
    contenido: { type: String, required: true, trim: true },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'mensajes'
});

mensajeSchema.loadClass(Mensaje);

export const MensajeModel = mongoose.model('Mensaje', mensajeSchema);
