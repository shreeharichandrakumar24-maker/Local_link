import { useAuth } from "@/context/AuthContext";
import { Coins, ArrowUpRight, ArrowDownLeft, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { doc, updateDoc, increment, collection, addDoc, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/firebaseConfig";

const Wallet = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [credits, setCredits] = useState(user?.skillCredits || 0);
  const [earnedTotal, setEarnedTotal] = useState(0);
  const [spentTotal, setSpentTotal] = useState(0);

  useEffect(() => {
    if (!user) return;
    setCredits(user.skillCredits || 0);

    const q = query(
      collection(db, "creditTransactions"),
      where("userId", "==", user.id),
      orderBy("timestamp", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txList = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTransactions(txList);

      let earned = 0;
      let spent = 0;
      txList.forEach((tx: any) => {
        if (tx.type === "earn") earned += tx.amount;
        if (tx.type === "spend") spent += tx.amount;
      });
      setEarnedTotal(earned);
      setSpentTotal(spent);
    }, (err: any) => {
      console.error("Error fetching transactions realtime:", err);
      if (err.message && err.message.includes("index")) {
        toast.error("Database Index Required! Check your browser console for the Firestore link to create it.", { duration: 10000 });
      } else {
        toast.error("Failed to load transaction history.", { duration: 5000 });
      }
    });

    return () => unsubscribe();
  }, [user]);

  if (!user) {
    return (
      <div className="page-container text-center">
        Loading wallet...
      </div>
    );
  }

  const handleSimulateEarn = async () => {
    setLoading(true);
    try {
      const earnedAmount = 30; // 30 credits for community work

      // Update Firebase
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        skillCredits: increment(earnedAmount)
      });

      // Update local state temporarily mapping to what context does internally next time it fetches.
      // But we can optimistically update here to show it
      setCredits((prev) => prev + earnedAmount);
      
      // Also record the transaction
      const newTxRef = await addDoc(collection(db, "creditTransactions"), {
        userId: user.id,
        type: "earn",
        amount: earnedAmount,
        reason: "Community Service",
        date: new Date().toISOString().split("T")[0],
        timestamp: Date.now()
      });

      const newTransaction = {
        id: newTxRef.id,
        type: "earn",
        amount: earnedAmount,
        reason: "Community Service",
        date: new Date().toISOString().split("T")[0],
        timestamp: Date.now()
      };

      setTransactions([newTransaction, ...transactions]);
      setEarnedTotal(prev => prev + earnedAmount);
      toast.success(`You earned ${earnedAmount} Skill Credits!`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to earn credits.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container max-w-3xl pb-24">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-foreground flex items-center gap-2">
          <Coins className="text-yellow-500" size={32} />
          My Skill Wallet
        </h1>
        <p className="text-muted-foreground mt-1">
          Earn credits by helping the community, spend them to hire others.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Balance Card */}
        <div className="md:col-span-2 card-elevated p-8 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <p className="text-sm font-medium text-muted-foreground mb-2">Available Balance</p>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-display font-extrabold text-foreground">{credits}</span>
            <span className="text-xl font-medium text-muted-foreground mb-1">Credits</span>
          </div>
          <div className="mt-6 flex gap-3">
             <button
              onClick={handleSimulateEarn}
              disabled={loading}
              className="btn-primary py-2 px-6 flex items-center gap-2"
            >
              <Target size={18} />
              {loading ? "Earning..." : "Earn Credits"}
            </button>
            <Link to="/search" className="btn-secondary py-2 px-6">
              Find Services
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-col gap-4">
          <div className="card-elevated p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <ArrowUpRight className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Earned Total</p>
              <p className="text-lg font-bold text-foreground">{earnedTotal}</p>
            </div>
          </div>
          <div className="card-elevated p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
              <ArrowDownLeft className="text-red-600" size={20} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Spent Total</p>
              <p className="text-lg font-bold text-foreground">{spentTotal}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Transaction History</h2>
        {transactions.length === 0 ? (
          <div className="card-elevated p-8 text-center text-muted-foreground">
            No transactions yet. Complete jobs or help the community to earn credits!
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="card-elevated p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === "earn" ? "bg-green-500/10" : "bg-red-500/10"
                  }`}>
                    {tx.type === "earn" ? (
                      <ArrowUpRight className="text-green-600" size={20} />
                    ) : (
                      <ArrowDownLeft className="text-red-600" size={20} />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{tx.reason}</p>
                    <p className="text-xs text-muted-foreground">{tx.date}</p>
                  </div>
                </div>
                <div className={`font-bold text-lg ${tx.type === "earn" ? "text-green-600" : "text-foreground"}`}>
                  {tx.type === "earn" ? "+" : "-"}{tx.amount}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Wallet;
