import express from 'express';

import { createConversations, getConversation } from '../controllers/conversationController.js';

const router=express.Router();

router.post('/',createConversations);

router.get('/:userId',getConversation);

export default router;