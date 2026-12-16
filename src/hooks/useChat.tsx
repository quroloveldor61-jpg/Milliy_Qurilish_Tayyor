import { useState } from "react";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, doc, setDoc, getDoc } from "firebase/firestore";
import { useAuth } from "./useAuth";
import { useLanguage } from "@/i18n/LanguageContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "./use-toast";
import { addLocalMessage, upsertLocalConversation } from "@/lib/localStore";

export const useChat = () => {
  const { user, demoLogin } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const startConversation = async (
    otherUserId: string,
    initialMessage?: string,
    otherName?: string
  ) => {
    let activeUid = user?.uid;

    // If not logged in and Firebase is not configured, seamlessly auto-login as demo customer for smooth demo UX
    if (!activeUid) {
      if (!isFirebaseConfigured) {
        demoLogin("customer");
        activeUid = "demo-customer-01";
      } else {
        toast({
          title: t("auth.login"),
          description: t("auth.loginRequired"),
          variant: "destructive",
        });
        navigate("/login");
        return;
      }
    }

    if (activeUid === otherUserId) return;

    setLoading(true);
    const conversationId = [activeUid, otherUserId].sort().join("_");

    try {
      if (isFirebaseConfigured && db) {
        const convRef = doc(db, "conversations", conversationId);
        const convSnap = await getDoc(convRef);

        if (!convSnap.exists()) {
          await setDoc(convRef, {
            participants: [activeUid, otherUserId],
            participant_one: activeUid,
            participant_two: otherUserId,
            other_name: otherName || "",
            created_at: serverTimestamp(),
            updated_at: serverTimestamp(),
          });
        }

        if (initialMessage) {
          await addDoc(collection(db, "messages"), {
            conversation_id: conversationId,
            sender_id: activeUid,
            content: initialMessage,
            created_at: serverTimestamp(),
          });
        }
      } else {
        const conv = upsertLocalConversation(activeUid, otherUserId, otherName);
        if (initialMessage) {
          addLocalMessage(conv.id, activeUid, initialMessage);
        }
      }

      navigate(`/chat?conv=${encodeURIComponent(conversationId)}`);
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return { startConversation, loading };
};
