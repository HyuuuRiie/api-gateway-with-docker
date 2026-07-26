const express = require('express');
const authRoutes = require('./modules/auth/index');


const router = express.Router();

router.use('/auth', authRoutes);


module.exports = router;
