import { db } from "@/firebaseConfig";
import { doc, getDoc, updateDoc, increment, collection, addDoc, serverTimestamp } from "firebase/firestore";

export interface CreditTransactionData {
  userId: string;
  type: "earn" | "spend";
  amount: number;
  reason: string;
  jobId?: string;
}

/**
 * Adds credits to a user's wallet
 * @param userId - The ID of the user
 * @param amount - The positive amount of credits to add
 */
export const addCredits = async (userId: string, amount: number) => {
  if (amount <= 0) throw new Error("Amount must be positive");
  
  const userRef = doc(db, "users", userId);
  
  // Use increment to safely add credits without race conditions
  await updateDoc(userRef, {
    skillCredits: increment(amount)
  });
};

/**
 * Deducts credits from a user's wallet, ensuring they don't go negative
 * @param userId - The ID of the user
 * @param amount - The positive amount of credits to deduct
 */
export const deductCredits = async (userId: string, amount: number) => {
  if (amount <= 0) throw new Error("Amount must be positive");
  
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) {
    throw new Error("User not found");
  }
  
  const currentCredits = userSnap.data()?.skillCredits || 0;
  
  // Ensure credits cannot go negative
  if (currentCredits < amount) {
    throw new Error("Insufficient credits");
  }
  
  // Safely decrement the credits
  await updateDoc(userRef, {
    skillCredits: increment(-amount)
  });
};

/**
 * Records a generic credit transaction in the creditTransactions collection
 * @param data - The transaction data
 */
export const createCreditTransaction = async (data: CreditTransactionData) => {
  const transactionsRef = collection(db, "creditTransactions");
  
  const docRef = await addDoc(transactionsRef, {
    ...data,
    timestamp: Date.now() 
  });
  
  return docRef.id;
};

/**
 * Handles the logic for when a job is completed
 * Adds +10 skillCredits to the worker and stores the transaction
 * @param workerId - The ID of the worker who completed the job
 * @param jobId - The ID of the job that was completed
 */
export const completeJobReward = async (workerId: string, jobId: string) => {
  const REWARD_AMOUNT = 10;
  
  try {
    // 1. Add credits to worker
    await addCredits(workerId, REWARD_AMOUNT);
    
    // 2. Store transaction in creditTransactions
    await createCreditTransaction({
      userId: workerId,
      type: "earn",
      amount: REWARD_AMOUNT,
      reason: "Job completion reward",
      jobId: jobId
    });
    
    return { success: true, reward: REWARD_AMOUNT };
  } catch (error) {
    console.error("Failed to process job completion reward:", error);
    throw error;
  }
};
