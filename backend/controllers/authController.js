const User=require("../models/User");
const jwt =require("jsonwebtoken");
const bcrypt=require("bcryptjs");

// Generate JWT Token
const generateToken=(userId)=>{
    return jwt.sign({id:userId},process.env.JWt_SECRET,{expiresIn:"7d"});
};

// @desc Register a new user
//  @route POST/api/auth/register
// @access Public
const registerUser = async (req,res)=>{
    try{
     const{name,email,password,profileImageUrl,adminInviteToken}=
     req.body;
    //  check if user alraedy exists
    const userExists=await User.findOne({email});
    if(userExists){
        return res.status(404).json({message:"User already exists"});
    }
    // Determine user role:admin if correct token is provided,otherwise Menber
    let role="member";
    if(
        adminInviteToken&&
        String(adminInviteToken) === String(process.env.ADMIN_INVITE_TOKEN)
    ){
        role="admin";}
    // Hash password
    const salt=await bcrypt.genSalt(10);
    const hashedPassword=await bcrypt.hash(password,salt);

    // create new user
    const user=await User.create({
        name,
        email,
        password:hashedPassword,
        profileImageUrl,
        role
    });
    // Return user data with JWT
    res.status(201).json({
        _id:user._id,
        name:user.name,
        email:user.email,
        role:user.role,
        profileImageUrl:user.profileImageUrl,
        token:generateToken(user._id),
   });
    }catch(error){
     res.status(500).json({message:"Server error",error:error.message});
    }
};

// @desc Login user
//  @route POST/api/auth/login
// @access Public
const loginUser = async (req,res)=>{
    try{
        const {email,password}=req.body;
        const user=await User.findOne({email});
        if(!user){
            return res.status(401).json({message:"Invalid email or password"});
        }

        // compare password
        const isMatch=await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(401).json({message:"Invalid email or password"})
        }
      // Return user data with JWT
         res.json({
        _id:user._id,
        name:user.name,
        email:user.email,
        role:user.role,
        profileImageUrl:user.profileImageUrl,
        token:generateToken(user._id),
   });
   
    }catch(error){
     res.status(500).json({message:"Server error",error:error.message});
    }
};


//  @desc Get user profile
//  @route GET/api/auth/profile
//  @access Private {Requires JWT}
const getUserProfile = async (req,res)=>{
    try{
     const user = await User.findById(req.user.id).select("-password");
     if(!user){
        returnrs.status(404).json({message:"User not found"});
     }
     res.json(user);
    }catch(error){
     res.status(500).json({message:"Server error",error:error.message});
    }
};

//  @desc update user profile
//  @route PUT/api/auth/profile
//  @access Private {Requires JWT}
const updateUserProfile = async (req,res)=>{
    try{
      const user = await User.findById(req.user.id);
     if(!user){
        returnrs.status(404).json({message:"User not found"});
     }
     user.name=req.body.name||user.name;
     user.email=req.body.email|user.email;

     if(req.body.password){
       const salt=await bcrypt.genSalt(10);
       const password=await bcrypt.hash(req.body.password,salt);
       const updateUser=await user.save();

     res.json({
        _id:updateUser._id,
        name:updateUser.name,
        email:updateUser.email,
        role:updateUser.role,
        token:generateToken(updateUser._id),
   });

     }
    }catch(error){
     res.status(500).json({message:"Server error",error:error.message});
    }
};

module.exports = {registerUser,loginUser,getUserProfile,updateUserProfile}