import type {
  Difficulty,
  Problem,
  SupportedLanguage,
  TestCaseResult,
} from '@/types';

export const MOCK_PROBLEMS: Problem[] = [
  {
    id: 'prob_two_sum',
    slug: 'soma-de-dois-numeros',
    title: 'Soma de Dois Números',
    difficulty: 'EASY',
    functionName: 'twoSum',
    description:
      'Dado um array de inteiros `nums` e um inteiro `target`, retorne os índices dos dois números cuja soma seja exatamente igual a `target`. Você pode assumir que cada entrada possui exatamente uma solução e que o mesmo elemento não pode ser usado duas vezes.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      'Existe exatamente uma solução válida para cada caso.',
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] == 9, portanto retornamos [0, 1].',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  // Escreva sua solução aqui\n  return [];\n}\n`,
      typescript: `function twoSum(nums: number[], target: number): number[] {\n  // Escreva sua solução aqui\n  return [];\n}\n`,
      python: `def twoSum(nums, target):\n    # Escreva sua solução aqui\n    return []\n`,
    },
    referenceSolutions: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement), i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
      typescript: `function twoSum(nums: number[], target: number): number[] {\n  const seen = new Map<number, number>();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement)!, i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
      python: `def twoSum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []\n`,
    },
    testCases: [
      {
        id: 'tc_1',
        inputDisplay: 'nums = [2, 7, 11, 15], target = 9',
        args: [[2, 7, 11, 15], 9],
        expected: [0, 1],
        expectedDisplay: '[0, 1]',
        isPublic: true,
      },
      {
        id: 'tc_2',
        inputDisplay: 'nums = [3, 2, 4], target = 6',
        args: [[3, 2, 4], 6],
        expected: [1, 2],
        expectedDisplay: '[1, 2]',
        isPublic: true,
      },
      {
        id: 'tc_3',
        inputDisplay: 'nums = [3, 3], target = 6',
        args: [[3, 3], 6],
        expected: [0, 1],
        expectedDisplay: '[0, 1]',
        isPublic: false,
      },
      {
        id: 'tc_4',
        inputDisplay: 'nums = [-5, 1, 8, 12], target = 7',
        args: [[-5, 1, 8, 12], 7],
        expected: [0, 3],
        expectedDisplay: '[0, 3]',
        isPublic: false,
      },
      {
        id: 'tc_5',
        inputDisplay: 'nums = [10, 20, 30, 40], target = 70',
        args: [[10, 20, 30, 40], 70],
        expected: [2, 3],
        expectedDisplay: '[2, 3]',
        isPublic: false,
      },
      {
        id: 'tc_6',
        inputDisplay: 'nums = [0, 4, 3, 0], target = 0',
        args: [[0, 4, 3, 0], 0],
        expected: [0, 3],
        expectedDisplay: '[0, 3]',
        isPublic: false,
      },
    ],
  },
  {
    id: 'prob_valid_palindrome',
    slug: 'palindromo-valido',
    title: 'Palíndromo Válido',
    difficulty: 'EASY',
    functionName: 'isPalindrome',
    description:
      'Uma frase é um palíndromo se, após converter todas as letras maiúsculas em minúsculas e remover todos os caracteres não alfanuméricos, ela puder ser lida igualmente da esquerda para a direita e da direita para a esquerda. Retorne `true` se `s` for um palíndromo, ou `false` caso contrário.',
    constraints: [
      '1 <= s.length <= 2 * 10^5',
      's contém apenas caracteres ASCII imprimíveis.',
    ],
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: 'true',
        explanation: '"amanaplanacanalpanama" é um palíndromo.',
      },
      {
        input: 's = "race a car"',
        output: 'false',
      },
    ],
    starterCode: {
      javascript: `function isPalindrome(s) {\n  // Escreva sua solução aqui\n  return false;\n}\n`,
      typescript: `function isPalindrome(s: string): boolean {\n  // Escreva sua solução aqui\n  return false;\n}\n`,
      python: `def isPalindrome(s):\n    # Escreva sua solução aqui\n    return False\n`,
    },
    referenceSolutions: {
      javascript: `function isPalindrome(s) {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  let left = 0;\n  let right = clean.length - 1;\n  while (left < right) {\n    if (clean[left] !== clean[right]) return false;\n    left++;\n    right--;\n  }\n  return true;\n}\n`,
      typescript: `function isPalindrome(s: string): boolean {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('');\n}\n`,
      python: `def isPalindrome(s):\n    clean = ''.join(ch.lower() for ch in s if ch.isalnum())\n    return clean == clean[::-1]\n`,
    },
    testCases: [
      {
        id: 'tc_1',
        inputDisplay: 's = "A man, a plan, a canal: Panama"',
        args: ['A man, a plan, a canal: Panama'],
        expected: true,
        expectedDisplay: 'true',
        isPublic: true,
      },
      {
        id: 'tc_2',
        inputDisplay: 's = "race a car"',
        args: ['race a car'],
        expected: false,
        expectedDisplay: 'false',
        isPublic: true,
      },
      {
        id: 'tc_3',
        inputDisplay: 's = " "',
        args: [' '],
        expected: true,
        expectedDisplay: 'true',
        isPublic: false,
      },
      {
        id: 'tc_4',
        inputDisplay: 's = "0P"',
        args: ['0P'],
        expected: false,
        expectedDisplay: 'false',
        isPublic: false,
      },
      {
        id: 'tc_5',
        inputDisplay: 's = "Subi no onibus"',
        args: ['Subi no onibus'],
        expected: true,
        expectedDisplay: 'true',
        isPublic: false,
      },
      {
        id: 'tc_6',
        inputDisplay: 's = "codebattle"',
        args: ['codebattle'],
        expected: false,
        expectedDisplay: 'false',
        isPublic: false,
      },
    ],
  },
  {
    id: 'prob_valid_brackets',
    slug: 'parenteses-balanceados',
    title: 'Parênteses Balanceados',
    difficulty: 'MEDIUM',
    functionName: 'isValidBrackets',
    description:
      'Dada uma string `s` contendo apenas os caracteres `(`, `)`, `{`, `}`, `[` e `]`, determine se a sequência é válida. Cada símbolo de abertura deve ser fechado pelo mesmo tipo e na ordem correta.',
    constraints: [
      '1 <= s.length <= 10^4',
      's contém apenas parênteses, colchetes e chaves.',
    ],
    examples: [
      {
        input: 's = "()[]{}"',
        output: 'true',
      },
      {
        input: 's = "([)]"',
        output: 'false',
        explanation: 'O colchete é fechado antes do parêntese interno.',
      },
    ],
    starterCode: {
      javascript: `function isValidBrackets(s) {\n  // Use uma pilha para validar os pares\n  return false;\n}\n`,
      typescript: `function isValidBrackets(s: string): boolean {\n  // Use uma pilha para validar os pares\n  return false;\n}\n`,
      python: `def isValidBrackets(s):\n    # Use uma pilha para validar os pares\n    return False\n`,
    },
    referenceSolutions: {
      javascript: `function isValidBrackets(s) {\n  const stack = [];\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  for (const ch of s) {\n    if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}\n`,
      typescript: `function isValidBrackets(s: string): boolean {\n  const stack: string[] = [];\n  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };\n  for (const ch of s) {\n    if (pairs[ch]) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}\n`,
      python: `def isValidBrackets(s):\n    stack = []\n    pairs = {')': '(', ']': '[', '}': '{'}\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return len(stack) == 0\n`,
    },
    testCases: [
      {
        id: 'tc_1',
        inputDisplay: 's = "()[]{}"',
        args: ['()[]{}'],
        expected: true,
        expectedDisplay: 'true',
        isPublic: true,
      },
      {
        id: 'tc_2',
        inputDisplay: 's = "([)]"',
        args: ['([)]'],
        expected: false,
        expectedDisplay: 'false',
        isPublic: true,
      },
      {
        id: 'tc_3',
        inputDisplay: 's = "{[]}"',
        args: ['{[]}'],
        expected: true,
        expectedDisplay: 'true',
        isPublic: false,
      },
      {
        id: 'tc_4',
        inputDisplay: 's = "((("',
        args: ['((('],
        expected: false,
        expectedDisplay: 'false',
        isPublic: false,
      },
      {
        id: 'tc_5',
        inputDisplay: 's = "([{}()])"',
        args: ['([{}()])'],
        expected: true,
        expectedDisplay: 'true',
        isPublic: false,
      },
      {
        id: 'tc_6',
        inputDisplay: 's = "]"',
        args: [']'],
        expected: false,
        expectedDisplay: 'false',
        isPublic: false,
      },
      {
        id: 'tc_7',
        inputDisplay: 's = "{[()()]}[]"',
        args: ['{[()()]}[]'],
        expected: true,
        expectedDisplay: 'true',
        isPublic: false,
      },
      {
        id: 'tc_8',
        inputDisplay: 's = "({)}"',
        args: ['({)}'],
        expected: false,
        expectedDisplay: 'false',
        isPublic: false,
      },
    ],
  },
  {
    id: 'prob_longest_unique',
    slug: 'maior-substring-sem-repeticao',
    title: 'Maior Substring Sem Repetição',
    difficulty: 'MEDIUM',
    functionName: 'lengthOfLongestSubstring',
    description:
      'Dada uma string `s`, encontre o comprimento da maior substring contígua que não contenha caracteres repetidos.',
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consiste de letras, dígitos, símbolos e espaços.',
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'A resposta é "abc", com comprimento 3.',
      },
      {
        input: 's = "bbbbb"',
        output: '1',
      },
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n  // Técnica recomendada: janela deslizante\n  return 0;\n}\n`,
      typescript: `function lengthOfLongestSubstring(s: string): number {\n  // Técnica recomendada: janela deslizante\n  return 0;\n}\n`,
      python: `def lengthOfLongestSubstring(s):\n    # Técnica recomendada: janela deslizante\n    return 0\n`,
    },
    referenceSolutions: {
      javascript: `function lengthOfLongestSubstring(s) {\n  const lastSeen = new Map();\n  let left = 0;\n  let maxLen = 0;\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n      left = lastSeen.get(ch) + 1;\n    }\n    lastSeen.set(ch, right);\n    maxLen = Math.max(maxLen, right - left + 1);\n  }\n  return maxLen;\n}\n`,
      typescript: `function lengthOfLongestSubstring(s: string): number {\n  const lastSeen = new Map<string, number>();\n  let left = 0;\n  let maxLen = 0;\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    const prev = lastSeen.get(ch);\n    if (prev !== undefined && prev >= left) {\n      left = prev + 1;\n    }\n    lastSeen.set(ch, right);\n    maxLen = Math.max(maxLen, right - left + 1);\n  }\n  return maxLen;\n}\n`,
      python: `def lengthOfLongestSubstring(s):\n    last_seen = {}\n    left = 0\n    max_len = 0\n    for right, ch in enumerate(s):\n        if ch in last_seen and last_seen[ch] >= left:\n            left = last_seen[ch] + 1\n        last_seen[ch] = right\n        max_len = max(max_len, right - left + 1)\n    return max_len\n`,
    },
    testCases: [
      {
        id: 'tc_1',
        inputDisplay: 's = "abcabcbb"',
        args: ['abcabcbb'],
        expected: 3,
        expectedDisplay: '3',
        isPublic: true,
      },
      {
        id: 'tc_2',
        inputDisplay: 's = "bbbbb"',
        args: ['bbbbb'],
        expected: 1,
        expectedDisplay: '1',
        isPublic: true,
      },
      {
        id: 'tc_3',
        inputDisplay: 's = "pwwkew"',
        args: ['pwwkew'],
        expected: 3,
        expectedDisplay: '3',
        isPublic: false,
      },
      {
        id: 'tc_4',
        inputDisplay: 's = ""',
        args: [''],
        expected: 0,
        expectedDisplay: '0',
        isPublic: false,
      },
      {
        id: 'tc_5',
        inputDisplay: 's = "dvdf"',
        args: ['dvdf'],
        expected: 3,
        expectedDisplay: '3',
        isPublic: false,
      },
      {
        id: 'tc_6',
        inputDisplay: 's = "codebattle"',
        args: ['codebattle'],
        expected: 6,
        expectedDisplay: '6',
        isPublic: false,
      },
    ],
  },
  {
    id: 'prob_coin_change',
    slug: 'troco-minimo-de-moedas',
    title: 'Troco Mínimo de Moedas',
    difficulty: 'HARD',
    functionName: 'coinChange',
    description:
      'Você recebe um array de inteiros `coins` representando moedas de diferentes valores e um inteiro `amount` representando o valor total. Retorne o menor número de moedas necessário para compor `amount`. Caso não seja possível formar esse valor com nenhuma combinação das moedas, retorne `-1`.',
    constraints: [
      '1 <= coins.length <= 12',
      '1 <= coins[i] <= 2^31 - 1',
      '0 <= amount <= 10^4',
    ],
    examples: [
      {
        input: 'coins = [1, 2, 5], amount = 11',
        output: '3',
        explanation: '11 = 5 + 5 + 1 (3 moedas).',
      },
      {
        input: 'coins = [2], amount = 3',
        output: '-1',
      },
    ],
    starterCode: {
      javascript: `function coinChange(coins, amount) {\n  // Programação dinâmica bottom-up\n  return -1;\n}\n`,
      typescript: `function coinChange(coins: number[], amount: number): number {\n  // Programação dinâmica bottom-up\n  return -1;\n}\n`,
      python: `def coinChange(coins, amount):\n    # Programação dinâmica bottom-up\n    return -1\n`,
    },
    referenceSolutions: {
      javascript: `function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let i = 1; i <= amount; i++) {\n    for (const coin of coins) {\n      if (i - coin >= 0) {\n        dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n`,
      typescript: `function coinChange(coins: number[], amount: number): number {\n  const dp: number[] = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let i = 1; i <= amount; i++) {\n    for (const coin of coins) {\n      if (i - coin >= 0) {\n        dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n`,
      python: `def coinChange(coins, amount):\n    dp = [float('inf')] * (amount + 1)\n    dp[0] = 0\n    for i in range(1, amount + 1):\n        for coin in coins:\n            if i - coin >= 0:\n                dp[i] = min(dp[i], dp[i - coin] + 1)\n    return -1 if dp[amount] == float('inf') else dp[amount]\n`,
    },
    testCases: [
      {
        id: 'tc_1',
        inputDisplay: 'coins = [1, 2, 5], amount = 11',
        args: [[1, 2, 5], 11],
        expected: 3,
        expectedDisplay: '3',
        isPublic: true,
      },
      {
        id: 'tc_2',
        inputDisplay: 'coins = [2], amount = 3',
        args: [[2], 3],
        expected: -1,
        expectedDisplay: '-1',
        isPublic: true,
      },
      {
        id: 'tc_3',
        inputDisplay: 'coins = [1], amount = 0',
        args: [[1], 0],
        expected: 0,
        expectedDisplay: '0',
        isPublic: false,
      },
      {
        id: 'tc_4',
        inputDisplay: 'coins = [1, 3, 4], amount = 6',
        args: [[1, 3, 4], 6],
        expected: 2,
        expectedDisplay: '2',
        isPublic: false,
      },
      {
        id: 'tc_5',
        inputDisplay: 'coins = [2, 5, 10, 1], amount = 27',
        args: [[2, 5, 10, 1], 27],
        expected: 4,
        expectedDisplay: '4',
        isPublic: false,
      },
      {
        id: 'tc_6',
        inputDisplay: 'coins = [3, 7], amount = 11',
        args: [[3, 7], 11],
        expected: -1,
        expectedDisplay: '-1',
        isPublic: false,
      },
      {
        id: 'tc_7',
        inputDisplay: 'coins = [1, 5, 10, 25], amount = 63',
        args: [[1, 5, 10, 25], 63],
        expected: 6,
        expectedDisplay: '6',
        isPublic: false,
      },
      {
        id: 'tc_8',
        inputDisplay: 'coins = [5, 10], amount = 3',
        args: [[5, 10], 3],
        expected: -1,
        expectedDisplay: '-1',
        isPublic: false,
      },
    ],
  },
  {
    id: 'prob_trapping_rain',
    slug: 'agua-da-chuva-retida',
    title: 'Água da Chuva Retida',
    difficulty: 'HARD',
    functionName: 'trapRainWater',
    description:
      'Dado um array de inteiros não negativos `height` representando um mapa de elevação onde a largura de cada barra é 1, calcule quanta água pode ser retida entre as barras após chover.',
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5',
    ],
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
      },
      {
        input: 'height = [4,2,0,3,2,5]',
        output: '9',
      },
    ],
    starterCode: {
      javascript: `function trapRainWater(height) {\n  // Dois ponteiros em O(n) tempo e O(1) espaço\n  return 0;\n}\n`,
      typescript: `function trapRainWater(height: number[]): number {\n  // Dois ponteiros em O(n) tempo e O(1) espaço\n  return 0;\n}\n`,
      python: `def trapRainWater(height):\n    # Dois ponteiros em O(n) tempo e O(1) espaço\n    return 0\n`,
    },
    referenceSolutions: {
      javascript: `function trapRainWater(height) {\n  let left = 0, right = height.length - 1;\n  let leftMax = 0, rightMax = 0, water = 0;\n  while (left < right) {\n    if (height[left] < height[right]) {\n      leftMax = Math.max(leftMax, height[left]);\n      water += leftMax - height[left];\n      left++;\n    } else {\n      rightMax = Math.max(rightMax, height[right]);\n      water += rightMax - height[right];\n      right--;\n    }\n  }\n  return water;\n}\n`,
      typescript: `function trapRainWater(height: number[]): number {\n  let left = 0;\n  let right = height.length - 1;\n  let leftMax = 0;\n  let rightMax = 0;\n  let water = 0;\n  while (left < right) {\n    if (height[left] < height[right]) {\n      leftMax = Math.max(leftMax, height[left]);\n      water += leftMax - height[left];\n      left++;\n    } else {\n      rightMax = Math.max(rightMax, height[right]);\n      water += rightMax - height[right];\n      right--;\n    }\n  }\n  return water;\n}\n`,
      python: `def trapRainWater(height):\n    left, right = 0, len(height) - 1\n    left_max = right_max = water = 0\n    while left < right:\n        if height[left] < height[right]:\n            left_max = max(left_max, height[left])\n            water += left_max - height[left]\n            left += 1\n        else:\n            right_max = max(right_max, height[right])\n            water += right_max - height[right]\n            right -= 1\n    return water\n`,
    },
    testCases: [
      {
        id: 'tc_1',
        inputDisplay: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]],
        expected: 6,
        expectedDisplay: '6',
        isPublic: true,
      },
      {
        id: 'tc_2',
        inputDisplay: 'height = [4,2,0,3,2,5]',
        args: [[4, 2, 0, 3, 2, 5]],
        expected: 9,
        expectedDisplay: '9',
        isPublic: true,
      },
      {
        id: 'tc_3',
        inputDisplay: 'height = [3,0,2,0,4]',
        args: [[3, 0, 2, 0, 4]],
        expected: 7,
        expectedDisplay: '7',
        isPublic: false,
      },
      {
        id: 'tc_4',
        inputDisplay: 'height = [1,2,3,4]',
        args: [[1, 2, 3, 4]],
        expected: 0,
        expectedDisplay: '0',
        isPublic: false,
      },
      {
        id: 'tc_5',
        inputDisplay: 'height = [5,0,0,5]',
        args: [[5, 0, 0, 5]],
        expected: 10,
        expectedDisplay: '10',
        isPublic: false,
      },
      {
        id: 'tc_6',
        inputDisplay: 'height = [2,0,2]',
        args: [[2, 0, 2]],
        expected: 2,
        expectedDisplay: '2',
        isPublic: false,
      },
    ],
  },
];

