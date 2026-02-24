import {post, requestBody} from '@loopback/rest';

export class AiController {
  @post('/ai')
  async askAI(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['prompt'],
            properties: {
              prompt: {type: 'string'},
              model: {type: 'string'},
            },
          },
        },
      },
    })
    body: {prompt: string; model?: string},
  ) {
    // 🔥 Load CJS init safely at runtime
    const mod = await eval(
      'import("@heyputer/puter.js/src/init.cjs")',
    );

    const {init} = mod;

    // if (!process.env.PUTER_AUTH_TOKEN) {
    //   throw new Error('PUTER_AUTH_TOKEN not set');
    // }

    const puter = init('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0IjoicyIsInYiOiIwLjAuMCIsInUiOiJyd2FMdVI4dFIrQ1VoRmw5R2ZnbWF3PT0iLCJ1dSI6Ik43N3A0MHRxUWRHMmJmak03TWVTeHc9PSIsImlhdCI6MTc2NTgxMjA0MX0.wDZL7uaIS623MROm2uaM7jAlvZv2zZl-GxauWe0VO-M');

    const reply = await puter.ai.chat(body.prompt, {
      model: body.model ?? 'perplexity/sonar-deep-research',
    });

    return {reply};
  }
}
