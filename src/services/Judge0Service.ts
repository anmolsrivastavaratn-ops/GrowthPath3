import axios from 'axios';

const JUDGE0_API_URL = 'https://ce.judge0.com';

const languageIds: Record<string, number> = {
  'cpp': 54, // C++ (GCC 9.2.0)
  'java': 62, // Java (OpenJDK 13.0.1)
  'python': 71, // Python (3.8.1)
  'javascript': 63, // JavaScript (Node.js 12.14.0)
};

export type Judge0Response = {
  stdout: string | null;
  time: string | null;
  memory: number | null;
  stderr: string | null;
  token: string;
  compile_output: string | null;
  message: string | null;
  status: {
    id: number;
    description: string;
  };
};

export const executeCode = async (
  sourceCode: string,
  language: string,
  stdin: string = ''
): Promise<Judge0Response> => {
  const languageId = languageIds[language.toLowerCase()];
  if (!languageId) {
    throw new Error(`Language ${language} is not supported.`);
  }

  try {
    // Create submission
    const createResponse = await axios.post(
      `${JUDGE0_API_URL}/submissions`,
      {
        source_code: btoa(sourceCode),
        language_id: languageId,
        stdin: btoa(stdin),
      },
      {
        params: { base64_encoded: 'true', fields: '*' },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const { token } = createResponse.data;

    // Poll for results
    let result: Judge0Response | null = null;
    while (!result || [1, 2].includes(result.status.id)) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const getResponse = await axios.get(`${JUDGE0_API_URL}/submissions/${token}`, {
        params: { base64_encoded: 'true', fields: '*' },
      });
      result = getResponse.data;
    }

    // Decode base64 outputs
    if (result.stdout) result.stdout = atob(result.stdout);
    if (result.stderr) result.stderr = atob(result.stderr);
    if (result.compile_output) result.compile_output = atob(result.compile_output);

    return result;
  } catch (error) {
    console.error('Judge0 Execution Error:', error);
    throw error;
  }
};
