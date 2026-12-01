const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const mainRouter = require('./routes/main.router');


const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");

const { initrepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pushRepo } = require("./controllers/push");
const { pullRepo } = require("./controllers/pull");
const { revertRepo } = require("./controllers/revert");


dotenv.config();


yargs(hideBin(process.argv))
.command("start", "starts a new server",{},startServer)
.command("init", "Initialize a new repository",{},initrepo).demandCommand(1, "You need to specify a command")
.command("add <file>", "Add files to the repository",(yargs) => {
  yargs.positional("file", {
    describe: "The file to add",
    type: "string"
  });
}, (argv) => {
  addRepo(argv.file);
})
.command("commit <message>", "Commit changes to the repository",(yargs) => {
  yargs.positional("message", {
    describe: "The commit message",
    type: "string"
  });
}, (argv) => {
  commitRepo(argv.message);
})
.command("push", "Push changes to the remote repository",{}, pushRepo)
.command("pull", "Pull changes from the remote repository",{}, pullRepo)
.command("revert <commitID>", "Revert to a specific commit", (yargs) => {
  yargs.positional("commitID", {
    describe: "The commit to revert to",
    type: "string"
  });
}, (argv) => {
  revertRepo(argv.commitID);
})
.demandCommand(1, "You need to specify a command")  
.help().argv;


function startServer() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(cors({ origin: '*' }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const dns = require("node:dns");
  dns.setServers(["8.8.8.8", "1.1.1.1"]);

  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    throw new Error("MONGODB_URI missing in .env");
  }
  mongoose.connect(mongoURI, { dbName: "github" }).then(() => {
    console.log("Connected to MongoDB");
  }).catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

  app.use('/', mainRouter);

  app.use((err, req, res, next) => {
    console.error("Unhandled application error:", err.stack || err);
    res.status(err.status || 500).json({ error: err.message || "Internal server error" });
  });


  let user = "test";
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    socket.on('joinroom', (userId) => {
    userId = userId;
    console.log("======");
    console.log(user);
    console.log("======");
  })
 });

 const db = mongoose.connection;
 


 server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });

}
