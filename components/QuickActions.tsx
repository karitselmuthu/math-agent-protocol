import React from 'react';

interface QuickAction {
  label: string;
  prompt: string;
}

const quickActions: QuickAction[] = [
  { label: 'Solve Equation', prompt: 'Solve the following equation for x: ' },
  { label: 'Graph Function', prompt: 'Graph the function f(x) = ' },
  { label: 'Define Term', prompt: 'Define the mathematical term: ' },
];

interface QuickActionsProps {
  onInsertPrompt: (prompt: string) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onInsertPrompt }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {quickActions.map((action) => (
        <button
          key={action.label}
          onClick={() => onInsertPrompt(action.prompt)}
          className="px-3 py-1.5 bg-gray-700 text-sm text-gray-300 rounded-lg hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          {action.label}
        </button>
      ))}
    </div>
  );
};
