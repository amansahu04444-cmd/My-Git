const express = require('express');


const issueRouter = express.Router();
const issueController = require('../controllers/issueController');

issueRouter.get("/issue/all", issueController.getAllIssues);
issueRouter.post('/issue/create', issueController.createIssue);
issueRouter.get('/issue/:id', issueController.getIssueById);
issueRouter.put('/issue/update/:id', issueController.updateIssueById);
issueRouter.delete('/issue/delete/:id', issueController.deleteIssueById);

module.exports = issueRouter;