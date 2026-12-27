import { Router } from 'express';
import * as ctrl from '../controllers/external.controller.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(ctrl.rate)
  .all(methodNotAllowed(['GET']));

export default router;