import express from 'express';

import {
    listAmbulances,
    ambulanceDetails
} from '../controllers/ambulance.controller.js';
import { recommendAmbulances } from '../controllers/recommendation.controller.js';

const router = express.Router();

router.get('/', listAmbulances);

router.get('/recommendations', recommendAmbulances);

router.get('/:id', ambulanceDetails);

export default router;
