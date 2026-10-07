import cron from 'node-cron'
import { ubicacionServiceCompartido } from '../services/ubicacionService.js'

cron.schedule('0 */2 * * *', () => {
    console.log("Iniciando sincronización de provincias...")
    return ubicacionServiceCompartido.sincronizarProvincias()
        .catch(error => console.error('Falló la sincronización de provincias', error))
}, { timezone: 'America/Argentina/Buenos_Aires' })

cron.schedule('0 */2 * * *', () => {
    console.log("Iniciando sincronización de localidades...")
    return ubicacionServiceCompartido.sincronizarLocalidades()
        .catch(error => console.error('Falló la sincronización de localidades', error))
}, { timezone: 'America/Argentina/Buenos_Aires' })
