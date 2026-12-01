const express = require('express');
const userRouter = require('./user.router');
const mainRouter = express.Router();
const repoRouter = require('./repo.router');
const issueRouter = require('./issue.router');



mainRouter.use(userRouter);
mainRouter.use(repoRouter);
mainRouter.use(issueRouter);


mainRouter.get('/', (req, res) => {
    res.send('welcome!'); 
});

module.exports = mainRouter;