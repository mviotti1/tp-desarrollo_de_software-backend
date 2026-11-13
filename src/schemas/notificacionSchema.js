import mongoose from 'mongoose';

/*
la notificacion no sabe de quien es: la colaboradora y el colectivo guardan un array con
las referencias a las suyas, asi que listar las de alguien es filtrar por esos ids
*/
const notificacionSchema = new mongoose.Schema({
    contenido: { type: String, required: true, trim: true },
    leido: { type: Boolean, default: false },
    eliminado: { type: Boolean, default: false }
},{
    timestamps: true,
    collection: 'notificaciones'
});

export const NotificacionModel = mongoose.model('Notificacion', notificacionSchema);
