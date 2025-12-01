const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId, ServerApiVersion } = require('mongodb');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());



let client;
let clientPromise;

if (!global._mongoClientPromise) {
    const uri = `mongodb+srv://${process.env.ROOMMATE_ADMIN}:${process.env.ADMIN_PASS}@gerund-server-1.t1uapv6.mongodb.net/?retryWrites=true&w=majority&appName=Gerund-Server-1`;

    client = new MongoClient(uri, {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        }
    });

    global._mongoClientPromise = client.connect(); 
}

clientPromise = global._mongoClientPromise;



app.get('/all-roommates', async (req, res) => {
    try {
        const client = await clientPromise;
        const collection = client.db('roommateDB').collection('roommates');
        const result = await collection.find().toArray();
        res.send(result);
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.get('/single-mate/:id', async (req, res) => {
    try {
        const client = await clientPromise;
        const collection = client.db('roommateDB').collection('roommates');
        const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
        res.send(result);
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.get('/sorted-roommates', async (req, res) => {
    try {
        const client = await clientPromise;
        const collection = client.db('roommateDB').collection('roommates');
        const result = await collection
            .find({ availability: 'Available.' })
            .sort({ name: 1 })
            .limit(6)
            .toArray();
        res.send(result);
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.post('/roommates', async (req, res) => {
    try {
        const client = await clientPromise;
        const collection = client.db('roommateDB').collection('roommates');
        const result = await collection.insertOne(req.body);
        res.send(result);
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.put('/update-post/:id', async (req, res) => {
    try {
        const client = await clientPromise;
        const collection = client.db('roommateDB').collection('roommates');
        const result = await collection.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body }
        );
        res.send(result);
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.delete('/deletePost/:id', async (req, res) => {
    try {
        const client = await clientPromise;
        const collection = client.db('roommateDB').collection('roommates');
        const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
        res.send(result);
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});


app.get('/', (req, res) => {
    res.send('Homies Are Waiting (Server Live)');
});


module.exports = app;
