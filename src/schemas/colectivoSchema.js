import mongoose from 'mongoose';
import { Colectivo } from "../domain/colectivo.js"
    
const colectivoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    ubicacion: {
        idLocalidad: { type: String, required: true, trim: true },
        direccion: { type: String, required: true, trim: true }
    },    
    tipo: { type: String, required: true, enum: ['fundacion','asociacion barrial','ONG', 'asamblea'] },
    //los avisos que recibio: el aviso vive en su propia coleccion, aca van las referencias
    notificaciones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Notificacion'}],
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'colectivos'
});

colectivoSchema.loadClass(Colectivo);
/*
loadClass copia métodos, getters y estáticos del prototipo.
Como Perfil solo tiene constructor y class fieldas esta linea se ignora.
Tiene sentido si la clase tiene métodos
*/

export const ColectivoModel = mongoose.model('Colectivo', colectivoSchema);