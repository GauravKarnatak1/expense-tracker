import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CATEGORIES, CATEGORY_COLORS, fmt } from '../hooks/useExpenses';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0].payload;
    return (
      <div style={{
        background: '#1a1a2e',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: '0.85rem',
      }}>
        <div style={{ fontWeight: 700, marginBottom: 2 }}>{name}</div>
        <div style={{ color: CATEGORY_COLORS[name] }}>{fmt(value)}</div>
      </div>
    );
  }
  return null;
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize={12} fontWeight={700} fontFamily="Inter, sans-serif">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function CategoryChart({ perCategory }) {
  const data = CATEGORIES
    .map(cat => ({ name: cat, value: perCategory[cat] || 0 }))
    .filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="empty-state" style={{ padding: '40px 24px' }}>
        <div className="empty-icon">🍩</div>
        <p>No data to chart yet this month.</p>
      </div>
    );
  }

  return (
    <div className="chart-container" style={{ height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={105}
            paddingAngle={3}
            dataKey="value"
            labelLine={false}
            label={renderCustomLabel}
            animationBegin={0}
            animationDuration={700}
          >
            {data.map(entry => (
              <Cell
                key={entry.name}
                fill={CATEGORY_COLORS[entry.name]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontFamily: 'Inter, sans-serif' }}>
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
