'use strict';

const Book = require('../models').Book;

module.exports = function (app) {
  app
    .route('/api/books')

    // GET all books with their comment count
    .get(async (req, res) => {
      try {
        const books = await Book.find({});

        if (!books) {
          res.json([]);
          return;
        }

        // Format each book with comment count
        const formatData = books.map((book) => {
          return {
            _id: book._id,
            title: book.title,
            comments: book.comments,
            commentcount: book.comments.length,
          };
        });

        res.json(formatData);
      } catch (err) {
        // Return empty array on error
        res.json([]);
      }
    })

    // POST a new book with a title
    .post(async (req, res) => {
      let title = req.body.title;

      if (!title) {
        res.send('missing required field title');
        return;
      }

      const newBook = new Book({ title, comments: [] });

      try {
        const book = await newBook.save();
        res.json({ _id: book._id, title: book.title });
      } catch (err) {
        res.send('there was an error saving');
      }
    })

    // DELETE all books from the database
    .delete(async (req, res) => {
      try {
        const deleted = await Book.deleteMany();
        res.send('complete delete successful');
      } catch (err) {
        res.send('error');
      }
    });

  app
    .route('/api/books/:id')

    // GET a single book by ID
    .get(async (req, res) => {
      let bookId = req.params.id;

      try {
        const book = await Book.findById(bookId);

        if (!book) {
          res.send('no book exists');
          return;
        }

        res.json({
          comments: book.comments,
          _id: book._id,
          title: book.title,
          commentcount: book.comments.length,
        });
      } catch (err) {
        res.send('no book exists');
      }
    })

    // POST a comment to a specific book
    .post(async (req, res) => {
      let bookId = req.params.id;
      let comment = req.body.comment;

      if (!comment) {
        res.send('missing required field comment');
        return;
      }

      try {
        let book = await Book.findById(bookId);

        if (!book) {
          res.send('no book exists');
          return;
        }

        book.comments.push(comment);
        const updatedBook = await book.save();

        res.json({
          comments: updatedBook.comments,
          _id: updatedBook._id,
          title: updatedBook.title,
          commentcount: updatedBook.comments.length,
        });
      } catch (err) {
        res.send('no book exists');
      }
    })

    // DELETE a specific book by ID
    .delete(async (req, res) => {
      let bookId = req.params.id;

      try {
        const deleted = await Book.findByIdAndDelete(bookId);

        if (!deleted) throw new Error('no book exists');
        res.send('delete successful');
      } catch (err) {
        res.send('no book exists');
      }
    });
};
