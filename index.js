const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.ROOMMATE_ADMIN}:${process.env.ADMIN_PASS}@gerund-server-1.t1uapv6.mongodb.net/?retryWrites=true&w=majority&appName=Gerund-Server-1`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});
async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const roomMatesPostCollection = client.db('roommateDB').collection('roommates');
        const roomMateUserCollection = client.db('roommateDB').collection('users');

        app.get('/all-roommates', async(req , res)=> {
            const cursor = roomMatesPostCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        })

        app.get('/single-mate/:id', async(req , res )=> {
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await roomMatesPostCollection.findOne(query);
            res.send(result);
        })

        app.get('/sorted-roommates', async(req , res)=> {
            const sort = {name: 1};
            const limitNum = 6;
            const cursor = roomMatesPostCollection.find({availability : 'Available.'}).sort(sort).limit(limitNum);
            const result = await cursor.toArray();
            res.send(result);
        })


        app.post('/roommates', async(req , res)=>{
            const newRoomMate = req.body;
            const result = await roomMatesPostCollection.insertOne(newRoomMate);
            res.send(result);
        })


        app.put('/update-post/:id' , async(req , res )=>{
            const id = req.params.id;
            const filter = {_id : new ObjectId(id)};
            const updatedPost = req.body;
            const updatedDoc = {
                $set: updatedPost
            }
            const result = await roomMatesPostCollection.updateOne(filter , updatedDoc);
            res.send(result);
        })


        app.delete('/deletePost/:id', async(req , res)=>{
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await roomMatesPostCollection.deleteOne(query);
            res.send(result);
        })


        // roommate user info related api

        app.post('/users', async(req , res)=> {
            const userinfo = req.body;
            const result = await roomMateUserCollection.insertOne(userinfo);
            res.send(result);
        })


        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Homies Are waiting from (server)')
})

app.listen(port, () => {
    console.log(`Server Running On port:, ${port}`)
})