import mongoose from 'mongoose';
import { Logro } from "../domain/logro.js"

const logroSchema = new mongoose.Schema({
    id_proyecto: { type: mongoose.Schema.Types.ObjectId, ref: 'Proyecto', required: true},
    porcentajeConcrecion: { type: Number, required: true, min: 0, max: 100 },
    hitos: { type: String, trim: true },
    enlaceSistema: { type: String, trim: true },
    enlaceCodigoFuente: { type: String, trim: true },
    fecha: { type: Date, default: Date.now },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'logros'
});

logroSchema.loadClass(Logro);

export const LogroModel = mongoose.model('Logro', logroSchema);
