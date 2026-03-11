import { Line } from 'react-chartjs-2';
import './charts';

export default function TrendChart({ trends }) {
  const labels = trends.map((row) => row.day);

  const data = {
    labels,
    datasets: [
      {
        label: 'Ad Volume',
        data: trends.map((row) => row.ad_volume),
        borderColor: '#54d0ff',
        backgroundColor: 'rgba(84, 208, 255, 0.18)',
        fill: true,
        tension: 0.35,
        yAxisID: 'y',
      },
      {
        label: 'Avg Performance',
        data: trends.map((row) => row.avg_performance),
        borderColor: '#5efcb0',
        backgroundColor: 'rgba(94, 252, 176, 0.18)',
        tension: 0.35,
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { color: '#cbd5e1' } },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
      y1: {
        position: 'right',
        ticks: { color: '#94a3b8' },
        grid: { drawOnChartArea: false },
      },
    },
  };

  return (
    <div className="h-72">
      <Line options={options} data={data} />
    </div>
  );
}
