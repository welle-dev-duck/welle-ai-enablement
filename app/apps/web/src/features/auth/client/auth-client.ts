import "client-only";
import {
  adminClient,
  emailOTPClient,
  organizationClient,
  inferAdditionalFields,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import {
  ac as organizationAccess,
  admin as organizationAdmin,
  member,
  owner,
} from "@/features/auth/shared/organization-permissions";
import {
  ac as userAccess,
  admin as platformAdmin,
  user,
} from "@/features/auth/shared/user-permissions";

export const authClient = createAuthClient({
  basePath: "/api/auth",
  plugins: [
    emailOTPClient(),
    inferAdditionalFields({
      user: {
        preferredLocale: {
          type: "string",
          required: false,
          defaultValue: "hu",
          input: true,
        },
      },
    }),
    adminClient({
      ac: userAccess,
      roles: {
        admin: platformAdmin,
        user,
      },
    }),
    organizationClient({
      schema: {
        organization: {
          additionalFields: {
            country: { type: "string", required: true, input: true },
            defaultVatRate: { type: "number", required: false, input: true },
          },
        },
      },
      ac: organizationAccess,
      roles: {
        owner,
        admin: organizationAdmin,
        member,
      },
    }),
  ],
});
