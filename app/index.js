const { MongoClient } = require("mongodb");

async function main() {
    if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI first");
    const client = new MongoClient(process.env.MONGODB_URI);
    try {
        await client.connect();
        const history = client.db().collection("watch_history");
        const userId = "u374";
        const rows = await history.find({ userId, state: "open" }, {
            projection: { title: 1, positionSec: 1, updatedAt: 1 }
        }).sort({ updatedAt: -1, _id: -1 }).limit(5).toArray();

        for (const p of rows) console.log(p._id, p.title.name, p.positionSec);
        const p = rows.find(item => item.title.durationSec > item.positionSec + 60);
        if (!p) throw new Error("No open movie has more than a minute left");
        const time = new Date(p.updatedAt.getTime() + 60000);
        if (time > new Date()) throw new Error("Save would be in the future");
        const result = await history.updateOne(
            { _id: p._id, userId, state: "open", updatedAt: p.updatedAt,
              positionSec: p.positionSec, "title.durationSec": { $gt: p.positionSec + 60 } },
            { $set: { updatedAt: time }, $inc: { positionSec: 60 } }
        );
        if (!result.modifiedCount) throw new Error("The position changed. Reload it.");
        console.log("Saved", p._id, p.positionSec, "->", p.positionSec + 60, "seconds");
    } finally {
        await client.close();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
