import { YOG_DARK, YOG_LIGHT } from '../components/monacoTheme'
import { useTheme } from './theme'

/** The Monaco theme name for the current site theme (both are defined by defineYogThemes). */
export function useEditorTheme(): string {
  return useTheme() === 'light' ? YOG_LIGHT : YOG_DARK
}
