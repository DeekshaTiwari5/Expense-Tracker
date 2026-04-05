const express=require("express");
const { adminOnly, protect } = require("../middlewares/authMiddleware");
const {getUsers, getUsersById,deleteUser}= require ("../controllers/userController")
const router=express.Router();

// User MAnagement Routes
router.get("/",protect,adminOnly,getUsers);
router.get("/:id",protect,getUsersById);
// router.delete("/:id",protect,adminOnly,deleteUser);

module.exports=router;
