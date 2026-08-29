const router = require('express').Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/expenseController');

router.use(auth);
router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/all', ctrl.removeAll);
router.delete('/:id', ctrl.remove);
router.get('/stats', ctrl.getStats);
router.post('/budget', ctrl.setBudget);

module.exports = router;
