import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { app } from "./firebaseConfig";

const messaging = getMessaging(app);

export const requestPermission = async () => {

  try {

    const permission = await Notification.requestPermission();

    if (permission === "granted") {

      const token = await getToken(messaging, {
        vapidKey: "BAg-pgQfMbXkhQlOfuIbSpyVxIQXvZH9Dt_9UW165zxXRCJqzycLDc_6aXxTc_HpxukO8_uRfd8VKbgczQbVjz4"
      });

      console.log("Notification Token:", token);

    } else {

      console.log("Notification permission denied");

    }

  } catch (error) {

    console.error("Error getting notification permission:", error);

  }

};

export const listenNotification = () => {

  onMessage(messaging, (payload) => {

    console.log("Message received:", payload);

  });

};