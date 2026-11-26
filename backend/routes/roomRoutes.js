const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', roomController.getRooms);
router.get('/:id', roomController.getRoom);
router.post('/', roomController.createRoom);
router.put('/:id', roomController.updateRoom);
router.delete('/:id', roomController.deleteRoom);

module.exports = router;
