import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { ChordsPlugin } from "./quartz/plugins/transformers/chords"

const config = await loadQuartzConfig()

// Personal chordtabs plugin: renders ```chords code blocks from Obsidian vault notes as
// formatted chord/lyric HTML (ported from the v4 branch). Runs last among transformers so the
// core markdown plugins see the code blocks first.
config.plugins.transformers.push(
  ChordsPlugin({
    className: "song-chords", // Optional: custom class name
    highlightChords: true, // Optional: highlight chords in a different color
    sectionColor: "#109CEC", // Optional: color for section headers ([Verse], [Chorus] …)
    chordColor: "#06A800", // Optional: color for chord names
  }),
)

export default config
export const layout = await loadQuartzLayout()
