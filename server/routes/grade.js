const router = require('express').Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/gradeController');

router.use(auth);
router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/all', ctrl.removeAll);
router.delete('/:id', ctrl.remove);
router.get('/gpa-summary', ctrl.getGpaSummary);

module.exports = router;
