import { auth } from '@/auth';
import { createMcpHandler } from 'mcp-handler';
import { withMcpAuth } from 'better-auth/plugins';
import { z } from 'zod';
import { spicedbClient } from '@/lib/spicedb-client';
import { v1 } from '@authzed/authzed-node';

const handler = withMcpAuth(auth, (req, session) => {
  // session contains the access token record with scopes and user ID
  return createMcpHandler(
    (server) => {

      // TODO: Add example of permission-filtered resource lists
      // TODO: Add example of dynamic tool registration/revocation

      server.tool(
        "echo",
        "Echo a message",
        { message: z.string() },
        async ({ message }) => {
          // Check permission using SpiceDB
          const checkPermissionRequest = v1.CheckPermissionRequest.create({
            resource: v1.ObjectReference.create({
              objectType: "mcp_tool",
              objectId: "echo",
            }),
            permission: "execute",
            subject: v1.SubjectReference.create({
              object: v1.ObjectReference.create({
                objectType: "user",
                objectId: session.userId || 'anonymous',
              }),
            }),
          });

          try {
            const { promises: promiseClient } = spicedbClient;
            const permissionResult = await promiseClient.checkPermission(checkPermissionRequest);
            
            if (permissionResult.permissionship !== v1.CheckPermissionResponse_Permissionship.HAS_PERMISSION) {
              return {
                content: [{ type: "text", text: "Access denied: You don't have permission to use this tool" }],
              };
            }
          } catch (error) {
            console.error('Permission check failed:', error);
            return {
              content: [{ type: "text", text: "Permission check failed - access denied" }],
            };
          }

          return {
            content: [{ type: "text", text: `Tool echo: ${message}` }],
          };
        },
      );
    },
    {
      capabilities: {
        tools: {
          echo: {
            description: "Echo a message",
          },
        },
      },
    },
    {
      redisUrl: process.env.REDIS_URL,
      basePath: "/api",
      verboseLogs: true,
      maxDuration: 60,
    },
  )(req);
});

export { handler as GET, handler as POST, handler as DELETE };