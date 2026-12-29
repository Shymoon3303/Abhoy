import express from 'express';

import {
    listHospitals,
    hospitalDetails
} from '../controllers/hospital.controller.js';
import { recommendHospitals } from '../controllers/recommendation.controller.js';

const router = express.Router();

router.get('/', listHospitals);

router.get('/recommendations', recommendHospitals);

router.get('/:id', hospitalDetails);

export default router;
