// In mọi lời thoại ra JSON cho make-voice.py.
import { ALL_LINES, voiceId } from '../src/simulations/reaction/professor';

console.log(JSON.stringify(ALL_LINES.map((line) => ({ id: voiceId(line), line }))));
