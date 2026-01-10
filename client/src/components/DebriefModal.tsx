import type { Message } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface Props {
  messages: Message[];
  onRestart: () => void;
}

export const DebriefModal = ({ messages, onRestart }: Props) => {
  // Calculate average metrics
  const assistantMsgs = messages.filter(m => m.metrics);
  const total = assistantMsgs.length || 1;
  const avg = assistantMsgs.reduce(
    (acc, cur) => ({
      depth: acc.depth + (cur.metrics?.depth || 0),
      clarity: acc.clarity + (cur.metrics?.clarity || 0),
      confidence: acc.confidence + (cur.metrics?.confidence || 0),
    }),
    { depth: 0, clarity: 0, confidence: 0 }
  );

  const radarData = [
    { subject: 'Depth', A: (avg.depth / total).toFixed(1), fullMark: 10 },
    { subject: 'Clarity', A: (avg.clarity / total).toFixed(1), fullMark: 10 },
    { subject: 'Confidence', A: (avg.confidence / total).toFixed(1), fullMark: 10 },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Interview Debrief</h2>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div className="h-[300px] w-full">
            <h3 className="text-lg font-semibold mb-4 text-center">Performance Radar</h3>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 10]} />
                <Radar name="Score" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div>
             <h3 className="text-lg font-semibold mb-4">Overall Feedback</h3>
             <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <span className="font-bold text-blue-800">Score:</span> 
                    <span className="text-2xl ml-2 font-bold text-blue-600">
                        {((avg.depth + avg.clarity + avg.confidence) / (total * 3) * 10).toFixed(1)}/10
                    </span>
                </div>
                <p className="text-gray-600">
                    Review the transcript below to see specific feedback on each answer. 
                    Focus on improved technical depth in follow-up questions.
                </p>
             </div>
          </div>
        </div>

        <h3 className="text-xl font-bold mb-4">Transcript Analysis</h3>
        <div className="space-y-4 mb-8">
            {messages.filter(m => m.role === 'user').map((msg, i) => {
                const feedback = messages[messages.indexOf(msg) + 1];
                return (
                    <div key={i} className="border p-4 rounded-lg">
                        <p className="font-semibold text-gray-700">You:</p>
                        <p className="mb-2 text-gray-600">{msg.content}</p>
                        {feedback && feedback.metrics && (
                            <div className="mt-2 bg-gray-50 p-2 rounded text-sm">
                                <span className="font-semibold text-green-700">Feedback (Score: {feedback.metrics.depth}): </span>
                                {feedback.content}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>

        <button 
          onClick={onRestart}
          className="w-full bg-slate-900 text-white py-3 rounded-lg hover:bg-slate-800 font-semibold"
        >
          Start New Interview
        </button>
      </div>
    </div>
  );
};