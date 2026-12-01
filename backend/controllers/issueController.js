const mongoose = require("mongoose");
const Repository = require("../model/repoModel");
const User  = require("../model/userModel");
const Issue = require("../model/issueModel");

async function createIssue (req, res) {
    const { title, description, repository } = req.body;
    const repositoryId = repository || req.params.id;
    
    try {
        if (!title || !repositoryId) {
            return res.status(400).json({ error: "Title and repository ID are required!" });
        }

        const issue = new Issue({
            title,
            description,
            repository: repositoryId,
        });

        await issue.save();

        // Optionally associate with repository if it exists
        try {
            await Repository.findByIdAndUpdate(repositoryId, { $push: { issues: issue._id } });
        } catch (repoErr) {
            console.warn("Could not update repository issues array:", repoErr.message);
        }

        res.status(201).json(issue);
    } catch (err) {
        console.error("Error during issue creation:", err.message);
        res.status(500).send("server error!");
    }
};

async function updateIssueById (req, res) {
    const { id } = req.params;
    const { title, description, status } = req.body;

    try {
        const issue = await Issue.findById(id);

        if (!issue) {
            return res.status(404).json({ error: "Issue not found" });
        }

        if (title !== undefined) issue.title = title;
        if (description !== undefined) issue.description = description;
        if (status !== undefined) issue.status = status;

        await issue.save();

        res.json({ message: "Issue updated", issue });
    } catch (err) {
        console.error("Error during issue updation:", err.message);
        res.status(500).send("server error!");
    }
};

async function deleteIssueById (req, res) {
    const { id } = req.params;

    try {
        const issue = await Issue.findByIdAndDelete(id);
        if (!issue) {
            return res.status(404).json({ error: "Issue not found" });
        }
        res.json({ message: "Issue deleted" });
    } catch (err) {
        console.error("Error during issue deletion:", err.message);
        res.status(500).send("server error!");
    }
};

async function getAllIssues (req, res) {
    const repoId = req.params.id || req.query.repository;
   
    try {
        const filter = repoId ? { repository: repoId } : {};
        const issues = await Issue.find(filter).populate("repository");
        res.json(issues);
    } catch (err) {
        console.error("Error during issue fetching:", err.message);
        res.status(500).send("server error!");
    }
};

async function getIssueById (req, res) {
    const { id } = req.params;
    try {
        const issue = await Issue.findById(id);

        if (!issue) {
            return res.status(404).json({ error: "Issue not found" });
        }

        res.json(issue);
    } catch (err) {
        console.error("Error during issue fetching:", err.message);
        res.status(500).send("server error!");
    }
};

module.exports = {
    createIssue,
    updateIssueById,
    deleteIssueById,
    getAllIssues,
    getIssueById
};  