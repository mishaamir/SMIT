const express = require("express");
const router = express.Router();
const controller = require("../controllers/bookController");

// Keep these routes before /:id so Express does not treat them as IDs.
router.get("/search", controller.searchBooks);
router.get("/available", controller.getAvailableBooks);

router.get("/", controller.getBooks);
router.get("/:id", controller.checkBookId, controller.getBook);
router.post("/", controller.createBook);
router.put("/:id", controller.checkBookId, controller.replaceBook);
router.patch("/:id", controller.checkBookId, controller.updateBook);
router.delete("/:id", controller.checkBookId, controller.deleteBook);

module.exports = router;