import { useState, useRef, useEffect } from "react";
import { X, Send, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { SignalRefineUI } from "@/components/SignalRefineUI";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Signal {
  id: string;
  title: string;
  description: string;
  company?: string;
  timestamp: string;
  color: 'green' | 'red' | 'blue' | 'yellow';
  details: string;
  recommendedActions: string[];
}

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  initialContext: string;
  signal?: Signal;
}

export const AIAssistant = ({ isOpen, onClose, initialContext, signal }: AIAssistantProps) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showSignalUI, setShowSignalUI] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && signal && !isInitialized) {
      initializeSignalRefine();
      setIsInitialized(true);
    } else if (isOpen && !signal && !isInitialized) {
      setMessages([
        { role: "assistant", content: `I'm here to help you with: ${initialContext}. What would you like to do?` }
      ]);
      setIsInitialized(true);
    }
  }, [isOpen, signal, isInitialized, initialContext]);

  useEffect(() => {
    if (!isOpen) {
      setIsInitialized(false);
    }
  }, [isOpen]);

  const initializeSignalRefine = async () => {
    if (!signal) return;
    
    setIsTyping(true);
    setShowSignalUI(true);
    try {
      const { data, error } = await supabase.functions.invoke('refine-signal', {
        body: { signal }
      });

      if (error) throw error;

      // Don't show the raw message, we'll use the UI instead
      setMessages([
        { role: "assistant", content: "signal-ui-placeholder" }
      ]);
    } catch (error) {
      console.error('Error initializing signal refine:', error);
      toast({
        title: "Error",
        description: "Failed to load signal details. Please try again.",
        variant: "destructive"
      });
      setShowSignalUI(false);
      setMessages([
        { role: "assistant", content: `I'm here to help you refine the signal: ${signal.title}. What would you like to know or change?` }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      if (signal) {
        const { data, error } = await supabase.functions.invoke('refine-signal', {
          body: { signal, userInput: input }
        });

        if (error) throw error;

        if (data?.message) {
          setMessages(prev => [...prev, {
            role: "assistant",
            content: data.message
          }]);
        }
      } else {
        // Fallback for non-signal conversations
        const responses = [
          "I've analyzed the data and prepared a detailed recommendation for you. Would you like me to draft an email to the stakeholders?",
          "Based on the account history, I suggest scheduling a check-in call within the next 3 days. I can create a calendar invite with talking points.",
          "I've identified 3 key action items: 1) Review contract terms, 2) Prepare renewal proposal, 3) Schedule executive alignment call. Which should we tackle first?",
          "Great question! Let me pull up the relevant metrics and create a summary report you can share with your team.",
        ];
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        setTimeout(() => {
          setMessages(prev => [...prev, {
            role: "assistant",
            content: response
          }]);
          setIsTyping(false);
        }, 1000);
        return;
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="h-full w-full bg-background border-l border-border shadow-2xl flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border ai-gradient">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">AI Assistant</h2>
              <p className="text-xs text-white/80">Powered by advanced AI</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-6">
        <div className="space-y-4">
          {showSignalUI && signal && messages.length > 0 && messages[0].content === "signal-ui-placeholder" ? (
            <SignalRefineUI signal={signal} />
          ) : (
            messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "ai-gradient text-white"
                      : "bg-secondary text-foreground"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                </div>
              </div>
            ))
          )}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-secondary rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Analyzing...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-6 border-t border-border bg-background">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask me anything..."
            className="flex-1"
          />
          <Button onClick={handleSend} size="icon" className="ai-gradient">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
