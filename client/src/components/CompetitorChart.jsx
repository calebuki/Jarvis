import { Bar } from 'react-chartjs-2';
import './charts';

export default function CompetitorChart({ competitors }) {
  const data = {
    labels: competitors.map((row) => row.name),
    datasets: [
      {
        label: 'Active Ads',
        data: competitors.map((row) => row.active_ads),
        backgroundColor: '#54d0ff',
        borderRadius: 8,
      },
      {
        label: 'Avg Performance',
        data: competitors.map((row) => row.avg_performance),
        backgroundColor: '#5efcb0',
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1' } },
    },
    scales: {
      x: {
        ticks: { color: '#cbd5e1' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
      y: {
        ticks: { color: '#cbd5e1' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
    },
  };

  return (
    <div className="h-72">
      <Bar options={options} data={data} />
    </div>
  );
}
