import type { BeforeMount } from '@monaco-editor/react'

export const YOG_DARK = 'yog-dark'

/**
 * Monaco's built-in "vs-dark" fails WCAG contrast in two places: comments, and the diff editor's
 * bright olive "inserted" highlight behind blue keywords. This theme keeps vs-dark and fixes both.
 */
export const defineYogTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(YOG_DARK, {
    base: 'vs-dark',
    inherit: true,
    rules: [{ token: 'comment', foreground: '8fbf7a' }],
    colors: {
      // black and gold, like the rest of the site
      'editor.background': '#0b0a08',
      'editor.lineHighlightBackground': '#1a17120f',
      'editor.selectionBackground': '#f5b94240',
      'editorCursor.foreground': '#f5b942',
      'editorLineNumber.foreground': '#8f897e',   // 5:1 on the editor background (axe)
      'editorLineNumber.activeForeground': '#f5b942',
      'diffEditor.insertedLineBackground': '#16a34a0f',
      'diffEditor.insertedTextBackground': '#16a34a1c',
      'diffEditor.removedLineBackground': '#dc26260f',
      'diffEditor.removedTextBackground': '#dc26261c',
    },
  })
}

export const YOG_LIGHT = 'yog-light'

/** White and gold for the light site theme; comments and line numbers keep AA contrast on white. */
export const defineYogLightTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(YOG_LIGHT, {
    base: 'vs',
    inherit: true,
    // vs paints 'type' (predicate names) #008080: 4.4:1 on this background, under AA
    rules: [{ token: 'comment', foreground: '3f6f2a' }, { token: 'type', foreground: '006666' }],
    colors: {
      'editor.background': '#fffdf8',
      'editor.lineHighlightBackground': '#f5b9421a',
      'editor.selectionBackground': '#f5b94259',
      'editorCursor.foreground': '#8a5f0c',
      'editorLineNumber.foreground': '#6b645e',   // 5.6:1 on the editor background
      'editorLineNumber.activeForeground': '#8a5f0c',
      'diffEditor.insertedLineBackground': '#16a34a14',
      'diffEditor.insertedTextBackground': '#16a34a26',
      'diffEditor.removedLineBackground': '#dc262614',
      'diffEditor.removedTextBackground': '#dc262626',
    },
  })
}

/** Defines both themes before Monaco mounts (pass as beforeMount). */
export const defineYogThemes: BeforeMount = (monaco) => { defineYogTheme(monaco); defineYogLightTheme(monaco) }
