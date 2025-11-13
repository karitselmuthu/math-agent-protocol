import React from 'react';
import type { ModelConfig } from '../types';
import { ResetIcon } from './icons/ResetIcon';
import { InsertIcon } from './icons/InsertIcon';

interface SettingsPanelProps {
  context: string;
  setContext: (context: string) => void;
  config: ModelConfig;
  setConfig: (config: ModelConfig) => void;
  onReset: () => void;
  onClose: () => void;
  onInsertPrompt: (prompt: string) => void;
}

const examplePrompts = [
  "Explain the Pythagorean theorem with a visual proof.",
  "What is the Riemann Hypothesis and why is it important?",
  "Solve the following integral: ∫(x^2 * sin(x)) dx",
  "Provide a step-by-step guide to solving a 3x3 system of linear equations using Gaussian elimination."
];

const SliderInput = <T,>({ label, value, min, max, step, onChange, displayValue }: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
    displayValue?: string;
}) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <div className="flex items-center space-x-3">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-sm text-gray-200 w-12 text-center">{displayValue || value}</span>
        </div>
    </div>
);


export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  context,
  setContext,
  config,
  setConfig,
  onReset,
  onClose,
  onInsertPrompt,
}) => {
  return (
    <div className="w-80 lg:w-96 h-full bg-gray-800 border-r border-gray-700 flex flex-col p-4 space-y-6 overflow-y-auto">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Configuration</h2>
            <button onClick={onClose} className="p-2 -mr-2 rounded-md hover:bg-gray-700 lg:hidden">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
      
      <div>
        <label htmlFor="context" className="block text-sm font-medium text-gray-400 mb-1">
          Agent Context (System Instruction)
        </label>
        <textarea
          id="context"
          rows={8}
          className="w-full bg-gray-700 text-gray-200 rounded-md p-2 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          value={context}
          onChange={(e) => setContext(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="model" className="block text-sm font-medium text-gray-400 mb-1">Model</label>
        <select
          id="model"
          value={config.model}
          onChange={(e) => setConfig({ ...config, model: e.target.value as ModelConfig['model'] })}
          className="w-full bg-gray-700 text-gray-200 rounded-md p-2 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
          <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
        </select>
      </div>

      <SliderInput
        label="Temperature"
        value={config.temperature}
        min={0}
        max={1}
        step={0.05}
        onChange={(v) => setConfig({ ...config, temperature: v })}
      />
       <SliderInput
        label="Top-P"
        value={config.topP}
        min={0}
        max={1}
        step={0.05}
        onChange={(v) => setConfig({ ...config, topP: v })}
      />
       <SliderInput
        label="Top-K"
        value={config.topK}
        min={1}
        max={100}
        step={1}
        onChange={(v) => setConfig({ ...config, topK: v })}
      />
       <SliderInput
        label="Thinking Budget"
        value={config.thinkingBudget}
        min={0}
        max={32768}
        step={1024}
        onChange={(v) => setConfig({ ...config, thinkingBudget: v })}
        displayValue={`${config.thinkingBudget/1024}k`}
      />

      <div className="pt-4 border-t border-gray-700 space-y-4">
        <div>
          <h3 className="text-sm font-medium text-gray-400 mb-2">Example Prompts</h3>
          <div className="space-y-2">
            {examplePrompts.map((prompt, index) => (
              <div key={index} className="flex items-center justify-between gap-2 bg-gray-700 p-2 rounded-md text-left">
                <p className="text-sm text-gray-300 flex-1">{prompt}</p>
                <button
                  onClick={() => onInsertPrompt(prompt)}
                  className="p-1.5 rounded-md text-gray-400 hover:bg-gray-600 hover:text-cyan-400 transition-colors flex-shrink-0"
                  aria-label="Use this prompt"
                  title="Use this prompt"
                >
                  <InsertIcon />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
        >
          <ResetIcon />
          Reset Chat Session
        </button>
      </div>
    </div>
  );
};