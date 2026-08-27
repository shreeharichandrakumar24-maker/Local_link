import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/config/firebaseConfig";

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

interface Props {
  providerId: string;
  isOpen: boolean;
  onClose: () => void;
}

const ChatModal = ({ providerId, isOpen, onClose }: Props) => {

  const { user } = useAuth();

  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");

  // find or create chat
  useEffect(() => {

    if (!user || !providerId) return;

    const findChat = async () => {

      const q = query(
        collection(db, "chats"),
        where("users", "array-contains", user.id)
      );

      const snapshot = await getDocs(q);

      let existingChat: string | null = null;

      snapshot.forEach((doc) => {

        const data = doc.data();

        if (data.users.includes(providerId)) {
          existingChat = doc.id;
        }

      });

      if (existingChat) {

        setChatId(existingChat);

      } else {

        const newChat = await addDoc(collection(db, "chats"), {
          users: [user.id, providerId]
        });

        setChatId(newChat.id);

      }

    };

    findChat();

  }, [user, providerId]);



  // load messages
  useEffect(() => {

    if (!chatId) return;

    const q = query(
  collection(db, "messages"),
  where("chatId","==",chatId),
  orderBy("createdAt")
);

    const unsubscribe = onSnapshot(q, (snapshot) => {

      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      setMessages(msgs);

    });

    return () => unsubscribe();

  }, [chatId]);



  const sendMessage = async () => {

  if (!text || !chatId) return;

  await addDoc(collection(db, "messages"), {
    chatId: chatId,
    text: text,
    senderId: user?.id,
    createdAt: serverTimestamp()
  });

  setText("");
};


  if (!isOpen) return null;

  return (

    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-white w-[400px] h-[500px] rounded-xl flex flex-col p-4">

        <div className="flex justify-between mb-3">
          <h2 className="font-bold">Chat</h2>
          <button onClick={onClose}>X</button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">

          {messages.map((m) => (

            <div
              key={m.id}
              className={`p-2 rounded-lg max-w-[70%] ${
                m.senderId === user?.id
                  ? "bg-blue-500 text-white ml-auto"
                  : "bg-gray-200"
              }`}
            >
              {m.text}
            </div>

          ))}

        </div>

        <div className="flex gap-2 mt-3">

          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="border flex-1 p-2 rounded"
            placeholder="Type message..."
          />

          <button
            onClick={sendMessage}
            className="bg-blue-500 text-white px-4 rounded"
          >
            Send
          </button>

        </div>

      </div>

    </div>

  );
};

export default ChatModal;