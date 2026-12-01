const mongoose = require("mongoose");
const { Types } = mongoose;
const Repository = require("../model/repoModel");
const User = require("../model/userModel");
const Issue = require("../model/issueModel");

async function createRepository (req, res)  {
   const {owner, name, issues, content, description, visibility} = req.body;
   
   try{
    if(!name){
        return res.status(400).json({error:"Repository name is required!"});
    }

    if(!Types.ObjectId.isValid(owner)){
        return res.status(400).json({error:"A valid owner User ID is required!"});
    }

    const validIssues = Array.isArray(issues) ? issues : [];
    if (validIssues.some(id => !Types.ObjectId.isValid(id))) {
        return res.status(400).json({
            error: "Invalid issue ID!"
        });
    }

    const newRepository = new Repository({
        name, description, visibility, owner, content: content || [], issues: validIssues,
    });

    const result = await newRepository.save();

    res.status(201).json({
        message: "Repository created",
        repositoryId: result._id
    });
    }catch (err) {
        console.error("Error during repository creation:", err.message);
        res.status(500).send("server error!");
    }
};

async function getAllRepositories(req, res) {
    try{
        const repositories = await Repository.find({}).populate("owner").populate("issues");
        res.json(repositories);
    }catch (err) {
        console.error("Error during fetching repositories:", err.message);
        res.status(500).send("server error!");
    }
};

async function fetchRepositoryById  (req, res)  {
    const {id} = req.params;
    try{
        const repository = await Repository.find({_id: id}).populate("owner").populate("issues");
        res.json(repository);

    }catch (err) {
        console.error("Error during fetching repository:", err.message);
        res.status(500).send("server error!");
    }

};

async function fetchRepositoryByName (req, res) {
    const {name} = req.params;
    try{
        const repository = await Repository.find({name}).populate("owner").populate("issues");
        res.json(repository);

    }catch (err) {
        console.error("Error during fetching repository:", err.message);
        res.status(500).send("server error!");
    }

};

async function fetchRepositoryForCurrentUser  (req, res)  {
    const userId = req.params.userId || req.user;
   try{
       if (!userId) {
           return res.status(400).json({ error: "User ID is required" });
       }
       const repositories = await Repository.find({owner: userId});

       res.json({message: "Repositories found!", repositories: repositories || []});
   }catch (err) {
        console.error("Error during fetching user repositories:", err.message);
        res.status(500).send("server error!");
    }
};

async function updateRepositoryById (req, res) {
    const {id} = req.params;
    const{ content, description } = req.body;

    try{
        const repository = await Repository.findById(id);
        if(!repository){
          return res.status(404).json({error: "User repository not found!"})
        }

        repository.content.push(content);
        repository.description = description;

        const updateRepository = await repository.save();
        res.json({
            message:"Repository updated successfully!", repository:updateRepository
        })
    }catch (err) {
        console.error("Error during updating repository:", err.message);
        res.status(500).send("server error!");
    }
};

async function toggleVisibilityById  (req, res)  {
  const {id} = req.params;
   
    try{
        const repository = await Repository.findById(id);
        if(!repository){
          return res.status(404).json({error: "User repository not found!"})
        }

        repository.visibility = !repository.visibility;


        const updateRepository = await repository.save();
        res.json({
            message:"Repository visibility toggled successfully!", repository:updateRepository
        })
    }catch (err) {
        console.error("Error during toggling visibility:", err.message);
        res.status(500).send("server error!");
    }
}

async function deleteRepositoryById  (req, res)  {
   const {id} = req.params;
   try{
      const repository = await Repository.findByIdAndDelete(id);

      if(!repository){
          return res.status(404).json({error: "User repository not found!"})
        }
        res.json({message:"Repository deleted successfully!"})
   }catch (err) {
        console.error("Error during deleting repository:", err.message);
        res.status(500).send("server error!");
    }
};

module.exports = {
    createRepository,
    getAllRepositories,
    fetchRepositoryById,
    fetchRepositoryByName,
    fetchRepositoryForCurrentUser,
    updateRepositoryById,
    toggleVisibilityById,
    deleteRepositoryById
};