import {puter} from '@heyputer/puter.js';

export async function askPuter(prompt, model = 'perplexity/sonar') {
  return puter.ai.chat(prompt, {model});
}
