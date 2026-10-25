import mongoose from 'mongoose';
import { Habilidad } from "../domain/habilidad.js"
    
const habilidadSchema = new mongoose.Schema({
    titulo: { type: String, required: true, trim: true },
    codigo: { type: String, required: true, trim: true, unique: true },//clave de negocio: es con lo que el front referencia la habilidad
    descripcion: { type: String, required: true, trim: true },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'habilidades'
});

habilidadSchema.loadClass(Habilidad);
/*
loadClass copia métodos, getters y estáticos del prototipo.
Como Perfil solo tiene constructor y class fieldas esta linea se ignora.
Tiene sentido si la clase tiene métodos
*/

export const HabilidadModel = mongoose.model('Habilidad', habilidadSchema);