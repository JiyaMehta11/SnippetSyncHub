const { Snippet } = require('../models');

exports.forkSnippet = async (req, res, next) => {
  try {
    const original = await Snippet.findByPk(req.params.id);

    if (!original) {
      return res.status(404).json({ message: "Snippet not found" });
    }

    // RULE: Users should NOT be able to fork their own snippets
    if (original.UserId === req.user.id) {
      return res.status(403).json({ 
        message: "You cannot fork your own snippet." 
      });
    }

    // RULE: Users CAN fork any other PUBLIC snippet
    if (original.isPrivate) {
      return res.status(403).json({ 
        message: "You cannot fork a private snippet." 
      });
    }

    // Create the independent copy
    const forkedSnippet = await Snippet.create({
      title: original.title,
      code: original.code,
      language: original.language,
      isPrivate: false, // Default to public for the new owner
      parentId: original.id,
      UserId: req.user.id // New owner is the person who forked it
    });

    res.status(201).json(forkedSnippet);
  } catch (err) {
    next(err);
  }
};