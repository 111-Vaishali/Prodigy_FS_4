import { useState } from 'react';
import ChatWindow from '../components/ChatWindow.jsx';
import ConversationList from '../components/ConversationList.jsx';
import InfoSidebar from '../components/InfoSidebar.jsx';

export default function ChatPage() {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[390px_1fr] xl:grid-cols-[390px_1fr_320px]">
      <ConversationList />
      <ChatWindow onInfo={() => setInfoOpen((value) => !value)} />
      <InfoSidebar open={infoOpen} />
    </div>
  );
}
