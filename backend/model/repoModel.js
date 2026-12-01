const mongoose = require('mongoose');
const {Schema} = mongoose;

const repositorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: false
    },
    content: [{
        type: String,
        required: true
    }],
    visibility: {
        type: Boolean
    }, 
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    }, 
    issues: [{
        type: Schema.Types.ObjectId,
        ref: 'Issue',
        default: []
    }]
});

const Repository = mongoose.model('Repository', repositorySchema);
module.exports = Repository;