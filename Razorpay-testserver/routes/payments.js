import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";

const paymentRouter = express.Router();

paymentRouter.post("/create-order", async (req, res) => {
  console.log("Create order request received");
  try {
    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_SECRET,
    });

    
    const options = {
        amount: req.body.price, // paise
        currency: "INR",
        receipt: "receipt_order_74394",
        //   notes: [...req.body] // metadata
    };
    
    const order = await instance.orders.create(options);
    
    if (!order) return res.status(500).send("Some error occured");
    
    console.log("Order created:", order);
    res.json(order);
  } catch (error) {
    res.status(500).send(error);
  }
});

paymentRouter.post("/verify", (req, res) => {
  try {
    console.log("webhook received from razorpay");
    //verification here
    const shasum = crypto.createHmac("sha256", process.env.WEBHOOK_SECRET);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest("hex");

    if (digest === req.headers["x-razorpay-signature"]) {
      console.log("payment verified!");
      // take out metadata given at time of placing order
      //   const metadata = req.body?.payload?.payment?.entity?.notes;
      // do the db updating stuff...
      //   e.g updateDB(metadata);
      res.json({ status: "ok" });
    } else {
      res.status(500).json({ status: "failed" });
    }
  } catch (error) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default paymentRouter;
