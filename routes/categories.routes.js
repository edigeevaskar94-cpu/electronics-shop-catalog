import { Router } from 'express';
import * as ctrl from '../controllers/categories.controller.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(ctrl.list)
  .all(methodNotAllowed(['GET']));

export default router;