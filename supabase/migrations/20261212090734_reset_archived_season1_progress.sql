-- Reset the archived production Season 1 progress during the Season 2 cutover.
-- The one-time operation was already applied in production.
-- Record its version without replaying the production data operation.
select 1;
