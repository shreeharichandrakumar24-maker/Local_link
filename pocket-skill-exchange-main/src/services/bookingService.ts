import { db } from "@/firebaseConfig";
import { collection, doc, addDoc, updateDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { addCredits, createCreditTransaction } from "./creditService";

export interface BookingRequestData {
  jobId: string;
  providerId: string;
  seekerId: string;
  selectedDate: string;
  description: string;
}

/**
 * 2. REQUEST CREATION
 * Creates a job request in Firestore and mocks a notification
 */
export const createJobRequest = async (data: BookingRequestData) => {
  const requestsRef = collection(db, "jobRequests");
  
  const docRef = await addDoc(requestsRef, {
    ...data,
    status: "pending",
    createdAt: serverTimestamp(),
  });
  
  // Mock FCM push notification handling here
  await sendBookingNotification(data.providerId, "New booking request received!");
  
  return docRef.id;
};

/**
 * Mock FCM push notification (writes to a notifications collection to trigger UI alerts)
 */
export const sendBookingNotification = async (userId: string, message: string) => {
  const notificationsRef = collection(db, "notifications");
  await addDoc(notificationsRef, {
    userId,
    message,
    read: false,
    timestamp: serverTimestamp()
  });
};

/**
 * 4. REQUEST RESPONSE: Accept
 * Updates request to "accepted" and creates the actual booking
 */
export const acceptRequest = async (requestId: string) => {
  const requestRef = doc(db, "jobRequests", requestId);
  const reqSnap = await getDoc(requestRef);
  
  if (!reqSnap.exists()) throw new Error("Request not found");
  
  // Update status
  await updateDoc(requestRef, { status: "accepted" });
  
  // Create booking
  return await createBooking(requestId, reqSnap.data() as BookingRequestData);
};

/**
 * 4. REQUEST RESPONSE: Decline
 * Updates request to "declined"
 */
export const declineRequest = async (requestId: string) => {
  const requestRef = doc(db, "jobRequests", requestId);
  await updateDoc(requestRef, { status: "declined" });
};

/**
 * Internal: Create Booking record from accepted request
 */
const createBooking = async (requestId: string, reqData: BookingRequestData) => {
  const bookingsRef = collection(db, "bookings");
  const docRef = await addDoc(bookingsRef, {
    requestId,
    providerId: reqData.providerId,
    seekerId: reqData.seekerId,
    jobId: reqData.jobId,
    selectedDate: reqData.selectedDate,
    status: "booked",
    createdAt: serverTimestamp()
  });
  
  return docRef.id;
};

/**
 * 6. SUBMIT JOB COMPLETION
 * Marks the booking as completed. (Seeker calls this after job is done, prompting rating next)
 */
export const submitJobCompletion = async (bookingId: string) => {
  const bookingRef = doc(db, "bookings", bookingId);
  await updateDoc(bookingRef, { status: "completed" });
};

/**
 * 7. & 8. RATING SYSTEM & CREDIT WALLET UPDATE
 * Submits rating, calculates credits, adds them, and logs transaction
 */
export const submitRating = async (bookingId: string, providerId: string, seekerId: string, rating: number) => {
  // Prevent duplicate rating logic: 
  // We mark the booking as rated so they can't submit it again.
  const bookingRef = doc(db, "bookings", bookingId);
  const bookingSnap = await getDoc(bookingRef);
  
  if (!bookingSnap.exists()) throw new Error("Booking not found");
  if (bookingSnap.data()?.isRated) throw new Error("Booking has already been rated");
  
  let creditsEarned = 0;
  if (rating === 5) creditsEarned = 10;
  else if (rating === 4) creditsEarned = 8;
  else if (rating === 3) creditsEarned = 6;
  else if (rating === 2) creditsEarned = 4;
  else if (rating === 1) creditsEarned = 2;
  
  if (creditsEarned > 0) {
    // 8. Update the provider's wallet
    await addCredits(providerId, creditsEarned);
    
    // 9. Log transaction
    await createCreditTransaction({
      userId: providerId,
      type: "earn",
      amount: creditsEarned,
      reason: "job_completed_rating",
      jobId: bookingId // using bookingId here to satisfy transaction tracking per user requirements
    });
  }
  
  // Record the actual rating document
  const reviewsRef = collection(db, "reviews");
  await addDoc(reviewsRef, {
    bookingId,
    skillId: bookingSnap.data()?.jobId,
    providerId,
    reviewerId: seekerId,
    rating,
    date: new Date().toISOString().split("T")[0]
  });

  // Mark booking as rated
  await updateDoc(bookingRef, { isRated: true });
  
  return creditsEarned;
};
