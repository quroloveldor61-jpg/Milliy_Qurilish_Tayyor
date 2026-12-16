import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/i18n/LanguageContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, MessageCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocs } from "firebase/firestore";
import {
  addLocalMessage,
  getLocalConversations,
  getLocalMessages,
  resolveEntityName,
} from "@/lib/localStore";

interface Conversation {
  id: string;
  participant_one: string;
  participant_two: string;
  other_name: string;
  updated_at: any;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

const AUTO_REPLIES: Record<string, string[]> = {
  uz: [
    "Assalomu alaykum! Xabaringizni oldim. Obyekt manzili va qulay vaqtni yozsangiz, kelishib olamiz.",
    "Rahmat! Hozir bo'shman, ertaga soat 09:00 dan boshlashimiz mumkin. Telefon orqali ham bog'lanishingiz mumkin.",
  ],
  ru: [
    "Здравствуйте! Получил ваше сообщение. Напишите адрес объекта и удобное время, договоримся.",
    "Спасибо! Готов приступить в удобное для вас время. Все детали и цену подтверждаю.",
  ],
  en: [
    "Hello! I received your inquiry. Please share your site location and preferred schedule.",
    "Thank you! I am available and ready to confirm the details and delivery time.",
  ],
};

const Chat = () => {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<string | null>(searchParams.get("conv"));
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [user, authLoading, navigate]);

  // Keep activeConv synced with ?conv= URL param
  useEffect(() => {
    const convParam = searchParams.get("conv");
    if (convParam) setActiveConv(convParam);
  }, [searchParams]);

  // Load conversations
  useEffect(() => {
    if (!user) return;

    if (!isFirebaseConfigured || !db) {
      const localConvs = getLocalConversations(user.uid);
      setConversations(localConvs);
      if (!activeConv && localConvs.length > 0) {
        setActiveConv(localConvs[0].id);
      }
      return;
    }

    const q = query(collection(db, "conversations"), where("participants", "array-contains", user.uid));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const convs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as any));
      if (convs.length === 0) {
        setConversations([]);
        return;
      }

      const otherIds = convs.map((c) =>
        c.participant_one === user.uid ? c.participant_two : c.participant_one
      );

      const profilesSnap = await getDocs(collection(db, "profiles"));
      const nameMap = new Map<string, string>();
      profilesSnap.forEach((doc) => {
        if (otherIds.includes(doc.id)) {
          nameMap.set(doc.id, doc.data().full_name);
        }
      });

      const mapped = convs
        .map((c) => {
          const otherId = c.participant_one === user.uid ? c.participant_two : c.participant_one;
          return {
            ...c,
            other_name:
              c.other_name || nameMap.get(otherId) || resolveEntityName(otherId) || t("common.user"),
          };
        })
        .sort((a, b) => {
          const ta = a.updated_at?.toMillis?.() || new Date(a.updated_at || 0).getTime();
          const tb = b.updated_at?.toMillis?.() || new Date(b.updated_at || 0).getTime();
          return tb - ta;
        });

      setConversations(mapped);
    });

    return () => unsubscribe();
  }, [user, t]);

  // Load messages for active conversation
  useEffect(() => {
    if (!activeConv) return;

    if (!isFirebaseConfigured || !db) {
      setMessages(getLocalMessages(activeConv));
      return;
    }

    const q = query(collection(db, "messages"), where("conversation_id", "==", activeConv));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
          created_at: doc.data().created_at?.toDate()?.toISOString() || new Date().toISOString(),
        } as Message))
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectConv = (convId: string) => {
    setActiveConv(convId);
    setSearchParams({ conv: convId });
  };

  const handleSend = async () => {
    if (!newMsg.trim() || !activeConv || !user) return;
    const text = newMsg.trim();
    setSending(true);
    setNewMsg("");

    try {
      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, "messages"), {
          conversation_id: activeConv,
          sender_id: user.uid,
          content: text,
          created_at: serverTimestamp(),
        });
      } else {
        addLocalMessage(activeConv, user.uid, text);
        setMessages(getLocalMessages(activeConv));
        setConversations(getLocalConversations(user.uid));

        // Automatic realistic reply in demo mode so live presentations look dynamic
        const current = conversations.find((c) => c.id === activeConv);
        const otherId = current
          ? current.participant_one === user.uid
            ? current.participant_two
            : current.participant_one
          : "partner";
        const pool = AUTO_REPLIES[language] || AUTO_REPLIES.uz;
        const replyText = pool[messages.length % pool.length];
        const targetConv = activeConv;

        setTimeout(() => {
          addLocalMessage(targetConv, otherId, replyText);
          setMessages(getLocalMessages(targetConv));
          setConversations(getLocalConversations(user.uid));
        }, 1100);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  if (authLoading) return null;

  const activeConvObj = conversations.find((c) => c.id === activeConv);

  return (
    <div className="flex h-screen flex-col bg-background">
      <Navbar />
      <div className="container flex flex-1 overflow-hidden py-4">
        {/* Sidebar */}
        <div className="w-64 shrink-0 overflow-y-auto rounded-l-xl border bg-card sm:w-72">
          <div className="border-b p-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <MessageCircle className="h-5 w-5 text-primary" />
              {t("chat.title")}
            </h2>
          </div>
          {conversations.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">{t("chat.noConversations")}</p>
          ) : (
            <div className="flex flex-col">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConv(conv.id)}
                  className={`flex items-center gap-3 border-b px-4 py-3 text-left transition-colors hover:bg-muted ${
                    activeConv === conv.id ? "bg-accent" : ""
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {conv.other_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{conv.other_name}</p>
                    <p className="text-xs text-emerald-600">{t("chat.online")}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat area */}
        <div className="flex flex-1 flex-col rounded-r-xl border border-l-0 bg-card">
          {activeConv ? (
            <>
              {activeConvObj && (
                <div className="flex items-center gap-3 border-b px-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                    {activeConvObj.other_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{activeConvObj.other_name}</p>
                    <p className="text-xs text-emerald-600">{t("chat.online")}</p>
                  </div>
                </div>
              )}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender_id === user?.uid ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        msg.sender_id === user?.uid
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {msg.content}
                      <div
                        className={`mt-1 text-[10px] ${
                          msg.sender_id === user?.uid
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground"
                        }`}
                      >
                        {new Date(msg.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="border-t p-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder={t("chat.typeMessage")}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={sending || !newMsg.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              {t("chat.selectConversation")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
