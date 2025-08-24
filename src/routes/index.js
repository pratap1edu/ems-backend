const express = require("express");
const router = express.Router();

// Import and use module routers here
// router.use('/auth', require('./auth'));
router.use("/employees", require("./employees"));
router.use("/departments", require("./departments"));
router.use("/attendances", require("./attendances"));
router.use("/leaves", require("./leaves"));
router.use("/payrolls", require("./payrolls"));
router.use("/appraisals", require("./appraisals"));
router.use("/assets", require("./assets"));
router.use("/documents", require("./documents"));

router.get("/", (req, res) => res.send("EMS API Root"));

module.exports = router;
