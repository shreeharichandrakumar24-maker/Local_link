const express = require("express")
const bodyParser = require("body-parser")
const admin = require("firebase-admin")

const app = express()

app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// Firebase setup
const serviceAccount = require("./serviceAccountKey.json")

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()

// SMS webhook
app.post("/sms", async (req, res) => {

  try {

    const message = (req.body.message || req.body.text || "").trim()
    const sender = req.body.from || req.body.number || "unknown"

    console.log("SMS received:", message)

    const lower = message.toLowerCase()

    // Accept both register or reg
    if (lower.startsWith("register") || lower.startsWith("reg")) {

      const parts = message.split("#")

      if (parts.length < 5) {

        console.log("Invalid SMS format")
        console.log("Expected: register#name#skill#location#price")

        return res.sendStatus(200)

      }

      // Extract SMS values
      const name = parts[1]
      const skill = parts[2]
      const location = parts[3]
      const price = Number(parts[4]) || 0
      
      // If user provided a 6th part for an explicit contact number, use it. Otherwise default to sender
      const contactNumberParam = parts[5] && parts[5].trim() !== "" ? parts[5] : sender;

      // Convert to APP structure
      const worker = {
        title: skill,
        description: "Registered via SMS",
        category: skill,
        location: location,
        pricePerHour: price,
        contactNumber: contactNumberParam,
        availability: "Everyday",

        providerId: "sms-" + Date.now(),
        providerName: name,

        // default coordinates (can upgrade later)
        lat: null,
        lng: null,

        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }

      console.log("Worker object:", worker)

      // Save to Firestore
      await db.collection("skills").add(worker)

      console.log("Worker saved successfully")

    } else {

      console.log("SMS ignored")

    }

  } catch (err) {

    console.error("Server error:", err)

  }

  res.sendStatus(200)

})

app.listen(3000, () => {

  console.log("SMS server running on port 3000")

})