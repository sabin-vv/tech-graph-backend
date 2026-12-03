import { copyFile, mkdir } from "node:fs/promises"

await mkdir("dist/graphql", { recursive: true })
await copyFile("src/graphql/schema.graphql", "dist/graphql/schema.graphql")
