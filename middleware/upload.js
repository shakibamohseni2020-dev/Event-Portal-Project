const multer=require('multer');  
const path=require('path');
const storage=multer.diskStorage({  //define how and where files should be stored
    destination:'./uploads/',  //where upload files will be saved
    filename:(req, file, cb)=>{   
        cb(null, file.fieldname+'-'+Date.now()+path.extname(file.originalname));
    }
});
const upload=multer({  //initializing multer instance
    storage:storage,
    limits:{fileSize:500000},  //limit for file uploading
    fileFilter:(req, file, cb)=>{
        checkFileType(file, cb);
    }
});
function checkFileType(file, cb){  //check for valid file type
    const filetypes=/jpeg|jpg|png|gif/;
    const extname=filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype=filetypes.test(file.mimetype);
    if(mimetype && extname){
        return cb(null, true);
    }else{
        cb(new Error('Error: Images Only!'));
    }
}
    const uploadMiddleware=(fieldName)=>(req, res, next)=>{   
        upload.single(fieldName)(req, res, (err)=>{  
            if(err){
                err.statusCode=400;
                return next(err);
            }
            next();
        });
    };
    module.exports={upload: uploadMiddleware};