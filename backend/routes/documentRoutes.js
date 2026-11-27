const router = require("express").Router();
const c = require("../controllers/documentController");
router.post("/", c.create);
router.get("/", c.list);
router.get("/search", c.search);
router.get("/:id", c.getOne);
router.delete("/:id", c.remove);
module.exports = router;
