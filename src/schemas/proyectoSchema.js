import mongoose from 'mongoose';
import { Proyecto } from "../domain/proyecto.js"
    
const proyectoSchema = new mongoose.Schema({
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    id_colectivo: { type: mongoose.Schema.Types.ObjectId, ref: 'Colectivo', required: true},
    finalizado: { type: Boolean, default: false },
    perfilesRequeridos : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Perfil'}],
    porcentajeConcrecion: { type: Number, min: 0, max: 100 },
    logros: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Logro' }],
    enlaceSistema: { type: String, trim: true },
    enlaceCodigoFuente: { type: String, trim: true },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'proyectos'
});

proyectoSchema.loadClass(Proyecto);
/*
loadClass copia métodos, getters y estáticos del prototipo.
Como Perfil solo tiene constructor y class fieldas esta linea se ignora.
Tiene sentido si la clase tiene métodos
*/

export const ProyectoModel = mongoose.model('Proyecto', proyectoSchema);