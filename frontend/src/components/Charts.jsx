/**
 * Recharts wrappers - Progress bars, donut, bar for dashboards
 */
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#14b8a6', '#8b5cf6', '#f59e0b', '#ef4444'];

export function ProgressBar({ value, label, color = 'teal' }) {
  const pct = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div className="w-full">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{pct}%</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
          className="h-full rounded-full"
          style={{ backgroundColor: color === 'teal' ? '#14b8a6' : color === 'purple' ? '#8b5cf6' : '#f59e0b' }}
        />
      </div>
    </div>
  );
}

export function DonutChart({ data, title }) {
  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      {title && <h3 className="text-white font-medium mb-2">{title}</h3>}
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
            label={({ name, value }) => `${name} ${value}%`}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ backgroundColor: '#1e3a5f', border: '1px solid rgba(255,255,255,0.1)' }} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarChartSimple({ data, dataKey = 'value', nameKey = 'name', title }) {
  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      {title && <h3 className="text-white font-medium mb-2">{title}</h3>}
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <XAxis dataKey={nameKey} stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} />
          <Tooltip contentStyle={{ backgroundColor: '#1e3a5f', border: '1px solid rgba(255,255,255,0.1)' }} />
          <Bar dataKey={dataKey} fill="#14b8a6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
