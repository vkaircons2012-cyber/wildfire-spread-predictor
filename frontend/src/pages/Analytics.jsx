import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { Download, Calendar, Activity, ShieldCheck, TreePine } from 'lucide-react';

const fireTrendData = [
  { day: 'Mon', fires: 12 }, { day: 'Tue', fires: 19 }, { day: 'Wed', fires: 15 },
  { day: 'Thu', fires: 28 }, { day: 'Fri', fires: 22 }, { day: 'Sat', fires: 34 }, { day: 'Sun', fires: 42 }
];

const accuracyData = [
  { month: 'Jan', acc: 88 }, { month: 'Feb', acc: 89 }, { month: 'Mar', acc: 91 },
  { month: 'Apr', acc: 90 }, { month: 'May', acc: 93 }, { month: 'Jun', acc: 95 }
];

const resourceData = [
  { resource: 'Engines', used: 85, total: 100 },
  { resource: 'Helicopters', used: 40, total: 50 },
  { resource: 'Personnel', used: 90, total: 100 },
  { resource: 'Water Tankers', used: 60, total: 100 }
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-cards border border-white/10 p-3 rounded-xl shadow-xl">
        <p className="text-secondary text-xs mb-1">{label}</p>
        <p className="text-textMain font-bold">{payload[0].value} {payload[0].name}</p>
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-textMain tracking-tight">Intelligence & Analytics</h2>
          <p className="text-secondary mt-1">Macro-level operational metrics and AI performance</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-blue hover:bg-blue/90 text-white rounded-xl transition-colors font-medium shadow-[0_0_15px_rgba(59,130,246,0.2)]">
          <Download className="w-4 h-4" /> Export EOC Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weekly Fire Trend */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-textMain flex items-center gap-2"><Activity className="w-5 h-5 text-orange" /> Weekly Incident Trend</h3>
            <span className="text-xs text-secondary bg-white/5 px-2 py-1 rounded">7 Days</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fireTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFires" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF9F43" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#FF9F43" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                <XAxis dataKey="day" stroke="#94A3B8" axisLine={false} tickLine={false} dy={10} fontSize={12} />
                <YAxis stroke="#94A3B8" axisLine={false} tickLine={false} dx={-10} fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="fires" name="Incidents" stroke="#FF9F43" strokeWidth={3} fill="url(#colorFires)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Prediction Accuracy over time */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-textMain flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-blue" /> AI Accuracy Trend</h3>
            <span className="text-xs text-secondary bg-white/5 px-2 py-1 rounded">6 Months</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={accuracyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                <XAxis dataKey="month" stroke="#94A3B8" axisLine={false} tickLine={false} dy={10} fontSize={12} />
                <YAxis stroke="#94A3B8" axisLine={false} tickLine={false} dx={-10} domain={['auto', 100]} fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="acc" name="% Accuracy" stroke="#3B82F6" strokeWidth={3} dot={{ fill: '#08111F', stroke: '#3B82F6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: '#3B82F6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Utilization */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-textMain flex items-center gap-2"><Calendar className="w-5 h-5 text-green" /> National Resource Utilization</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#94A3B8" axisLine={false} tickLine={false} domain={[0, 100]} />
                <YAxis dataKey="resource" type="category" stroke="#F8FAFC" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#ffffff0a' }} content={<CustomTooltip />} />
                <Bar dataKey="used" name="% Used" fill="#2ECC71" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
