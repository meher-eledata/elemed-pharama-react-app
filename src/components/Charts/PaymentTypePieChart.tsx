import React from 'react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';

// Slices under this share are too thin for an in-ring label (0.5% and 0.1% overlapped);
// their share stays readable in the legend and the hover tooltip.
const MIN_LABEL_PERCENT = 0.05;

interface PaymentTypePieChartProps {
  data: Array<{ id: number; value: number; label: string; color: string }>;
}

const PaymentTypePieChart: React.FC<PaymentTypePieChartProps> = ({ data }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props;
    
    if (
      midAngle === undefined ||
      innerRadius === undefined ||
      outerRadius === undefined ||
      percent === undefined ||
      percent < MIN_LABEL_PERCENT
    ) {
      return null;
    }

    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.4;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#1A212B"
        textAnchor="middle"
        dominantBaseline="central"
        style={{
          fontSize: '14px',
          fontWeight: 600,
          fontFamily: "'Lexend', sans-serif",
        }}
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  return (
    <PieChart width={380} height={380}>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        labelLine={false}
        label={renderCustomLabel}
        outerRadius={150}
        innerRadius={85}
        dataKey="value"
        nameKey="label"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.color} />
        ))}
      </Pie>
      <Tooltip
        formatter={(value) => `${total > 0 ? ((Number(value) / total) * 100).toFixed(1) : '0.0'}%`}
      />
    </PieChart>
  );
};

export default PaymentTypePieChart;
