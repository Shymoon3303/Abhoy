import express from 'express';

import {
    listHospitals,
    hospitalDetails
} from '../controllers/hospital.controller.js';

const router = express.Router();

router.get('/', listHospitals);

router.get('/:id', hospitalDetails);

export default router;
