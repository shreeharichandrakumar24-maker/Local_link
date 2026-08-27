import { useState } from "react";
import { toast } from "sonner";
import { db } from "@/firebaseConfig";
import { useAuth } from "@/context/AuthContext";
import { X, Coins } from "lucide-react";
import { addCredits, deductCredits, createCreditTransaction } from "@/services/creditService";

interface PayWithCreditsModalProps {
  providerId: string;
  providerName: string;
  isOpen: boolean;
  onClose: () => void;
  serviceTitle: string;
}

const PayWithCreditsModal = ({ providerId, providerName, isOpen, onClose, serviceTitle }: PayWithCreditsModalProps) => {
  const { user } = useAuth();
  const [amount, setAmount] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handlePayment = async () => {
    if (!user) return;
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setLoading(true);
    try {
      // 1. Check if user has sufficient balance (deductCredits handles negative checks too, but UI validation is good)
      if (user.skillCredits !== undefined && user.skillCredits < amount) {
        toast.error("Insufficient Skill Credits!");
        setLoading(false);
        return;
      }

      // 2. Deduct from sender
      await deductCredits(user.id, amount);

      // 3. Add to receiver
      await addCredits(providerId, amount);

      // 4. Record transaction for sender
      await createCreditTransaction({
        userId: user.id,
        type: "spend",
        amount: amount,
        reason: `Paid ${providerName} for ${serviceTitle}`
      });

      // 5. Record transaction for receiver
      await createCreditTransaction({
        userId: providerId,
        type: "earn",
        amount: amount,
        reason: `Payment from ${user.name || "a user"} for ${serviceTitle}`
      });

      toast.success(`Successfully paid ${amount} credits to ${providerName}`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="bg-card w-full max-w-md rounded-2xl shadow-xl border overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b flex justify-between items-center bg-muted/30">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Coins className="text-yellow-500" size={20} />
            Pay with Skill Credits
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted/80 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-muted-foreground">
            Transfer credits to <strong>{providerName}</strong> for <em>{serviceTitle}</em>.
          </p>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Amount (Credits)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="e.g. 50"
              className="input-field w-full text-lg font-bold"
              min="1"
            />
            <p className="text-xs text-muted-foreground text-right">
              Your Balance: {user?.skillCredits || 0} Credits
            </p>
          </div>
        </div>

        <div className="p-4 border-t bg-muted/10 flex gap-3">
          <button
            onClick={onClose}
            className="btn-secondary flex-1 py-2"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            className="btn-primary flex-1 py-2"
            disabled={loading}
          >
            {loading ? "Processing..." : "Confirm Payment"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PayWithCreditsModal;
