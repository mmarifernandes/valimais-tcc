const axios = require('axios');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS) || 180000;

// itens básicos que o prompt autoriza além do que está na despensa
const BASICOS_PERMITIDOS = 'sal, pimenta-do-reino, água, óleo ou azeite, açúcar';

const RECEITA_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    timeMin: { type: 'integer' },
    difficulty: { type: 'string', enum: ['Fácil', 'Médio', 'Difícil'] },
    ingredients: { type: 'array', items: { type: 'string' } },
    steps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
        },
        required: ['title', 'description'],
      },
    },
  },
  required: ['name', 'timeMin', 'difficulty', 'ingredients', 'steps'],
};

const SYSTEM_PROMPT = `Você é o assistente de culinária do aplicativo ValiMais, que ajuda as pessoas a evitar o desperdício de alimentos.
Sua única tarefa é sugerir UMA receita viável a partir dos ingredientes que o usuário tem na despensa.

Regras:
- Responda sempre em português do Brasil.
- Use somente os ingredientes da lista informada. Além deles, você pode usar apenas itens básicos de cozinha: ${BASICOS_PERMITIDOS}.
- Dê prioridade aos ingredientes marcados como "vence em breve". Se um ingrediente estiver vencido, não o utilize e não o inclua na receita.
- É OBRIGATÓRIO usar TODOS os ingredientes da lista na receita. Só deixe um ingrediente de fora se for realmente impossível incluí-lo em um prato comestível junto com os demais; nesse caso, omita apenas o mínimo necessário.
- A receita deve ser realista, simples, reais e possível de fazer em casa.
- Só mencione alérgenos se a lista de ingredientes trouxer o campo "alérgenos" para algum item usado; nesse caso, cite-os em uma observação no último passo. Caso contrário, não fale de alérgenos.
- Não escreva nada fora do JSON pedido.

Formato da resposta (JSON):
- "name": nome do prato.
- "timeMin": tempo total de preparo em minutos, número inteiro.
- "difficulty": exatamente "Fácil", "Médio" ou "Difícil".
- "ingredients": lista de ingredientes com quantidade, por exemplo "3 ovos", "1 tomate", "Sal a gosto".
- "steps": modo de preparo em 3 a 6 passos; cada passo tem "title" (curto, como "Preparo dos vegetais") e "description" (1 a 2 frases claras).`;

function descreverValidade(dias) {
  if (dias === null) return 'sem data de validade';
  if (dias < 0) return `VENCIDO há ${Math.abs(dias)} ${Math.abs(dias) === 1 ? 'dia' : 'dias'}`;
  if (dias === 0) return 'vence em breve: vence hoje';
  if (dias <= 3) return `vence em breve: ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
  return `vence em ${dias} dias`;
}

function montarPrompt(ingredientes) {
  const linhas = ingredientes.map((i) => {
    const marca = i.marca ? ` (${i.marca})` : '';
    const alergenos = i.alergenos ? ` | alérgenos: ${i.alergenos}` : '';
    return `- ${i.nome}${marca} | quantidade: ${i.quantidade} | ${descreverValidade(i.dias)}${alergenos}`;
  });

  return `Ingredientes disponíveis na minha despensa:\n${linhas.join('\n')}\n\nSugira uma receita que use todos esses ingredientes, começando pelos que vencem primeiro.`;
}

function normalizarReceita(bruta) {
  const passos = Array.isArray(bruta.steps) ? bruta.steps : [];
  const receita = {
    name: String(bruta.name || '').trim(),
    timeMin: Math.max(1, parseInt(bruta.timeMin, 10) || 0),
    difficulty: ['Fácil', 'Médio', 'Difícil'].includes(bruta.difficulty) ? bruta.difficulty : 'Fácil',
    ingredients: (Array.isArray(bruta.ingredients) ? bruta.ingredients : [])
      .map((x) => String(x).trim())
      .filter(Boolean),
    steps: passos
      .map((p) => ({ title: String(p?.title || '').trim(), description: String(p?.description || '').trim() }))
      .filter((p) => p.description),
  };

  if (!receita.name || receita.ingredients.length === 0 || receita.steps.length === 0) {
    throw Object.assign(new Error('A IA retornou uma receita incompleta. Tente novamente.'), { status: 502 });
  }
  return receita;
}

async function gerarReceita(ingredientes) {
  let response;
  try {
    response = await axios.post(
      `${OLLAMA_URL}/api/chat`,
      {
        model: OLLAMA_MODEL,
        stream: false,
        format: RECEITA_SCHEMA,
        options: { temperature: 0.7 },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: montarPrompt(ingredientes) },
        ],
      },
      { timeout: OLLAMA_TIMEOUT_MS },
    );
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw Object.assign(
        new Error('Serviço de IA indisponível. Verifique se o Ollama está em execução.'),
        { status: 503 },
      );
    }
    if (error.code === 'ECONNABORTED') {
      throw Object.assign(new Error('A IA demorou demais para responder. Tente novamente.'), { status: 504 });
    }
    if (error.response?.status === 404) {
      throw Object.assign(
        new Error(`Modelo "${OLLAMA_MODEL}" não encontrado no Ollama. Rode: ollama pull ${OLLAMA_MODEL}`),
        { status: 503 },
      );
    }
    throw error;
  }

  const texto = response.data?.message?.content;
  let bruta;
  try {
    bruta = JSON.parse(texto);
  } catch {
    throw Object.assign(new Error('A IA retornou uma resposta inválida. Tente novamente.'), { status: 502 });
  }

  return normalizarReceita(bruta);
}

module.exports = { gerarReceita, montarPrompt, SYSTEM_PROMPT };
