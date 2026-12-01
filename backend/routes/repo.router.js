const express = require('express');


const repoRouter = express.Router();
const repoController = require('../controllers/repoController');


repoRouter.get("/repo/all", repoController.getAllRepositories);
repoRouter.get("/repo/allRepositories", repoController.getAllRepositories);
repoRouter.post('/repo/createRepository', repoController.createRepository);
repoRouter.get('/repo/repository/:id', repoController.fetchRepositoryById);
repoRouter.get('/repo/repository/name/:name', repoController.fetchRepositoryByName);
repoRouter.get('/repo/user/repositories', repoController.fetchRepositoryForCurrentUser);
repoRouter.get('/repo/user/:userId', repoController.fetchRepositoryForCurrentUser);
repoRouter.put('/repo/repository/:id', repoController.updateRepositoryById);
repoRouter.patch('/repo/repository/:id/visibility', repoController.toggleVisibilityById);
repoRouter.delete('/repo/repository/:id', repoController.deleteRepositoryById);  

module.exports = repoRouter;