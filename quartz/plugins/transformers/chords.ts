// ChordsPlugin: quartz v5 transformer that renders ```chords code blocks (Obsidian chord-tabs
// style) as formatted HTML with coloured chords and section headers.
//
// Ported from the v4 branch. The public API (options, class names, CSS variables) is unchanged,
// so existing custom SCSS keeps working.
//
// Wires into the markdown pipeline via `markdownPlugins`: code blocks whose language is `chords`
// are turned into an HTML div at the mdast stage, which remark-rehype passes through as raw HTML.
import { QuartzTransformerPlugin } from "../types"
import { visit } from "unist-util-visit"
import { BuildCtx } from "../../util/ctx"

interface ChordsPluginOptions {
  // Custom class name for the chord container
  className?: string
  // Whether to highlight chords with a different color
  highlightChords?: boolean
  // Color for section headers like [Verse], [Chorus]
  sectionColor?: string
  // Color for chord names
  chordColor?: string
}

export const ChordsPlugin: QuartzTransformerPlugin<ChordsPluginOptions> = (
  options?: ChordsPluginOptions,
) => {
  const opts = {
    className: "song-chords",
    highlightChords: true,
    sectionColor: "#1976d2", // Default blue color for sections
    chordColor: "#e63946", // Default red color for chords
    ...options,
  }

  return {
    name: "ChordsPlugin",
    markdownPlugins: (_ctx: BuildCtx) => {
      return [
        () => {
          return (tree) => {
            visit(tree, "code", (node) => {
              // Only transform code blocks with the language "chords"
              const code = node as unknown as { lang?: string; type: string; value: string }
              if (code.lang !== "chords") {
                return
              }

              // Convert the code block to a div with chord formatting
              code.type = "html"

              // Process the content line by line
              const lines = String(code.value).split("\n")
              let formattedLines = ""

              for (const line of lines) {
                // Handle section headers like [Verse], [Chorus]
                if (line.trim().startsWith("[") && line.trim().endsWith("]")) {
                  formattedLines += `<div class="section-header">${line.trim()}</div>\n`
                  continue
                }

                // Handle empty lines
                if (line.trim() === "") {
                  continue
                }

                // Improved chord line detection including slash chords (e.g., B/F#)
                const isChordLine =
                  /^(\s*[A-G][#b]?(?:m|maj|min|aug|dim|sus|add|\d+)*\d*(?:\/[A-G][#b]?)?\s*)+$/.test(
                    line,
                  )

                if (isChordLine) {
                  // Find all chord positions and split the line
                  const chordPositions: { start: number; end: number; chord: string }[] = []
                  let match: RegExpExecArray | null
                  // Updated pattern to match slash chords (e.g., B/F#, A/E)
                  const chordPattern =
                    /([A-G][#b]?(?:m|maj|min|aug|dim|sus|add|\d+)*\d*(?:\/[A-G][#b]?)?)/g

                  while ((match = chordPattern.exec(line)) !== null) {
                    chordPositions.push({
                      start: match.index,
                      end: match.index + match[0].length,
                      chord: match[0],
                    })
                  }

                  let processedLine = ""
                  let lastEnd = 0

                  for (const pos of chordPositions) {
                    // Add spaces before the chord
                    processedLine += line.substring(lastEnd, pos.start)
                    // Add the chord with span
                    processedLine += `<span class="chord">${pos.chord}</span>`
                    lastEnd = pos.end
                  }

                  // Add any remaining text
                  processedLine += line.substring(lastEnd)

                  formattedLines += `<div class="chord-line">${processedLine}</div>`
                } else {
                  // This is a lyric line - use the original line with spaces preserved
                  formattedLines += `<div class="lyric-line">${line}</div>`
                }
              }

              // Add a placeholder div for an external control panel
              const controlPanelPlaceholder = `<div class="chords-control-panel-placeholder"></div>`

              // Add style attributes based on configuration
              const styleAttr =
                opts.sectionColor && opts.chordColor
                  ? `style="--section-color: ${opts.sectionColor}; --chord-color: ${opts.chordColor};"`
                  : opts.sectionColor
                    ? `style="--section-color: ${opts.sectionColor};"`
                    : opts.chordColor
                      ? `style="--chord-color: ${opts.chordColor};"`
                      : ""

              // Combine placeholder with formatted content
              code.value = `<div class="${opts.className}" ${styleAttr}>\n${controlPanelPlaceholder}\n${formattedLines}</div>`
            })
          }
        },
      ]
    },
  }
}

export default ChordsPlugin
