import mongoose from 'mongoose';
import { Perfil } from "../domain/perfil.js"

const tipoCompromisoSchema = new mongoose.Schema({
    tipo: { type: String, required: true, enum: ['horas_totales', 'horas_semanales', 'horas_mensuales'] },
    horas: { type: Number, required: true, min: 1 }
}, { _id: false }); //para que no lo guarde con id

const perfilSchema = new mongoose.Schema({
    descripcion: { type: String, required: true, trim: true },
    habilidadesRequeridas: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Habilidad'}],//el service traduce los codigos que llegan del front a estos ids
    habilidadesOpcionales: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Habilidad'}],
    tipoCompromiso: { type: tipoCompromisoSchema, required: true },
    modalidadColaboracion: { type: String, required: true, enum: ['gratuita', 'incentivada', 'contratacion'] },
    estadoPostulaciones: { type: String, enum: ['abiertas', 'cerradas'], default: 'abiertas' },
    fechaFinPostulaciones: { type: Date },
    //sin valor significa sin tope, asi que no es required. el min evita un limite de 0
    cantidadColaboradoras: { type: Number, min: 1 },
    //el colectivo que lo creo (sale del token). los perfiles viejos no lo tienen: su dueño
    //es el colectivo del proyecto que los usa
    id_colectivo: { type: mongoose.Schema.Types.ObjectId, ref: 'Colectivo' },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'perfiles'
});

perfilSchema.loadClass(Perfil);
/*
loadClass copia métodos, getters y estáticos del prototipo.
Como Perfil solo tiene constructor y class fieldas esta linea se ignora.
Tiene sentido si la clase tiene métodos
*/

export const PerfilModel = mongoose.model('Perfil', perfilSchema);