export function getProblemByDifficulty(
  difficulty: Difficulty,
  seedIndex = 0,
): Problem {
  const candidates = MOCK_PROBLEMS.filter((p) => p.difficulty === difficulty);
  if (candidates.length === 0) {
    return MOCK_PROBLEMS[0]!;
  }
  return candidates[Math.abs(seedIndex) % candidates.length]!;
}

export function getProblemById(id: string): Problem | undefined {
  return MOCK_PROBLEMS.find((p) => p.id === id);
}

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Remove anotações simples de TypeScript para permitir execução direta no simulador local.
 */
function stripSimpleTypeScriptTypes(code: string): string {
  return code
    .replace(/:\s*Record<[^>]+>/g, '')
    .replace(/new\s+Map<[^>]+>/g, 'new Map')
    .replace(/new\s+Set<[^>]+>/g, 'new Set')
    .replace(/(\b\w+\b)\s*:\s*(?:number|string|boolean|unknown|any)\[\]/g, '$1')
    .replace(/(\b\w+\b)\s*:\s*(?:number|string|boolean|unknown|any)/g, '$1')
    .replace(/\)\s*:\s*(?:number|string|boolean|void|unknown|any)(?:\[\])?\s*\{/g, ') {')
    .replace(/(\w+)\!/g, '$1');
}

