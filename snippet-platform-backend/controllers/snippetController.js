const { Snippet, User } = require('../models');

exports.createSnippet = async (req, res, next) => {
  try {

    const { title, code, language, isPrivate } = req.body;

    if (!title || !code || !language) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const snippet = await Snippet.create({
      title,
      code,
      language,
      isPrivate: isPrivate || false,
      UserId: req.user.id
    });

    res.status(201).json({
      message: "Snippet created successfully",
      snippet
    });

  } catch (err) {
    next(err);
  }
};

exports.updateSnippet = async (req, res, next) => {
  try {

    const snippet = await Snippet.findByPk(req.params.id);

    if (!snippet) {
      return res.status(404).json({
        message: "Snippet not found"
      });
    }

    if (snippet.UserId !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized"
      });
    }

    const { title, code, language, isPrivate } = req.body;

    await snippet.update({
      title,
      code,
      language,
      isPrivate
    });

    res.json({
      message: "Snippet updated successfully",
      snippet
    });

  } catch (err) {
    next(err);
  }
};

exports.deleteSnippet = async (req, res, next) => {
  try {

    const snippet = await Snippet.findByPk(req.params.id);

    if (!snippet) {
      return res.status(404).json({
        message: "Snippet not found"
      });
    }

    if (snippet.UserId !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized"
      });
    }

    await snippet.destroy();

    res.json({
      message: "Snippet deleted successfully"
    });

  } catch (err) {
    next(err);
  }
};

exports.getPublic = async (req, res, next) => {
  try {

    const snippets = await Snippet.findAll({
      where: { isPrivate: false },

      include: [
        {
          model: User,
          attributes: ['username']
        },
        {
          model: Snippet,
          as: 'OriginalSnippet',
          attributes: ['id', 'title'],
          include: [
            {
              model: User,
              attributes: ['username']
            }
          ]
        }
      ],

      order: [['createdAt', 'DESC']]
    });

    res.json(snippets);

  } catch (err) {
    next(err);
  }
};

exports.getUserSnippets = async (req, res, next) => {
  try {

    const snippets = await Snippet.findAll({
      where: { UserId: req.user.id },

      include: [
        {
          model: Snippet,
          as: 'OriginalSnippet',
          attributes: ['id', 'title'],

          include: [
            {
              model: User,
              attributes: ['username']
            }
          ]
        }
      ],

      order: [['createdAt', 'DESC']]
    });

    res.json(snippets);

  } catch (err) {
    next(err);
  }
};

exports.getSingle = async (req, res, next) => {
  try {

    const snippet = await Snippet.findByPk(req.params.id, {

      include: [
        {
          model: User,
          attributes: ['username']
        },
        {
          model: Snippet,
          as: 'OriginalSnippet',
          attributes: ['id', 'title'],

          include: [
            {
              model: User,
              attributes: ['username']
            }
          ]
        }
      ]

    });

    if (!snippet) {
      return res.status(404).json({
        message: "Snippet not found"
      });
    }

    if (snippet.isPrivate) {

      if (!req.user) {
        return res.status(403).json({
          message: "Access Denied: This snippet is private"
        });
      }

      if (snippet.UserId !== req.user.id) {
        return res.status(403).json({
          message: "Access Denied: This snippet is private"
        });
      }
    }

    res.json(snippet);

  } catch (err) {
    next(err);
  }
};