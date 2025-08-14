import { gql } from '@apollo/client'

// Queries
export const GET_CHATS = gql`
  query GetChats {
    chats(order_by: { created_at: desc }) {
      id
      title
      created_at
    }
  }
`

export const GET_MESSAGES = gql`
  query GetMessages($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: asc }
    ) {
      id
      content
      is_bot
      created_at
      chat_id
    }
  }
`

// Mutations
export const CREATE_CHAT = gql`
  mutation CreateChat($title: String!, $userId: uuid!) {
    insert_chats_one(object: { title: $title, user_id: $userId }) {
      id
      title
      created_at
    }
  }
`

export const SEND_MESSAGE = gql`
  mutation SendMessage($chatId: uuid!, $content: String!, $isBot: Boolean!, $userId: uuid!) {
    insert_messages_one(object: {
      chat_id: $chatId,
      content: $content,
      is_bot: $isBot,
      user_id: $userId
    }) {
      id
      content
      is_bot
      created_at
      chat_id
    }
  }
`

// Hasura Action for chatbot processing
export const PROCESS_MESSAGE = gql`
  mutation ProcessMessage($chatId: uuid!, $messageId: uuid!, $content: String!) {
    sendMessage(
      chat_id: $chatId,
      message_id: $messageId,
      content: $content
    ) {
      success
      bot_response
      error
    }
  }
`

// Subscriptions
export const MESSAGE_SUBSCRIPTION = gql`
  subscription OnMessageAdded($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: desc }
      limit: 1
    ) {
      id
      content
      is_bot
      created_at
      chat_id
    }
  }
` 