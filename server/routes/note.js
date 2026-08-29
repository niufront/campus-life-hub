const router = require('express').Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/noteController');

router.use(auth);
// 文件夹
router.get('/folders', ctrl.listFolders);
router.post('/folders', ctrl.createFolder);
router.put('/folders/:id', ctrl.updateFolder);
router.delete('/folders/:id', ctrl.removeFolder);
// 笔记
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/all', ctrl.removeAll);
router.delete('/:id', ctrl.remove);

module.exports = router;
