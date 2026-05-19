const { Comment, Snippet, User } = require('../models');

// ADD COMMENT
exports.addComment = async (req, res, next) => {
  try {

    const snippet = await Snippet.findByPk(req.params.id);

    // Snippet not found
    if (!snippet) {
      return res.status(404).json({
        message: "Snippet not found"
      });
    }

    // RULE 1: Cannot comment on own snippet
    if (snippet.UserId === req.user.id) {
      return res.status(400).json({
        message: "Owners cannot comment on their own snippets"
      });
    }

    // RULE 2: Cannot comment on private snippets
    if (snippet.isPrivate) {
      return res.status(403).json({
        message: "Comments are disabled for private snippets"
      });
    }
if (!req.body.content || req.body.content.trim().length === 0) {
  return res.status(400).json({
    message: "Comment cannot be empty"
  });
}
    const comment = await Comment.create({
      content: req.body.content,
      SnippetId: req.params.id,
      UserId: req.user.id
    });

    res.status(201).json(comment);

  } catch (err) {
    next(err);
  }
};

// COMMENTS MADE BY USER
exports.getCommentsIMade = async (req, res, next) => {
  try {

    const comments = await Comment.findAll({
      where: { UserId: req.user.id },

      include: [
        {
          model: Snippet,
          attributes: ['title']
        }
      ]
    });

    res.json(comments);

  } catch (err) {
    next(err);
  }
};

// COMMENTS ON USER'S SNIPPETS
exports.getCommentsOnMySnippets = async (req, res, next) => {
  try {

    const snippets = await Snippet.findAll({
      where: { UserId: req.user.id },

      include: [
        {
          model: Comment,

          include: [
            {
              model: User,
              attributes: ['username']
            }
          ]
        }
      ]
    });

    res.json(snippets);

  } catch (err) {
    next(err);
  }
};

// GET ALL COMMENTS
exports.getAllComments = async (req, res, next) => {
  try {

    const comments = await Comment.findAll({

      include: [
        {
          model: User,
          attributes: ['username']
        },
        {
          model: Snippet,
          attributes: ['title']
        }
      ]

    });

    res.json(comments);

  } catch (err) {
    next(err);
  }
};

// UPDATE COMMENT
exports.updateComment = async (req, res, next) => {
  try {

    const comment = await Comment.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found"
      });
    }

    // Only owner can edit
    if (comment.UserId !== req.user.id) {
      return res.status(403).json({
        message: "You can only edit your own comments"
      });
    }

    await comment.update({
      content: req.body.content
    });

    res.json({
      message: "Comment updated",
      comment
    });

  } catch (err) {
    next(err);
  }
};

// DELETE COMMENT
exports.deleteComment = async (req, res, next) => {
  try {

    const comment = await Comment.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found"
      });
    }

    // Only owner can delete
    if (comment.UserId !== req.user.id) {
      return res.status(403).json({
        message: "You can only delete your own comments"
      });
    }

    await comment.destroy();

    res.json({
      message: "Comment deleted successfully"
    });

  } catch (err) {
    next(err);
  }
};

// GET COMMENTS BY SNIPPET
exports.getCommentsBySnippet = async (req, res, next) => {
  try {

    const comments = await Comment.findAll({
      where: { SnippetId: req.params.id },

      include: [
        {
          model: User,
          attributes: ['username']
        }
      ],

      order: [['createdAt', 'DESC']]
    });

    res.json(comments);

  } catch (err) {
    next(err);
  }
};