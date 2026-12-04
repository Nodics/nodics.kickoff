# WCMS Online Server

WCMS Online Server runtime composition and configuration boundary for Nodics Kickoff.

WCMS supplies the Online delivery exposure defaults. Generic schema routes, schema
maintenance, Data Import HTTP routes and Media management are closed on this
runtime. Publication and content delivery keep their own route and permission checks.

## Ownership

This server boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, unrelated customer-project modules, frontend application source, or generated customer-local output.

## Extension

Change this package only when the requested behavior belongs to this boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add a receiver override only when this receiver needs a deployment-specific difference.

## Verification

After changes, run the nearest focused test or the Kickoff structure and documentation checks from the project root.
