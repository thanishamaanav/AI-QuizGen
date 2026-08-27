import { BrainCircuit } from 'lucide-react';

export default function LoadingState({ message = "Generating your quiz..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative">
        <BrainCircuit className="w-16 h-16 text-indigo-200 animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
      <h3 className="mt-6 text-lg font-medium text-slate-900">{message}</h3>
      <p className="mt-2 text-sm text-slate-500 max-w-sm text-center">
        Our AI is analyzing the topic and crafting the perfect questions for you.
      </p>
    </div>
  );
}
