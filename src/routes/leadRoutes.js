import { Router } from 'express';
import {
  createLead,
  listLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from '../controllers/leadController.js';

const router = Router();

router.route('/')
  .post(createLead)
  .get(listLeads);

router.route('/:id')
  .get(getLeadById)
  .put(updateLead)
  .delete(deleteLead);

export default router;