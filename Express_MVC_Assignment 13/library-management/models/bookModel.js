let books = require("../data/books");

function findAll() {
    return books;
}

function findById(id) {
    return books.find(book => book.id === id);
}

function create(data) {
    const book = {
        id: books.length ? Math.max(...books.map(b => b.id)) + 1 : 1,
        ...data
    };
    books.push(book);
    return book;
}

function update(id, data) {
    const book = findById(id);
    if (!book) return null;
    Object.assign(book, data);
    return book;
}

function remove(id) {
    const index = books.findIndex(book => book.id === id);
    if (index === -1) return false;
    books.splice(index, 1);
    return true;
}

function search(title) {
    return books.filter(book => book.title.toLowerCase().includes(title.toLowerCase()));
}

function availableBooks() {
    return books.filter(book => book.available === true);
}

module.exports = { findAll, findById, create, update, remove, search, availableBooks };
