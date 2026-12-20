import express from 'express';

import {
    listHotlines,
    listSupportedLocations
} from '../controllers/directory.controller.js';

const router = express.Router();

router.get('/hotlines', listHotlines);

router.get('/locations', listSupportedLocations);

export default router;
