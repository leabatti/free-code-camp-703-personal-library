/*
 *
 *
 *       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
 *       -----[Keep the tests in the same order!]-----
 *
 */

const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

let bookId;
const invalidId = '000000000000000000000000';

suite('Functional Tests', function () {
  /*
   * ----[EXAMPLE TEST]----
   * Each test should completely test the response of the API end-point including response status code!
   */
  test('#example Test GET /api/books', function (done) {
    chai
      .request(server)
      .get('/api/books')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body, 'response should be an array');

        // Only check properties if array is not empty
        if (res.body.length > 0) {
          assert.property(
            res.body[0],
            'commentcount',
            'Books in array should contain commentcount'
          );

          assert.property(
            res.body[0],
            'title',
            'Books in array should contain title'
          );

          assert.property(
            res.body[0],
            '_id',
            'Books in array should contain _id'
          );
        }

        done();
      });
  }).timeout(10000);

  /*
   * ----[END of EXAMPLE TEST]----
   */

  suite('Routing tests', function () {
    suite(
      'POST /api/books with title => create book object/expect book object',
      function () {
        test('Test POST /api/books with title', function (done) {
          chai
            .request(server)
            .post('/api/books')
            .send({ title: 'Test Title' })
            .end(function (req, res) {
              assert.equal(res.status, 200);
              bookId = res.body._id;
              assert.equal(res.body.title, 'Test Title');

              done();
            })
            .timeout(10000);
        });

        test('Test POST /api/books with no title given', function (done) {
          chai
            .request(server)
            .post('/api/books')
            .send({})
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.text, 'missing required field title');

              done();
            })
            .timeout(10000);
        });
      }
    );

    suite('GET /api/books => array of books', function () {
      test('Test GET /api/books', function (done) {
        chai
          .request(server)
          .get('/api/books')
          .end(function (req, res) {
            assert.equal(res.status, 200);
            assert.isArray(res.body, 'response should be an array');

            done();
          })
          .timeout(10000);
      });
    });

    suite('GET /api/books/[id] => book object with [id]', function () {
      test('Test GET /api/books/[id] with id not in db', function (done) {
        chai
          .request(server)
          .get('/api/books/' + invalidId)
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');

            done();
          })
          .timeout(10000);
      });

      test('Test GET /api/books/[id] with valid id in db', function (done) {
        chai
          .request(server)
          .get('/api/books/' + bookId)
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.title, 'Test Title');

            done();
          })
          .timeout(10000);
      });
    });

    suite(
      'POST /api/books/[id] => add comment/expect book object with id',
      function () {
        test('Test POST /api/books/[id] with comment', function (done) {
          chai
            .request(server)
            .post('/api/books/' + bookId)
            .send({ comment: 'Test Comment' })
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.body.comments[0], 'Test Comment');

              done();
            })
            .timeout(10000);
        });

        test('Test POST /api/books/[id] without comment field', function (done) {
          chai
            .request(server)
            .post('/api/books/' + bookId)
            .send({})
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.text, 'missing required field comment');

              done();
            })
            .timeout(10000);
        });

        test('Test POST /api/books/[id] with comment, id not in db', function (done) {
          chai
            .request(server)
            .post('/api/books/' + invalidId)
            .send({ comment: 'Test Comment' })
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.text, 'no book exists');

              done();
            })
            .timeout(10000);
        });
      }
    );

    suite('DELETE /api/books/[id] => delete book object id', function () {
      test('Test DELETE /api/books/[id] with valid id in db', function (done) {
        chai
          .request(server)
          .delete('/api/books/' + bookId)
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'delete successful');

            done();
          })
          .timeout(10000);
      });

      test('Test DELETE /api/books/[id] with id not in db', function (done) {
        chai
          .request(server)
          .delete('/api/books/' + invalidId)
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');

            done();
          })
          .timeout(10000);
      });
    });
  });
});
