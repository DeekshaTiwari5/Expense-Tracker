const multer=require('multer');

// config storage
const storage = multer.diskStorage({
    destination: (req,file,cb)=>{
        cb(null,'uploads/');
    },
    filename:(req,file,cb)=>{
        cb(null,`${Date.now()}-${file.originalname}`);
    },
});

// file Filter
const fileFilter=(req,file,cb)=>{
    const allowesTypes=['image/jpeg','image/png','image/jpg'];
    if(allowesTypes.includes(file.mimetype)){
      cb(null,true);
    }else{
        cb(new Error('Only .jpeg, .jpg and .png formats are allowed'),false);
    }
};

const upload=multer({storage,fileFilter});
module.exports=upload;