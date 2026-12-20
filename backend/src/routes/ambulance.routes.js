import express from 'express';

import {
    listAmbulances,
    ambulanceDetails
} from '../controllers/ambulance.controller.js';

const router = express.Router();

router.get('/', listAmbulances);

router.get('/:id', ambulanceDetails);

export default router;
