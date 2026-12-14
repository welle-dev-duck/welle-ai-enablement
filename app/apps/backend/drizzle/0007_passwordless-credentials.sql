-- Password sign-in is retired; keep users, sessions and social provider accounts.
DELETE FROM "account" WHERE "provider_id" = 'credential';
