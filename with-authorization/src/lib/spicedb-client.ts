import { v1 } from '@authzed/authzed-node';

const endpoint = process.env.SPICEDB_ENDPOINT || 'localhost:50051';
const token = process.env.SPICEDB_TOKEN || 't_your_token_here_1234567deadbeef';

// Create SpiceDB client with appropriate security settings
const client = process.env.NODE_ENV === 'development' && endpoint.includes('localhost')
  ? v1.NewClient(token, endpoint, v1.ClientSecurity.INSECURE_LOCALHOST_ALLOWED)
  : v1.NewClient(token, endpoint);

export { client as spicedbClient };