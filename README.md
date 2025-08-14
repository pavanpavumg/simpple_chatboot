# Chatbot Application

A modern chatbot application built with React, TypeScript, Nhost Auth, Hasura GraphQL, and n8n workflow automation.

## Features

- 🔐 **Email Authentication** - Sign up/sign in with Nhost Auth
- 💬 **Real-time Chat** - GraphQL subscriptions for instant message updates
- 🤖 **AI Chatbot** - Powered by OpenRouter (GPT-3.5-turbo)
- 🔒 **Row-Level Security** - Users can only access their own data
- ⚡ **Modern UI** - Clean, responsive design with real-time updates

## Architecture

```
Frontend (React + TypeScript)
    ↓ GraphQL
Hasura (GraphQL API + Auth)
    ↓ Webhook
n8n (Workflow Automation)
    ↓ API Call
OpenRouter (AI Model)
```

## Prerequisites

- Node.js 18+ and npm
- Nhost account (for backend services)
- OpenRouter API key (free tier available)
- n8n instance (self-hosted or cloud)

## Setup Instructions

### 1. Frontend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Nhost:**
   - Update `src/lib/nhost.ts` with your Nhost subdomain and region:
   ```typescript
   const nhost = new NhostClient({
     subdomain: 'YOUR_NHOST_SUBDOMAIN',
     region: 'YOUR_NHOST_REGION',
   })
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

### 2. Database Setup (Hasura)

1. **Create database tables:**
   - Run the SQL commands from `hasura-schema.sql` in your Hasura console
   - This creates the `chats` and `messages` tables with RLS policies

2. **Configure Hasura Actions:**
   - Import the `hasura-actions.yaml` configuration
   - Update the webhook endpoint URL to point to your n8n instance

3. **Set up permissions:**
   - The schema includes RLS policies that ensure users can only access their own data
   - All operations (select, insert, update, delete) are restricted to authenticated users

### 3. n8n Workflow Setup

1. **Import the workflow:**
   - Import `n8n-workflow.json` into your n8n instance
   - The workflow handles webhook reception, OpenRouter API calls, and database updates

2. **Configure environment variables:**
   ```bash
   OPENROUTER_API_KEY=your_openrouter_api_key
   HASURA_GRAPHQL_URL=https://your-nhost-subdomain.hasura.app/v1/graphql
   ```

3. **Update webhook URL:**
   - Copy the webhook URL from n8n
   - Update the Hasura Action handler URL

### 4. OpenRouter Setup

1. **Get API key:**
   - Sign up at [OpenRouter](https://openrouter.ai/)
   - Get your API key from the dashboard
   - The free tier includes 10,000 requests per month

2. **Configure in n8n:**
   - Add the API key as an environment variable
   - The workflow uses GPT-3.5-turbo by default

## Usage

### Authentication
- Users can sign up with email/password
- All features require authentication
- Session management handled by Nhost

### Chat Features
- **Create Chats:** Click "New Chat" to start a conversation
- **Send Messages:** Type and press Enter or click Send
- **Real-time Updates:** Messages appear instantly via GraphQL subscriptions
- **AI Responses:** Bot automatically responds using OpenRouter

### Message Flow
1. User sends message → Saved to database
2. Hasura Action triggered → Calls n8n webhook
3. n8n calls OpenRouter → Gets AI response
4. Bot response saved → Real-time update via subscription

## File Structure

```
├── src/
│   ├── components/
│   │   ├── Auth.tsx          # Authentication component
│   │   ├── Chat.tsx          # Main chat interface
│   │   └── Loading.tsx       # Loading spinner
│   ├── graphql/
│   │   └── queries.ts        # GraphQL operations
│   ├── lib/
│   │   └── nhost.ts          # Nhost configuration
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # App entry point
│   └── index.css             # Global styles
├── hasura-schema.sql         # Database schema
├── hasura-actions.yaml       # Hasura Actions config
├── n8n-workflow.json         # n8n workflow
└── README.md                 # This file
```

## Security Features

- **Row-Level Security (RLS):** Database-level access control
- **Authentication Required:** All operations require valid session
- **User Isolation:** Users can only access their own chats/messages
- **Secure API Calls:** All external calls go through n8n with proper validation

## GraphQL Operations

### Queries
- `GET_CHATS` - Fetch user's chat list
- `GET_MESSAGES` - Fetch messages for a specific chat

### Mutations
- `CREATE_CHAT` - Create new chat
- `SEND_MESSAGE` - Send user message
- `PROCESS_MESSAGE` - Trigger chatbot via Hasura Action

### Subscriptions
- `MESSAGE_SUBSCRIPTION` - Real-time message updates

## Environment Variables

```bash
# Frontend
VITE_NHOST_SUBDOMAIN=your-subdomain
VITE_NHOST_REGION=your-region

# n8n
OPENROUTER_API_KEY=your_openrouter_key
HASURA_GRAPHQL_URL=https://your-subdomain.hasura.app/v1/graphql
```

## Deployment

### Frontend
- Build: `npm run build`
- Deploy to Vercel, Netlify, or any static hosting

### Backend
- Nhost handles database, auth, and GraphQL API
- n8n can be self-hosted or use n8n.cloud

## Troubleshooting

### Common Issues

1. **Authentication errors:**
   - Check Nhost configuration in `src/lib/nhost.ts`
   - Verify subdomain and region are correct

2. **GraphQL errors:**
   - Ensure database schema is properly set up
   - Check RLS policies are enabled

3. **Bot not responding:**
   - Verify n8n workflow is active
   - Check OpenRouter API key is valid
   - Ensure webhook URL is correctly configured in Hasura

4. **Real-time updates not working:**
   - Check GraphQL subscription configuration
   - Verify Hasura WebSocket connection

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details 