const router = require('express').Router();
const verifyToken = require('../middleware/auth');
const ctrl = require('../controllers/itemController');

// protegidas
router.get('/', verifyToken, ctrl.getItems);
router.get('/:id', verifyToken, ctrl.getItem);
router.post('/', verifyToken, ctrl.createItem);
router.put('/:id', verifyToken, ctrl.updateItem);
router.delete('/:id', verifyToken, ctrl.deleteItem);

module.exports = router;