import { ApolloClient, InMemoryCache, createHttpLink, from, split } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { getMainDefinition } from '@apollo/client/utilities'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { createClient } from 'graphql-ws'
import { nhost } from './nhost'

const httpUri = nhost.graphql.getUrl()
const httpLink = createHttpLink({ uri: httpUri })

// Derive ws URL from http/https
const wsUri = httpUri.replace('http', 'ws')

const wsLink = new GraphQLWsLink(
  createClient({
    url: wsUri,
    connectionParams: async () => {
      const session = nhost.auth.getSession()
      return {
        headers: session?.accessToken
          ? { Authorization: `Bearer ${session.accessToken}` }
          : {},
      }
    },
  })
)

const authLink = setContext(async (_, { headers }) => {
  const session = nhost.auth.getSession()
  return {
    headers: {
      ...headers,
      ...(session?.accessToken && { authorization: `Bearer ${session.accessToken}` }),
    },
  }
})

const splitLink = split(
  ({ query }) => {
    const def = getMainDefinition(query)
    return def.kind === 'OperationDefinition' && def.operation === 'subscription'
  },
  wsLink,
  from([authLink, httpLink])
)

export const apolloClient = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { errorPolicy: 'all' },
    query: { errorPolicy: 'all' },
  },
}) 