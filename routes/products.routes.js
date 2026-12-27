import { Router } from 'express';
import * as ctrl from '../controllers/products.controller.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { validateId } from '../middleware/validateId.js';
import { validateCreate, validatePatch } from '../middleware/validateProduct.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

// срабатывает для каждого маршрута, где есть :id
router.param('id', validateId);

// /stats объявлен раньше /:id, иначе слово "stats" попадёт в :id
router.route('/stats')
  .get(ctrl.stats)
  .all(methodNotAllowed(['GET']));

router.route('/')
  .get(validateQuery, ctrl.list)
  .post(validateCreate, ctrl.create)
  .all(methodNotAllowed(['GET', 'POST']));

router.route('/:id')
  .get(ctrl.getOne)
  .put(validateCreate, ctrl.replace)
  .patch(validatePatch, ctrl.update)
  .delete(ctrl.remove)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

export default router;