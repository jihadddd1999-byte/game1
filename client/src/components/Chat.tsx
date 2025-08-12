import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage } from '@/types/game';

interface ChatProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
}

export default function Chat({ isOpen, onClose, messages, onSendMessage }: ChatProps) {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim()) {
      onSendMessage(inputMessage.trim());
      setInputMessage('');
    }
  };

  const highlightSpecialWords = (text: string): string => {
    const specialWords = {
      'زيزو': { color: '#ff3366', shake: true },
      'جهاد': { color: '#00ffe7', shake: false },
      'حلا': { color: '#ff33cc', shake: false },
      'كول': { color: '#33ccff', shake: false },
      'مصطفى': { color: '#33ff99', shake: false },
    };

    let result = text;
    Object.entries(specialWords).forEach(([word, { color, shake }]) => {
      const shakeClass = shake ? ' shake' : '';
      const regex = new RegExp(`\\b${word}\\b`, 'gu');
      result = result.replace(
        regex,
        `<span class="special-word${shakeClass}" style="color:${color}">${word}</span>`
      );
    });

    return result;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="bg-gradient-to-br from-gray-900 to-black text-white max-w-md max-h-96 overflow-hidden flex flex-col"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-cyan-400">
            <i className="fas fa-comments mr-2"></i>المحادثة
          </DialogTitle>
        </DialogHeader>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-gray-800 bg-opacity-60 rounded-lg">
          {messages.map((msg) => (
            <div key={msg.id} className="mb-3">
              {msg.isSystem ? (
                <div className="text-center text-green-400 italic text-sm bg-gray-700 bg-opacity-50 px-3 py-2 rounded-lg">
                  {msg.message}
                </div>
              ) : (
                <div className="flex items-start space-x-3 space-x-reverse">
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{ backgroundColor: msg.playerColor || '#00e5ff' }}
                  >
                    {msg.playerName.charAt(0)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 space-x-reverse mb-1">
                      <span 
                        className="font-bold text-sm"
                        style={{ color: msg.playerColor || '#00e5ff' }}
                      >
                        {msg.playerName}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(msg.timestamp || Date.now()).toLocaleTimeString('ar')}
                      </span>
                    </div>
                    
                    <div className="bg-gray-700 bg-opacity-50 p-3 rounded-lg">
                      <div 
                        className="text-sm text-white"
                        dangerouslySetInnerHTML={{ __html: highlightSpecialWords(msg.message) }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex gap-2 mt-4">
          <Input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="اكتب رسالة..."
            maxLength={120}
            className="flex-1 px-3 py-2 rounded-full bg-dark-blue text-light-cyan border-none outline-none focus:bg-medium-blue transition-colors"
          />
          <Button 
            type="submit"
            className="bg-neon-blue text-dark-blue px-4 py-2 rounded-full font-bold hover:bg-neon-cyan transition-colors"
          >
            <i className="fas fa-paper-plane"></i>
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
