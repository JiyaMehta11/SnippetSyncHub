const router = require('express').Router();
const snipCtrl = require('../controllers/snippetController');
const auth = require('../middleware/auth');

router.post('/', auth, snipCtrl.createSnippet);

router.get('/public', snipCtrl.getPublic);

router.get('/my-all', auth, snipCtrl.getUserSnippets);

router.put('/:id', auth, snipCtrl.updateSnippet);

router.delete('/:id', auth, snipCtrl.deleteSnippet);

router.get('/:id', (req, res, next) => {

  const authHeader = req.headers.authorization;

  if (authHeader) {
    return auth(req, res, next);
  }

  next();

}, snipCtrl.getSingle);

module.exports = router;