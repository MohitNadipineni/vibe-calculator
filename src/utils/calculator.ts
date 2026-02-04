export const calculateExpression = (expression: string): number => {
  // Basic calculator implementation
  // Replace symbols for eval or use a safer parser
  const sanitized = expression.replace(/÷/g, '/').replace(/×/g, '*');
  try {
    return eval(sanitized);
  } catch {
    throw new Error('Invalid expression');
  }
};
