# DoubleCheck

DoubleCheck is a live fact checking web app.

## App

The web app is found at './app-convex/'.
Read @app-convex/CLAUDE.md

## Convex Guidelines

Read @convex_rules.txt

## Svelte MCP Server

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

### Available MCP Tools:

#### list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

#### get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

#### svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

#### playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.

## Convex MCP Server

### Deployment Tools

- status: Queries available deployments and returns a deployment selector that can be used with other tools. This is typically the first tool you'll use to find your Convex deployment.

### Table Tools

- tables: Lists all tables in a deployment along with their:
  - Declared schemas (if present)
  - Inferred schemas (automatically tracked by Convex)
  - Table names and metadata

- data: Allows pagination through documents in a specified table.

- runOneoffQuery: Enables writing and executing sandboxed JavaScript queries against your deployment's data. These queries are read-only and cannot modify the database.

### Function Tools

- functionSpec: Provides metadata about all deployed functions, including:
  - Function types
  - Visibility settings
  - Interface specifications

- run: Executes deployed Convex functions with provided arguments.
- logs: Fetches a chunk of recent function execution log entries, similar to npx convex logs but as structured objects.

### Environment Variable Tools

- envList: Lists all environment variables for a deployment
- envGet: Retrieves the value of a specific environment variable
- envSet: Sets a new environment variable or updates an existing one
- envRemove: Removes an environment variable from the deployment
