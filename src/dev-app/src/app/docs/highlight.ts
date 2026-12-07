/** Code as highlighted HTML. Shiki is loaded with the first call. */
export async function highlight(code: string, lang: string) {
  const { codeToHtml } = await import('shiki');
  return await codeToHtml(code, {
    lang,
    themes: { light: 'github-light', dark: 'github-dark' },
    // One colour per token as `light-dark()`, so it follows the page's colour scheme.
    defaultColor: 'light-dark()',
  });
}
