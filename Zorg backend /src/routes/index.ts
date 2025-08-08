import express from 'express';
import apikey from '../auth/apikey';
import permission from '../helpers/permission';
import { Permission } from '../database/ApiKey/model';
import login from './access/login';
import signup from './access/signup';
import logout from './access/logout';
import token from './access/token';
import credential from './access/credential';
import profile from './profile';
import general from './general';
import message from './message';
import chat from './chat';
import admin from './admin';
import test from './test';
import publicRoutes from './public';
import job from './job';
import questionCategory from './questionCategory';
import question from './question';

const router = express.Router();

/*---------------------------------------------------------*/
router.use(apikey);
/*---------------------------------------------------------*/
/*---------------------------------------------------------*/
router.use(permission(Permission.GENERAL));
/*---------------------------------------------------------*/
router.use('/login', login);
router.use('/signup', signup);
router.use('/logout', logout);
router.use('/token', token);
router.use('/credential', credential);
router.use('/profile', profile);
router.use('/general', general);
router.use('/message', message);
router.use('/chat', chat);
router.use('/admin', admin);
router.use('/test', test);
router.use('/public', publicRoutes);
router.use('/job', job);
router.use('/question-category', questionCategory);
router.use('/question', question);

export default router;
