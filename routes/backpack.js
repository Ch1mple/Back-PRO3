import { Router } from 'express'
import { requireAuth } from '../auth.js'
import { BackpackController } from '../controllers/backpack.js'

// Rutas para manejar las peticiones desde el front
// Express 4 no captura las promesas rechazadas: sin esto, un fallo de BBDD en un
// handler async deja la petición colgada o tumba el proceso. Aquí pasa a next(err).
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)

// El usuario sale siempre de la sesión, nunca del cuerpo de la petición (el admin puede indicar otro user_uid)
const asUser = (req, res, next) => {
  req.body = req.body ?? {}
  if (req.user.role !== 'admin' || !req.body.user_uid) req.body.user_uid = req.user.sub
  next()
}
const selfOrAdmin = (req, res, next) =>
  req.user.role === 'admin' || req.user.sub === req.params.user_uid
    ? next()
    : res.status(403).json({ message: 'Solo puedes modificar tu propia cuenta.' })

export const createBackpackRouter = ({ backpackModel, userModel }) => {
  const backpackRouter = Router()

  const backpackController = new BackpackController({ backpackModel, userModel })

  backpackRouter.post('/auth/login', wrap(backpackController.login))
  backpackRouter.get('/auth/me', requireAuth(), wrap(backpackController.me))
  backpackRouter.get('/admin/organizers', requireAuth('admin'), wrap(backpackController.getOrganizers))
  backpackRouter.patch('/admin/organizers/:user_uid', requireAuth('admin'), wrap(backpackController.setOrganizerSuspended))
  backpackRouter.post('/admin/organizers/:user_uid/code', requireAuth('admin'), wrap(backpackController.regenerateOrganizerCode))
  backpackRouter.get('/users', wrap(backpackController.getAllUsers))
  backpackRouter.post('/users', requireAuth('admin'), wrap(backpackController.postUser))
  backpackRouter.get('/users/:user_uid', wrap(backpackController.getUserByUserUid)) // Nueva ruta para obtener usuario por user_uid
  backpackRouter.patch('/users/:user_uid', requireAuth(), selfOrAdmin, wrap(backpackController.updateUser))
  backpackRouter.get('/images/posters', wrap(backpackController.getPosterGallery))
  backpackRouter.get('/images/avatars', wrap(backpackController.getAvatarGallery))
  backpackRouter.post('/images/:kind', requireAuth(), asUser, wrap(backpackController.uploadImage))
  backpackRouter.get('/uploads/:file', wrap(backpackController.getUpload))
  backpackRouter.get('/events', wrap(backpackController.getEvents));
  backpackRouter.get('/municipalities', wrap(backpackController.getMunicipalities))
  backpackRouter.post('/event', requireAuth(), asUser, wrap(backpackController.postEvent));
  backpackRouter.get('/users/search/:username', wrap(backpackController.getSeachUserByUsername));
  // Las rutas fijas deben ir antes de /events/:user_uid
  backpackRouter.get('/events/density', wrap(backpackController.getEventDensity))
  backpackRouter.get('/events/density/municipalities', wrap(backpackController.getMunicipalityDensity))
  backpackRouter.patch('/events/:id', requireAuth(), asUser, wrap(backpackController.updateEvent))
  backpackRouter.delete('/events/:id', requireAuth(), asUser, wrap(backpackController.deleteEvent))
  backpackRouter.get('/events/featured', wrap(backpackController.getFeaturedEvents))
  backpackRouter.post('/events/:id/view', wrap(backpackController.viewEvent))
  backpackRouter.get('/stats/events', requireAuth(), wrap(backpackController.getMyEventStats))
  backpackRouter.get('/events/:user_uid', wrap(backpackController.getEventsByUserUid))
  backpackRouter.get('/events/id/:id', wrap(backpackController.getEventsById))
  backpackRouter.get('/events/search/:title', wrap(backpackController.getSearchEventByTitle))
  backpackRouter.get('/solicitudes', requireAuth('admin'), wrap(backpackController.getSolicitudes))
  backpackRouter.post('/solicitudes', wrap(backpackController.postSolicitud))
  backpackRouter.patch('/solicitudes/:id/estado', requireAuth('admin'), wrap(backpackController.updateSolicitudEstado))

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
