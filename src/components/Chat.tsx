import { useState, useEffect } from 'react'
import { useQuery, useMutation, useSubscription } from '@apollo/client'
import { useSignOut, useUserData } from '@nhost/react'
import { useNavigate } from 'react-router-dom'
import { 
  GET_CHATS, 
  GET_MESSAGES, 
  CREATE_CHAT, 
  SEND_MESSAGE,
  PROCESS_MESSAGE,
  MESSAGE_SUBSCRIPTION 
} from '../graphql/queries'

interface ChatItem {
  id: string
  title: string
  created_at: string
}

interface Message {
  id: string
  content: string
  is_bot: boolean
  created_at: string
  chat_id: string
}

const Chat = () => {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [newChatTitle, setNewChatTitle] = useState('')
  const [messageContent, setMessageContent] = useState('')
  const [isCreatingChat, setIsCreatingChat] = useState(false)
  
  // Demo mode state
  const [demoChats, setDemoChats] = useState<ChatItem[]>([
    { id: '1', title: 'Welcome Chat', created_at: new Date().toISOString() }
  ])
  const [demoMessages, setDemoMessages] = useState<Message[]>([
    { id: '1', content: 'Hello! Welcome to the chatbot demo. How can I help you today?', is_bot: true, created_at: new Date().toISOString(), chat_id: '1' }
  ])
  
  const user = useUserData()
  const userId = user?.id

  const { signOut } = useSignOut()
  const navigate = useNavigate()
  
  const isDemoMode = import.meta.env.VITE_NHOST_SUBDOMAIN === 'your-nhost-subdomain'

  // GraphQL Queries
  const { data: chatsData, loading: chatsLoading } = useQuery(GET_CHATS)
  const { data: messagesData, loading: messagesLoading } = useQuery(GET_MESSAGES, {
    variables: { chatId: selectedChatId },
    skip: !selectedChatId
  })

  // GraphQL Mutations
  const [createChat] = useMutation(CREATE_CHAT, {
    refetchQueries: [{ query: GET_CHATS }]
  })
  
  const [sendMessage] = useMutation(SEND_MESSAGE, {
    refetchQueries: [{ query: GET_MESSAGES, variables: { chatId: selectedChatId } }]
  })
  
  const [processMessage] = useMutation(PROCESS_MESSAGE)

  // GraphQL Subscription for real-time messages
  const { data: subscriptionData } = useSubscription(MESSAGE_SUBSCRIPTION, {
    variables: { chatId: selectedChatId },
    skip: !selectedChatId
  })

  useEffect(() => {
    if (subscriptionData?.messageAdded && selectedChatId) {
      // Apollo cache updates via subscription
    }
  }, [subscriptionData, selectedChatId])

  const handleCreateChat = async () => {
    if (!newChatTitle.trim()) return
    
    if (isDemoMode) {
      const newChat: ChatItem = {
        id: Date.now().toString(),
        title: newChatTitle,
        created_at: new Date().toISOString()
      }
      setDemoChats(prev => [newChat, ...prev])
      setSelectedChatId(newChat.id)
      setNewChatTitle('')
      setIsCreatingChat(false)
      return
    }
    
    if (!userId) return
    
    try {
      const { data } = await createChat({
        variables: { title: newChatTitle, userId }
      })
      
      if (data?.insert_chats_one?.id) {
        setSelectedChatId(data.insert_chats_one.id)
        setNewChatTitle('')
        setIsCreatingChat(false)
      }
    } catch (error) {
      console.error('Error creating chat:', error)
    }
  }

  const handleSendMessage = async () => {
    if (!messageContent.trim() || !selectedChatId) return
    
    if (isDemoMode) {
      // Add user message
      const userMessage: Message = {
        id: Date.now().toString(),
        content: messageContent,
        is_bot: false,
        created_at: new Date().toISOString(),
        chat_id: selectedChatId
      }
      setDemoMessages(prev => [...prev, userMessage])
      
      // Simulate bot response
      setTimeout(() => {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: `This is a demo response to: "${messageContent}". In a real implementation, this would be processed by an AI chatbot.`,
          is_bot: true,
          created_at: new Date().toISOString(),
          chat_id: selectedChatId
        }
        setDemoMessages(prev => [...prev, botMessage])
      }, 1000)
      
      setMessageContent('')
      return
    }
    
    if (!userId) return
    
    try {
      // First, save the user message
      const { data: messageData } = await sendMessage({
        variables: {
          chatId: selectedChatId,
          content: messageContent,
          isBot: false,
          userId
        }
      })
      
      if (messageData?.insert_messages_one?.id) {
        // Then trigger the chatbot via Hasura Action
        try {
          await processMessage({
            variables: {
              chatId: selectedChatId,
              messageId: messageData.insert_messages_one.id,
              content: messageContent
            }
          })
        } catch (actionError) {
          console.error('Error processing message with chatbot:', actionError)
        }
      }
      
      setMessageContent('')
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const handleSignOut = async () => {
    if (isDemoMode) {
      navigate('/auth')
      return
    }
    await signOut()
    navigate('/auth')
  }

  const chats = isDemoMode ? demoChats : (chatsData?.chats || [])
  const messages = isDemoMode ? demoMessages.filter(m => m.chat_id === selectedChatId) : (messagesData?.messages || [])

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>Chatbot App</h1>
        <button onClick={handleSignOut} className="signout-btn">
          Sign Out
        </button>
      </div>
      
      <div className="chat-layout">
        {/* Chat List Sidebar */}
        <div className="chat-sidebar">
          <div className="sidebar-header">
            <h3>Chats</h3>
            <button 
              onClick={() => setIsCreatingChat(!isCreatingChat)}
              className="new-chat-btn"
            >
              New Chat
            </button>
          </div>
          
          {isCreatingChat && (
            <div className="create-chat-form">
              <input
                type="text"
                value={newChatTitle}
                onChange={(e) => setNewChatTitle(e.target.value)}
                placeholder="Enter chat title"
                onKeyPress={(e) => e.key === 'Enter' && handleCreateChat()}
              />
              <button onClick={handleCreateChat}>Create</button>
            </div>
          )}
          
          {isDemoMode ? null : chatsLoading ? (
            <div className="loading">Loading chats...</div>
          ) : (
            <div className="chat-list">
              {chats.map((chat: ChatItem) => (
                <div
                  key={chat.id}
                  className={`chat-item ${selectedChatId === chat.id ? 'active' : ''}`}
                  onClick={() => setSelectedChatId(chat.id)}
                >
                  <h4>{chat.title}</h4>
                  <small>{new Date(chat.created_at).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Chat Messages */}
        <div className="chat-messages">
          {!selectedChatId ? (
            <div className="no-chat-selected">
              <p>Select a chat or create a new one to start messaging</p>
            </div>
          ) : (
            <>
              <div className="messages-container">
                {isDemoMode ? null : messagesLoading ? (
                  <div className="loading">Loading messages...</div>
                ) : (
                  <div className="messages-list">
                    {messages.map((message: Message) => (
                      <div
                        key={message.id}
                        className={`message ${message.is_bot ? 'bot' : 'user'}`}
                      >
                        <div className="message-content">
                          {message.content}
                        </div>
                        <div className="message-time">
                          {new Date(message.created_at).toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="message-input">
                <input
                  type="text"
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  disabled={isDemoMode ? false : messagesLoading}
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!messageContent.trim() || (isDemoMode ? false : messagesLoading)}
                >
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Chat 