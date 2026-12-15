import { Router } from 'express'
import { BackpackController } from '../controllers/backpack.js'

// Rutas para manejar las peticiones desde el front
// Express 4 no captura las promesas rechazadas: sin esto, un fallo de BBDD en un
// handler async deja la petición colgada o tumba el proceso. Aquí pasa a next(err).
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)

export const createBackpackRouter = ({ backpackModel, userModel }) => {
  const backpackRouter = Router()

  const backpackController = new BackpackController({ backpackModel, userModel })

  backpackRouter.get('/users', wrap(backpackController.getAllUsers))
  backpackRouter.post('/users', wrap(backpackController.postUser))
  backpackRouter.get('/users/:user_uid', wrap(backpackController.getUserByUserUid)) // Nueva ruta para obtener usuario por user_uid
  backpackRouter.patch('/users/:user_uid', wrap(backpackController.updateUser))
  backpackRouter.get('/images/posters', wrap(backpackController.getPosterGallery))
  backpackRouter.get('/images/avatars', wrap(backpackController.getAvatarGallery))
  backpackRouter.post('/images/:kind', wrap(backpackController.uploadImage))
  backpackRouter.get('/uploads/:file', wrap(backpackController.getUpload))
  backpackRouter.get('/events', wrap(backpackController.getEvents));
  backpackRouter.get('/municipalities', wrap(backpackController.getMunicipalities))
  backpackRouter.post('/event', wrap(backpackController.postEvent));
  backpackRouter.get('/users/search/:username', wrap(backpackController.getSeachUserByUsername));
  // Las rutas fijas deben ir antes de /events/:user_uid
  backpackRouter.get('/events/density', wrap(backpackController.getEventDensity))
  backpackRouter.get('/events/density/municipalities', wrap(backpackController.getMunicipalityDensity))
  backpackRouter.patch('/events/:id', wrap(backpackController.updateEvent))
  backpackRouter.delete('/events/:id', wrap(backpackController.deleteEvent))
  backpackRouter.get('/events/:user_uid', wrap(backpackController.getEventsByUserUid))
  backpackRouter.get('/events/id/:id', wrap(backpackController.getEventsById))
  backpackRouter.get('/events/search/:title', wrap(backpackController.getSearchEventByTitle))
  backpackRouter.get('/solicitudes', wrap(backpackController.getSolicitudes))
  backpackRouter.post('/solicitudes', wrap(backpackController.postSolicitud))
  backpackRouter.patch('/solicitudes/:id/estado', wrap(backpackController.updateSolicitudEstado))

  backpackRouter.get('/user_links/:user_uid', wrap(backpackController.getUserLinksByUserUid))
  backpackRouter.get('/user_links/id/:id', wrap(backpackController.getUserLinksById))
  backpackRouter.get('/user_events/:user_uid', wrap(backpackController.getUserEventsByUserUid))
  backpackRouter.get('/user_events/event_id/:id', wrap(backpackController.getUserEventsById))
  /*backpackRouter.post('/', wrap(backpackController.create))
  backpackRouter.get('/:id', wrap(backpackController.getById))
  backpackRouter.delete('/:id', wrap(backpackController.delete))
  backpackRouter.patch('/:id', wrap(backpackController.update))*/

  return backpackRouter
}
