// Vite turns a "?inline" CSS import into a string.
declare module '*.css?inline' {
  const css: string
  export default css
}
