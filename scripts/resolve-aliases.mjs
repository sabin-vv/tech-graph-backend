import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, extname, relative, resolve, sep } from 'node:path'

const distRoot = resolve('dist')
const envModule = resolve(distRoot, 'config/env.js')

const getJavaScriptFiles = async (directory) => {
    const entries = await readdir(directory, { withFileTypes: true })
    const files = []

    for (const entry of entries) {
        const path = resolve(directory, entry.name)
        if (entry.isDirectory()) {
            files.push(...(await getJavaScriptFiles(path)))
        } else if (['.js', '.mjs', '.cjs'].includes(extname(entry.name))) {
            files.push(path)
        }
    }

    return files
}

for (const file of await getJavaScriptFiles(distRoot)) {
    const importPath = relative(dirname(file), envModule).split(sep).join('/')
    const normalizedImportPath = importPath.startsWith('.') ? importPath : `./${importPath}`
    const source = await readFile(file, 'utf8')
    const updated = source
        .replaceAll("'@config/env'", `'${normalizedImportPath}'`)
        .replaceAll('"@config/env"', `"${normalizedImportPath}"`)

    if (updated !== source) await writeFile(file, updated)
}