export interface MockEvaluationSummary {
  results: TestCaseResult[];
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  stderr?: string;
}

/**
 * Avalia código submetido no modo mock:
 * - Para JS e TS: compila e executa a função real contra os casos de teste.
 * - Para Python: realiza verificação heurística determinística (já que o browser não roda CPython nativamente).
 */
export function evaluateSolutionMock(
  problem: Problem,
  language: SupportedLanguage,
  code: string,
  publicOnly: boolean,
): MockEvaluationSummary {
  const targetCases = publicOnly
    ? problem.testCases.filter((tc) => tc.isPublic)
    : problem.testCases;

  const runtimeMs = 14 + (code.length % 27);

  if (language === 'python') {
    const normalized = code.trim();
    const starter = problem.starterCode.python.trim();

    if (!normalized.includes(`def ${problem.functionName}`)) {
      return {
        results: targetCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          inputDisplay: tc.inputDisplay,
          expectedDisplay: tc.expectedDisplay,
          actualDisplay: 'NameError',
          error: `Função '${problem.functionName}' não encontrada.`,
        })),
        passedCount: 0,
        totalCount: targetCases.length,
        runtimeMs,
        stderr: `NameError: name '${problem.functionName}' is not defined`,
      };
    }

    // Avalia se houve implementação real além do boilerplate
    const isStarterOnly = normalized === starter;
    const hasLoopOrLogic =
      /\b(for|while|if|in|max|min)\b/.test(normalized) &&
      normalized.length > starter.length + 15;
    const hasCompleteHeuristics =
      hasLoopOrLogic &&
      (/\breturn\b/.test(normalized) &&
        (normalized.includes('seen') ||
          normalized.includes('stack') ||
          normalized.includes('dp') ||
          normalized.includes('[::-1]') ||
          normalized.includes('left') ||
          normalized.includes('complement') ||
          normalized.includes('water') ||
          normalized.includes('last_seen')));

    const passedTarget = isStarterOnly
      ? 0
      : hasCompleteHeuristics
        ? targetCases.length
        : hasLoopOrLogic
          ? Math.max(1, Math.floor(targetCases.length / 2))
          : 0;

    const results: TestCaseResult[] = targetCases.map((tc, idx) => {
      const passed = idx < passedTarget;
      return {
        testCaseId: tc.id,
        passed,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: passed ? tc.expectedDisplay : 'null',
      };
    });

    return {
      results,
      passedCount: passedTarget,
      totalCount: targetCases.length,
      runtimeMs,
    };
  }

  // JavaScript / TypeScript execution
  const executableCode =
    language === 'typescript' ? stripSimpleTypeScriptTypes(code) : code;

  try {
    const factory = new Function(
      `${executableCode}\nreturn typeof ${problem.functionName} === 'function' ? ${problem.functionName} : null;`,
    );
    const userFn = factory() as ((...args: unknown[]) => unknown) | null;

    if (!userFn) {
      return {
        results: targetCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          inputDisplay: tc.inputDisplay,
          expectedDisplay: tc.expectedDisplay,
          actualDisplay: 'undefined',
          error: `Função '${problem.functionName}' não encontrada.`,
        })),
        passedCount: 0,
        totalCount: targetCases.length,
        runtimeMs,
        stderr: `ReferenceError: ${problem.functionName} is not defined`,
      };
    }

    let passedCount = 0;
    const results: TestCaseResult[] = targetCases.map((tc) => {
      try {
        // Clona args para evitar mutações entre casos
        const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
        const actual = userFn(...clonedArgs);
        const passed = deepEqual(actual, tc.expected);
        if (passed) passedCount += 1;
        return {
          testCaseId: tc.id,
          passed,
          inputDisplay: tc.inputDisplay,
          expectedDisplay: tc.expectedDisplay,
          actualDisplay:
            actual === undefined ? 'undefined' : JSON.stringify(actual),
        };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Erro em tempo de execução';
        return {
          testCaseId: tc.id,
          passed: false,
          inputDisplay: tc.inputDisplay,
          expectedDisplay: tc.expectedDisplay,
          actualDisplay: 'Runtime Error',
          error: message,
        };
      }
    });

    return {
      results,
      passedCount,
      totalCount: targetCases.length,
      runtimeMs,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro de sintaxe ao compilar código';
    return {
      results: targetCases.map((tc) => ({
        testCaseId: tc.id,
        passed: false,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: 'Syntax Error',
        error: message,
      })),
      passedCount: 0,
      totalCount: targetCases.length,
      runtimeMs,
      stderr: message,
    };
  }
}
