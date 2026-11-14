import mongoose from 'mongoose';
import { Postulacion } from "../domain/postulacion.js"
    
const postulacionSchema = new mongoose.Schema({
    id_perfil: { type: mongoose.Schema.Types.ObjectId, ref: 'Perfil', required: true},
    habilidades: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Habilidad'}],
    cuentaGit: { type: String, required: true, trim: true },
    //cancelada es el estado de una aceptada que se dio de baja: deja de ocupar cupo.
    //no se puede setear por PATCH, solo se llega desanotandose
    estado: { type: String, enum: ['aceptada', 'rechazada', 'pendiente', 'cancelada'], default: 'pendiente' },
    id_proyecto: { type: mongoose.Schema.Types.ObjectId, ref: 'Proyecto', required: true },
    //la decision se toma al postularse y se usa recien al aceptar, al crear la colaboracion
    anonima: { type: Boolean, default: false },
    eliminado: { type: Boolean, default: false },
},{
    timestamps: true,
    collection: 'postulaciones'
});

postulacionSchema.index({ id_proyecto: 1, id_perfil: 1, eliminado: 1 });

postulacionSchema.loadClass(Postulacion);

export const PostulacionModel = mongoose.model('Postulacion', postulacionSchema);
