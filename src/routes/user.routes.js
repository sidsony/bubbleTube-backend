import {Router} from 'express';
import {registerUser,loginUser,logoutUser} from '../controllers/user.controller.js';
import multer from 'multer';
import {upload} from '../middleWare/multer.middleware.js';
import {verifyJWT} from '../middleWare/auth.middleware.js'

const router = Router();

router.route('/register').post(
    upload.fields([
        { name: 'avatar', maxCount: 1 },
        { name: 'coverImage', maxCount: 1 }
    ]),
    registerUser);


    router.route('/login').post(loginUser);

    router.route('/logout').post(verifyJWT,logoutUser)

export default router;